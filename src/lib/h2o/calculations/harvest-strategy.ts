import type {
  HarvestStrategyInput,
  HarvestStrategyKind,
  HarvestStrategyOption,
  RiskLevel,
} from '@/types/h2o/harvest';

const labels: Record<HarvestStrategyKind, { th: string; en: string; desc: string }> = {
  'full-100': {
    th: 'จับเต็มบ่อ 100%',
    en: 'Full Harvest 100%',
    desc: 'จับทั้งหมดวันนี้',
  },
  'partial-70': {
    th: 'จับบางส่วน 70%',
    en: 'Partial Harvest 70%',
    desc: 'จับ 70% เลี้ยงต่อ 30%',
  },
  'partial-60': {
    th: 'จับบางส่วน 60%',
    en: 'Partial Harvest 60%',
    desc: 'จับ 60% เลี้ยงต่อ 40%',
  },
  'partial-50': {
    th: 'จับบางส่วน 50%',
    en: 'Partial Harvest 50%',
    desc: 'จับครึ่งบ่อ',
  },
  'wait-7d': {
    th: 'รออีก 7 วัน',
    en: 'Wait 7 Days',
    desc: 'รอราคา/size ขึ้น',
  },
  'transfer-40': {
    th: 'ย้าย 40% ไปบ่อใหญ่',
    en: 'Transfer 40% to Grow',
    desc: 'จับ 60% + ย้าย 40%',
  },
  emergency: {
    th: 'จับฉุกเฉิน',
    en: 'Emergency Harvest',
    desc: 'จับเต็มราคาเร่งด่วน',
  },
  'size-selective': {
    th: 'จับเลือก size',
    en: 'Size-Selective Harvest',
    desc: 'จับเฉพาะตัวใหญ่',
  },
  'split-buyer': {
    th: 'ขายแบ่งหลายผู้ซื้อ',
    en: 'Split Buyer Strategy',
    desc: 'แบ่งล็อตให้หลายผู้ซื้อ',
  },
};

function riskFor(kind: HarvestStrategyKind, input: HarvestStrategyInput): RiskLevel {
  if (kind === 'emergency') return 'critical';
  if (kind === 'wait-7d') return input.survivalRate < 0.7 ? 'high' : 'medium';
  if (kind === 'transfer-40') return 'medium';
  if (kind === 'partial-50') return 'medium';
  return 'low';
}

/**
 * Estimate strategy outputs from pond biology + cost.
 * Pure function — UI can call this with any input.
 */
export function calculateStrategy(
  kind: HarvestStrategyKind,
  input: HarvestStrategyInput,
): HarvestStrategyOption {
  const { biomassKg, pricePerKg, accumulatedCost } = input;

  // share harvested vs left
  const shareMap: Record<HarvestStrategyKind, number> = {
    'full-100': 1,
    'partial-70': 0.7,
    'partial-60': 0.6,
    'partial-50': 0.5,
    'wait-7d': 0,
    'transfer-40': 0.6,
    emergency: 1,
    'size-selective': 0.55,
    'split-buyer': 1,
  };

  const harvestShare = shareMap[kind];
  const priceAdjust = kind === 'emergency' ? 0.89 : kind === 'wait-7d' ? 1.07 : 1;
  const upsideAdjust = kind === 'wait-7d' ? 0.24 : kind === 'transfer-40' ? 0.18 : 0.12;

  const cashIn = biomassKg * harvestShare * pricePerKg * priceAdjust;
  const realizedCost = accumulatedCost * harvestShare;
  const realizedProfit = cashIn - realizedCost;

  const remainingBiologicalValue =
    biomassKg * (1 - harvestShare) * pricePerKg + (kind === 'wait-7d' ? biomassKg * pricePerKg * 0.05 : 0);

  const remainingUpside = remainingBiologicalValue * upsideAdjust;
  const creditImpact = cashIn;
  const risk = riskFor(kind, input);

  const recommendationScore = scoreStrategy({
    cashIn,
    realizedProfit,
    remainingUpside,
    risk,
    kind,
  });

  const label = labels[kind];

  return {
    id: `str-${kind}`,
    kind,
    labelTh: label.th,
    labelEn: label.en,
    description: label.desc,
    cashIn: Math.round(cashIn),
    realizedProfit: Math.round(realizedProfit),
    remainingBiologicalValue: Math.round(remainingBiologicalValue),
    remainingUpside: Math.round(remainingUpside),
    creditImpact: Math.round(creditImpact),
    riskLevel: risk,
    recommendationScore: Math.round(recommendationScore),
    recommendedAction: buildRationale(kind, cashIn, remainingUpside),
    isRecommended: false,
    pros: [],
    cons: [],
  };
}

function scoreStrategy(args: {
  cashIn: number;
  realizedProfit: number;
  remainingUpside: number;
  risk: RiskLevel;
  kind: HarvestStrategyKind;
}): number {
  const riskPenalty = { low: 0, medium: 8, high: 18, critical: 30 }[args.risk];
  const cashScore = Math.min(40, (args.cashIn / 25_000));
  const profitScore = Math.min(30, args.realizedProfit / 15_000);
  const upsideScore = Math.min(30, args.remainingUpside / 10_000);
  return Math.max(0, Math.min(100, cashScore + profitScore + upsideScore - riskPenalty));
}

function buildRationale(kind: HarvestStrategyKind, cashIn: number, upside: number): string {
  if (kind === 'partial-60')
    return `ปลดล็อกเงินสด ${Math.round(cashIn / 1_000)}K สำหรับเจ้าหนี้ + เหลือ upside ${Math.round(upside / 1_000)}K`;
  if (kind === 'full-100')
    return `เงินสดเข้าสูงสุด ${Math.round(cashIn / 1_000)}K — ปิดทุก AP`;
  if (kind === 'wait-7d') return 'รอราคา/size แต่เสี่ยงเครดิตเสีย';
  if (kind === 'emergency') return 'ปิดความเสี่ยงโรค — ราคาต่ำกว่าตลาด';
  return `เงินสด ${Math.round(cashIn / 1_000)}K + upside ${Math.round(upside / 1_000)}K`;
}

export function rankStrategies(
  strategies: HarvestStrategyOption[],
): HarvestStrategyOption[] {
  if (strategies.length === 0) return strategies;
  const sorted = [...strategies].sort((a, b) => b.recommendationScore - a.recommendationScore);
  const topId = sorted[0]?.id;
  return sorted.map((s) => ({ ...s, isRecommended: s.id === topId }));
}
