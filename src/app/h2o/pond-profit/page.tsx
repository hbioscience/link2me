import { AppShell } from '@/components/h2o/layout/app-shell';
import { PondMap } from '@/components/h2o/dashboard/pond-map';
import { Card, CardBody, CardHeader } from '@/components/h2o/ui/card';
import { Badge } from '@/components/h2o/ui/badge';
import { mockPonds } from '@/data/h2o/mock-ponds';
import { pondMargin } from '@/lib/h2o/calculations/pond-profit';
import { formatNumber, formatPercent, formatTHB, formatTHBCompact } from '@/lib/h2o/utils';

export default function PondProfitPage() {
  const ranked = [...mockPonds].sort((a, b) => b.forecastProfit - a.forecastProfit);

  return (
    <AppShell
      title="Pond Profit"
      subtitle="กำไรรายบ่อ • ดูว่าใครสร้างเงิน ใครเผาเงิน"
    >
      <div className="space-y-5">
        <PondMap />

        <Card>
          <CardHeader title="ตารางกำไร-ขาดทุนรายบ่อ" subtitle="เรียงตามกำไรคาดการณ์ มาก → น้อย" />
          <CardBody>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[860px] text-sm">
                <thead className="bg-slate-50 text-xs uppercase tracking-wider text-slate-500">
                  <tr>
                    <th className="px-3 py-2 text-left">บ่อ</th>
                    <th className="px-3 py-2 text-center">สถานะ</th>
                    <th className="px-3 py-2 text-right">Biomass</th>
                    <th className="px-3 py-2 text-right">ต้นทุนสะสม</th>
                    <th className="px-3 py-2 text-right">มูลค่าตลาด</th>
                    <th className="px-3 py-2 text-right">กำไรคาดการณ์</th>
                    <th className="px-3 py-2 text-right">Margin</th>
                    <th className="px-3 py-2 text-center">FCR</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {ranked.map((p) => {
                    const margin = pondMargin(p);
                    return (
                      <tr key={p.id} className="hover:bg-slate-50">
                        <td className="px-3 py-2 font-semibold text-slate-900">บ่อ #{p.number}</td>
                        <td className="px-3 py-2 text-center">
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
                          >
                            {p.statusLabelTh}
                          </Badge>
                        </td>
                        <td className="px-3 py-2 text-right font-mono">{formatNumber(p.cycle.biomassKg)}</td>
                        <td className="px-3 py-2 text-right font-mono text-slate-700">
                          {formatTHB(p.cycle.accumulatedCost)}
                        </td>
                        <td className="px-3 py-2 text-right font-mono text-slate-700">
                          {formatTHB(p.cycle.currentMarketValue)}
                        </td>
                        <td
                          className={
                            'px-3 py-2 text-right font-mono font-semibold ' +
                            (p.forecastProfit >= 0 ? 'text-emerald-700' : 'text-rose-700')
                          }
                        >
                          {formatTHBCompact(p.forecastProfit)}
                        </td>
                        <td className="px-3 py-2 text-right font-mono text-slate-700">
                          {formatPercent(margin, 1)}
                        </td>
                        <td className="px-3 py-2 text-center font-mono text-slate-700">
                          {p.cycle.feedConversionRatio.toFixed(2)}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </CardBody>
        </Card>
      </div>
    </AppShell>
  );
}
