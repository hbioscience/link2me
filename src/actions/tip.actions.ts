'use server';

import { createClient } from '@/lib/supabase/server';
import { createUntypedClient } from '@/lib/supabase/db';
import { createAdminClient } from '@/lib/supabase/admin';
import { createTipCheckoutSession } from '@/lib/stripe/tips';
import { tipSchema } from '@/schemas/tip.schema';

interface ActionResult<T = undefined> {
  success: boolean;
  data?: T;
  error?: string;
}

export async function createTip(
  profileId: string,
  amount: number,
  donorName?: string,
  donorMessage?: string
): Promise<ActionResult<{ url: string }>> {
  // Validate input
  const parsed = tipSchema.safeParse({ amount, donorName, donorMessage });
  if (!parsed.success) {
    return { success: false, error: parsed.error.issues[0]?.message ?? 'Invalid input' };
  }

  const admin = createAdminClient();

  // Look up the profile to get the title and verify it exists
  const { data: profile, error: profileError } = await admin
    .from('profiles')
    .select('id, title, slug')
    .eq('id', profileId)
    .single();

  if (profileError || !profile) {
    return { success: false, error: 'Profile not found' };
  }

  const profileRecord = profile as Record<string, unknown>;
  const profileTitle = profileRecord.title as string;
  const profileSlug = profileRecord.slug as string;

  const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? 'http://localhost:3000';

  try {
    // Create Stripe Checkout session
    const { url, sessionId } = await createTipCheckoutSession({
      profileId,
      profileTitle,
      amount: parsed.data.amount,
      donorName: parsed.data.donorName,
      donorMessage: parsed.data.donorMessage,
      successUrl: `${appUrl}/${profileSlug}?tip=success`,
      cancelUrl: `${appUrl}/${profileSlug}?tip=canceled`,
    });

    // Insert pending tip record
    await admin.from('tips').insert({
      profile_id: profileId,
      amount: parsed.data.amount,
      currency: 'usd',
      donor_name: parsed.data.donorName ?? null,
      donor_message: parsed.data.donorMessage ?? null,
      stripe_checkout_session_id: sessionId,
      status: 'pending',
    });

    return { success: true, data: { url } };
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Failed to create tip session';
    console.error('createTip error:', message);
    return { success: false, error: 'Failed to process tip. Please try again.' };
  }
}

export interface TipRecord {
  id: string;
  amount: number;
  currency: string;
  donorName: string | null;
  donorMessage: string | null;
  status: string;
  createdAt: string;
}

export async function getTips(profileId: string): Promise<ActionResult<TipRecord[]>> {
  const supabase = await createClient();
  const db = await createUntypedClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { success: false, error: 'Not authenticated' };
  }

  // Verify user owns this profile
  const { data: profile } = await db
    .from('profiles')
    .select('id')
    .eq('id', profileId)
    .eq('user_id', user.id)
    .single();

  if (!profile) {
    return { success: false, error: 'Profile not found' };
  }

  const { data: tips, error } = await db
    .from('tips')
    .select('id, amount, currency, donor_name, donor_message, status, created_at')
    .eq('profile_id', profileId)
    .eq('status', 'succeeded')
    .order('created_at', { ascending: false });

  if (error) {
    return { success: false, error: 'Failed to fetch tips' };
  }

  const tipList = (tips as Array<Record<string, unknown>> | null) ?? [];

  const mapped: TipRecord[] = tipList.map((t) => ({
    id: t.id as string,
    amount: t.amount as number,
    currency: t.currency as string,
    donorName: (t.donor_name as string | null) ?? null,
    donorMessage: (t.donor_message as string | null) ?? null,
    status: t.status as string,
    createdAt: t.created_at as string,
  }));

  return { success: true, data: mapped };
}

export interface TipStats {
  totalAmount: number;
  totalCount: number;
  averageAmount: number;
}

export async function getTipStats(profileId: string): Promise<ActionResult<TipStats>> {
  const supabase = await createClient();
  const db = await createUntypedClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { success: false, error: 'Not authenticated' };
  }

  // Verify user owns this profile
  const { data: profile } = await db
    .from('profiles')
    .select('id')
    .eq('id', profileId)
    .eq('user_id', user.id)
    .single();

  if (!profile) {
    return { success: false, error: 'Profile not found' };
  }

  const { data: tips } = await db
    .from('tips')
    .select('amount')
    .eq('profile_id', profileId)
    .eq('status', 'succeeded');

  const tipList = (tips as Array<Record<string, unknown>> | null) ?? [];

  const totalAmount = tipList.reduce((sum, t) => sum + (t.amount as number), 0);
  const totalCount = tipList.length;
  const averageAmount = totalCount > 0 ? Math.round(totalAmount / totalCount) : 0;

  return {
    success: true,
    data: { totalAmount, totalCount, averageAmount },
  };
}
