'use client';

import { useCallback, useEffect, useState } from 'react';
import {
  getSubscriptionStatus,
  type SubscriptionStatus,
} from '@/actions/subscription.actions';
import type { PlanType } from '@/lib/utils/constants';

interface UseSubscriptionReturn {
  plan: PlanType;
  status: SubscriptionStatus['status'];
  currentPeriodEnd: string | null;
  cancelAtPeriodEnd: boolean;
  isLoading: boolean;
  error: string | null;
  refetch: () => Promise<void>;
}

export function useSubscription(): UseSubscriptionReturn {
  const [data, setData] = useState<SubscriptionStatus | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchStatus = useCallback(async () => {
    try {
      setIsLoading(true);
      setError(null);
      const result = await getSubscriptionStatus();
      if (result.success && result.data) {
        setData(result.data);
      } else {
        setError(result.error ?? 'Failed to fetch subscription status');
      }
    } catch {
      setError('An unexpected error occurred');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void fetchStatus();
  }, [fetchStatus]);

  // Re-fetch on window focus
  useEffect(() => {
    function handleFocus() {
      void fetchStatus();
    }

    window.addEventListener('focus', handleFocus);
    return () => window.removeEventListener('focus', handleFocus);
  }, [fetchStatus]);

  return {
    plan: data?.plan ?? 'free',
    status: data?.status ?? 'none',
    currentPeriodEnd: data?.currentPeriodEnd ?? null,
    cancelAtPeriodEnd: data?.cancelAtPeriodEnd ?? false,
    isLoading,
    error,
    refetch: fetchStatus,
  };
}
