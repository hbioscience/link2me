import {
  ArrowDownToLine,
  ArrowRightLeft,
  BadgeCheck,
  Banknote,
  CircleDot,
  Fish,
} from 'lucide-react';
import { Card, CardBody, CardHeader } from '@/components/h2o/ui/card';
import { mockDecisionLog } from '@/data/h2o/mock-decisions';
import { formatTHBCompact, formatThaiDate } from '@/lib/h2o/utils';

const iconMap = {
  harvest: Fish,
  payment: Banknote,
  transfer: ArrowRightLeft,
  collection: ArrowDownToLine,
  close: BadgeCheck,
  other: CircleDot,
} as const;

export function DecisionLog() {
  return (
    <Card>
      <CardHeader
        title="Decision Log — บันทึกการตัดสินใจ"
        subtitle="ผู้บริหารทำอะไรไปบ้างใน 7 วันที่ผ่านมา"
      />
      <CardBody>
        <ol className="space-y-3">
          {mockDecisionLog.map((d) => {
            const Icon = iconMap[d.category];
            return (
              <li key={d.id} className="flex items-start gap-3">
                <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-slate-600">
                  <Icon className="h-4 w-4" />
                </div>
                <div className="min-w-0 flex-1 border-b border-dashed border-slate-100 pb-3 last:border-0 last:pb-0">
                  <div className="flex items-start justify-between gap-2">
                    <div className="text-sm font-medium text-slate-900">{d.title}</div>
                    {typeof d.amount === 'number' ? (
                      <div
                        className={
                          'shrink-0 font-mono text-xs ' +
                          (d.amount >= 0 ? 'text-emerald-600' : 'text-rose-600')
                        }
                      >
                        {d.amount >= 0 ? '+' : ''}
                        {formatTHBCompact(d.amount)}
                      </div>
                    ) : null}
                  </div>
                  <div className="mt-0.5 text-xs text-slate-500">
                    {formatThaiDate(d.date)} • {d.actor}
                    {d.outcome ? <span className="mx-1">•</span> : null}
                    {d.outcome ? <span className="text-slate-600">{d.outcome}</span> : null}
                  </div>
                </div>
              </li>
            );
          })}
        </ol>
      </CardBody>
    </Card>
  );
}
