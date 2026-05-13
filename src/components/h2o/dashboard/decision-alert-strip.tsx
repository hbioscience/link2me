'use client';

import {
  AlertTriangle,
  ArrowRight,
  Coins,
  CreditCard,
  Sparkles,
  Waves,
  type LucideIcon,
} from 'lucide-react';
import type { DecisionAlert } from '@/types/h2o/kpi';
import { mockDecisionAlerts } from '@/data/h2o/mock-kpi';
import { Card } from '@/components/h2o/ui/card';
import { Badge } from '@/components/h2o/ui/badge';
import { cn } from '@/lib/h2o/utils';

const iconMap: Record<DecisionAlert['category'], LucideIcon> = {
  cash: Waves,
  credit: CreditCard,
  pond: AlertTriangle,
  cost: Coins,
  market: Sparkles,
};

const severityTone: Record<DecisionAlert['severity'], {
  bar: string;
  ring: string;
  bg: string;
  iconBg: string;
  iconColor: string;
  badge: 'red' | 'orange' | 'amber' | 'blue';
}> = {
  critical: {
    bar: 'from-rose-500 to-red-600',
    ring: 'ring-rose-200',
    bg: 'bg-rose-50/50',
    iconBg: 'bg-rose-100',
    iconColor: 'text-rose-600',
    badge: 'red',
  },
  high: {
    bar: 'from-orange-400 to-amber-500',
    ring: 'ring-orange-200',
    bg: 'bg-orange-50/40',
    iconBg: 'bg-orange-100',
    iconColor: 'text-orange-600',
    badge: 'orange',
  },
  medium: {
    bar: 'from-amber-300 to-yellow-400',
    ring: 'ring-amber-200',
    bg: 'bg-amber-50/40',
    iconBg: 'bg-amber-100',
    iconColor: 'text-amber-700',
    badge: 'amber',
  },
  info: {
    bar: 'from-sky-400 to-blue-500',
    ring: 'ring-sky-200',
    bg: 'bg-sky-50/40',
    iconBg: 'bg-sky-100',
    iconColor: 'text-sky-600',
    badge: 'blue',
  },
};

export function DecisionAlertStrip() {
  return (
    <Card className="border-amber-200/60 bg-gradient-to-br from-amber-50/40 to-rose-50/30">
      <div className="flex items-center justify-between gap-4 p-4 pb-2">
        <div>
          <h3 className="text-sm font-semibold text-slate-900">
            สัญญาณตัดสินใจวันนี้
          </h3>
          <p className="text-xs text-slate-500">
            {mockDecisionAlerts.length} เรื่องต้องตัดสินใจ • เรียงตามผลกระทบเงินสด
          </p>
        </div>
        <Badge tone="red">เร่งด่วน</Badge>
      </div>

      <div className="flex gap-3 overflow-x-auto px-4 pb-4 pt-2">
        {mockDecisionAlerts.map((a) => {
          const Icon = iconMap[a.category];
          const tone = severityTone[a.severity];
          return (
            <div
              key={a.id}
              className={cn(
                'group min-w-[280px] max-w-[300px] shrink-0 cursor-pointer rounded-xl bg-white p-3 ring-1 transition-shadow hover:shadow-md',
                tone.ring,
                tone.bg,
              )}
            >
              <div className="flex items-start gap-3">
                <div className={cn('flex h-9 w-9 shrink-0 items-center justify-center rounded-lg', tone.iconBg, tone.iconColor)}>
                  <Icon className="h-4 w-4" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <Badge tone={tone.badge}>
                      {a.severity === 'critical'
                        ? 'วิกฤต'
                        : a.severity === 'high'
                          ? 'สำคัญ'
                          : a.severity === 'medium'
                            ? 'สังเกต'
                            : 'แจ้งให้ทราบ'}
                    </Badge>
                    {typeof a.daysUntil === 'number' ? (
                      <span className="text-[10px] text-slate-500">
                        {a.daysUntil} วัน
                      </span>
                    ) : null}
                  </div>
                  <div className="mt-1 text-sm font-semibold leading-snug text-slate-900">
                    {a.titleTh}
                  </div>
                  <div className="mt-1 line-clamp-2 text-xs text-slate-600">
                    {a.detailTh}
                  </div>
                  <button
                    type="button"
                    className="mt-2 inline-flex items-center gap-1 text-xs font-medium text-indigo-600 hover:text-indigo-700"
                  >
                    {a.actionLabelTh}
                    <ArrowRight className="h-3 w-3 transition-transform group-hover:translate-x-0.5" />
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </Card>
  );
}
