'use client';

import { ArrowLeftRight, ArrowRight, Clock, ShieldAlert } from 'lucide-react';
import { Card, CardBody, CardHeader } from '@/components/h2o/ui/card';
import { Badge } from '@/components/h2o/ui/badge';
import { mockAP, mockAR, mockCollisionRisks } from '@/data/h2o/mock-credit';
import { mockFinancialSummary } from '@/data/h2o/mock-cashflow';
import {
  formatTHBCompact,
  formatThaiDateShort,
} from '@/lib/h2o/utils';
import {
  priorityAPQueue,
  totalAP,
  totalAR,
} from '@/lib/h2o/calculations/credit-risk';

export function CreditControlTower() {
  const ar = mockAR;
  const ap = priorityAPQueue(mockAP);
  const arTotal = totalAR(ar);
  const apTotal = totalAP(ap);
  const collision = mockCollisionRisks.find((c) => c.severity === 'danger');

  return (
    <Card>
      <CardHeader
        title="Credit Control Tower — ลูกหนี้ vs เจ้าหนี้"
        subtitle="ตรวจการชนกันของรอบรับและรอบจ่าย"
        right={
          collision ? (
            <Badge tone="red">
              <ShieldAlert className="h-3 w-3" />
              เสี่ยงชน {formatThaiDateShort(collision.date)}
            </Badge>
          ) : (
            <Badge tone="green">ปลอดภัย</Badge>
          )
        }
      />
      <CardBody>
        <div className="grid gap-3 lg:grid-cols-[1fr_auto_1fr]">
          {/* AR left */}
          <div className="rounded-xl bg-emerald-50/40 p-3 ring-1 ring-emerald-100">
            <div className="mb-2 flex items-center justify-between">
              <div className="text-xs font-semibold uppercase tracking-wider text-emerald-700">
                ลูกหนี้ • รอเก็บ
              </div>
              <div className="text-sm font-bold text-emerald-700">
                {formatTHBCompact(arTotal)}
              </div>
            </div>
            <ul className="space-y-1.5">
              {ar.map((r) => (
                <li
                  key={r.id}
                  className="flex items-center justify-between gap-2 rounded-lg bg-white px-2.5 py-2 text-xs ring-1 ring-emerald-100/70"
                >
                  <div className="min-w-0">
                    <div className="truncate font-medium text-slate-900">{r.customerName}</div>
                    <div className="text-[10px] text-slate-500">
                      ครบกำหนด {formatThaiDateShort(r.dueDate)}
                      {r.daysOverdue > 0 ? (
                        <span className="ml-1 text-rose-600">• overdue {r.daysOverdue}d</span>
                      ) : null}
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="font-semibold text-slate-900">{formatTHBCompact(r.balance)}</div>
                    <Badge
                      tone={
                        r.riskLevel === 'high' ? 'red' : r.riskLevel === 'medium' ? 'amber' : 'green'
                      }
                      className="mt-0.5 text-[9px]"
                    >
                      {r.riskLevel}
                    </Badge>
                  </div>
                </li>
              ))}
            </ul>
          </div>

          {/* Center: runway */}
          <div className="hidden flex-col items-center justify-center gap-2 px-4 lg:flex">
            <div className="rounded-2xl border-2 border-dashed border-indigo-200 bg-white p-3 text-center">
              <div className="text-[10px] uppercase tracking-wider text-slate-500">เงินสดวันนี้</div>
              <div className="text-lg font-bold text-slate-900">
                {formatTHBCompact(mockFinancialSummary.cashOnHand)}
              </div>
              <div className="mt-1 inline-flex items-center gap-1 text-[10px] text-indigo-600">
                <Clock className="h-3 w-3" />
                Runway {mockFinancialSummary.cashRunwayDays} วัน
              </div>
            </div>
            <ArrowLeftRight className="h-4 w-4 text-slate-300" />
          </div>

          {/* AP right */}
          <div className="rounded-xl bg-rose-50/40 p-3 ring-1 ring-rose-100">
            <div className="mb-2 flex items-center justify-between">
              <div className="text-xs font-semibold uppercase tracking-wider text-rose-700">
                เจ้าหนี้ • ต้องจ่าย
              </div>
              <div className="text-sm font-bold text-rose-700">
                {formatTHBCompact(apTotal)}
              </div>
            </div>
            <ul className="space-y-1.5">
              {ap.map((r) => (
                <li
                  key={r.id}
                  className="flex items-center justify-between gap-2 rounded-lg bg-white px-2.5 py-2 text-xs ring-1 ring-rose-100/70"
                >
                  <div className="min-w-0">
                    <div className="truncate font-medium text-slate-900">{r.supplierName}</div>
                    <div className="text-[10px] text-slate-500">
                      ครบกำหนด {formatThaiDateShort(r.dueDate)} • {r.daysToDue}d
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="font-semibold text-slate-900">{formatTHBCompact(r.balance)}</div>
                    <Badge
                      tone={
                        r.priority === 'critical'
                          ? 'red'
                          : r.priority === 'high'
                            ? 'orange'
                            : 'amber'
                      }
                      className="mt-0.5 text-[9px]"
                    >
                      {r.priority}
                    </Badge>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Collision strip */}
        <div className="mt-3 rounded-xl bg-slate-900 p-3 text-xs text-slate-100">
          <div className="mb-2 flex items-center justify-between">
            <span className="font-semibold tracking-tight">ตารางชน AR ↔ AP รายวัน</span>
            <button className="inline-flex items-center gap-1 text-sky-300 hover:text-sky-200">
              ดูทั้งหมด <ArrowRight className="h-3 w-3" />
            </button>
          </div>
          <div className="grid grid-cols-4 gap-2">
            {mockCollisionRisks.map((c) => (
              <div
                key={c.date}
                className={
                  'rounded-lg px-2 py-1.5 ring-1 ring-inset ' +
                  (c.severity === 'danger'
                    ? 'bg-rose-500/20 ring-rose-500/40'
                    : c.severity === 'tight'
                      ? 'bg-amber-500/20 ring-amber-500/40'
                      : 'bg-emerald-500/20 ring-emerald-500/40')
                }
              >
                <div className="text-[10px] text-slate-300">{formatThaiDateShort(c.date)}</div>
                <div className="font-semibold">
                  {c.netGap >= 0 ? '+' : ''}
                  {formatTHBCompact(c.netGap)}
                </div>
              </div>
            ))}
          </div>
        </div>
      </CardBody>
    </Card>
  );
}
