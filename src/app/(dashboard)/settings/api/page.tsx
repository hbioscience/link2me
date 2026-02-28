import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import { APIKeyManager } from '@/components/dashboard/api-key-manager';

export default async function APISettingsPage() {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect('/login');
  }

  // Check plan
  const { data: userRecord } = await supabase
    .from('users')
    .select('plan')
    .eq('id', user.id)
    .single();

  const plan = (userRecord as Record<string, unknown> | null)?.plan as string | undefined;
  const isBusinessPlan = plan === 'business';

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">API Access</h1>
        <p className="mt-1 text-sm text-gray-500">
          Manage API keys for programmatic access to your Link2Me profile and links.
        </p>
      </div>

      {isBusinessPlan ? (
        <APIKeyManager />
      ) : (
        <div className="rounded-lg border border-gray-200 bg-white p-8 text-center">
          <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-gray-100">
            <svg
              className="h-6 w-6 text-gray-400"
              fill="none"
              viewBox="0 0 24 24"
              strokeWidth={1.5}
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M16.5 10.5V6.75a4.5 4.5 0 10-9 0v3.75m-.75 11.25h10.5a2.25 2.25 0 002.25-2.25v-6.75a2.25 2.25 0 00-2.25-2.25H6.75a2.25 2.25 0 00-2.25 2.25v6.75a2.25 2.25 0 002.25 2.25z"
              />
            </svg>
          </div>
          <h2 className="text-lg font-semibold text-gray-900">
            Business Plan Required
          </h2>
          <p className="mt-2 text-sm text-gray-500">
            API access is available exclusively on the Business plan. Upgrade to
            manage your profile and links programmatically.
          </p>
        </div>
      )}
    </div>
  );
}
