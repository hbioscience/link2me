'use client';

import { Sliders } from 'lucide-react';
import { Card, CardBody, CardHeader } from '@/components/h2o/ui/card';
import { Badge } from '@/components/h2o/ui/badge';
import { useH2OStore } from '@/stores/h2o-store';
import { mockFinancialSummary } from '@/data/h2o/mock-cashflow';
import { formatTHBCompact } from '@/lib/h2o/utils';

function Slider({
  label,
  value,
  unit,
  min,
  max,
  step,
  onChange,
  helper,
}: {
  label: string;
  value: number;
  unit: string;
  min: number;
  max: number;
  step: number;
  onChange: (n: number) => void;
  helper?: string;
}) {
  return (
    <div>
      <div className="flex items-center justify-between text-xs">
        <span className="font-medium text-slate-700">{label}</span>
        <span className="font-mono font-semibold text-indigo-600">
          {value}
          {unit}
        </span>
      </div>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="mt-1.5 h-1.5 w-full cursor-pointer appearance-none rounded-full bg-slate-200 accent-indigo-600"
      />
      {helper ? <div className="mt-1 text-[10px] text-slate-500">{helper}</div> : null}
    </div>
  );
}

export function ScenarioMini() {
  const {
    harvestPercent,
    customerPaymentDelay,
    feedPriceIncrease,
    setHarvestPercent,
    setCustomerPaymentDelay,
    setFeedPriceIncrease,
  } = useH2OStore();

  // mock-simulated impact
  const baseline = mockFinancialSummary.projectedMinCash;
  const harvestBoost = (harvestPercent / 60) * 726_000 - 726_000;
  const delayHit = customerPaymentDelay * -25_000;
  const feedHit = feedPriceIncrease * -45_000;
  const projectedMin = Math.max(0, baseline + harvestBoost + delayHit + feedHit);
  const delta = projectedMin - baseline;

  return (
    <Card>
      <CardHeader
        title={
          <span className="inline-flex items-center gap-2">
            <Sliders className="h-4 w-4 text-indigo-500" /> Scenario Simulator
          </span>
        }
        subtitle="ลองปรับ 3 ตัวแปร แล้วดูเงินสดต่ำสุดเปลี่ยนแปลง"
        right={
          <Badge tone={delta >= 0 ? 'green' : 'red'}>
            {delta >= 0 ? '+' : ''}
            {formatTHBCompact(delta)}
          </Badge>
        }
      />
      <CardBody className="space-y-4">
        <Slider
          label="จับบ่อ 4 (% ของ biomass)"
          value={harvestPercent}
          unit="%"
          min={0}
          max={100}
          step={10}
          onChange={setHarvestPercent}
          helper="60% = mocked sweet-spot"
        />
        <Slider
          label="ลูกค้า A ชำระล่าช้าเพิ่ม"
          value={customerPaymentDelay}
          unit=" วัน"
          min={0}
          max={30}
          step={1}
          onChange={setCustomerPaymentDelay}
          helper="ทุก +1 วัน = -25K เงินสดต่ำสุด (จำลอง)"
        />
        <Slider
          label="ราคาอาหารกุ้งขึ้น"
          value={feedPriceIncrease}
          unit="%"
          min={0}
          max={20}
          step={1}
          onChange={setFeedPriceIncrease}
          helper="ทุก +1% = -45K (อิงปริมาณ feed 30 วัน)"
        />

        <div className="rounded-xl bg-slate-900 p-3 text-slate-100">
          <div className="text-[10px] uppercase tracking-wider text-slate-400">
            เงินสดต่ำสุดคาดการณ์ใหม่
          </div>
          <div className="mt-0.5 text-xl font-bold">{formatTHBCompact(projectedMin)}</div>
          <div className="mt-0.5 text-[10px] text-slate-400">
            เทียบ baseline {formatTHBCompact(baseline)}
          </div>
        </div>
      </CardBody>
    </Card>
  );
}
