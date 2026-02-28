import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import type { Link } from '@/types/link';
import { PLAN_LIMITS } from '@/lib/utils/constants';
import { LinksEditor } from './links-editor';

export default async function LinksPage() {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect('/login');
  }

  const { data: profile, error: profileError } = await supabase
    .from('profiles')
    .select('id, slug')
    .eq('user_id', user.id)
    .single();

  if (profileError || !profile) {
    return (
      <div className="mx-auto max-w-2xl space-y-6">
        <h1 className="text-2xl font-bold text-gray-900">Links</h1>
        <div className="rounded-lg border border-gray-200 bg-white p-8 text-center">
          <p className="text-gray-500">
            No profile found. Please complete onboarding first.
          </p>
        </div>
      </div>
    );
  }

  const profileRecord = profile as Record<string, unknown>;
  const profileId = profileRecord.id as string;

  const { data: links } = await supabase
    .from('links')
    .select('*')
    .eq('profile_id', profileId)
    .order('position', { ascending: true });

  const maxLinks = PLAN_LIMITS.free.maxLinksPerProfile;

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <LinksEditor
        profileId={profileId}
        initialLinks={(links as Link[]) ?? []}
        maxLinks={maxLinks}
      />
    </div>
  );
}
