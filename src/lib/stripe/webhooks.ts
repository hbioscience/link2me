import type Stripe from 'stripe';
import { createAdminClient } from '@/lib/supabase/admin';
import { STRIPE_PRICES } from '@/lib/stripe/prices';

/**
 * Safely extract Unix timestamp from a Stripe field that may be
 * a number, a Date-like object, or nested inside a response wrapper.
 */
function toUnixTimestamp(value: unknown): number {
  if (typeof value === 'number') return value;
  if (value instanceof Date) return Math.floor(value.getTime() / 1000);
  return Math.floor(Date.now() / 1000);
}

type PlanFromPrice = 'pro' | 'business' | null;

function getPlanFromPriceId(priceId: string): PlanFromPrice {
  if (
    priceId === STRIPE_PRICES.pro.monthly ||
    priceId === STRIPE_PRICES.pro.yearly
  ) {
    return 'pro';
  }
  if (
    priceId === STRIPE_PRICES.business.monthly ||
    priceId === STRIPE_PRICES.business.yearly
  ) {
    return 'business';
  }
  return null;
}

async function getUserIdFromCustomer(
  customerId: string
): Promise<string | null> {
  const admin = createAdminClient();

  const { data } = await admin
    .from('users')
    .select('id')
    .eq('stripe_customer_id', customerId)
    .single();

  if (!data) return null;
  const record = data as Record<string, unknown>;
  return (record.id as string) ?? null;
}

async function handleTipCheckoutCompleted(
  session: Stripe.Checkout.Session
): Promise<void> {
  const admin = createAdminClient();

  const sessionId = session.id;
  const profileId = session.metadata?.profile_id;

  if (!profileId) return;

  // Mark the tip as succeeded
  await admin
    .from('tips')
    .update({ status: 'succeeded' })
    .eq('stripe_checkout_session_id', sessionId);
}

async function handleCheckoutSessionCompleted(
  session: Stripe.Checkout.Session
): Promise<void> {
  // Handle tip checkouts separately
  if (session.metadata?.type === 'tip') {
    await handleTipCheckoutCompleted(session);
    return;
  }

  const admin = createAdminClient();

  const customerId =
    typeof session.customer === 'string'
      ? session.customer
      : session.customer?.id ?? null;

  if (!customerId) return;

  const subscriptionId =
    typeof session.subscription === 'string'
      ? session.subscription
      : session.subscription?.id ?? null;

  // Get user from metadata or customer lookup
  let userId = session.metadata?.supabase_user_id ?? null;
  if (!userId) {
    userId = await getUserIdFromCustomer(customerId);
  }
  if (!userId) return;

  // Determine plan from metadata or subscription
  let plan = session.metadata?.plan as string | null;

  if (!plan && subscriptionId) {
    // We need to import stripe here to fetch the subscription details
    const { stripe } = await import('@/lib/stripe/client');
    const sub = await stripe.subscriptions.retrieve(subscriptionId);
    const priceId = sub.items.data[0]?.price?.id;
    if (priceId) {
      plan = getPlanFromPriceId(priceId);
    }
  }

  if (!plan || (plan !== 'pro' && plan !== 'business')) {
    plan = 'pro'; // Default fallback
  }

  // Update user plan and ensure stripe_customer_id is set
  await admin
    .from('users')
    .update({
      plan,
      stripe_customer_id: customerId,
      updated_at: new Date().toISOString(),
    })
    .eq('id', userId);

  // Upsert subscription record
  if (subscriptionId) {
    const { stripe } = await import('@/lib/stripe/client');
    const sub = await stripe.subscriptions.retrieve(subscriptionId);

    await admin.from('subscriptions').upsert(
      {
        stripe_subscription_id: subscriptionId,
        user_id: userId,
        stripe_customer_id: customerId,
        status: sub.status,
        plan,
        price_id: sub.items.data[0]?.price?.id ?? '',
        current_period_start: new Date(
          toUnixTimestamp((sub as unknown as Record<string, unknown>).current_period_start) * 1000
        ).toISOString(),
        current_period_end: new Date(
          toUnixTimestamp((sub as unknown as Record<string, unknown>).current_period_end) * 1000
        ).toISOString(),
        cancel_at_period_end: sub.cancel_at_period_end,
        updated_at: new Date().toISOString(),
      },
      { onConflict: 'stripe_subscription_id' }
    );
  }
}

async function handleSubscriptionUpdated(
  subscription: Stripe.Subscription
): Promise<void> {
  const admin = createAdminClient();

  const customerId =
    typeof subscription.customer === 'string'
      ? subscription.customer
      : subscription.customer?.id ?? null;

  if (!customerId) return;

  const userId = await getUserIdFromCustomer(customerId);
  if (!userId) return;

  const priceId = subscription.items.data[0]?.price?.id;
  const plan = priceId ? getPlanFromPriceId(priceId) : null;

  const subRecord = subscription as unknown as Record<string, unknown>;

  // Update subscription record
  await admin
    .from('subscriptions')
    .upsert(
      {
        stripe_subscription_id: subscription.id,
        user_id: userId,
        stripe_customer_id: customerId,
        status: subscription.status,
        plan: plan ?? 'pro',
        price_id: priceId ?? '',
        current_period_start: new Date(
          toUnixTimestamp(subRecord.current_period_start) * 1000
        ).toISOString(),
        current_period_end: new Date(
          toUnixTimestamp(subRecord.current_period_end) * 1000
        ).toISOString(),
        cancel_at_period_end: subscription.cancel_at_period_end,
        updated_at: new Date().toISOString(),
      },
      { onConflict: 'stripe_subscription_id' }
    );

  // Update user plan if subscription is active
  if (
    subscription.status === 'active' ||
    subscription.status === 'trialing'
  ) {
    if (plan) {
      await admin
        .from('users')
        .update({
          plan,
          updated_at: new Date().toISOString(),
        })
        .eq('id', userId);
    }
  } else if (subscription.status === 'past_due') {
    // Keep the plan but the status will reflect in the subscription table
    // so we can show warnings to the user
  }
}

async function handleSubscriptionDeleted(
  subscription: Stripe.Subscription
): Promise<void> {
  const admin = createAdminClient();

  const customerId =
    typeof subscription.customer === 'string'
      ? subscription.customer
      : subscription.customer?.id ?? null;

  if (!customerId) return;

  const userId = await getUserIdFromCustomer(customerId);
  if (!userId) return;

  // Mark subscription as canceled
  await admin
    .from('subscriptions')
    .update({
      status: 'canceled',
      cancel_at_period_end: false,
      updated_at: new Date().toISOString(),
    })
    .eq('stripe_subscription_id', subscription.id);

  // Downgrade user to free
  await admin
    .from('users')
    .update({
      plan: 'free',
      updated_at: new Date().toISOString(),
    })
    .eq('id', userId);
}

async function handleInvoicePaymentFailed(
  invoice: Stripe.Invoice
): Promise<void> {
  const admin = createAdminClient();

  const invoiceRecord = invoice as unknown as Record<string, unknown>;
  const rawSubscription = invoiceRecord.subscription;
  const subscriptionId =
    typeof rawSubscription === 'string'
      ? rawSubscription
      : ((rawSubscription as Record<string, unknown> | null)?.id as string | undefined) ?? null;

  if (!subscriptionId) return;

  // Mark subscription as past_due
  await admin
    .from('subscriptions')
    .update({
      status: 'past_due',
      updated_at: new Date().toISOString(),
    })
    .eq('stripe_subscription_id', subscriptionId);
}

export async function handleWebhookEvent(
  event: Stripe.Event
): Promise<void> {
  switch (event.type) {
    case 'checkout.session.completed': {
      const session = event.data.object as Stripe.Checkout.Session;
      await handleCheckoutSessionCompleted(session);
      break;
    }
    case 'customer.subscription.updated': {
      const subscription = event.data.object as Stripe.Subscription;
      await handleSubscriptionUpdated(subscription);
      break;
    }
    case 'customer.subscription.deleted': {
      const subscription = event.data.object as Stripe.Subscription;
      await handleSubscriptionDeleted(subscription);
      break;
    }
    case 'invoice.payment_failed': {
      const invoice = event.data.object as Stripe.Invoice;
      await handleInvoicePaymentFailed(invoice);
      break;
    }
    default:
      // Unhandled event type — ignore silently
      break;
  }
}
