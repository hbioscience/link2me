import { createAdminClient } from '@/lib/supabase/admin';

/**
 * Extract Bearer token from the Authorization header.
 */
export function extractAPIKey(request: Request): string | null {
  const header = request.headers.get('authorization');
  if (!header) return null;

  const parts = header.split(' ');
  if (parts.length !== 2 || parts[0] !== 'Bearer') return null;

  return parts[1] ?? null;
}

/**
 * Hash a raw API key using SHA-256.
 */
async function hashKey(key: string): Promise<string> {
  const encoder = new TextEncoder();
  const data = encoder.encode(key);
  const hashBuffer = await crypto.subtle.digest('SHA-256', data);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return hashArray.map((b) => b.toString(16).padStart(2, '0')).join('');
}

interface ValidatedKey {
  userId: string;
}

/**
 * Validate an API key: hash it, look up in api_keys, check not revoked,
 * update last_used_at, and return the userId.
 *
 * Throws an object with { status, message } on failure.
 */
export async function validateAPIKey(key: string): Promise<ValidatedKey> {
  const keyHash = await hashKey(key);
  const admin = createAdminClient();

  const { data, error } = await admin
    .from('api_keys')
    .select('id, user_id, revoked_at')
    .eq('key_hash', keyHash)
    .maybeSingle();

  if (error || !data) {
    throw { status: 401, message: 'Invalid API key' };
  }

  const record = data as Record<string, unknown>;

  if (record.revoked_at) {
    throw { status: 401, message: 'API key has been revoked' };
  }

  // Update last_used_at (fire and forget)
  admin
    .from('api_keys')
    .update({ last_used_at: new Date().toISOString() })
    .eq('id', record.id as string)
    .then(() => {
      // intentionally empty
    });

  return { userId: record.user_id as string };
}

/**
 * Hash a raw key for storage. Exported for use in api-key.actions.ts.
 */
export { hashKey as hashAPIKey };
