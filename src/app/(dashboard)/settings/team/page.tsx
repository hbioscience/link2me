import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import { createUntypedClient } from '@/lib/supabase/db';
import { getTeam } from '@/actions/team.actions';
import { TeamManager } from '@/components/dashboard/team-manager';
import Link from 'next/link';

export default async function TeamSettingsPage() {
  const supabase = await createClient();
  const db = await createUntypedClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect('/login');
  }

  // Check user plan
  const { data: userData } = await db
    .from('users')
    .select('plan')
    .eq('id', user.id)
    .single();

  const userRecord = userData as Record<string, unknown> | null;
  const plan = (userRecord?.plan as string) ?? 'free';

  if (plan !== 'business') {
    return (
      <div className="mx-auto max-w-2xl space-y-6">
        <h1 className="text-2xl font-bold text-gray-900">Team Collaboration</h1>
        <div className="rounded-xl border border-gray-200 bg-white p-8 text-center">
          <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-indigo-50">
            <svg className="h-6 w-6 text-indigo-600" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" d="M18 18.72a9.094 9.094 0 0 0 3.741-.479 3 3 0 0 0-4.682-2.72m.94 3.198.001.031c0 .225-.012.447-.037.666A11.944 11.944 0 0 1 12 21c-2.17 0-4.207-.576-5.963-1.584A6.062 6.062 0 0 1 6 18.719m12 0a5.971 5.971 0 0 0-.941-3.197m0 0A5.995 5.995 0 0 0 12 12.75a5.995 5.995 0 0 0-5.058 2.772m0 0a3 3 0 0 0-4.681 2.72 8.986 8.986 0 0 0 3.74.477m.94-3.197a5.971 5.971 0 0 0-.94 3.197M15 6.75a3 3 0 1 1-6 0 3 3 0 0 1 6 0Zm6 3a2.25 2.25 0 1 1-4.5 0 2.25 2.25 0 0 1 4.5 0Zm-13.5 0a2.25 2.25 0 1 1-4.5 0 2.25 2.25 0 0 1 4.5 0Z" />
            </svg>
          </div>
          <h2 className="text-lg font-semibold text-gray-900">
            Upgrade to Business
          </h2>
          <p className="mt-2 text-sm text-gray-500">
            Team collaboration is available on the Business plan. Invite team
            members to help manage your profiles together.
          </p>
          <Link
            href="/settings"
            className="mt-6 inline-flex items-center rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-indigo-700"
          >
            Upgrade Plan
          </Link>
        </div>
      </div>
    );
  }

  const result = await getTeam();

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Team Collaboration</h1>
        <p className="mt-1 text-sm text-gray-500">
          Invite team members to help manage your profiles.
        </p>
      </div>
      <TeamManager
        team={result.success && result.data ? result.data.team : null}
        members={result.success && result.data ? result.data.members : []}
        userId={user.id}
      />
    </div>
  );
}
