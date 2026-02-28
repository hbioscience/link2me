'use server';

import { z } from 'zod';
import { createAdminClient } from '@/lib/supabase/admin';

const emailSchema = z.string().email('Please enter a valid email address');

interface ActionResult {
  success: boolean;
  error?: string;
}

export async function subscribeEmail(
  profileId: string,
  email: string
): Promise<ActionResult> {
  const parsed = emailSchema.safeParse(email);
  if (!parsed.success) {
    const firstIssue = parsed.error.issues[0];
    return {
      success: false,
      error: firstIssue?.message ?? 'Invalid email address',
    };
  }

  if (!profileId) {
    return { success: false, error: 'Profile not found' };
  }

  const db = createAdminClient();

  const { error } = await db.from('email_subscribers').upsert(
    {
      profile_id: profileId,
      email: parsed.data.toLowerCase().trim(),
      source: 'profile_page',
    },
    {
      onConflict: 'profile_id,email',
      ignoreDuplicates: true,
    }
  );

  if (error) {
    return { success: false, error: 'Something went wrong. Please try again.' };
  }

  return { success: true };
}
