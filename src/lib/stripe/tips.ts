import { stripe } from '@/lib/stripe/client';

interface CreateTipCheckoutParams {
  profileId: string;
  profileTitle: string;
  amount: number;
  donorName?: string;
  donorMessage?: string;
  successUrl: string;
  cancelUrl: string;
}

interface TipCheckoutResult {
  url: string;
  sessionId: string;
}

export async function createTipCheckoutSession({
  profileId,
  profileTitle,
  amount,
  donorName,
  donorMessage,
  successUrl,
  cancelUrl,
}: CreateTipCheckoutParams): Promise<TipCheckoutResult> {
  const session = await stripe.checkout.sessions.create({
    mode: 'payment',
    line_items: [
      {
        price_data: {
          currency: 'usd',
          unit_amount: amount,
          product_data: {
            name: `Tip for ${profileTitle}`,
            description: donorMessage
              ? `From ${donorName ?? 'Anonymous'}: ${donorMessage}`
              : `From ${donorName ?? 'Anonymous'}`,
          },
        },
        quantity: 1,
      },
    ],
    metadata: {
      type: 'tip',
      profile_id: profileId,
      donor_name: donorName ?? '',
      donor_message: donorMessage ?? '',
    },
    success_url: successUrl,
    cancel_url: cancelUrl,
  });

  if (!session.url) {
    throw new Error('Failed to create Stripe Checkout session');
  }

  return { url: session.url, sessionId: session.id };
}
