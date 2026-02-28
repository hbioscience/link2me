import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import { Sidebar } from '@/components/dashboard/sidebar';
import { Header } from '@/components/dashboard/header';
import { MobileNav } from '@/components/dashboard/mobile-nav';
import { InstallPrompt } from '@/components/pwa/install-prompt';
import { OfflineBanner } from '@/components/pwa/offline-banner';
import { ServiceWorkerRegister } from '@/components/pwa/service-worker-register';
import type { DashboardUser } from '@/types/dashboard';

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect('/login');
  }

  // Fetch user profile data
  const { data: profile } = await supabase
    .from('profiles')
    .select('slug')
    .eq('user_id', user.id)
    .single();

  const userData: DashboardUser = {
    id: user.id,
    email: user.email ?? '',
    name: (user.user_metadata as Record<string, unknown>)?.full_name as string ?? '',
    avatarUrl: (user.user_metadata as Record<string, unknown>)?.avatar_url as string ?? '',
    slug: (profile as { slug: string } | null)?.slug ?? '',
  };

  return (
    <div className="flex min-h-screen bg-gray-50">
      {/* Sidebar — hidden on mobile, icon-only on tablet (md), full on desktop (lg) */}
      <Sidebar user={userData} />

      {/* Main content area — offset by sidebar width */}
      <div className="flex flex-1 flex-col md:ml-16 lg:ml-60">
        <Header user={userData} />
        <main className="flex-1 p-4 pb-20 md:p-6 md:pb-6 lg:p-8">
          {children}
        </main>
      </div>

      {/* Mobile bottom tab bar — visible only on mobile */}
      <MobileNav />

      {/* PWA support */}
      <ServiceWorkerRegister />
      <OfflineBanner />
      <InstallPrompt />
    </div>
  );
}
