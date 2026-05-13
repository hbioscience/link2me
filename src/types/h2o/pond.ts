export type PondStatus =
  | 'profitable' // green
  | 'watch' // yellow
  | 'cost-pressure' // orange
  | 'loss-risk' // red
  | 'harvest-ready' // blue
  | 'closed';

export interface Pond {
  id: string;
  number: number;
  name: string;
  farmId: string;
  sizeRai: number; // pond area in rai
  cycle: PondCycle;
  status: PondStatus;
  statusLabelTh: string;
  forecastProfit: number;
  recommendation: string; // Thai recommendation
  daysToHarvestEstimate?: number;
  riskFactors?: string[];
}

export interface PondCycle {
  cycleNumber: number;
  stockingDate: string;
  postLarvaeCount: number;
  daysOfCulture: number; // DOC
  estimatedHarvestDate: string;
  biomassKg: number;
  averageSizePerKg: number; // ตัว/กก.
  survivalRate: number; // 0..1
  feedConversionRatio: number; // FCR
  accumulatedCost: number;
  currentMarketValue: number;
  pricePerKg: number;
  feedTotalKg: number;
  lastWaterCheck?: WaterQualityReading;
  mortalityEvents: MortalityEvent[];
}

export interface WaterQualityReading {
  date: string;
  dissolvedOxygen: number;
  pH: number;
  salinity: number;
  ammonia: number;
  temperature: number;
}

export interface MortalityEvent {
  id: string;
  date: string;
  estimatedCount: number;
  cause?: string;
}

export interface StockingEvent {
  id: string;
  pondId: string;
  date: string;
  postLarvaeCount: number;
  hatcheryName: string;
  costPerPL: number;
}

export interface FeedEvent {
  id: string;
  pondId: string;
  date: string;
  feedKg: number;
  feedType: string;
  cost: number;
}

export interface TransferEvent {
  id: string;
  date: string;
  fromPondId: string;
  toPondId: string;
  biomassKg: number;
  estimatedShrimpCount: number;
  reason: string;
}

export interface Farm {
  id: string;
  name: string;
  province: string;
  totalPonds: number;
  activePonds: number;
}
