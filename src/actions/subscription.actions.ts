'use server';

import { revalidatePath } from 'next/cache';
import { createClient } from '@/lib/supabase/server';
import { createUntypedClient } from '@/lib/supabase/db';
import { stripe } from '@/lib/stripe/client';
import { STRIPE_PRICES } from '@/lib/stripe/prices';
import type { PlanType } from '@/lib/utils/constants';

interface ActionResult<T = undefined> {
  success: boolean;
  data?: T;
  error?: string;
}

export interface SubscriptionStatus {
  plan: PlanType;
  status: 'active' | 'past_due' | 'canceled' | 'trialing' | 'none';
  currentPeriodEnd: string | null;
  cancelAtPeriodEnd: boolean;
  stripeCustomerId: string | null;
}

type BillingInterval = 'monthly' | 'yearly';
type PaidPlan = 'pro' | 'business';

function isValidPriceId(priceId: string): boolean {
  const validPriceIds = [
    STRIPE_PRICES.pro.monthly,
    STRIPE_PRICES.pro.yearly,
    STRIPE_PRICES.business.monthly,
    STRIPE_PRICES.business.yearly,
  ];
  return validPriceIds.includes(priceId);
}

export async function createCheckoutSession(
  plan: PaidPlan,
  interval: BillingInterval
): Promise<ActionResult<{ url: string }>> {
  const supabase = await createClient();
  const db = await createUntypedClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { success: false, error: 'Not authenticated' };
  }

  const priceId = STRIPE_PRICES[plan]?.[interval];
  if (!priceId || !isValidPriceId(priceId)) {
    return { success: false, error: 'Invalid plan or interval' };
  }

  // Find or create Stripe customer
  const { data: userData, error: userError } = await db
    .from('users')
    .select('stripe_customer_id, email')
    .eq('id', user.id)
    .single();

  if (userError || !userData) {
    return { success: false, error: 'User not found' };
  }

  const userRecord = userData as Record<string, unknown>;
  let stripeCustomerId = userRecord.stripe_customer_id as string | null;

  if (!stripeCustomerId) {
    const customer = await stripe.customers.create({
      email: (userRecord.email as string) ?? user.email ?? '',
      metadata: { supabase_user_id: user.id },
    });

    stripeCustomerId = customer.id;

    await db
      .from('users')
      .update({ stripe_customer_id: stripeCustomerId })
      .eq('id', user.id);
  }

  const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? 'http://localhost:3000';

  const session = await stripe.checkout.sessions.create({
    customer: stripeCustomerId,
    mode: 'subscription',
    line_items: [{ price: priceId, quantity: 1 }],
    success_url: `${appUrl}/settings?checkout=success`,
    cancel_url: `${appUrl}/pricing?checkout=canceled`,
    metadata: {
      supabase_user_id: user.id,
      plan,
      interval,
    },
    subscription_data: {
      metadata: {
        supabase_user_id: user.id,
        plan,
      },
    },
  });

  if (!session.url) {
    return { success: false, error: 'Failed to create checkout session' };
  }

  return { success: true, data: { url: session.url } };
}

export async function createCustomerPortalSession(): Promise<
  ActionResult<{ url: string }>
> {
  const supabase = await createClient();
  const db = await createUntypedClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { success: false, error: 'Not authenticated' };
  }

  const { data: userData, error: userError } = await db
    .from('users')
    .select('stripe_customer_id')
    .eq('id', user.id)
    .single();

  if (userError || !userData) {
    return { success: false, error: 'User not found' };
  }

  const userRecord = userData as Record<string, unknown>;
  const stripeCustomerId = userRecord.stripe_customer_id as string | null;

  if (!stripeCustomerId) {
    return { success: false, error: 'No billing account found' };
  }

  const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? 'http://localhost:3000';

  const portalSession = await stripe.billingPortal.sessions.create({
    customer: stripeCustomerId,
    return_url: `${appUrl}/settings`,
  });

  return { success: true, data: { url: portalSession.url } };
}

export async function getSubscriptionStatus(): Promise<
  ActionResult<SubscriptionStatus>
> {
  const supabase = await createClient();
  const db = await createUntypedClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { success: false, error: 'Not authenticated' };
  }

  // Get user's plan and Stripe customer info
  const { data: userData, error: userError } = await db
    .from('users')
    .select('plan, stripe_customer_id')
    .eq('id', user.id)
    .single();

  if (userError || !userData) {
    return { success: false, error: 'User not found' };
  }

  const userRecord = userData as Record<string, unknown>;

  // Get active subscription if exists
  const { data: subscription } = await db
    .from('subscriptions')
    .select('*')
    .eq('user_id', user.id)
    .in('status', ['active', 'past_due', 'trialing'])
    .order('created_at', { ascending: false })
    .limit(1)
    .maybeSingle();

  const subRecord = subscription as Record<string, unknown> | null;

  const status: SubscriptionStatus = {
    plan: (userRecord.plan as PlanType) ?? 'free',
    status: subRecord
      ? (subRecord.status as SubscriptionStatus['status'])
      : 'none',
    currentPeriodEnd: subRecord
      ? (subRecord.current_period_end as string | null)
      : null,
    cancelAtPeriodEnd: subRecord
      ? (subRecord.cancel_at_period_end as boolean) ?? false
      : false,
    stripeCustomerId:
      (userRecord.stripe_customer_id as string | null) ?? null,
  };

  revalidatePath('/settings');

  return { success: true, data: status };
}
