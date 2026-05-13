'use client';

import { create } from 'zustand';
import type { HarvestStrategyKind } from '@/types/h2o/harvest';

interface H2OState {
  selectedPondId: string;
  selectedStrategy: HarvestStrategyKind;
  harvestPercent: number;
  customerPaymentDelay: number;
  feedPriceIncrease: number;
  setSelectedPondId: (id: string) => void;
  setSelectedStrategy: (k: HarvestStrategyKind) => void;
  setHarvestPercent: (n: number) => void;
  setCustomerPaymentDelay: (n: number) => void;
  setFeedPriceIncrease: (n: number) => void;
}

export const useH2OStore = create<H2OState>((set) => ({
  selectedPondId: 'pond-004',
  selectedStrategy: 'partial-60',
  harvestPercent: 60,
  customerPaymentDelay: 15,
  feedPriceIncrease: 0,
  setSelectedPondId: (id) => set({ selectedPondId: id }),
  setSelectedStrategy: (k) => set({ selectedStrategy: k }),
  setHarvestPercent: (n) => set({ harvestPercent: n }),
  setCustomerPaymentDelay: (n) => set({ customerPaymentDelay: n }),
  setFeedPriceIncrease: (n) => set({ feedPriceIncrease: n }),
}));
