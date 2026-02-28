import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import { createUntypedClient } from '@/lib/supabase/db';
import { SEOForm } from './seo-form';

export default async function SEOSettingsPage() {
  const supabase = await createClient();
  const db = await createUntypedClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect('/login');
  }

  const { data: profile, error } = await db
    .from('profiles')
    .select('id, title, slug, bio, seo_title, seo_description, og_image_url')
    .eq('user_id', user.id)
    .single();

  if (error || !profile) {
    return (
      <div className="mx-auto max-w-2xl space-y-6">
        <h1 className="text-2xl font-bold text-gray-900">SEO Settings</h1>
        <div className="rounded-lg border border-gray-200 bg-white p-8 text-center">
          <p className="text-gray-500">
            No profile found. Please complete onboarding first.
          </p>
        </div>
      </div>
    );
  }

  const p = profile as Record<string, unknown>;

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">SEO Settings</h1>
        <p className="mt-1 text-sm text-gray-500">
          Optimize how your profile appears in search engines and social media.
        </p>
      </div>
      <SEOForm
        seoTitle={(p.seo_title as string) ?? ''}
        seoDescription={(p.seo_description as string) ?? ''}
        ogImageUrl={(p.og_image_url as string) ?? ''}
        profileTitle={(p.title as string) ?? ''}
        profileSlug={(p.slug as string) ?? ''}
        profileBio={(p.bio as string) ?? ''}
      />
    </div>
  );
}
