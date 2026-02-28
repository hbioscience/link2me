import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import { createUntypedClient } from '@/lib/supabase/db';
import { AnalyticsDashboard } from '@/components/dashboard/analytics-dashboard';

export default async function AnalyticsPage() {
  const supabase = await createClient();
  const db = await createUntypedClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect('/login');
  }

  // Fetch user's profile
  const { data: profile } = await db
    .from('profiles')
    .select('id, title, slug')
    .eq('user_id', user.id)
    .single();

  if (!profile) {
    redirect('/onboarding');
  }

  const profileRecord = profile as Record<string, unknown>;

  return (
    <AnalyticsDashboard
      profileId={profileRecord.id as string}
      profileTitle={profileRecord.title as string}
    />
  );
}
