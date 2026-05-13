import { AppShell } from '@/components/h2o/layout/app-shell';
import { Card, CardBody, CardHeader } from '@/components/h2o/ui/card';
import { Badge } from '@/components/h2o/ui/badge';
import { mockTeamKPIs } from '@/data/h2o/mock-kpi';
import { cn } from '@/lib/h2o/utils';

export default function TeamKPIPage() {
  return (
    <AppShell
      title="Team KPI"
      subtitle="ตัวชี้วัดทีม — FCR, DSO, ต้นทุน feed/กก., นัดจับตรงเวลา"
    >
      <Card>
        <CardHeader title="KPI รายคน / รายทีม" />
        <CardBody>
          <div className="grid gap-3 md:grid-cols-2">
            {mockTeamKPIs.map((k) => {
              const onTarget = k.value <= k.target;
              return (
                <div
                  key={k.id}
                  className="rounded-xl border border-slate-200 p-4 transition-shadow hover:shadow-sm"
                >
                  <div className="flex items-start justify-between">
                    <div>
                      <div className="text-sm font-semibold text-slate-900">{k.memberName}</div>
                      <div className="text-xs text-slate-500">{k.metric}</div>
                    </div>
                    <Badge tone={onTarget ? 'green' : 'amber'}>
                      {onTarget ? 'ผ่านเป้า' : 'เฝ้าระวัง'}
                    </Badge>
                  </div>
                  <div className="mt-3 flex items-baseline gap-1.5">
                    <span className={cn('text-2xl font-bold', onTarget ? 'text-emerald-600' : 'text-amber-600')}>
                      {k.value}
                    </span>
                    <span className="text-xs text-slate-400">{k.unit}</span>
                    <span className="ml-auto text-xs text-slate-500">เป้า {k.target}{k.unit}</span>
                  </div>
                </div>
              );
            })}
          </div>
        </CardBody>
      </Card>
    </AppShell>
  );
}
