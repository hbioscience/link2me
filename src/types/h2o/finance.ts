export type Currency = 'THB';

export type CashflowDirection = 'in' | 'out';

export interface CashflowEvent {
  id: string;
  date: string; // ISO date
  direction: CashflowDirection;
  amount: number;
  currency: Currency;
  category: string;
  counterparty?: string;
  status: 'projected' | 'confirmed' | 'overdue' | 'paid';
  source: 'ar' | 'ap' | 'payroll' | 'utility' | 'other';
  confidence?: number; // 0..1 for projections
}

export interface CashPosition {
  date: string;
  balance: number;
  inflow: number;
  outflow: number;
  minBuffer: number;
}

export interface FinancialSummary {
  cashOnHand: number;
  projectedMinCash: number;
  inflow7d: number;
  outflow7d: number;
  upcomingPayables: number;
  overdueReceivables: number;
  cashRunwayDays: number;
  wealthScore: number;
}

export interface Expense {
  id: string;
  date: string;
  amount: number;
  category: 'feed' | 'chemical' | 'electricity' | 'labor' | 'rent' | 'fuel' | 'misc';
  pondId?: string;
  vendor?: string;
  note?: string;
}

export interface DecisionLogEntry {
  id: string;
  date: string;
  title: string;
  category: 'harvest' | 'payment' | 'transfer' | 'collection' | 'close' | 'other';
  pondId?: string;
  amount?: number;
  outcome?: string;
  actor: string;
}
