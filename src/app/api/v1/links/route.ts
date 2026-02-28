import { type NextRequest } from 'next/server';
import { z } from 'zod/v4';
import { extractAPIKey, validateAPIKey } from '@/lib/api/auth';
import { apiSuccess, apiError, apiValidationError } from '@/lib/api/response';
import { createAdminClient } from '@/lib/supabase/admin';

export const dynamic = 'force-dynamic';

const createLinkSchema = z.object({
  title: z.string().min(1, 'Title is required').max(200),
  url: z.url('Please enter a valid URL').max(2000).optional(),
  link_type: z.enum(['url', 'social', 'email', 'phone', 'location', 'file', 'header']),
  icon: z.string().optional(),
});

const updateLinkSchema = z.object({
  id: z.string().uuid('Invalid link ID'),
  title: z.string().min(1).max(200).optional(),
  url: z.url().max(2000).optional().nullable(),
  link_type: z.enum(['url', 'social', 'email', 'phone', 'location', 'file', 'header']).optional(),
  icon: z.string().optional().nullable(),
  is_active: z.boolean().optional(),
  position: z.number().int().min(0).optional(),
});

const deleteLinkSchema = z.object({
  id: z.string().uuid('Invalid link ID'),
});

/**
 * Resolve the user's profile ID from their userId via admin client.
 */
async function getUserProfileId(userId: string): Promise<string | null> {
  const admin = createAdminClient();
  const { data } = await admin
    .from('profiles')
    .select('id')
    .eq('user_id', userId)
    .single();

  if (!data) return null;
  return (data as Record<string, unknown>).id as string;
}

/**
 * Verify that a link belongs to the user's profile.
 */
async function verifyLinkOwnership(
  linkId: string,
  profileId: string
): Promise<boolean> {
  const admin = createAdminClient();
  const { data } = await admin
    .from('links')
    .select('id')
    .eq('id', linkId)
    .eq('profile_id', profileId)
    .maybeSingle();

  return data !== null;
}

/**
 * GET /api/v1/links
 * Fetch all links for the authenticated user's profile.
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

  const profileId = await getUserProfileId(userId);
  if (!profileId) {
    return apiError('No profile found', 404, 'NOT_FOUND');
  }

  const admin = createAdminClient();
  const { data, error } = await admin
    .from('links')
    .select('id, profile_id, title, url, icon, thumbnail_url, position, is_active, click_count, link_type, schedule_start, schedule_end, created_at, updated_at')
    .eq('profile_id', profileId)
    .order('position', { ascending: true });

  if (error) {
    return apiError(error.message, 500, 'INTERNAL_ERROR');
  }

  return apiSuccess(data ?? []);
}

/**
 * POST /api/v1/links
 * Create a new link for the authenticated user's profile.
 */
export async function POST(request: NextRequest) {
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

  const profileId = await getUserProfileId(userId);
  if (!profileId) {
    return apiError('No profile found', 404, 'NOT_FOUND');
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return apiError('Invalid JSON body', 400, 'INVALID_BODY');
  }

  const parsed = createLinkSchema.safeParse(body);
  if (!parsed.success) {
    const messages = parsed.error.issues.map((i) => i.message);
    return apiValidationError(messages);
  }

  const admin = createAdminClient();

  // Get max position
  const { data: lastLink } = await admin
    .from('links')
    .select('position')
    .eq('profile_id', profileId)
    .order('position', { ascending: false })
    .limit(1)
    .maybeSingle();

  const nextPosition = lastLink
    ? ((lastLink as Record<string, unknown>).position as number) + 1
    : 0;

  const { data, error } = await admin
    .from('links')
    .insert({
      profile_id: profileId,
      title: parsed.data.title,
      url: parsed.data.url ?? null,
      link_type: parsed.data.link_type,
      icon: parsed.data.icon ?? null,
      position: nextPosition,
      is_active: true,
    })
    .select()
    .single();

  if (error) {
    return apiError(error.message, 500, 'INTERNAL_ERROR');
  }

  return apiSuccess(data, 201);
}

/**
 * PATCH /api/v1/links
 * Update an existing link. Body must contain { id, ...fields }.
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

  const profileId = await getUserProfileId(userId);
  if (!profileId) {
    return apiError('No profile found', 404, 'NOT_FOUND');
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return apiError('Invalid JSON body', 400, 'INVALID_BODY');
  }

  const parsed = updateLinkSchema.safeParse(body);
  if (!parsed.success) {
    const messages = parsed.error.issues.map((i) => i.message);
    return apiValidationError(messages);
  }

  const { id, ...updates } = parsed.data;

  if (Object.keys(updates).length === 0) {
    return apiError('No fields to update', 400, 'EMPTY_UPDATE');
  }

  const isOwner = await verifyLinkOwnership(id, profileId);
  if (!isOwner) {
    return apiError('Link not found', 404, 'NOT_FOUND');
  }

  const admin = createAdminClient();
  const { data, error } = await admin
    .from('links')
    .update({ ...updates, updated_at: new Date().toISOString() })
    .eq('id', id)
    .select()
    .single();

  if (error) {
    return apiError(error.message, 500, 'INTERNAL_ERROR');
  }

  return apiSuccess(data);
}

/**
 * DELETE /api/v1/links
 * Delete a link. Body must contain { id }.
 */
export async function DELETE(request: NextRequest) {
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

  const profileId = await getUserProfileId(userId);
  if (!profileId) {
    return apiError('No profile found', 404, 'NOT_FOUND');
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return apiError('Invalid JSON body', 400, 'INVALID_BODY');
  }

  const parsed = deleteLinkSchema.safeParse(body);
  if (!parsed.success) {
    const messages = parsed.error.issues.map((i) => i.message);
    return apiValidationError(messages);
  }

  const isOwner = await verifyLinkOwnership(parsed.data.id, profileId);
  if (!isOwner) {
    return apiError('Link not found', 404, 'NOT_FOUND');
  }

  const admin = createAdminClient();
  const { error } = await admin
    .from('links')
    .delete()
    .eq('id', parsed.data.id);

  if (error) {
    return apiError(error.message, 500, 'INTERNAL_ERROR');
  }

  return apiSuccess({ deleted: true });
}
