import { z } from 'zod/v4';

const envSchema = z.object({
  // Supabase
  NEXT_PUBLIC_SUPABASE_URL: z.url(),
  NEXT_PUBLIC_SUPABASE_ANON_KEY: z.string().min(1),
  SUPABASE_SERVICE_ROLE_KEY: z.string().min(1),

  // Stripe
  STRIPE_SECRET_KEY: z.string().startsWith('sk_'),
  STRIPE_WEBHOOK_SECRET: z.string().startsWith('whsec_'),
  NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY: z.string().startsWith('pk_'),
  STRIPE_PRO_MONTHLY_PRICE_ID: z.string().startsWith('price_'),
  STRIPE_PRO_YEARLY_PRICE_ID: z.string().startsWith('price_'),
  STRIPE_BUSINESS_MONTHLY_PRICE_ID: z.string().startsWith('price_'),
  STRIPE_BUSINESS_YEARLY_PRICE_ID: z.string().startsWith('price_'),

  // App
  NEXT_PUBLIC_APP_URL: z.url(),

  // Sentry (optional)
  SENTRY_DSN: z.string().optional(),
  NEXT_PUBLIC_SENTRY_DSN: z.string().optional(),
});

export type Env = z.infer<typeof envSchema>;

function validateEnv(): Env {
  const result = envSchema.safeParse(process.env);

  if (!result.success) {
    console.error('Invalid environment variables:');
    console.error(JSON.stringify(result.error.issues, null, 2));
    throw new Error('Invalid environment variables. Check server logs.');
  }

  return result.data;
}

export const env = validateEnv();
