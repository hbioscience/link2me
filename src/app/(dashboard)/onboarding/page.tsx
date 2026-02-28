import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import { createUntypedClient } from '@/lib/supabase/db';
import { OnboardingWizard } from '@/components/dashboard/onboarding-wizard';

export default async function OnboardingPage() {
  const supabase = await createClient();
  const db = await createUntypedClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect('/login');
  }

  // Check if user already has a profile
  const { data: existingProfile } = await db
    .from('profiles')
    .select('id')
    .eq('user_id', user.id)
    .maybeSingle();

  if (existingProfile) {
    redirect('/dashboard');
  }

  return <OnboardingWizard userId={user.id} />;
}
