import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import { createUntypedClient } from '@/lib/supabase/db';
import { SubscriberList } from './subscriber-list';

export default async function SubscribersPage() {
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
    .select('id')
    .eq('user_id', user.id)
    .single();

  if (!profile) {
    redirect('/onboarding');
  }

  const profileRecord = profile as Record<string, unknown>;
  const profileId = profileRecord.id as string;

  const { data: subscribers } = await db
    .from('email_subscribers')
    .select('id, email, subscribed_at, source')
    .eq('profile_id', profileId)
    .order('subscribed_at', { ascending: false });

  const subscriberList = (subscribers as Array<Record<string, unknown>> | null) ?? [];

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Subscribers</h1>
        <p className="mt-1 text-sm text-gray-500">
          People who signed up via your profile page.
        </p>
      </div>
      <SubscriberList subscribers={subscriberList} />
    </div>
  );
}
