import type { HealthLevel, WealthScoreBreakdown } from '@/types/h2o/kpi';

export function levelFromScore(score: number): HealthLevel {
  if (score >= 85) return 'excellent';
  if (score >= 70) return 'good';
  if (score >= 55) return 'watch';
  if (score >= 40) return 'warning';
  return 'critical';
}

export function computeWealth(components: WealthScoreBreakdown['components']): number {
  const w = {
    cashHealth: 0.2,
    creditHealth: 0.15,
    pondProfitHealth: 0.2,
    costEfficiency: 0.15,
    biologicalAssetValue: 0.15,
    retainedProfit: 0.15,
  };
  const total =
    components.cashHealth * w.cashHealth +
    components.creditHealth * w.creditHealth +
    components.pondProfitHealth * w.pondProfitHealth +
    components.costEfficiency * w.costEfficiency +
    components.biologicalAssetValue * w.biologicalAssetValue +
    components.retainedProfit * w.retainedProfit;
  return Math.round(total);
}

export const wealthBadge = (score: number): { label: string; tone: string } => {
  const level = levelFromScore(score);
  const map: Record<HealthLevel, { label: string; tone: string }> = {
    excellent: { label: 'ดีเยี่ยม', tone: 'emerald' },
    good: { label: 'แข็งแรง', tone: 'green' },
    watch: { label: 'เฝ้าระวัง', tone: 'amber' },
    warning: { label: 'เตือน', tone: 'orange' },
    critical: { label: 'วิกฤต', tone: 'red' },
  };
  return map[level];
};
