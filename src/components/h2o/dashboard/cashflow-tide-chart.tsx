'use client';

import {
  Area,
  AreaChart,
  CartesianGrid,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Card, CardBody, CardHeader } from '@/components/h2o/ui/card';
import { Badge } from '@/components/h2o/ui/badge';
import { mockCashCurve } from '@/data/h2o/mock-cashflow';
import { detectCashRisk } from '@/lib/h2o/calculations/cashflow';
import { formatTHBCompact, formatThaiDateShort } from '@/lib/h2o/utils';

interface TooltipPayload {
  payload: {
    date: string;
    balance: number;
    inflow: number;
    outflow: number;
    minBuffer: number;
  };
}

function CustomTooltip({ active, payload }: { active?: boolean; payload?: TooltipPayload[] }) {
  if (!active || !payload || payload.length === 0) return null;
  const p = payload[0]?.payload;
  if (!p) return null;
  return (
    <div className="rounded-lg border border-slate-200 bg-white/95 px-3 py-2 text-xs shadow-md backdrop-blur">
      <div className="font-semibold text-slate-900">{formatThaiDateShort(p.date)}</div>
      <div className="mt-1 space-y-0.5">
        <div className="flex items-center justify-between gap-4">
          <span className="text-slate-500">ยอดเงินสด</span>
          <span className="font-medium text-slate-900">{formatTHBCompact(p.balance)}</span>
        </div>
        <div className="flex items-center justify-between gap-4">
          <span className="text-emerald-600">เข้า</span>
          <span className="font-medium text-emerald-700">+{formatTHBCompact(p.inflow)}</span>
        </div>
        <div className="flex items-center justify-between gap-4">
          <span className="text-rose-600">ออก</span>
          <span className="font-medium text-rose-700">-{formatTHBCompact(p.outflow)}</span>
        </div>
      </div>
    </div>
  );
}

export function CashflowTideChart() {
  const risk = detectCashRisk(mockCashCurve);
  const data = mockCashCurve.map((d) => ({
    ...d,
    displayDate: formatThaiDateShort(d.date),
  }));

  return (
    <Card>
      <CardHeader
        title="Cashflow Tide — กระแสเงินสด 14 วัน"
        subtitle="คาดการณ์ระดับน้ำเงินสด พร้อมแนวกันชนขั้นต่ำ"
        right={
          <div className="flex items-center gap-2">
            <Badge tone="amber">เฝ้าระวัง</Badge>
            <span className="text-xs text-slate-500">
              ต่ำสุด {formatTHBCompact(risk.minBalance)}
            </span>
          </div>
        }
      />
      <CardBody>
        <div className="h-72 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={data} margin={{ top: 4, right: 12, left: 8, bottom: 4 }}>
              <defs>
                <linearGradient id="tideFill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#06b6d4" stopOpacity={0.4} />
                  <stop offset="100%" stopColor="#0ea5e9" stopOpacity={0.04} />
                </linearGradient>
                <linearGradient id="tideStroke" x1="0" y1="0" x2="1" y2="0">
                  <stop offset="0%" stopColor="#0ea5e9" />
                  <stop offset="100%" stopColor="#6366f1" />
                </linearGradient>
              </defs>
              <CartesianGrid stroke="#e2e8f0" strokeDasharray="3 3" vertical={false} />
              <XAxis
                dataKey="displayDate"
                stroke="#94a3b8"
                tickLine={false}
                axisLine={false}
                fontSize={11}
              />
              <YAxis
                stroke="#94a3b8"
                tickLine={false}
                axisLine={false}
                fontSize={11}
                tickFormatter={(v: number) => formatTHBCompact(v)}
                width={70}
              />
              <Tooltip content={<CustomTooltip />} />
              <ReferenceLine
                y={1_250_000}
                stroke="#f43f5e"
                strokeDasharray="4 4"
                label={{
                  value: 'แนวกันชนขั้นต่ำ',
                  fill: '#f43f5e',
                  fontSize: 10,
                  position: 'insideTopRight',
                }}
              />
              <Area
                type="monotone"
                dataKey="balance"
                stroke="url(#tideStroke)"
                strokeWidth={2.5}
                fill="url(#tideFill)"
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        <div className="mt-4 grid grid-cols-3 gap-3 border-t border-slate-100 pt-3 text-xs">
          <div>
            <div className="text-slate-500">เงินสดเริ่มต้น</div>
            <div className="font-semibold text-slate-900">{formatTHBCompact(3_420_000)}</div>
          </div>
          <div>
            <div className="text-slate-500">วันเสี่ยงเงินสดติดลบ</div>
            <div className="font-semibold text-rose-600">
              {risk.belowBuffer && risk.riskDate ? formatThaiDateShort(risk.riskDate) : 'ไม่พบ'}
            </div>
          </div>
          <div>
            <div className="text-slate-500">ช่องว่างที่ต้องเติม</div>
            <div className="font-semibold text-orange-600">
              {risk.shortfall > 0 ? formatTHBCompact(risk.shortfall) : '—'}
            </div>
          </div>
        </div>
      </CardBody>
    </Card>
  );
}
