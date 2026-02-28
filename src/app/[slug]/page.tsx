import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { createUntypedClient } from '@/lib/supabase/db';
import { getThemeById } from '@/themes/registry';
import { defaultThemes } from '@/themes/default-themes';
import { ProfilePage } from '@/components/profile/profile-page';
import { AnalyticsScript } from '@/components/profile/analytics-script';
import { APP_NAME } from '@/lib/utils/constants';
import type { Profile } from '@/types/profile';
import type { Link } from '@/types/link';
import type { ThemeConfig } from '@/types/theme';

export const revalidate = 60;

interface SlugPageProps {
  params: Promise<{ slug: string }>;
}

async function getProfileBySlug(slug: string): Promise<{
  profile: Profile;
  links: Link[];
  themeConfig: ThemeConfig;
} | null> {
  const db = await createUntypedClient();

  const { data: profileData, error: profileError } = await db
    .from('profiles')
    .select('*')
    .eq('slug', slug)
    .eq('is_published', true)
    .single();

  if (profileError || !profileData) {
    return null;
  }

  const profile = profileData as Profile;

  // Fetch active links for this profile
  const { data: linksData } = await db
    .from('links')
    .select('*')
    .eq('profile_id', profile.id)
    .eq('is_active', true)
    .order('position', { ascending: true });

  const links = (linksData as Link[] | null) ?? [];

  // Resolve theme config
  let themeConfig: ThemeConfig;

  if (
    profile.theme_config &&
    typeof profile.theme_config === 'object' &&
    Object.keys(profile.theme_config).length > 0 &&
    'layout' in profile.theme_config
  ) {
    // Profile has a custom theme_config stored directly
    themeConfig = profile.theme_config as unknown as ThemeConfig;
  } else if (profile.theme_id) {
    // Profile references a theme by ID
    const theme = getThemeById(profile.theme_id);
    themeConfig = theme?.config ?? defaultThemes[0]!.config;
  } else {
    // Default theme: Clean Slate
    themeConfig = defaultThemes[0]!.config;
  }

  return { profile, links, themeConfig };
}

export async function generateMetadata({
  params,
}: SlugPageProps): Promise<Metadata> {
  const { slug } = await params;
  const data = await getProfileBySlug(slug);

  if (!data) {
    return {
      title: 'Profile Not Found',
    };
  }

  const { profile } = data;
  const title = profile.seo_title ?? `${profile.title} | ${APP_NAME}`;
  const description =
    profile.seo_description ??
    profile.bio ??
    `Check out ${profile.title}'s links on ${APP_NAME}`;

  return {
    title,
    description,
    openGraph: {
      title,
      description,
      type: 'profile',
      url: `/${profile.slug}`,
      images: profile.og_image_url
        ? [{ url: profile.og_image_url, width: 1200, height: 630 }]
        : [],
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: profile.og_image_url ? [profile.og_image_url] : [],
    },
    other: {
      'application/ld+json': JSON.stringify({
        '@context': 'https://schema.org',
        '@type': 'ProfilePage',
        name: profile.title,
        description: profile.bio,
        url: `/${profile.slug}`,
        mainEntity: {
          '@type': 'Person',
          name: profile.title,
          description: profile.bio,
          image: profile.avatar_url ?? undefined,
        },
      }),
    },
  };
}

export async function generateStaticParams() {
  try {
    const db = await createUntypedClient();
    const { data } = await db
      .from('profiles')
      .select('slug')
      .eq('is_published', true)
      .limit(100);

    if (!data || !Array.isArray(data)) {
      return [];
    }

    return data.map((profile: Record<string, unknown>) => ({
      slug: profile.slug as string,
    }));
  } catch {
    return [];
  }
}

export default async function PublicProfilePage({ params }: SlugPageProps) {
  const { slug } = await params;

  if (!slug) {
    notFound();
  }

  const data = await getProfileBySlug(slug);

  if (!data) {
    notFound();
  }

  const { profile, links, themeConfig } = data;

  return (
    <>
      <ProfilePage
        profile={profile}
        links={links}
        themeConfig={themeConfig}
        showBranding={true}
      />
      <AnalyticsScript profileId={profile.id} />
    </>
  );
}
