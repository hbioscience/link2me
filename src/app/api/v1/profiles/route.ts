import { type NextRequest } from 'next/server';
import { z } from 'zod/v4';
import { extractAPIKey, validateAPIKey } from '@/lib/api/auth';
import { apiSuccess, apiError, apiValidationError } from '@/lib/api/response';
import { createAdminClient } from '@/lib/supabase/admin';

export const dynamic = 'force-dynamic';

const updateProfileSchema = z.object({
  title: z.string().max(100, 'Title must be at most 100 characters').optional(),
  bio: z.string().max(500, 'Bio must be at most 500 characters').optional(),
  avatar_url: z.string().url().optional(),
  seo_title: z.string().max(100).optional(),
  seo_description: z.string().max(300).optional(),
  is_published: z.boolean().optional(),
});

/**
 * GET /api/v1/profiles
 * Fetch the authenticated user's profiles.
 */
export async function GET(request: NextRequest) {
  const rawKey = extractAPIKey(request);
  if (!rawKey) {
    return apiError('Missing or invalid Authorization header', 401, 'UNAUTHORIZED');
  }

  let userId: string;
  try {
    const result = await validateAPIKey(rawKey);
    userId = result.userId;
  } catch (err: unknown) {
    const e = err as { status?: number; message?: string };
    return apiError(e.message ?? 'Invalid API key', e.status ?? 401, 'UNAUTHORIZED');
  }

  const admin = createAdminClient();
  const { data, error } = await admin
    .from('profiles')
    .select('id, user_id, slug, title, bio, avatar_url, theme_id, seo_title, seo_description, is_published, created_at, updated_at')
    .eq('user_id', userId);

  if (error) {
    return apiError(error.message, 500, 'INTERNAL_ERROR');
  }

  return apiSuccess(data ?? []);
}

/**
 * PATCH /api/v1/profiles
 * Update the authenticated user's profile.
 * Body: { title?, bio?, avatar_url?, seo_title?, seo_description?, is_published? }
 */
export async function PATCH(request: NextRequest) {
  const rawKey = extractAPIKey(request);
  if (!rawKey) {
    return apiError('Missing or invalid Authorization header', 401, 'UNAUTHORIZED');
  }

  let userId: string;
  try {
    const result = await validateAPIKey(rawKey);
    userId = result.userId;
  } catch (err: unknown) {
    const e = err as { status?: number; message?: string };
    return apiError(e.message ?? 'Invalid API key', e.status ?? 401, 'UNAUTHORIZED');
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return apiError('Invalid JSON body', 400, 'INVALID_BODY');
  }

  const parsed = updateProfileSchema.safeParse(body);
  if (!parsed.success) {
    const messages = parsed.error.issues.map((i) => i.message);
    return apiValidationError(messages);
  }

  if (Object.keys(parsed.data).length === 0) {
    return apiError('No fields to update', 400, 'EMPTY_UPDATE');
  }

  const admin = createAdminClient();

  // Verify profile exists for this user
  const { data: existingProfile, error: fetchError } = await admin
    .from('profiles')
    .select('id')
    .eq('user_id', userId)
    .single();

  if (fetchError || !existingProfile) {
    return apiError('Profile not found', 404, 'NOT_FOUND');
  }

  const profileId = (existingProfile as Record<string, unknown>).id as string;

  const { data, error } = await admin
    .from('profiles')
    .update({ ...parsed.data, updated_at: new Date().toISOString() })
    .eq('id', profileId)
    .select('id, user_id, slug, title, bio, avatar_url, theme_id, seo_title, seo_description, is_published, created_at, updated_at')
    .single();

  if (error) {
    return apiError(error.message, 500, 'INTERNAL_ERROR');
  }

  return apiSuccess(data);
}
