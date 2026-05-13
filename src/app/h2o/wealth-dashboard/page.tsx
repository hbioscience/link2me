import { Coins, TrendingUp } from 'lucide-react';
import { AppShell } from '@/components/h2o/layout/app-shell';
import { Card, CardBody, CardHeader } from '@/components/h2o/ui/card';
import { Badge } from '@/components/h2o/ui/badge';
import { mockWealthScore } from '@/data/h2o/mock-kpi';
import { wealthBadge } from '@/lib/h2o/calculations/wealth-score';
import { cn } from '@/lib/h2o/utils';

const componentLabels: Record<keyof typeof mockWealthScore.components, string> = {
  cashHealth: 'สภาพคล่อง',
  creditHealth: 'เครดิต',
  pondProfitHealth: 'กำไรบ่อ',
  costEfficiency: 'ประสิทธิภาพต้นทุน',
  biologicalAssetValue: 'มูลค่าสินทรัพย์ชีวภาพ',
  retainedProfit: 'กำไรสะสม',
};

export default function WealthDashboardPage() {
  const w = mockWealthScore;
  const badge = wealthBadge(w.total);
  const radius = 76;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (w.total / 100) * circumference;

  return (
    <AppShell
      title="Wealth Dashboard"
      subtitle="ดัชนีความมั่งคั่งสะสมของฟาร์ม • Farm Wealth Accumulation Score"
    >
      <div className="grid gap-5 lg:grid-cols-[1fr_2fr]">
        <Card className="bg-gradient-to-br from-violet-50 via-indigo-50 to-sky-50">
          <CardBody>
            <div className="flex flex-col items-center gap-4 py-4">
              <div className="relative h-44 w-44">
                <svg className="-rotate-90" viewBox="0 0 200 200">
                  <circle cx="100" cy="100" r={radius} fill="none" stroke="#e2e8f0" strokeWidth="12" />
                  <circle
                    cx="100"
                    cy="100"
                    r={radius}
                    fill="none"
                    stroke="url(#wealthGrad)"
                    strokeWidth="12"
                    strokeLinecap="round"
                    strokeDasharray={circumference}
                    strokeDashoffset={offset}
                  />
                  <defs>
                    <linearGradient id="wealthGrad" x1="0" y1="0" x2="1" y2="1">
                      <stop offset="0%" stopColor="#8b5cf6" />
                      <stop offset="100%" stopColor="#06b6d4" />
                    </linearGradient>
                  </defs>
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <div className="text-5xl font-bold text-slate-900">{w.total}</div>
                  <div className="text-xs uppercase tracking-wider text-slate-500">/ 100</div>
                </div>
              </div>
              <div className="text-center">
                <div className="text-sm font-semibold text-slate-900">ดัชนีความมั่งคั่งสะสมของฟาร์ม</div>
                <Badge tone={badge.tone as 'green' | 'amber' | 'red'} className="mt-2">
                  <Coins className="h-3 w-3" /> {badge.label}
                </Badge>
                <div className="mt-2 inline-flex items-center gap-1 text-xs text-emerald-700">
                  <TrendingUp className="h-3 w-3" />+{w.monthlyDelta} จุดในเดือนนี้
                </div>
              </div>
            </div>
          </CardBody>
        </Card>

        <Card>
          <CardHeader
            title="องค์ประกอบความมั่งคั่ง"
            subtitle="คะแนนรวมจาก 6 มิติของระบบ CFO"
          />
          <CardBody>
            <div className="space-y-3">
              {Object.entries(w.components).map(([key, score]) => {
                const label = componentLabels[key as keyof typeof componentLabels];
                return (
                  <div key={key}>
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-medium text-slate-700">{label}</span>
                      <span className="font-mono font-semibold text-slate-900">{score} / 100</span>
                    </div>
                    <div className="mt-1 h-2 overflow-hidden rounded-full bg-slate-100">
                      <div
                        className={cn(
                          'h-full rounded-full',
                          score >= 80
                            ? 'bg-emerald-500'
                            : score >= 65
                              ? 'bg-amber-500'
                              : 'bg-rose-500',
                        )}
                        style={{ width: `${score}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="mt-5 rounded-xl bg-slate-50 p-3 text-xs text-slate-600 ring-1 ring-slate-100">
              <strong className="text-slate-900">คำแนะนำ AI CFO:</strong>{' '}
              ขยับ Cash Health จาก 62 → 75 ด้วยการจับบางส่วนบ่อ 4 60% และเร่งเก็บลูกค้า A 50%
              คาด Wealth Score รวมขยับขึ้นเป็น 80 ภายใน 14 วัน
            </div>
          </CardBody>
        </Card>
      </div>
    </AppShell>
  );
}
