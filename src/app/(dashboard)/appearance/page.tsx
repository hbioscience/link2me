import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import { createUntypedClient } from '@/lib/supabase/db';
import { AIThemeSuggest } from '@/components/dashboard/ai-theme-suggest';
import { ThemePicker } from '@/components/dashboard/theme-picker';
import { ThemeCustomizer } from '@/components/dashboard/theme-customizer';
import { PhonePreview } from '@/components/dashboard/phone-preview';
import { PreviewToggle } from '@/components/dashboard/preview-toggle';
import { getAllThemes } from '@/themes/registry';
import type { Theme, ThemeConfig } from '@/types/theme';

export const metadata = {
  title: 'Appearance - Link2Me',
  description: 'Customize the look and feel of your Link2Me profile.',
};

export default async function AppearancePage() {
  const supabase = await createClient();
  const db = await createUntypedClient();

  // Authenticate user
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect('/login');
  }

  // Fetch the user's profile
  const { data: profile } = await db
    .from('profiles')
    .select('id, title, bio, avatar_url, theme_id, theme_config, plan_tier')
    .eq('user_id', user.id)
    .single();

  // Fetch themes from DB first, fall back to registry
  const { data: dbThemes } = await db
    .from('themes')
    .select('*')
    .eq('is_active', true)
    .order('sort_order', { ascending: true });

  // Use DB themes if available, otherwise use default registry themes
  const dbThemeArray = dbThemes as unknown[] | null;
  const themes: Theme[] =
    dbThemeArray && dbThemeArray.length > 0
      ? (dbThemeArray as Theme[])
      : getAllThemes();

  const profileRecord = profile as Record<string, unknown> | null;
  const profileId = profileRecord?.id as string | undefined;
  const profileTitle = profileRecord?.title as string | undefined;
  const profileBio = profileRecord?.bio as string | undefined;
  const profileAvatarUrl = profileRecord?.avatar_url as string | null | undefined;
  const profileThemeId = profileRecord?.theme_id as string | null | undefined;
  const profileThemeConfig = profileRecord?.theme_config as ThemeConfig | null | undefined;
  const profilePlanTier = profileRecord?.plan_tier as string | undefined;
  const isProUser = profilePlanTier === 'pro' || profilePlanTier === 'business';

  return (
    <div className="flex gap-8">
      {/* Main content area — theme picker */}
      <div className="min-w-0 flex-1">
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-gray-900">Appearance</h1>
          <p className="mt-1 text-sm text-gray-500">
            Choose a theme to customize how your profile looks to visitors.
          </p>
        </div>

        {/* AI Theme Suggestions */}
        {profileId ? (
          <AIThemeSuggest profileId={profileId} />
        ) : null}

        <ThemePicker
          themes={themes}
          currentThemeId={profileThemeId ?? null}
          currentThemeConfig={profileThemeConfig ?? null}
        />

        {/* Theme Customizer */}
        <div className="mt-10">
          <div className="mb-4">
            <h2 className="text-lg font-semibold text-gray-900">Customize Theme</h2>
            <p className="mt-1 text-sm text-gray-500">
              Fine-tune colors, typography, buttons, animations, and custom CSS.
            </p>
          </div>

          <ThemeCustomizer
            currentThemeConfig={profileThemeConfig ?? null}
            profileId={profileId ?? ''}
            isProUser={isProUser}
          />
        </div>
      </div>

      {/* Desktop phone preview — fixed right panel */}
      <div className="hidden flex-shrink-0 xl:block" style={{ width: 320 }}>
        <div className="sticky top-8">
          <p className="mb-4 text-center text-sm font-medium text-gray-500">
            Live Preview
          </p>
          <PhonePreview
            title={profileTitle ?? 'Your Name'}
            bio={profileBio ?? 'Your bio goes here'}
            avatarUrl={profileAvatarUrl ?? null}
          />
        </div>
      </div>

      {/* Mobile floating preview button */}
      <PreviewToggle
        title={profileTitle ?? 'Your Name'}
        bio={profileBio ?? 'Your bio goes here'}
        avatarUrl={profileAvatarUrl ?? null}
      />
    </div>
  );
}
