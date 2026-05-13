import type { CashPosition, CashflowEvent } from '@/types/h2o/finance';

export interface CashflowRiskSignal {
  riskDate?: string;
  daysUntilRisk?: number;
  minBalance: number;
  belowBuffer: boolean;
  shortfall: number;
}

export function detectCashRisk(
  curve: CashPosition[],
  bufferLine?: number,
): CashflowRiskSignal {
  if (curve.length === 0) {
    return { minBalance: 0, belowBuffer: false, shortfall: 0 };
  }
  const buffer = bufferLine ?? curve[0]?.minBuffer ?? 0;
  let minBalance = Infinity;
  let riskDate: string | undefined;
  for (const p of curve) {
    if (p.balance < minBalance) {
      minBalance = p.balance;
      if (p.balance < buffer) riskDate = p.date;
    }
  }
  const today = new Date(curve[0]?.date ?? new Date().toISOString());
  const daysUntilRisk = riskDate
    ? Math.ceil((new Date(riskDate).getTime() - today.getTime()) / 86_400_000)
    : undefined;
  return {
    riskDate,
    daysUntilRisk,
    minBalance,
    belowBuffer: minBalance < buffer,
    shortfall: Math.max(0, buffer - minBalance),
  };
}

export function summarizeEvents(events: CashflowEvent[], days = 7) {
  const cutoff = new Date();
  cutoff.setDate(cutoff.getDate() + days);
  let inflow = 0;
  let outflow = 0;
  for (const ev of events) {
    const d = new Date(ev.date);
    if (d > cutoff) continue;
    const weight = ev.confidence ?? 1;
    if (ev.direction === 'in') inflow += ev.amount * weight;
    else outflow += ev.amount;
  }
  return { inflow, outflow, net: inflow - outflow };
}

export function runwayDays(
  cashOnHand: number,
  dailyBurn: number,
): number {
  if (dailyBurn <= 0) return 999;
  return Math.floor(cashOnHand / dailyBurn);
}
