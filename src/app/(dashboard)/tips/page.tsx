import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import { createUntypedClient } from '@/lib/supabase/db';
import { TipsDashboard } from './tips-dashboard';

export default async function TipsPage() {
  const supabase = await createClient();
  const db = await createUntypedClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect('/login');
  }

  const { data: profile } = await db
    .from('profiles')
    .select('id, title')
    .eq('user_id', user.id)
    .single();

  if (!profile) {
    redirect('/onboarding');
  }

  const profileRecord = profile as Record<string, unknown>;
  const profileId = profileRecord.id as string;

  // Fetch tips
  const { data: tips } = await db
    .from('tips')
    .select('id, amount, currency, donor_name, donor_message, status, created_at')
    .eq('profile_id', profileId)
    .eq('status', 'succeeded')
    .order('created_at', { ascending: false });

  const tipList = (tips as Array<Record<string, unknown>> | null) ?? [];

  // Calculate stats
  const totalAmount = tipList.reduce((sum, t) => sum + (t.amount as number), 0);
  const totalCount = tipList.length;
  const averageAmount = totalCount > 0 ? Math.round(totalAmount / totalCount) : 0;

  return (
    <TipsDashboard
      tips={tipList}
      stats={{ totalAmount, totalCount, averageAmount }}
    />
  );
}
