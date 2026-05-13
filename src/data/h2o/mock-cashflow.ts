import type {
  CashPosition,
  CashflowEvent,
  FinancialSummary,
} from '@/types/h2o/finance';

export const mockFinancialSummary: FinancialSummary = {
  cashOnHand: 3_420_000,
  projectedMinCash: 1_250_000,
  inflow7d: 5_860_000,
  outflow7d: 6_230_000,
  upcomingPayables: 2_450_000,
  overdueReceivables: 1_760_000,
  cashRunwayDays: 23,
  wealthScore: 76,
};

export const mockCashEvents: CashflowEvent[] = [
  {
    id: 'cf-001',
    date: '2026-05-14',
    direction: 'in',
    amount: 1_210_000,
    currency: 'THB',
    category: 'ขายกุ้งบ่อ 4 (บางส่วน)',
    counterparty: 'ลูกค้า D Wholesale',
    status: 'projected',
    source: 'ar',
    confidence: 0.85,
  },
  {
    id: 'cf-002',
    date: '2026-05-15',
    direction: 'out',
    amount: 850_000,
    currency: 'THB',
    category: 'จ่ายค่าอาหารกุ้ง',
    counterparty: 'Feed Plus',
    status: 'confirmed',
    source: 'ap',
  },
  {
    id: 'cf-003',
    date: '2026-05-16',
    direction: 'in',
    amount: 320_000,
    currency: 'THB',
    category: 'รับชำระลูกค้า C',
    counterparty: 'ลูกค้า C',
    status: 'projected',
    source: 'ar',
    confidence: 0.7,
  },
  {
    id: 'cf-004',
    date: '2026-05-17',
    direction: 'out',
    amount: 180_000,
    currency: 'THB',
    category: 'ค่าไฟฟ้า',
    counterparty: 'การไฟฟ้าส่วนภูมิภาค',
    status: 'confirmed',
    source: 'utility',
  },
  {
    id: 'cf-005',
    date: '2026-05-18',
    direction: 'in',
    amount: 1_200_000,
    currency: 'THB',
    category: 'รับชำระลูกค้า A (เกินกำหนด)',
    counterparty: 'ลูกค้า A',
    status: 'overdue',
    source: 'ar',
    confidence: 0.55,
  },
  {
    id: 'cf-006',
    date: '2026-05-19',
    direction: 'out',
    amount: 420_000,
    currency: 'THB',
    category: 'จ่ายเคมีและจุลินทรีย์',
    counterparty: 'Aqua Chemical',
    status: 'confirmed',
    source: 'ap',
  },
  {
    id: 'cf-007',
    date: '2026-05-20',
    direction: 'out',
    amount: 380_000,
    currency: 'THB',
    category: 'เงินเดือนพนักงาน',
    counterparty: 'Payroll',
    status: 'confirmed',
    source: 'payroll',
  },
  {
    id: 'cf-008',
    date: '2026-05-21',
    direction: 'in',
    amount: 560_000,
    currency: 'THB',
    category: 'รับชำระลูกค้า B',
    counterparty: 'ลูกค้า B',
    status: 'projected',
    source: 'ar',
    confidence: 0.78,
  },
  {
    id: 'cf-009',
    date: '2026-05-22',
    direction: 'in',
    amount: 1_600_000,
    currency: 'THB',
    category: 'ขายกุ้งบ่อ 3 (จับเต็ม)',
    counterparty: 'ลูกค้า A',
    status: 'projected',
    source: 'ar',
    confidence: 0.6,
  },
  {
    id: 'cf-010',
    date: '2026-05-22',
    direction: 'out',
    amount: 400_000,
    currency: 'THB',
    category: 'ค่าน้ำมัน + บริการ',
    counterparty: 'ผู้ขายทั่วไป',
    status: 'confirmed',
    source: 'other',
  },
];

const days = ['05-13', '05-14', '05-15', '05-16', '05-17', '05-18', '05-19', '05-20', '05-21', '05-22', '05-23', '05-24', '05-25', '05-26'];
const inflows = [0, 1_210_000, 0, 320_000, 0, 1_200_000, 0, 0, 560_000, 1_600_000, 0, 220_000, 320_000, 0];
const outflows = [0, 0, 850_000, 0, 180_000, 0, 420_000, 380_000, 0, 400_000, 250_000, 0, 320_000, 1_200_000];

export const mockCashCurve: CashPosition[] = (() => {
  let balance = 3_420_000;
  const minBuffer = 1_250_000;
  return days.map((d, i) => {
    const inflow = inflows[i] ?? 0;
    const outflow = outflows[i] ?? 0;
    balance = balance + inflow - outflow;
    return {
      date: `2026-${d}`,
      balance,
      inflow,
      outflow,
      minBuffer,
    };
  });
})();
