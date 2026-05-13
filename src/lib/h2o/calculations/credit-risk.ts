import type { APRecord, ARRecord, CollisionRisk } from '@/types/h2o/credit';

/**
 * Build a priority-ranked AP payment queue.
 * Critical suppliers first, then by days-to-due ascending.
 */
export function priorityAPQueue(records: APRecord[]): APRecord[] {
  const weight = { critical: 4, high: 3, medium: 2, low: 1 };
  return [...records].sort((a, b) => {
    const wa = weight[a.priority];
    const wb = weight[b.priority];
    if (wa !== wb) return wb - wa;
    return a.daysToDue - b.daysToDue;
  });
}

/**
 * Score AR collection risk based on overdue + customer risk score.
 */
export function arRiskScore(ar: ARRecord, customerRiskScore: number): number {
  const overduePenalty = Math.min(60, ar.daysOverdue * 2);
  return Math.min(100, customerRiskScore + overduePenalty);
}

export function collisionSeverity(netGap: number): CollisionRisk['severity'] {
  if (netGap >= 0) return 'safe';
  if (netGap >= -300_000) return 'tight';
  return 'danger';
}

export function totalAR(ar: ARRecord[]): number {
  return ar.reduce((s, r) => s + r.balance, 0);
}

export function totalAP(ap: APRecord[]): number {
  return ap.reduce((s, r) => s + r.balance, 0);
}

export function overdueAR(ar: ARRecord[]): ARRecord[] {
  return ar.filter((r) => r.status === 'overdue');
}
