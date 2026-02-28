'use server';

import { createClient } from '@/lib/supabase/server';
import { createUntypedClient } from '@/lib/supabase/db';
import {
  analyzeProfile,
  recommendThemes,
  generateCustomConfig,
  type ThemeSuggestion,
  type ProfileAnalysis,
} from '@/lib/ai/theme-recommender';
import type { ThemeConfig } from '@/types/theme';

export interface ThemeSuggestionsResult {
  success: boolean;
  suggestions?: ThemeSuggestion[];
  customTheme?: ThemeConfig;
  analysis?: ProfileAnalysis;
  error?: string;
}

export async function getThemeSuggestions(
  profileId: string
): Promise<ThemeSuggestionsResult> {
  try {
    const supabase = await createClient();
    const db = await createUntypedClient();

    // Authenticate user
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user) {
      return { success: false, error: 'Not authenticated' };
    }

    // Fetch profile
    const { data: profile, error: profileError } = await db
      .from('profiles')
      .select('id, user_id, title, bio')
      .eq('id', profileId)
      .eq('user_id', user.id)
      .single();

    if (profileError || !profile) {
      return { success: false, error: 'Profile not found' };
    }

    const profileRecord = profile as Record<string, unknown>;

    // Fetch links for this profile
    const { data: links } = await db
      .from('links')
      .select('title, url')
      .eq('profile_id', profileId)
      .eq('is_active', true)
      .order('sort_order', { ascending: true });

    const linkRecords = (links ?? []) as Array<Record<string, unknown>>;

    const profileData = {
      title: (profileRecord.title as string) ?? '',
      bio: (profileRecord.bio as string) ?? '',
      links: linkRecords.map((l) => ({
        title: (l.title as string) ?? '',
        url: (l.url as string) ?? '',
      })),
    };

    const analysis = analyzeProfile(profileData);
    const suggestions = recommendThemes(analysis);
    const customTheme = generateCustomConfig(analysis);

    return {
      success: true,
      suggestions,
      customTheme,
      analysis,
    };
  } catch {
    return { success: false, error: 'An unexpected error occurred' };
  }
}
