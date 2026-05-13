export type HealthLevel = 'excellent' | 'good' | 'watch' | 'warning' | 'critical';

export interface PulseRing {
  key: 'cash' | 'credit' | 'cost' | 'pond' | 'team' | 'wealth';
  labelTh: string;
  score: number; // 0..100
  level: HealthLevel;
  trend: 'up' | 'down' | 'flat';
  delta: number;
}

export interface DecisionAlert {
  id: string;
  severity: 'critical' | 'high' | 'medium' | 'info';
  titleTh: string;
  detailTh: string;
  category: 'cash' | 'credit' | 'pond' | 'cost' | 'market';
  actionLabelTh: string;
  actionTarget?: string;
  amount?: number;
  daysUntil?: number;
}

export interface WealthScoreBreakdown {
  total: number;
  components: {
    cashHealth: number;
    creditHealth: number;
    pondProfitHealth: number;
    costEfficiency: number;
    biologicalAssetValue: number;
    retainedProfit: number;
  };
  trend: 'up' | 'down' | 'flat';
  monthlyDelta: number;
}

export interface TeamKPI {
  id: string;
  memberName: string;
  role: string;
  metric: string;
  value: number;
  target: number;
  unit: string;
  trend: 'up' | 'down' | 'flat';
}
