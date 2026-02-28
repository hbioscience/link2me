'use server';

import { revalidatePath } from 'next/cache';
import { createClient } from '@/lib/supabase/server';
import { createUntypedClient } from '@/lib/supabase/db';
import { seoSchema } from '@/schemas/seo.schema';

interface ActionResult {
  success: boolean;
  error?: string;
}

export async function updateSEOSettings(data: {
  seoTitle: string;
  seoDescription: string;
  ogImageUrl: string;
}): Promise<ActionResult> {
  const supabase = await createClient();
  const db = await createUntypedClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { success: false, error: 'Not authenticated' };
  }

  const parsed = seoSchema.safeParse(data);
  if (!parsed.success) {
    const firstIssue = parsed.error.issues[0];
    return {
      success: false,
      error: firstIssue?.message ?? 'Validation failed',
    };
  }

  const { data: profile, error: fetchError } = await db
    .from('profiles')
    .select('id, slug')
    .eq('user_id', user.id)
    .single();

  if (fetchError || !profile) {
    return { success: false, error: 'Profile not found' };
  }

  const profileRecord = profile as Record<string, unknown>;

  const { error } = await db
    .from('profiles')
    .update({
      seo_title: parsed.data.seoTitle || null,
      seo_description: parsed.data.seoDescription || null,
      og_image_url: parsed.data.ogImageUrl || null,
      updated_at: new Date().toISOString(),
    })
    .eq('user_id', user.id);

  if (error) {
    return { success: false, error: error.message };
  }

  revalidatePath('/settings/seo');
  revalidatePath(`/${profileRecord.slug as string}`);

  return { success: true };
}
