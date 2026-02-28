import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import { DashboardOverview } from '@/components/dashboard/dashboard-overview';

export default async function DashboardPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect('/login');
  }

  const { data: profile } = await supabase
    .from('profiles')
    .select('slug')
    .eq('user_id', user.id)
    .single();

  const userName = (user.user_metadata as Record<string, unknown>)?.full_name as string ?? '';
  const userSlug = (profile as { slug: string } | null)?.slug ?? '';

  return <DashboardOverview userName={userName} userSlug={userSlug} />;
}
