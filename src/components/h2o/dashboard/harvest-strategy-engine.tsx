'use client';

import { useMemo } from 'react';
import { CheckCircle2, Sparkles, TrendingUp, Wand2 } from 'lucide-react';
import { Card, CardBody, CardHeader } from '@/components/h2o/ui/card';
import { Button } from '@/components/h2o/ui/button';
import { Badge } from '@/components/h2o/ui/badge';
import { getPondById } from '@/data/h2o/mock-ponds';
import { mockPond4Strategies } from '@/data/h2o/mock-harvest';
import { useH2OStore } from '@/stores/h2o-store';
import {
  calculateStrategy,
  rankStrategies,
} from '@/lib/h2o/calculations/harvest-strategy';
import type {
  HarvestStrategyKind,
  HarvestStrategyOption,
} from '@/types/h2o/harvest';
import { cn, formatNumber, formatPercent, formatTHBCompact } from '@/lib/h2o/utils';

const allKinds: HarvestStrategyKind[] = [
  'full-100',
  'partial-70',
  'partial-60',
  'partial-50',
  'wait-7d',
  'transfer-40',
  'emergency',
];

const riskTone = {
  low: 'green',
  medium: 'amber',
  high: 'orange',
  critical: 'red',
} as const;

export function HarvestStrategyEngine() {
  const { selectedPondId, selectedStrategy, setSelectedStrategy } = useH2OStore();
  const pond = getPondById(selectedPondId);

  const strategies: HarvestStrategyOption[] = useMemo(() => {
    if (!pond || pond.id === 'pond-011' || pond.cycle.biomassKg === 0) return [];
    // Use curated values for Pond 4 (richer pros/cons), compute the rest
    if (pond.id === 'pond-004') return mockPond4Strategies;
    const input = {
      pondId: pond.id,
      biomassKg: pond.cycle.biomassKg,
      averageSizePerKg: pond.cycle.averageSizePerKg,
      accumulatedCost: pond.cycle.accumulatedCost,
      pricePerKg: pond.cycle.pricePerKg,
      feedConversionRatio: pond.cycle.feedConversionRatio,
      survivalRate: pond.cycle.survivalRate,
      daysOfCulture: pond.cycle.daysOfCulture,
    };
    return rankStrategies(allKinds.map((k) => calculateStrategy(k, input)));
  }, [pond]);

  const recommended = strategies.find((s) => s.isRecommended) ?? strategies[0];
  const activeStrategy =
    strategies.find((s) => s.kind === selectedStrategy) ?? recommended;

  if (!pond) {
    return (
      <Card>
        <CardBody>
          <div className="py-10 text-center text-sm text-slate-500">เลือกบ่อจากแผนที่ด้านบน</div>
        </CardBody>
      </Card>
    );
  }

  if (strategies.length === 0) {
    return (
      <Card>
        <CardHeader title={`บ่อ #${pond.number} — ${pond.statusLabelTh}`} subtitle="บ่อปิดรอบหรือไม่มีกุ้งสำหรับวางแผนจับ" />
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader
        title={
          <span className="inline-flex items-center gap-2">
            Harvest Strategy Engine
            <Badge tone="indigo">บ่อ #{pond.number}</Badge>
          </span>
        }
        subtitle={`เปรียบเทียบกลยุทธ์การจับ — ${pond.statusLabelTh}`}
        right={
          recommended ? (
            <Badge tone="emerald">
              <Sparkles className="h-3 w-3" /> แนะนำ: {recommended.labelTh}
            </Badge>
          ) : null
        }
      />
      <CardBody>
        {/* Pond status snapshot */}
        <div className="mb-4 grid grid-cols-2 gap-3 rounded-xl bg-slate-50 p-3 ring-1 ring-slate-100 md:grid-cols-6">
          {[
            ['Biomass', `${formatNumber(pond.cycle.biomassKg)} กก.`],
            ['Size เฉลี่ย', `${pond.cycle.averageSizePerKg} ตัว/กก.`],
            ['ต้นทุนสะสม', formatTHBCompact(pond.cycle.accumulatedCost)],
            ['มูลค่าตลาด', formatTHBCompact(pond.cycle.currentMarketValue)],
            ['FCR', pond.cycle.feedConversionRatio.toFixed(2)],
            ['Survival', formatPercent(pond.cycle.survivalRate)],
          ].map(([k, v]) => (
            <div key={k}>
              <div className="text-[10px] uppercase tracking-wider text-slate-500">{k}</div>
              <div className="text-sm font-semibold text-slate-900">{v}</div>
            </div>
          ))}
        </div>

        {/* Strategy table */}
        <div className="overflow-x-auto rounded-xl border border-slate-200">
          <table className="w-full min-w-[860px] text-sm">
            <thead className="bg-slate-50 text-xs uppercase tracking-wider text-slate-500">
              <tr>
                <th className="px-3 py-2 text-left font-medium">กลยุทธ์</th>
                <th className="px-3 py-2 text-right font-medium">Cash In</th>
                <th className="px-3 py-2 text-right font-medium">Realized Profit</th>
                <th className="px-3 py-2 text-right font-medium">Remaining Upside</th>
                <th className="px-3 py-2 text-right font-medium">Credit Impact</th>
                <th className="px-3 py-2 text-center font-medium">Risk</th>
                <th className="px-3 py-2 text-center font-medium">Score</th>
                <th className="px-3 py-2 text-left font-medium">เหตุผล</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 bg-white">
              {strategies.map((s) => {
                const isSelected = s.kind === activeStrategy?.kind;
                const isRec = s.isRecommended;
                return (
                  <tr
                    key={s.id}
                    onClick={() => setSelectedStrategy(s.kind)}
                    className={cn(
                      'cursor-pointer transition-colors',
                      isSelected
                        ? 'bg-indigo-50/70'
                        : 'hover:bg-slate-50',
                    )}
                  >
                    <td className="px-3 py-2">
                      <div className="flex items-center gap-2">
                        {isRec ? (
                          <CheckCircle2 className="h-4 w-4 text-emerald-500" />
                        ) : (
                          <span className="h-4 w-4" />
                        )}
                        <div>
                          <div className="font-medium text-slate-900">{s.labelTh}</div>
                          <div className="text-[10px] text-slate-500">{s.labelEn}</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-3 py-2 text-right font-mono text-xs font-medium text-slate-900">
                      {formatTHBCompact(s.cashIn)}
                    </td>
                    <td
                      className={cn(
                        'px-3 py-2 text-right font-mono text-xs font-medium',
                        s.realizedProfit >= 0 ? 'text-emerald-700' : 'text-rose-700',
                      )}
                    >
                      {formatTHBCompact(s.realizedProfit)}
                    </td>
                    <td className="px-3 py-2 text-right font-mono text-xs text-slate-700">
                      {formatTHBCompact(s.remainingUpside)}
                    </td>
                    <td className="px-3 py-2 text-right font-mono text-xs text-slate-700">
                      {formatTHBCompact(s.creditImpact)}
                    </td>
                    <td className="px-3 py-2 text-center">
                      <Badge tone={riskTone[s.riskLevel]}>{s.riskLevel}</Badge>
                    </td>
                    <td className="px-3 py-2 text-center">
                      <div className="inline-flex items-center gap-1">
                        <div className="h-1.5 w-16 overflow-hidden rounded-full bg-slate-200">
                          <div
                            className={cn(
                              'h-full',
                              s.recommendationScore >= 80
                                ? 'bg-emerald-500'
                                : s.recommendationScore >= 60
                                  ? 'bg-amber-500'
                                  : 'bg-rose-500',
                            )}
                            style={{ width: `${s.recommendationScore}%` }}
                          />
                        </div>
                        <span className="text-[10px] font-medium text-slate-600">
                          {s.recommendationScore}
                        </span>
                      </div>
                    </td>
                    <td className="px-3 py-2 text-xs text-slate-600">{s.recommendedAction}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {/* Recommendation panel */}
        {activeStrategy ? (
          <div
            className={cn(
              'mt-4 rounded-xl p-4',
              activeStrategy.isRecommended
                ? 'bg-gradient-to-br from-emerald-50 to-teal-50 ring-1 ring-emerald-200'
                : 'bg-slate-50 ring-1 ring-slate-200',
            )}
          >
            <div className="flex items-start justify-between gap-4">
              <div className="flex-1">
                <div className="flex items-center gap-2">
                  <Wand2 className={cn('h-4 w-4', activeStrategy.isRecommended ? 'text-emerald-600' : 'text-slate-500')} />
                  <span className="text-sm font-semibold text-slate-900">
                    {activeStrategy.isRecommended ? 'คำแนะนำของ AI CFO' : 'กลยุทธ์ที่เลือก'} —{' '}
                    {activeStrategy.labelTh}
                  </span>
                </div>
                <p className="mt-2 text-sm leading-relaxed text-slate-700">
                  {pond.id === 'pond-004' && activeStrategy.kind === 'partial-60'
                    ? 'แนะนำจับบางส่วน 60% เพื่อปลดล็อกเงินสดสำหรับจ่ายเจ้าหนี้ Feed Plus 850,000 บาทภายใน 7 วัน และยังเหลือกุ้ง 40% เพื่อเติบโตต่อในช่วงราคาตลาดดี'
                    : activeStrategy.recommendedAction}
                </p>
                {(activeStrategy.pros?.length ?? 0) > 0 || (activeStrategy.cons?.length ?? 0) > 0 ? (
                  <div className="mt-3 grid gap-3 text-xs md:grid-cols-2">
                    {activeStrategy.pros && activeStrategy.pros.length > 0 ? (
                      <div>
                        <div className="text-[10px] font-semibold uppercase tracking-wider text-emerald-700">
                          ข้อดี
                        </div>
                        <ul className="mt-1 space-y-0.5 text-slate-700">
                          {activeStrategy.pros.map((p) => (
                            <li key={p} className="flex items-start gap-1.5">
                              <CheckCircle2 className="mt-0.5 h-3 w-3 shrink-0 text-emerald-500" />
                              {p}
                            </li>
                          ))}
                        </ul>
                      </div>
                    ) : null}
                    {activeStrategy.cons && activeStrategy.cons.length > 0 ? (
                      <div>
                        <div className="text-[10px] font-semibold uppercase tracking-wider text-rose-700">
                          ข้อระวัง
                        </div>
                        <ul className="mt-1 space-y-0.5 text-slate-700">
                          {activeStrategy.cons.map((c) => (
                            <li key={c} className="flex items-start gap-1.5">
                              <TrendingUp className="mt-0.5 h-3 w-3 shrink-0 rotate-90 text-rose-400" />
                              {c}
                            </li>
                          ))}
                        </ul>
                      </div>
                    ) : null}
                  </div>
                ) : null}
              </div>
              <div className="shrink-0 text-right">
                <div className="text-[10px] uppercase tracking-wider text-slate-500">ปลดเงินสด</div>
                <div className="text-2xl font-bold text-slate-900">
                  {formatTHBCompact(activeStrategy.cashIn)}
                </div>
                <Button variant="success" className="mt-2">
                  สร้างแผนจับ {activeStrategy.labelTh}
                </Button>
              </div>
            </div>
          </div>
        ) : null}
      </CardBody>
    </Card>
  );
}
