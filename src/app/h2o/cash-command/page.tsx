import { AppShell } from '@/components/h2o/layout/app-shell';
import { CashflowTideChart } from '@/components/h2o/dashboard/cashflow-tide-chart';
import { ScenarioMini } from '@/components/h2o/dashboard/scenario-mini';
import { Card, CardBody, CardHeader } from '@/components/h2o/ui/card';
import { Badge } from '@/components/h2o/ui/badge';
import { mockCashEvents } from '@/data/h2o/mock-cashflow';
import { formatTHB, formatThaiDateShort } from '@/lib/h2o/utils';

export default function CashCommandPage() {
  return (
    <AppShell
      title="Cash Command"
      subtitle="ห้องบังคับการเงินสด — เห็นทุก inflow และ outflow ใน 14 วัน"
    >
      <div className="space-y-5">
        <div className="grid gap-5 xl:grid-cols-3">
          <div className="xl:col-span-2">
            <CashflowTideChart />
          </div>
          <ScenarioMini />
        </div>

        <Card>
          <CardHeader
            title="รายการเงินสดที่กำลังจะเกิด"
            subtitle="คาดการณ์ตามวันที่ — รวมความน่าจะเป็นในเหตุการณ์ฝั่งรับ"
          />
          <CardBody>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[720px] text-sm">
                <thead className="bg-slate-50 text-xs uppercase tracking-wider text-slate-500">
                  <tr>
                    <th className="px-3 py-2 text-left">วันที่</th>
                    <th className="px-3 py-2 text-left">รายการ</th>
                    <th className="px-3 py-2 text-left">คู่ค้า</th>
                    <th className="px-3 py-2 text-center">สถานะ</th>
                    <th className="px-3 py-2 text-right">เข้า</th>
                    <th className="px-3 py-2 text-right">ออก</th>
                    <th className="px-3 py-2 text-center">ความน่าจะเป็น</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {mockCashEvents.map((e) => (
                    <tr key={e.id} className="hover:bg-slate-50">
                      <td className="px-3 py-2 text-slate-700">{formatThaiDateShort(e.date)}</td>
                      <td className="px-3 py-2 font-medium text-slate-900">{e.category}</td>
                      <td className="px-3 py-2 text-slate-600">{e.counterparty ?? '—'}</td>
                      <td className="px-3 py-2 text-center">
                        <Badge
                          tone={
                            e.status === 'overdue'
                              ? 'red'
                              : e.status === 'projected'
                                ? 'sky'
                                : e.status === 'paid'
                                  ? 'green'
                                  : 'amber'
                          }
                        >
                          {e.status}
                        </Badge>
                      </td>
                      <td className="px-3 py-2 text-right font-mono text-emerald-700">
                        {e.direction === 'in' ? formatTHB(e.amount) : ''}
                      </td>
                      <td className="px-3 py-2 text-right font-mono text-rose-700">
                        {e.direction === 'out' ? formatTHB(e.amount) : ''}
                      </td>
                      <td className="px-3 py-2 text-center text-xs text-slate-500">
                        {typeof e.confidence === 'number'
                          ? `${Math.round(e.confidence * 100)}%`
                          : '—'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardBody>
        </Card>
      </div>
    </AppShell>
  );
}
