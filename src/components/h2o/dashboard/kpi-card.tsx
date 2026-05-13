import { ArrowDownRight, ArrowUpRight, Minus, type LucideIcon } from 'lucide-react';
import { Card } from '@/components/h2o/ui/card';
import { cn } from '@/lib/h2o/utils';

type Tone = 'green' | 'amber' | 'orange' | 'red' | 'sky' | 'violet' | 'slate';

const accent: Record<Tone, { icon: string; ring: string; bar: string }> = {
  green: { icon: 'bg-emerald-50 text-emerald-600', ring: 'ring-emerald-100', bar: 'from-emerald-400 to-emerald-600' },
  amber: { icon: 'bg-amber-50 text-amber-600', ring: 'ring-amber-100', bar: 'from-amber-400 to-amber-600' },
  orange: { icon: 'bg-orange-50 text-orange-600', ring: 'ring-orange-100', bar: 'from-orange-400 to-orange-600' },
  red: { icon: 'bg-rose-50 text-rose-600', ring: 'ring-rose-100', bar: 'from-rose-400 to-rose-600' },
  sky: { icon: 'bg-sky-50 text-sky-600', ring: 'ring-sky-100', bar: 'from-sky-400 to-sky-600' },
  violet: { icon: 'bg-violet-50 text-violet-600', ring: 'ring-violet-100', bar: 'from-violet-400 to-violet-600' },
  slate: { icon: 'bg-slate-100 text-slate-600', ring: 'ring-slate-200', bar: 'from-slate-400 to-slate-600' },
};

export interface KpiCardProps {
  label: string;
  value: string;
  unit?: string;
  status: string;
  tone: Tone;
  icon: LucideIcon;
  trend?: 'up' | 'down' | 'flat';
  trendLabel?: string;
}

export function KpiCard({
  label,
  value,
  unit,
  status,
  tone,
  icon: Icon,
  trend,
  trendLabel,
}: KpiCardProps) {
  const TrendIcon = trend === 'up' ? ArrowUpRight : trend === 'down' ? ArrowDownRight : Minus;
  const trendColor =
    trend === 'up'
      ? 'text-emerald-600'
      : trend === 'down'
        ? 'text-rose-600'
        : 'text-slate-400';

  return (
    <Card className="relative overflow-hidden">
      <div className={cn('absolute inset-x-0 top-0 h-0.5 bg-gradient-to-r', accent[tone].bar)} />
      <div className="flex items-start justify-between gap-3 p-4">
        <div className="min-w-0">
          <div className="text-xs font-medium text-slate-500">{label}</div>
          <div className="mt-2 flex items-baseline gap-1">
            <span className="text-2xl font-semibold tracking-tight text-slate-900">{value}</span>
            {unit ? <span className="text-xs font-medium text-slate-400">{unit}</span> : null}
          </div>
          <div className="mt-2 flex items-center gap-1.5 text-xs">
            {trend ? (
              <span className={cn('inline-flex items-center', trendColor)}>
                <TrendIcon className="h-3 w-3" />
                {trendLabel}
              </span>
            ) : null}
            <span className="text-slate-500">{status}</span>
          </div>
        </div>
        <div
          className={cn(
            'flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ring-1',
            accent[tone].icon,
            accent[tone].ring,
          )}
        >
          <Icon className="h-5 w-5" />
        </div>
      </div>
    </Card>
  );
}
