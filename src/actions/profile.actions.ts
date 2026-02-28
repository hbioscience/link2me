'use server';

import { revalidatePath } from 'next/cache';
import { createClient } from '@/lib/supabase/server';
import { createUntypedClient } from '@/lib/supabase/db';
import { profileSchema } from '@/schemas/profile.schema';
import type { Profile } from '@/types/profile';

interface ActionResult<T = undefined> {
  success: boolean;
  data?: T;
  error?: string;
}

export async function createProfile(formData: FormData): Promise<ActionResult<Profile>> {
  const supabase = await createClient();
  const db = await createUntypedClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { success: false, error: 'Not authenticated' };
  }

  const raw = {
    title: formData.get('title'),
    bio: formData.get('bio'),
    slug: formData.get('slug'),
  };

  const parsed = profileSchema.safeParse(raw);
  if (!parsed.success) {
    const firstIssue = parsed.error.issues[0];
    return {
      success: false,
      error: firstIssue?.message ?? 'Validation failed',
    };
  }

  // Check slug availability first
  const slugCheck = await checkSlugAvailability(parsed.data.slug);
  if (!slugCheck.available) {
    return { success: false, error: 'This username is already taken' };
  }

  const { data, error } = await db
    .from('profiles')
    .insert({
      user_id: user.id,
      title: parsed.data.title,
      bio: parsed.data.bio,
      slug: parsed.data.slug,
    })
    .select()
    .single();

  if (error) {
    return { success: false, error: error.message };
  }

  revalidatePath('/settings');
  revalidatePath('/links');
  revalidatePath(`/${parsed.data.slug}`);

  return { success: true, data: data as Profile };
}

export async function updateProfile(formData: FormData): Promise<ActionResult<Profile>> {
  const supabase = await createClient();
  const db = await createUntypedClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { success: false, error: 'Not authenticated' };
  }

  // Get existing profile to verify ownership
  const { data: existingProfile, error: fetchError } = await db
    .from('profiles')
    .select('*')
    .eq('user_id', user.id)
    .single();

  if (fetchError || !existingProfile) {
    return { success: false, error: 'Profile not found' };
  }

  const existing = existingProfile as Record<string, unknown>;

  // Build update object from provided fields
  const updates: Record<string, unknown> = {};

  const title = formData.get('title');
  const bio = formData.get('bio');
  const slug = formData.get('slug');
  const avatarUrl = formData.get('avatar_url');
  const isPublished = formData.get('is_published');
  const seoTitle = formData.get('seo_title');
  const seoDescription = formData.get('seo_description');

  if (typeof title === 'string') updates.title = title;
  if (typeof bio === 'string') updates.bio = bio;
  if (typeof avatarUrl === 'string') updates.avatar_url = avatarUrl;
  if (typeof seoTitle === 'string') updates.seo_title = seoTitle;
  if (typeof seoDescription === 'string') updates.seo_description = seoDescription;

  if (isPublished !== null && isPublished !== undefined) {
    updates.is_published = isPublished === 'true';
  }

  // If slug changed, validate it
  if (typeof slug === 'string' && slug !== existing.slug) {
    const parsed = profileSchema.shape.slug.safeParse(slug);
    if (!parsed.success) {
      const firstIssue = parsed.error.issues[0];
      return {
        success: false,
        error: firstIssue?.message ?? 'Invalid username',
      };
    }

    const slugCheck = await checkSlugAvailability(slug);
    if (!slugCheck.available) {
      return { success: false, error: 'This username is already taken' };
    }
    updates.slug = slug;
  }

  // Validate title and bio if provided
  if (updates.title !== undefined) {
    const titleParsed = profileSchema.shape.title.safeParse(updates.title);
    if (!titleParsed.success) {
      return { success: false, error: 'Title must be at most 100 characters' };
    }
  }

  if (updates.bio !== undefined) {
    const bioParsed = profileSchema.shape.bio.safeParse(updates.bio);
    if (!bioParsed.success) {
      return { success: false, error: 'Bio must be at most 500 characters' };
    }
  }

  updates.updated_at = new Date().toISOString();

  const { data, error } = await db
    .from('profiles')
    .update(updates)
    .eq('user_id', user.id)
    .select()
    .single();

  if (error) {
    return { success: false, error: error.message };
  }

  const profile = data as Profile;

  revalidatePath('/settings');
  revalidatePath('/links');
  revalidatePath(`/${profile.slug}`);

  return { success: true, data: profile };
}

export async function deleteProfile(profileId: string): Promise<ActionResult> {
  const supabase = await createClient();
  const db = await createUntypedClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { success: false, error: 'Not authenticated' };
  }

  // Verify ownership
  const { data: profile, error: fetchError } = await db
    .from('profiles')
    .select('id, user_id, slug')
    .eq('id', profileId)
    .single();

  if (fetchError || !profile) {
    return { success: false, error: 'Profile not found' };
  }

  const profileRecord = profile as Record<string, unknown>;
  if (profileRecord.user_id !== user.id) {
    return { success: false, error: 'Not authorized' };
  }

  // Delete associated links first
  await db.from('links').delete().eq('profile_id', profileId);

  const { error } = await db
    .from('profiles')
    .delete()
    .eq('id', profileId)
    .eq('user_id', user.id);

  if (error) {
    return { success: false, error: error.message };
  }

  revalidatePath('/settings');
  revalidatePath('/links');

  return { success: true };
}

interface SlugCheckResult {
  available: boolean;
  error?: string;
}

export async function checkSlugAvailability(slug: string): Promise<SlugCheckResult> {
  const db = await createUntypedClient();

  // Check reserved slugs
  const { data: reserved } = await db
    .from('reserved_slugs')
    .select('slug')
    .eq('slug', slug)
    .maybeSingle();

  if (reserved) {
    return { available: false };
  }

  // Check existing profiles
  const { data: existing } = await db
    .from('profiles')
    .select('slug')
    .eq('slug', slug)
    .maybeSingle();

  if (existing) {
    return { available: false };
  }

  return { available: true };
}
