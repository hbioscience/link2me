'use server';

import { revalidatePath } from 'next/cache';
import { createClient } from '@/lib/supabase/server';
import { createUntypedClient } from '@/lib/supabase/db';
import { linkSchema } from '@/schemas/link.schema';
import { PLAN_LIMITS } from '@/lib/utils/constants';
import type { Link } from '@/types/link';

interface ActionResult<T = undefined> {
  success: boolean;
  data?: T;
  error?: string;
}

async function getAuthenticatedUserProfile() {
  const supabase = await createClient();
  const db = await createUntypedClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { user: null, profile: null, db };
  }

  const { data: profile } = await db
    .from('profiles')
    .select('id, slug, user_id')
    .eq('user_id', user.id)
    .single();

  return {
    user,
    profile: profile as { id: string; slug: string; user_id: string } | null,
    db,
  };
}

async function verifyLinkOwnership(
  linkId: string,
  userId: string
) {
  const db = await createUntypedClient();

  const { data: link } = await db
    .from('links')
    .select('*')
    .eq('id', linkId)
    .single();

  if (!link) return null;

  const linkRecord = link as Record<string, unknown>;
  const profileId = linkRecord.profile_id as string;

  // Verify that the profile belongs to the user
  const { data: profile } = await db
    .from('profiles')
    .select('user_id')
    .eq('id', profileId)
    .single();

  if (!profile) return null;

  const profileRecord = profile as Record<string, unknown>;
  if (profileRecord.user_id !== userId) return null;

  return link as Link;
}

export async function createLink(formData: FormData): Promise<ActionResult<Link>> {
  const { user, profile, db } = await getAuthenticatedUserProfile();

  if (!user || !profile) {
    return { success: false, error: 'Not authenticated or no profile found' };
  }

  const raw = {
    title: formData.get('title'),
    url: formData.get('url') || undefined,
    link_type: formData.get('link_type'),
    icon: formData.get('icon') || undefined,
  };

  const parsed = linkSchema.safeParse(raw);
  if (!parsed.success) {
    const firstIssue = parsed.error.issues[0];
    return {
      success: false,
      error: firstIssue?.message ?? 'Validation failed',
    };
  }

  // Check link count against plan limit
  const { data: existingLinks } = await db
    .from('links')
    .select('id')
    .eq('profile_id', profile.id);

  const currentCount = Array.isArray(existingLinks) ? existingLinks.length : 0;

  // Default to free plan limits
  const maxLinks = PLAN_LIMITS.free.maxLinksPerProfile;
  if (currentCount >= maxLinks) {
    return {
      success: false,
      error: `You've reached the maximum of ${maxLinks} links. Upgrade to Pro for unlimited links.`,
    };
  }

  // Get max position for ordering
  const { data: lastLink } = await db
    .from('links')
    .select('position')
    .eq('profile_id', profile.id)
    .order('position', { ascending: false })
    .limit(1)
    .maybeSingle();

  const nextPosition = lastLink
    ? ((lastLink as Record<string, unknown>).position as number) + 1
    : 0;

  const { data, error } = await db
    .from('links')
    .insert({
      profile_id: profile.id,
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
    return { success: false, error: error.message };
  }

  revalidatePath('/links');
  revalidatePath(`/${profile.slug}`);

  return { success: true, data: data as Link };
}

export async function updateLink(formData: FormData): Promise<ActionResult<Link>> {
  const { user, db } = await getAuthenticatedUserProfile();

  if (!user) {
    return { success: false, error: 'Not authenticated' };
  }

  const linkId = formData.get('id');
  if (typeof linkId !== 'string') {
    return { success: false, error: 'Link ID is required' };
  }

  const existingLink = await verifyLinkOwnership(linkId, user.id);
  if (!existingLink) {
    return { success: false, error: 'Link not found or not authorized' };
  }

  const raw = {
    title: formData.get('title'),
    url: formData.get('url') || undefined,
    link_type: formData.get('link_type'),
    icon: formData.get('icon') || undefined,
  };

  const parsed = linkSchema.safeParse(raw);
  if (!parsed.success) {
    const firstIssue = parsed.error.issues[0];
    return {
      success: false,
      error: firstIssue?.message ?? 'Validation failed',
    };
  }

  const { data, error } = await db
    .from('links')
    .update({
      title: parsed.data.title,
      url: parsed.data.url ?? null,
      link_type: parsed.data.link_type,
      icon: parsed.data.icon ?? null,
      updated_at: new Date().toISOString(),
    })
    .eq('id', linkId)
    .select()
    .single();

  if (error) {
    return { success: false, error: error.message };
  }

  revalidatePath('/links');

  // Get profile slug for revalidation
  const { data: profileData } = await db
    .from('profiles')
    .select('slug')
    .eq('id', existingLink.profile_id)
    .single();

  if (profileData) {
    revalidatePath(`/${(profileData as Record<string, unknown>).slug}`);
  }

  return { success: true, data: data as Link };
}

export async function deleteLink(linkId: string): Promise<ActionResult> {
  const { user, db } = await getAuthenticatedUserProfile();

  if (!user) {
    return { success: false, error: 'Not authenticated' };
  }

  const existingLink = await verifyLinkOwnership(linkId, user.id);
  if (!existingLink) {
    return { success: false, error: 'Link not found or not authorized' };
  }

  const { error } = await db
    .from('links')
    .delete()
    .eq('id', linkId);

  if (error) {
    return { success: false, error: error.message };
  }

  // Re-order remaining links to fill the gap
  const { data: remainingLinks } = await db
    .from('links')
    .select('id, position')
    .eq('profile_id', existingLink.profile_id)
    .order('position', { ascending: true });

  if (Array.isArray(remainingLinks) && remainingLinks.length > 0) {
    for (let i = 0; i < remainingLinks.length; i++) {
      const link = remainingLinks[i] as Record<string, unknown>;
      if (link.position !== i) {
        await db
          .from('links')
          .update({ position: i })
          .eq('id', link.id as string);
      }
    }
  }

  revalidatePath('/links');

  const { data: profileData } = await db
    .from('profiles')
    .select('slug')
    .eq('id', existingLink.profile_id)
    .single();

  if (profileData) {
    revalidatePath(`/${(profileData as Record<string, unknown>).slug}`);
  }

  return { success: true };
}

export async function reorderLinks(
  profileId: string,
  orderedIds: string[]
): Promise<ActionResult> {
  const { user, db } = await getAuthenticatedUserProfile();

  if (!user) {
    return { success: false, error: 'Not authenticated' };
  }

  // Verify profile ownership
  const { data: profile } = await db
    .from('profiles')
    .select('user_id, slug')
    .eq('id', profileId)
    .single();

  if (!profile) {
    return { success: false, error: 'Profile not found' };
  }

  const profileRecord = profile as Record<string, unknown>;
  if (profileRecord.user_id !== user.id) {
    return { success: false, error: 'Not authorized' };
  }

  // Update positions for each link
  for (let i = 0; i < orderedIds.length; i++) {
    const linkId = orderedIds[i];
    if (linkId) {
      await db
        .from('links')
        .update({ position: i, updated_at: new Date().toISOString() })
        .eq('id', linkId)
        .eq('profile_id', profileId);
    }
  }

  revalidatePath('/links');
  revalidatePath(`/${profileRecord.slug}`);

  return { success: true };
}

export async function toggleLink(linkId: string): Promise<ActionResult<Link>> {
  const { user, db } = await getAuthenticatedUserProfile();

  if (!user) {
    return { success: false, error: 'Not authenticated' };
  }

  const existingLink = await verifyLinkOwnership(linkId, user.id);
  if (!existingLink) {
    return { success: false, error: 'Link not found or not authorized' };
  }

  const { data, error } = await db
    .from('links')
    .update({
      is_active: !existingLink.is_active,
      updated_at: new Date().toISOString(),
    })
    .eq('id', linkId)
    .select()
    .single();

  if (error) {
    return { success: false, error: error.message };
  }

  revalidatePath('/links');

  const { data: profileData } = await db
    .from('profiles')
    .select('slug')
    .eq('id', existingLink.profile_id)
    .single();

  if (profileData) {
    revalidatePath(`/${(profileData as Record<string, unknown>).slug}`);
  }

  return { success: true, data: data as Link };
}
