import { AppShell } from '@/components/h2o/layout/app-shell';
import { CreditControlTower } from '@/components/h2o/dashboard/credit-control-tower';
import { Card, CardBody, CardHeader } from '@/components/h2o/ui/card';
import { Badge } from '@/components/h2o/ui/badge';
import { Button } from '@/components/h2o/ui/button';
import { mockAP, mockAR } from '@/data/h2o/mock-credit';
import { formatTHB, formatThaiDate } from '@/lib/h2o/utils';
import { priorityAPQueue } from '@/lib/h2o/calculations/credit-risk';

export default function CreditControlPage() {
  return (
    <AppShell
      title="Credit Control"
      subtitle="ควบคุมเครดิตทั้งฝั่งรับและจ่าย — รักษาความสัมพันธ์กับ supplier critical"
    >
      <div className="space-y-5">
        <CreditControlTower />

        <div className="grid gap-5 lg:grid-cols-2">
          <Card>
            <CardHeader title="ลูกหนี้ทั้งหมด" subtitle="เรียงตามวันค้างชำระ" />
            <CardBody>
              <ul className="divide-y divide-slate-100">
                {mockAR.map((r) => (
                  <li key={r.id} className="flex items-center justify-between gap-3 py-2.5">
                    <div className="min-w-0 flex-1">
                      <div className="truncate text-sm font-medium text-slate-900">{r.customerName}</div>
                      <div className="text-[11px] text-slate-500">
                        Inv {r.invoiceNumber} • ครบ {formatThaiDate(r.dueDate)}
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="font-mono text-sm font-semibold text-slate-900">{formatTHB(r.balance)}</div>
                      <Badge
                        tone={r.status === 'overdue' ? 'red' : r.status === 'due-soon' ? 'amber' : 'green'}
                        className="mt-0.5"
                      >
                        {r.status}
                      </Badge>
                    </div>
                    <Button variant="subtle" size="sm">
                      ติดตาม
                    </Button>
                  </li>
                ))}
              </ul>
            </CardBody>
          </Card>

          <Card>
            <CardHeader title="คิวจ่ายเจ้าหนี้ — AI แนะนำลำดับ" subtitle="critical ก่อน + ใกล้ครบกำหนด" />
            <CardBody>
              <ol className="space-y-2">
                {priorityAPQueue(mockAP).map((r, i) => (
                  <li
                    key={r.id}
                    className="flex items-center justify-between gap-3 rounded-lg bg-slate-50 px-3 py-2 ring-1 ring-slate-100"
                  >
                    <div className="flex items-center gap-3">
                      <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-white text-xs font-bold text-slate-700 ring-1 ring-slate-200">
                        {i + 1}
                      </div>
                      <div className="min-w-0">
                        <div className="text-sm font-medium text-slate-900">{r.supplierName}</div>
                        <div className="text-[11px] text-slate-500">{r.rationale}</div>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="font-mono text-sm font-semibold text-slate-900">{formatTHB(r.balance)}</div>
                      <Badge
                        tone={
                          r.priority === 'critical'
                            ? 'red'
                            : r.priority === 'high'
                              ? 'orange'
                              : 'amber'
                        }
                        className="mt-0.5"
                      >
                        {r.priority}
                      </Badge>
                    </div>
                    <Button size="sm">จ่าย</Button>
                  </li>
                ))}
              </ol>
            </CardBody>
          </Card>
        </div>
      </div>
    </AppShell>
  );
}
