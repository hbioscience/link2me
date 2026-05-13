'use client';

import { ArrowDownRight, ArrowUpRight, Minus } from 'lucide-react';
import { Card, CardBody, CardHeader } from '@/components/h2o/ui/card';
import { Badge } from '@/components/h2o/ui/badge';
import { mockPulseRings } from '@/data/h2o/mock-kpi';
import { cn } from '@/lib/h2o/utils';
import type { PulseRing } from '@/types/h2o/kpi';

const levelStyle: Record<PulseRing['level'], { color: string; bg: string; label: string }> = {
  excellent: { color: '#10b981', bg: 'bg-emerald-50', label: 'ดีเยี่ยม' },
  good: { color: '#22c55e', bg: 'bg-green-50', label: 'แข็งแรง' },
  watch: { color: '#f59e0b', bg: 'bg-amber-50', label: 'เฝ้าระวัง' },
  warning: { color: '#f97316', bg: 'bg-orange-50', label: 'เตือน' },
  critical: { color: '#ef4444', bg: 'bg-rose-50', label: 'วิกฤต' },
};

function Ring({ p }: { p: PulseRing }) {
  const style = levelStyle[p.level];
  const radius = 32;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (p.score / 100) * circumference;
  const TrendIcon = p.trend === 'up' ? ArrowUpRight : p.trend === 'down' ? ArrowDownRight : Minus;
  const trendColor =
    p.trend === 'up' ? 'text-emerald-600' : p.trend === 'down' ? 'text-rose-600' : 'text-slate-400';

  return (
    <div className={cn('flex flex-col items-center gap-2 rounded-xl p-3 ring-1 ring-inset ring-slate-100', style.bg)}>
      <div className="relative h-20 w-20">
        <svg className="-rotate-90" viewBox="0 0 80 80" width="80" height="80">
          <circle cx="40" cy="40" r={radius} stroke="#e2e8f0" strokeWidth="6" fill="none" />
          <circle
            cx="40"
            cy="40"
            r={radius}
            stroke={style.color}
            strokeWidth="6"
            fill="none"
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={offset}
            style={{ transition: 'stroke-dashoffset 600ms ease' }}
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-lg font-bold text-slate-900">{p.score}</span>
          <span className="text-[9px] text-slate-500">/ 100</span>
        </div>
      </div>
      <div className="text-center">
        <div className="text-xs font-medium text-slate-900">{p.labelTh}</div>
        <div className={cn('mt-0.5 flex items-center justify-center gap-0.5 text-[10px]', trendColor)}>
          <TrendIcon className="h-3 w-3" />
          {p.delta > 0 ? '+' : ''}
          {p.delta}
        </div>
      </div>
    </div>
  );
}

export function CfoPulseRing() {
  return (
    <Card>
      <CardHeader
        title="CFO Pulse — สุขภาพธุรกิจ"
        subtitle="6 มิติของระบบ CFO แบบ realtime"
        right={<Badge tone="violet">76 / 100</Badge>}
      />
      <CardBody>
        <div className="grid grid-cols-3 gap-2 md:grid-cols-6">
          {mockPulseRings.map((p) => (
            <Ring key={p.key} p={p} />
          ))}
        </div>
      </CardBody>
    </Card>
  );
}
