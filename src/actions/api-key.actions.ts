'use server';

import { createClient } from '@/lib/supabase/server';
import { createUntypedClient } from '@/lib/supabase/db';
import { hashAPIKey } from '@/lib/api/auth';

interface ActionResult<T = undefined> {
  success: boolean;
  data?: T;
  error?: string;
}

interface APIKeyListItem {
  id: string;
  name: string;
  key_prefix: string;
  last_used_at: string | null;
  created_at: string;
  revoked_at: string | null;
}

/**
 * Generate a new API key. Only available to Business plan users.
 * Returns the raw key exactly ONCE - it is never stored.
 */
export async function generateAPIKey(
  name?: string
): Promise<ActionResult<{ rawKey: string; keyPrefix: string }>> {
  const supabase = await createClient();
  const db = await createUntypedClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { success: false, error: 'Not authenticated' };
  }

  // Check that user is on Business plan
  const { data: userRecord } = await db
    .from('users')
    .select('plan')
    .eq('id', user.id)
    .single();

  if (!userRecord) {
    return { success: false, error: 'User not found' };
  }

  const plan = (userRecord as Record<string, unknown>).plan as string;
  if (plan !== 'business') {
    return {
      success: false,
      error: 'API access requires a Business plan',
    };
  }

  // Generate a random key: lm_ prefix + two UUIDs concatenated (no hyphens)
  const part1 = crypto.randomUUID().replace(/-/g, '');
  const part2 = crypto.randomUUID().replace(/-/g, '');
  const rawKey = `lm_${part1}${part2}`;
  const keyPrefix = `lm_${part1.slice(0, 8)}`;

  const keyHash = await hashAPIKey(rawKey);

  const { error } = await db.from('api_keys').insert({
    user_id: user.id,
    key_hash: keyHash,
    key_prefix: keyPrefix,
    name: name || 'Default',
  });

  if (error) {
    return { success: false, error: error.message };
  }

  return { success: true, data: { rawKey, keyPrefix } };
}

/**
 * List all API keys for the authenticated user.
 * Never returns the key hash.
 */
export async function listAPIKeys(): Promise<ActionResult<APIKeyListItem[]>> {
  const supabase = await createClient();
  const db = await createUntypedClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { success: false, error: 'Not authenticated' };
  }

  const { data, error } = await db
    .from('api_keys')
    .select('id, name, key_prefix, last_used_at, created_at, revoked_at')
    .eq('user_id', user.id)
    .order('created_at', { ascending: false });

  if (error) {
    return { success: false, error: error.message };
  }

  return { success: true, data: (data ?? []) as APIKeyListItem[] };
}

/**
 * Revoke an API key. Sets revoked_at to now.
 */
export async function revokeAPIKey(keyId: string): Promise<ActionResult> {
  const supabase = await createClient();
  const db = await createUntypedClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { success: false, error: 'Not authenticated' };
  }

  // Verify ownership
  const { data: key } = await db
    .from('api_keys')
    .select('id, user_id')
    .eq('id', keyId)
    .single();

  if (!key) {
    return { success: false, error: 'API key not found' };
  }

  const keyRecord = key as Record<string, unknown>;
  if (keyRecord.user_id !== user.id) {
    return { success: false, error: 'Not authorized' };
  }

  const { error } = await db
    .from('api_keys')
    .update({ revoked_at: new Date().toISOString() })
    .eq('id', keyId);

  if (error) {
    return { success: false, error: error.message };
  }

  return { success: true };
}
