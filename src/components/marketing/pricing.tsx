'use client';

import { useState, useTransition } from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { Check, X, Crown } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils/cn';
import { variants, springs } from '@/lib/motion';
import { createCheckoutSession } from '@/actions/subscription.actions';

interface PricingFeature {
  name: string;
  free: boolean;
  pro: boolean;
  business: boolean;
}

const features: PricingFeature[] = [
  { name: 'Custom links', free: true, pro: true, business: true },
  { name: 'Basic themes (20+)', free: true, pro: true, business: true },
  { name: 'Basic analytics (7 days)', free: true, pro: true, business: true },
  { name: 'Mobile-optimized pages', free: true, pro: true, business: true },
  { name: 'Premium themes (200+)', free: false, pro: true, business: true },
  {
    name: 'Advanced analytics (90+ days)',
    free: false,
    pro: true,
    business: true,
  },
  { name: 'Custom domain', free: false, pro: true, business: true },
  { name: 'Priority animations', free: false, pro: true, business: true },
  { name: 'SEO optimization', free: false, pro: true, business: true },
  { name: 'Remove branding', free: false, pro: true, business: true },
  { name: 'Team collaboration', free: false, pro: false, business: true },
  { name: 'API access', free: false, pro: false, business: true },
  { name: 'White-label', free: false, pro: false, business: true },
  { name: 'Priority support', free: false, pro: false, business: true },
];

interface PricingProps {
  showTitle?: boolean;
}

export function Pricing({ showTitle = true }: PricingProps) {
  const [isYearly, setIsYearly] = useState(false);
  const [isPending, startTransition] = useTransition();
  const [loadingPlan, setLoadingPlan] = useState<string | null>(null);

  function handleCheckout(plan: 'pro' | 'business') {
    setLoadingPlan(plan);
    startTransition(async () => {
      const interval = isYearly ? 'yearly' : 'monthly';
      const result = await createCheckoutSession(plan, interval);
      if (result.success && result.data) {
        window.location.href = result.data.url;
      } else {
        // If not authenticated, redirect to signup
        window.location.href = '/signup';
      }
      setLoadingPlan(null);
    });
  }

  const plans = [
    {
      name: 'Free',
      description: 'Perfect for getting started',
      monthlyPrice: 0,
      yearlyPrice: 0,
      highlighted: false,
      cta: 'Get Started',
      ctaHref: '/signup',
      features: features.filter((f) => f.free),
      allFeatures: features,
      tierKey: 'free' as const,
    },
    {
      name: 'Pro',
      description: 'For creators who want more',
      monthlyPrice: 9,
      yearlyPrice: 7,
      highlighted: true,
      cta: 'Upgrade to Pro',
      ctaHref: null,
      features: features.filter((f) => f.pro),
      allFeatures: features,
      tierKey: 'pro' as const,
    },
    {
      name: 'Business',
      description: 'For teams and brands',
      monthlyPrice: 29,
      yearlyPrice: 24,
      highlighted: false,
      cta: 'Upgrade to Business',
      ctaHref: null,
      features: features.filter((f) => f.business),
      allFeatures: features,
      tierKey: 'business' as const,
    },
  ];

  return (
    <section className="py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {showTitle && (
          <motion.div
            className="text-center"
            initial="initial"
            whileInView="animate"
            viewport={{ once: true, margin: '-100px' }}
            variants={variants.fadeUp}
            transition={springs.smooth}
          >
            <h2 className="font-display text-3xl font-bold tracking-tight text-gray-900 sm:text-4xl">
              Simple, transparent pricing
            </h2>
            <p className="mx-auto mt-4 max-w-2xl text-lg text-gray-500">
              Start free, upgrade when you need more. No hidden fees, cancel
              anytime.
            </p>
          </motion.div>
        )}

        {/* Interval Toggle */}
        <motion.div
          className="mt-10 flex items-center justify-center gap-3"
          initial="initial"
          whileInView="animate"
          viewport={{ once: true }}
          variants={variants.fadeUp}
          transition={{ ...springs.smooth, delay: 0.1 }}
        >
          <span
            className={cn(
              'text-sm font-medium transition-colors',
              !isYearly ? 'text-gray-900' : 'text-gray-400'
            )}
          >
            Monthly
          </span>
          <button
            onClick={() => setIsYearly(!isYearly)}
            className={cn(
              'relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gray-900 focus-visible:ring-offset-2',
              isYearly ? 'bg-gray-900' : 'bg-gray-200'
            )}
            role="switch"
            aria-checked={isYearly}
            aria-label="Toggle yearly billing"
          >
            <span
              className={cn(
                'pointer-events-none inline-block h-5 w-5 rounded-full bg-white shadow-lg ring-0 transition-transform duration-200 ease-in-out',
                isYearly ? 'translate-x-5' : 'translate-x-0'
              )}
            />
          </button>
          <span
            className={cn(
              'text-sm font-medium transition-colors',
              isYearly ? 'text-gray-900' : 'text-gray-400'
            )}
          >
            Yearly
          </span>
          {isYearly && (
            <motion.span
              className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-medium text-emerald-700"
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={springs.snappy}
            >
              Save 22%
            </motion.span>
          )}
        </motion.div>

        {/* Pricing Cards */}
        <motion.div
          className="mt-12 grid gap-8 lg:grid-cols-3"
          initial="initial"
          whileInView="animate"
          viewport={{ once: true, margin: '-50px' }}
          variants={{
            animate: { transition: { staggerChildren: 0.1 } },
          }}
        >
          {plans.map((plan) => {
            const price = isYearly ? plan.yearlyPrice : plan.monthlyPrice;
            const isCurrentlyLoading =
              isPending && loadingPlan === plan.tierKey;

            return (
              <motion.div
                key={plan.name}
                className={cn(
                  'relative flex flex-col rounded-2xl border p-8',
                  plan.highlighted
                    ? 'border-gray-900 shadow-xl shadow-gray-900/10'
                    : 'border-gray-200'
                )}
                variants={variants.staggerChild}
                transition={springs.smooth}
              >
                {plan.highlighted && (
                  <div className="absolute -top-4 left-1/2 -translate-x-1/2">
                    <span className="inline-flex items-center gap-1 rounded-full bg-gray-900 px-4 py-1 text-sm font-medium text-white">
                      <Crown className="h-3.5 w-3.5" />
                      Most Popular
                    </span>
                  </div>
                )}

                <div className="mb-6">
                  <h3 className="text-lg font-semibold text-gray-900">
                    {plan.name}
                  </h3>
                  <p className="mt-1 text-sm text-gray-500">
                    {plan.description}
                  </p>
                </div>

                <div className="mb-6">
                  <div className="flex items-baseline">
                    <span className="text-4xl font-bold tracking-tight text-gray-900">
                      ${price}
                    </span>
                    {price > 0 && (
                      <span className="ml-1 text-sm text-gray-500">/month</span>
                    )}
                  </div>
                  {price > 0 && isYearly && (
                    <p className="mt-1 text-xs text-gray-400">
                      Billed annually (${price * 12}/year)
                    </p>
                  )}
                </div>

                {plan.tierKey === 'free' ? (
                  <Link href={plan.ctaHref ?? '/signup'}>
                    <Button
                      variant="outline"
                      size="lg"
                      className="w-full"
                    >
                      {plan.cta}
                    </Button>
                  </Link>
                ) : (
                  <Button
                    variant={plan.highlighted ? 'primary' : 'outline'}
                    size="lg"
                    className="w-full"
                    onClick={() =>
                      handleCheckout(plan.tierKey as 'pro' | 'business')
                    }
                    isLoading={isCurrentlyLoading}
                  >
                    {plan.cta}
                  </Button>
                )}

                <div className="mt-8 space-y-3">
                  {plan.allFeatures.map((feature) => {
                    const included =
                      plan.tierKey === 'free'
                        ? feature.free
                        : plan.tierKey === 'pro'
                          ? feature.pro
                          : feature.business;
                    return (
                      <div
                        key={feature.name}
                        className="flex items-center gap-3"
                      >
                        {included ? (
                          <Check className="h-4 w-4 shrink-0 text-emerald-500" />
                        ) : (
                          <X className="h-4 w-4 shrink-0 text-gray-300" />
                        )}
                        <span
                          className={cn(
                            'text-sm',
                            included ? 'text-gray-700' : 'text-gray-400'
                          )}
                        >
                          {feature.name}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </motion.div>
            );
          })}
        </motion.div>
      </div>
    </section>
  );
}
