'use server';

import { revalidatePath } from 'next/cache';
import { createClient } from '@/lib/supabase/server';
import { createUntypedClient } from '@/lib/supabase/db';
import { profileSchema } from '@/schemas/profile.schema';
import { checkSlugAvailability } from '@/actions/profile.actions';

interface ActionResult {
  success: boolean;
  error?: string;
}

interface StarterLink {
  title: string;
  url: string;
}

function isStarterLinkArray(value: unknown): value is StarterLink[] {
  if (!Array.isArray(value)) return false;
  return value.every(
    (item: unknown) =>
      typeof item === 'object' &&
      item !== null &&
      'title' in item &&
      'url' in item &&
      typeof (item as Record<string, unknown>).title === 'string' &&
      typeof (item as Record<string, unknown>).url === 'string'
  );
}

export async function completeOnboarding(formData: FormData): Promise<ActionResult> {
  const supabase = await createClient();
  const db = await createUntypedClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { success: false, error: 'Not authenticated' };
  }

  // Check if user already has a profile
  const { data: existingProfile } = await db
    .from('profiles')
    .select('id')
    .eq('user_id', user.id)
    .maybeSingle();

  if (existingProfile) {
    return { success: false, error: 'Profile already exists' };
  }

  const rawSlug = formData.get('slug');
  const rawTitle = formData.get('title');
  const rawBio = formData.get('bio');
  const rawAvatarUrl = formData.get('avatar_url');
  const rawLinks = formData.get('links');

  // Validate profile fields
  const parsed = profileSchema.safeParse({
    slug: rawSlug,
    title: rawTitle,
    bio: rawBio,
  });

  if (!parsed.success) {
    const firstIssue = parsed.error.issues[0];
    return {
      success: false,
      error: firstIssue?.message ?? 'Validation failed',
    };
  }

  // Check slug availability
  const slugCheck = await checkSlugAvailability(parsed.data.slug);
  if (!slugCheck.available) {
    return { success: false, error: 'This username is already taken' };
  }

  // Create the profile
  const profileInsert: Record<string, unknown> = {
    user_id: user.id,
    slug: parsed.data.slug,
    title: parsed.data.title,
    bio: parsed.data.bio,
    is_published: true,
  };

  if (typeof rawAvatarUrl === 'string' && rawAvatarUrl.length > 0) {
    profileInsert.avatar_url = rawAvatarUrl;
  }

  const { data: profile, error: profileError } = await db
    .from('profiles')
    .insert(profileInsert)
    .select('id, slug')
    .single();

  if (profileError || !profile) {
    return {
      success: false,
      error: profileError?.message ?? 'Failed to create profile',
    };
  }

  const profileRecord = profile as Record<string, unknown>;
  const profileId = profileRecord.id as string;
  const profileSlug = profileRecord.slug as string;

  // Create starter links if provided
  if (typeof rawLinks === 'string' && rawLinks.length > 0) {
    try {
      const parsedLinks: unknown = JSON.parse(rawLinks);
      if (isStarterLinkArray(parsedLinks)) {
        const validLinks = parsedLinks.filter(
          (l) => l.title.trim().length > 0 && l.url.trim().length > 0
        );

        for (let i = 0; i < validLinks.length; i++) {
          const link = validLinks[i];
          if (link) {
            await db.from('links').insert({
              profile_id: profileId,
              title: link.title.trim(),
              url: link.url.trim(),
              link_type: 'url',
              position: i,
              is_active: true,
            });
          }
        }
      }
    } catch {
      // Silently skip invalid links JSON — profile was already created successfully
    }
  }

  revalidatePath('/dashboard');
  revalidatePath('/links');
  revalidatePath(`/${profileSlug}`);

  return { success: true };
}
