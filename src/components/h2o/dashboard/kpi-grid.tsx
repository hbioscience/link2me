import {
  AlertTriangle,
  ArrowDownToLine,
  ArrowUpFromLine,
  Banknote,
  Clock,
  ShieldAlert,
  Trophy,
} from 'lucide-react';
import { KpiCard } from './kpi-card';
import { mockFinancialSummary } from '@/data/h2o/mock-cashflow';
import { formatTHBCompact } from '@/lib/h2o/utils';

export function KpiGrid() {
  const s = mockFinancialSummary;
  return (
    <div className="grid grid-cols-2 gap-3 md:grid-cols-4 xl:grid-cols-4">
      <KpiCard
        label="เงินสดคงเหลือ"
        value={formatTHBCompact(s.cashOnHand)}
        status="ปลอดภัยปานกลาง"
        tone="amber"
        icon={Banknote}
        trend="flat"
        trendLabel="0%"
      />
      <KpiCard
        label="เงินสดต่ำสุดคาดการณ์"
        value={formatTHBCompact(s.projectedMinCash)}
        status="ใน 9 วัน"
        tone="orange"
        icon={AlertTriangle}
        trend="down"
        trendLabel="-12%"
      />
      <KpiCard
        label="เงินเข้า 7 วัน"
        value={formatTHBCompact(s.inflow7d)}
        status="3 รายการรอเก็บ"
        tone="green"
        icon={ArrowDownToLine}
        trend="up"
        trendLabel="+8%"
      />
      <KpiCard
        label="เงินออก 7 วัน"
        value={formatTHBCompact(s.outflow7d)}
        status="5 รายการต้องจ่าย"
        tone="red"
        icon={ArrowUpFromLine}
        trend="up"
        trendLabel="+14%"
      />
      <KpiCard
        label="ต้องจ่ายเร็ว ๆ นี้"
        value={formatTHBCompact(s.upcomingPayables)}
        status="4 รายภายใน 7 วัน"
        tone="orange"
        icon={ShieldAlert}
        trend="flat"
        trendLabel="0%"
      />
      <KpiCard
        label="ลูกหนี้เกินกำหนด"
        value={formatTHBCompact(s.overdueReceivables)}
        status="2 ราย — risk สูง"
        tone="red"
        icon={Clock}
        trend="up"
        trendLabel="+5%"
      />
      <KpiCard
        label="Cash Runway"
        value={`${s.cashRunwayDays}`}
        unit="วัน"
        status="ต้องเก็บลูกค้า A ภายใน 14 วัน"
        tone="amber"
        icon={Clock}
        trend="down"
        trendLabel="-3 วัน"
      />
      <KpiCard
        label="Wealth Score"
        value={`${s.wealthScore}`}
        unit="/100"
        status="แข็งแรง — แนวโน้มขาขึ้น"
        tone="violet"
        icon={Trophy}
        trend="up"
        trendLabel="+4"
      />
    </div>
  );
}
