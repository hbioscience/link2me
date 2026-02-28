'use client';

import { useState, useTransition } from 'react';
import { format } from 'date-fns';
import { CreditCard, ExternalLink, Crown, AlertTriangle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { Modal } from '@/components/ui/modal';
import { useSubscription } from '@/hooks/use-subscription';
import {
  createCheckoutSession,
  createCustomerPortalSession,
} from '@/actions/subscription.actions';
import { useToast } from '@/components/ui/toast';
import { cn } from '@/lib/utils/cn';

const planConfig = {
  free: {
    label: 'Free',
    color: 'bg-gray-100 text-gray-700',
    description: '1 profile, 10 links, 7-day analytics',
  },
  pro: {
    label: 'Pro',
    color: 'bg-indigo-100 text-indigo-700',
    description: '5 profiles, unlimited links, 90-day analytics',
  },
  business: {
    label: 'Business',
    color: 'bg-amber-100 text-amber-700',
    description: '20 profiles, unlimited links, unlimited analytics',
  },
} as const;

export function SubscriptionSettings() {
  const { plan, status, currentPeriodEnd, cancelAtPeriodEnd, isLoading } =
    useSubscription();
  const { toast } = useToast();
  const [isPending, startTransition] = useTransition();
  const [showUpgradeModal, setShowUpgradeModal] = useState(false);
  const [selectedInterval, setSelectedInterval] = useState<
    'monthly' | 'yearly'
  >('monthly');

  function handleUpgrade(upgradePlan: 'pro' | 'business') {
    startTransition(async () => {
      const result = await createCheckoutSession(upgradePlan, selectedInterval);
      if (result.success && result.data) {
        window.location.href = result.data.url;
      } else {
        toast(result.error ?? 'Failed to start checkout', 'error');
      }
    });
  }

  function handleManageBilling() {
    startTransition(async () => {
      const result = await createCustomerPortalSession();
      if (result.success && result.data) {
        window.location.href = result.data.url;
      } else {
        toast(result.error ?? 'Failed to open billing portal', 'error');
      }
    });
  }

  if (isLoading) {
    return (
      <div className="rounded-lg border border-gray-200 bg-white p-6">
        <Skeleton className="mb-4 h-6 w-48" />
        <Skeleton className="mb-2 h-4 w-32" />
        <Skeleton className="mb-4 h-4 w-64" />
        <Skeleton className="h-10 w-36" />
      </div>
    );
  }

  const config = planConfig[plan];

  return (
    <>
      <div className="rounded-lg border border-gray-200 bg-white p-6">
        <div className="flex items-center gap-3">
          <CreditCard className="h-5 w-5 text-gray-400" />
          <h2 className="text-lg font-semibold text-gray-900">
            Subscription
          </h2>
        </div>

        <div className="mt-4 space-y-4">
          {/* Current Plan Badge */}
          <div className="flex items-center gap-3">
            <span className="text-sm font-medium text-gray-500">
              Current plan:
            </span>
            <span
              className={cn(
                'inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-sm font-medium',
                config.color
              )}
            >
              {plan !== 'free' && <Crown className="h-3.5 w-3.5" />}
              {config.label}
            </span>
          </div>

          {/* Plan description */}
          <p className="text-sm text-gray-500">{config.description}</p>

          {/* Status warning for past_due */}
          {status === 'past_due' && (
            <div className="flex items-start gap-2 rounded-lg border border-amber-200 bg-amber-50 p-3">
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
              <div>
                <p className="text-sm font-medium text-amber-800">
                  Payment past due
                </p>
                <p className="mt-0.5 text-xs text-amber-700">
                  Your last payment failed. Please update your payment method to
                  avoid losing access to premium features.
                </p>
              </div>
            </div>
          )}

          {/* Cancellation notice */}
          {cancelAtPeriodEnd && currentPeriodEnd && (
            <div className="flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 p-3">
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-red-600" />
              <div>
                <p className="text-sm font-medium text-red-800">
                  Subscription ending
                </p>
                <p className="mt-0.5 text-xs text-red-700">
                  Your subscription will end on{' '}
                  {format(new Date(currentPeriodEnd), 'MMMM d, yyyy')}. You can
                  resubscribe anytime.
                </p>
              </div>
            </div>
          )}

          {/* Billing info for paid plans */}
          {plan !== 'free' && currentPeriodEnd && !cancelAtPeriodEnd && (
            <p className="text-sm text-gray-500">
              Next billing date:{' '}
              <span className="font-medium text-gray-700">
                {format(new Date(currentPeriodEnd), 'MMMM d, yyyy')}
              </span>
            </p>
          )}

          {/* Actions */}
          <div className="flex flex-wrap gap-3 pt-2">
            {plan === 'free' ? (
              <Button
                variant="primary"
                size="md"
                onClick={() => setShowUpgradeModal(true)}
                isLoading={isPending}
              >
                <Crown className="mr-2 h-4 w-4" />
                Upgrade to Pro
              </Button>
            ) : (
              <>
                <Button
                  variant="outline"
                  size="md"
                  onClick={handleManageBilling}
                  isLoading={isPending}
                >
                  <ExternalLink className="mr-2 h-4 w-4" />
                  Manage Billing
                </Button>
                {plan === 'pro' && (
                  <Button
                    variant="secondary"
                    size="md"
                    onClick={() => setShowUpgradeModal(true)}
                    isLoading={isPending}
                  >
                    Upgrade to Business
                  </Button>
                )}
              </>
            )}
          </div>
        </div>
      </div>

      {/* Upgrade Modal */}
      <Modal
        isOpen={showUpgradeModal}
        onClose={() => setShowUpgradeModal(false)}
        title="Choose your plan"
      >
        <div className="space-y-4">
          {/* Interval Toggle */}
          <div className="flex items-center justify-center gap-2">
            <button
              className={cn(
                'rounded-lg px-4 py-2 text-sm font-medium transition-colors',
                selectedInterval === 'monthly'
                  ? 'bg-gray-900 text-white'
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              )}
              onClick={() => setSelectedInterval('monthly')}
            >
              Monthly
            </button>
            <button
              className={cn(
                'rounded-lg px-4 py-2 text-sm font-medium transition-colors',
                selectedInterval === 'yearly'
                  ? 'bg-gray-900 text-white'
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              )}
              onClick={() => setSelectedInterval('yearly')}
            >
              Yearly
              <span className="ml-1 text-xs text-emerald-600">Save 22%</span>
            </button>
          </div>

          {/* Plan options */}
          {plan !== 'pro' && (
            <div className="rounded-lg border border-indigo-200 bg-indigo-50/50 p-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-semibold text-gray-900">Pro</h3>
                  <p className="text-sm text-gray-500">
                    {selectedInterval === 'monthly'
                      ? '$9/month'
                      : '$7/month (billed annually)'}
                  </p>
                </div>
                <Button
                  variant="primary"
                  size="sm"
                  onClick={() => handleUpgrade('pro')}
                  isLoading={isPending}
                >
                  Upgrade
                </Button>
              </div>
            </div>
          )}

          <div className="rounded-lg border border-amber-200 bg-amber-50/50 p-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-semibold text-gray-900">Business</h3>
                <p className="text-sm text-gray-500">
                  {selectedInterval === 'monthly'
                    ? '$29/month'
                    : '$24/month (billed annually)'}
                </p>
              </div>
              <Button
                variant="primary"
                size="sm"
                onClick={() => handleUpgrade('business')}
                isLoading={isPending}
              >
                Upgrade
              </Button>
            </div>
          </div>
        </div>
      </Modal>
    </>
  );
}
