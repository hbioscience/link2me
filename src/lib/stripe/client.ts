import Stripe from 'stripe';

let _stripe: Stripe | null = null;

export const stripe: Stripe = new Proxy({} as Stripe, {
  get(_target, prop) {
    if (!_stripe) {
      _stripe = new Stripe(process.env.STRIPE_SECRET_KEY ?? '', {
        typescript: true,
      });
    }
    return Reflect.get(_stripe, prop);
  },
});
