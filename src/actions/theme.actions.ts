'use server';

import { revalidatePath } from 'next/cache';
import { createClient } from '@/lib/supabase/server';
import { createUntypedClient } from '@/lib/supabase/db';
import { themeConfigSchema } from '@/schemas/theme.schema';
import type { Theme } from '@/types/theme';

/**
 * Apply a theme to the current user's profile.
 * Updates both theme_id and theme_config in the profiles table.
 */
export async function applyTheme(
  themeId: string
): Promise<{ success: boolean; error?: string }> {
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

    // Fetch the theme to get its config
    const { data: theme, error: themeError } = await db
      .from('themes')
      .select('*')
      .eq('id', themeId)
      .eq('is_active', true)
      .single();

    if (themeError || !theme) {
      return { success: false, error: 'Theme not found' };
    }

    const themeRecord = theme as Record<string, unknown>;

    // Verify the user has a profile
    const { data: profile, error: profileError } = await db
      .from('profiles')
      .select('id')
      .eq('user_id', user.id)
      .single();

    if (profileError || !profile) {
      return { success: false, error: 'Profile not found' };
    }

    const profileRecord = profile as Record<string, unknown>;

    // Update the profile with the selected theme
    const { error: updateError } = await db
      .from('profiles')
      .update({
        theme_id: themeId,
        theme_config: themeRecord.config as Record<string, unknown>,
        updated_at: new Date().toISOString(),
      })
      .eq('id', profileRecord.id as string)
      .eq('user_id', user.id);

    if (updateError) {
      return { success: false, error: 'Failed to apply theme' };
    }

    revalidatePath('/appearance');
    revalidatePath('/links');

    return { success: true };
  } catch {
    return { success: false, error: 'An unexpected error occurred' };
  }
}

/**
 * Update the theme_config directly on the user's profile.
 * Accepts a JSON string of the config, validates with Zod.
 */
export async function updateThemeConfig(
  configJson: string
): Promise<{ success: boolean; error?: string }> {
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

    // Parse and validate the config
    let parsedConfig: unknown;
    try {
      parsedConfig = JSON.parse(configJson);
    } catch {
      return { success: false, error: 'Invalid JSON' };
    }

    const validationResult = themeConfigSchema.safeParse(parsedConfig);

    if (!validationResult.success) {
      return { success: false, error: 'Invalid theme configuration' };
    }

    // Verify the user has a profile
    const { data: profile, error: profileError } = await db
      .from('profiles')
      .select('id')
      .eq('user_id', user.id)
      .single();

    if (profileError || !profile) {
      return { success: false, error: 'Profile not found' };
    }

    const profileRecord = profile as Record<string, unknown>;

    // Update the profile config
    const { error: updateError } = await db
      .from('profiles')
      .update({
        theme_config: validationResult.data as Record<string, unknown>,
        updated_at: new Date().toISOString(),
      })
      .eq('id', profileRecord.id as string)
      .eq('user_id', user.id);

    if (updateError) {
      return { success: false, error: 'Failed to update theme config' };
    }

    revalidatePath('/appearance');
    revalidatePath('/links');

    return { success: true };
  } catch {
    return { success: false, error: 'An unexpected error occurred' };
  }
}

/**
 * Fetch all active themes from the themes table, sorted by sort_order.
 */
export async function getThemes(): Promise<{
  success: boolean;
  themes?: Theme[];
  error?: string;
}> {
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

    const { data: themes, error: fetchError } = await db
      .from('themes')
      .select('*')
      .eq('is_active', true)
      .order('sort_order', { ascending: true });

    if (fetchError) {
      return { success: false, error: 'Failed to fetch themes' };
    }

    return {
      success: true,
      themes: (themes ?? []) as Theme[],
    };
  } catch {
    return { success: false, error: 'An unexpected error occurred' };
  }
}
