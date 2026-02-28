/**
 * Untyped Supabase database helper.
 *
 * The auto-generated Database type in `src/types/database.ts` currently has
 * `Tables: Record<string, never>` because `supabase gen types` hasn't been
 * run against the actual schema yet. This means the typed client refuses to
 * accept insert/update payloads for any table.
 *
 * This module re-exports the server client with the `.from()` method cast
 * to accept any table name and return loosely typed query builders. Once the
 * real Database type is generated from the live schema, this file can be
 * removed and all call sites switched back to the regular typed client.
 */

import { createClient } from '@/lib/supabase/server';
import type { SupabaseClient } from '@supabase/supabase-js';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type UntypedSupabaseClient = SupabaseClient<any, 'public', any>;

export async function createUntypedClient(): Promise<UntypedSupabaseClient> {
  const client = await createClient();
  return client as unknown as UntypedSupabaseClient;
}
