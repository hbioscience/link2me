'use client';

import { Droplets, TrendingDown, TrendingUp } from 'lucide-react';
import { Card, CardBody, CardHeader } from '@/components/h2o/ui/card';
import { Badge } from '@/components/h2o/ui/badge';
import { mockPonds } from '@/data/h2o/mock-ponds';
import { useH2OStore } from '@/stores/h2o-store';
import { pondStatusColor } from '@/lib/h2o/calculations/pond-profit';
import { cn, formatNumber, formatPercent, formatTHBCompact } from '@/lib/h2o/utils';
import type { Pond } from '@/types/h2o/pond';

function PondCard({ p, selected, onClick }: { p: Pond; selected: boolean; onClick: () => void }) {
  const style = pondStatusColor[p.status];
  const profitPositive = p.forecastProfit >= 0;
  const ProfitIcon = profitPositive ? TrendingUp : TrendingDown;

  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        'group relative flex flex-col items-stretch gap-2 rounded-xl bg-white p-3 text-left ring-1 transition-all hover:-translate-y-0.5 hover:shadow-md',
        selected ? 'ring-2 ring-indigo-500 shadow-md' : 'ring-slate-200',
      )}
    >
      <div className="flex items-start justify-between">
        <div>
          <div className="text-xs text-slate-500">บ่อ</div>
          <div className="text-lg font-bold tracking-tight text-slate-900">#{p.number}</div>
        </div>
        <div className={cn('flex h-8 w-8 items-center justify-center rounded-lg ring-1', style.bg, style.ring)}>
          <Droplets className={cn('h-4 w-4', style.text)} />
        </div>
      </div>

      <Badge
        tone={
          p.status === 'profitable'
            ? 'emerald'
            : p.status === 'harvest-ready'
              ? 'sky'
              : p.status === 'watch'
                ? 'amber'
                : p.status === 'cost-pressure'
                  ? 'orange'
                  : p.status === 'loss-risk'
                    ? 'red'
                    : 'slate'
        }
        className="self-start"
      >
        {p.statusLabelTh}
      </Badge>

      {p.status !== 'closed' ? (
        <div className="space-y-1 text-[11px] text-slate-600">
          <div className="flex justify-between">
            <span>Biomass</span>
            <span className="font-medium text-slate-900">{formatNumber(p.cycle.biomassKg)} กก.</span>
          </div>
          <div className="flex justify-between">
            <span>Size</span>
            <span className="font-medium text-slate-900">{p.cycle.averageSizePerKg} ตัว/กก.</span>
          </div>
          <div className="flex justify-between">
            <span>FCR</span>
            <span className="font-medium text-slate-900">{p.cycle.feedConversionRatio.toFixed(2)}</span>
          </div>
          <div className="flex justify-between">
            <span>Survival</span>
            <span className="font-medium text-slate-900">
              {formatPercent(p.cycle.survivalRate)}
            </span>
          </div>
        </div>
      ) : (
        <div className="text-[11px] text-slate-500">ปิดรอบ — รอลงรอบใหม่</div>
      )}

      <div className="mt-1 border-t border-slate-100 pt-2">
        <div className="flex items-center justify-between">
          <span className="text-[10px] text-slate-500">กำไรคาดการณ์</span>
          <span
            className={cn(
              'inline-flex items-center gap-0.5 text-sm font-bold',
              profitPositive ? 'text-emerald-600' : 'text-rose-600',
            )}
          >
            <ProfitIcon className="h-3 w-3" />
            {formatTHBCompact(p.forecastProfit)}
          </span>
        </div>
      </div>
    </button>
  );
}

export function PondMap() {
  const { selectedPondId, setSelectedPondId } = useH2OStore();
  return (
    <Card>
      <CardHeader
        title="Pond Map — แผนที่ฟาร์ม 11 บ่อ"
        subtitle="คลิกเลือกบ่อเพื่อดูตัวเลือกการจับ"
        right={
          <div className="flex items-center gap-3 text-[10px] text-slate-500">
            <span className="flex items-center gap-1">
              <span className="h-2 w-2 rounded-full bg-emerald-500" />
              กำไร
            </span>
            <span className="flex items-center gap-1">
              <span className="h-2 w-2 rounded-full bg-sky-500" />
              พร้อมจับ
            </span>
            <span className="flex items-center gap-1">
              <span className="h-2 w-2 rounded-full bg-amber-500" />
              เฝ้าระวัง
            </span>
            <span className="flex items-center gap-1">
              <span className="h-2 w-2 rounded-full bg-orange-500" />
              ต้นทุนพุ่ง
            </span>
            <span className="flex items-center gap-1">
              <span className="h-2 w-2 rounded-full bg-rose-500" />
              ขาดทุน
            </span>
            <span className="flex items-center gap-1">
              <span className="h-2 w-2 rounded-full bg-slate-400" />
              ปิด
            </span>
          </div>
        }
      />
      <CardBody>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
          {mockPonds.map((p) => (
            <PondCard
              key={p.id}
              p={p}
              selected={selectedPondId === p.id}
              onClick={() => setSelectedPondId(p.id)}
            />
          ))}
        </div>
      </CardBody>
    </Card>
  );
}
