import type { MetadataRoute } from 'next';

export const dynamic = 'force-dynamic';

const APP_URL = process.env.NEXT_PUBLIC_APP_URL ?? 'https://link2me.app';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const homeEntry: MetadataRoute.Sitemap = [
    {
      url: APP_URL,
      lastModified: new Date(),
      changeFrequency: 'daily',
      priority: 1,
    },
  ];

  try {
    // Lazy import to avoid build-time errors when env vars are missing
    const { createAdminClient } = await import('@/lib/supabase/admin');
    const db = createAdminClient();

    const { data: profiles } = await db
      .from('profiles')
      .select('slug, updated_at')
      .eq('is_published', true)
      .order('updated_at', { ascending: false })
      .limit(5000);

    if (!profiles || !Array.isArray(profiles)) {
      return homeEntry;
    }

    const profileEntries: MetadataRoute.Sitemap = profiles.map(
      (profile: Record<string, unknown>) => ({
        url: `${APP_URL}/${profile.slug as string}`,
        lastModified: new Date(profile.updated_at as string),
        changeFrequency: 'weekly' as const,
        priority: 0.8,
      })
    );

    return [...homeEntry, ...profileEntries];
  } catch {
    return homeEntry;
  }
}
