import type { Pond, PondStatus } from '@/types/h2o/pond';

export function profitForecast(p: Pond): number {
  const { biomassKg, pricePerKg, accumulatedCost } = p.cycle;
  return biomassKg * pricePerKg - accumulatedCost;
}

export function pondMargin(p: Pond): number {
  const revenue = p.cycle.biomassKg * p.cycle.pricePerKg;
  if (revenue <= 0) return 0;
  return (revenue - p.cycle.accumulatedCost) / revenue;
}

export function deriveStatus(p: Pond): PondStatus {
  if (p.cycle.biomassKg === 0) return 'closed';
  const forecast = profitForecast(p);
  if (forecast < 0) return 'loss-risk';
  if (p.cycle.feedConversionRatio > 1.55) return 'cost-pressure';
  if ((p.daysToHarvestEstimate ?? 99) <= 10) return 'harvest-ready';
  if (p.cycle.survivalRate < 0.75) return 'watch';
  return 'profitable';
}

export const pondStatusColor: Record<PondStatus, { bg: string; ring: string; text: string; labelTh: string }> = {
  profitable: { bg: 'bg-emerald-500/10', ring: 'ring-emerald-500/30', text: 'text-emerald-600', labelTh: 'กำไรดี' },
  watch: { bg: 'bg-amber-500/10', ring: 'ring-amber-500/30', text: 'text-amber-600', labelTh: 'เฝ้าระวัง' },
  'cost-pressure': { bg: 'bg-orange-500/10', ring: 'ring-orange-500/30', text: 'text-orange-600', labelTh: 'ต้นทุนพุ่ง' },
  'loss-risk': { bg: 'bg-rose-500/10', ring: 'ring-rose-500/30', text: 'text-rose-600', labelTh: 'ขาดทุน' },
  'harvest-ready': { bg: 'bg-sky-500/10', ring: 'ring-sky-500/30', text: 'text-sky-600', labelTh: 'พร้อมจับ' },
  closed: { bg: 'bg-slate-200', ring: 'ring-slate-300', text: 'text-slate-500', labelTh: 'ปิดรอบ' },
};
