export type HarvestStrategyKind =
  | 'full-100'
  | 'partial-70'
  | 'partial-60'
  | 'partial-50'
  | 'wait-7d'
  | 'transfer-40'
  | 'emergency'
  | 'size-selective'
  | 'split-buyer';

export type RiskLevel = 'low' | 'medium' | 'high' | 'critical';

export interface HarvestStrategyOption {
  id: string;
  kind: HarvestStrategyKind;
  labelTh: string;
  labelEn: string;
  description: string;
  cashIn: number;
  realizedProfit: number;
  remainingBiologicalValue: number;
  remainingUpside: number;
  creditImpact: number; // positive = helps pay creditors
  riskLevel: RiskLevel;
  recommendationScore: number; // 0..100
  recommendedAction: string;
  isRecommended: boolean;
  pros: string[];
  cons: string[];
}

export interface HarvestEvent {
  id: string;
  pondId: string;
  date: string;
  kind: HarvestStrategyKind;
  biomassHarvestedKg: number;
  averageSizePerKg: number;
  pricePerKg: number;
  totalRevenue: number;
  buyerId: string;
  paymentTerms: 'cash' | 'credit-7' | 'credit-15' | 'credit-30';
  note?: string;
}

export interface HarvestStrategyInput {
  pondId: string;
  biomassKg: number;
  averageSizePerKg: number;
  accumulatedCost: number;
  pricePerKg: number;
  feedConversionRatio: number;
  survivalRate: number;
  daysOfCulture: number;
}
