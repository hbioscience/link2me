import { Check, X } from 'lucide-react';
import { AppShell } from '@/components/h2o/layout/app-shell';
import { Card, CardBody, CardHeader } from '@/components/h2o/ui/card';
import { Badge } from '@/components/h2o/ui/badge';
import { Button } from '@/components/h2o/ui/button';
import { mockApprovals, mockTasks } from '@/data/h2o/mock-decisions';
import { formatTHB, formatThaiDate } from '@/lib/h2o/utils';

export default function DocumentsPage() {
  return (
    <AppShell
      title="Documents & Approval"
      subtitle="ของอนุมัติและงานเอกสาร — รออนุมัติ 3 รายการ"
    >
      <div className="grid gap-5 lg:grid-cols-2">
        <Card>
          <CardHeader title="รอ CEO อนุมัติ" subtitle={`${mockApprovals.length} รายการ`} />
          <CardBody>
            <ul className="space-y-2">
              {mockApprovals.map((a) => (
                <li
                  key={a.id}
                  className="flex items-center gap-3 rounded-xl border border-slate-200 p-3"
                >
                  <div className="min-w-0 flex-1">
                    <div className="text-sm font-medium text-slate-900">{a.description}</div>
                    <div className="text-xs text-slate-500">
                      {a.requestedBy} • {formatThaiDate(a.date)} •{' '}
                      {a.amount ? formatTHB(a.amount) : '—'}
                    </div>
                  </div>
                  <Button variant="success" size="sm" className="gap-1">
                    <Check className="h-3 w-3" /> อนุมัติ
                  </Button>
                  <Button variant="ghost" size="sm" className="gap-1">
                    <X className="h-3 w-3" /> ปฏิเสธ
                  </Button>
                </li>
              ))}
            </ul>
          </CardBody>
        </Card>

        <Card>
          <CardHeader title="งานที่ต้องทำวันนี้" />
          <CardBody>
            <ul className="space-y-2">
              {mockTasks.map((t) => (
                <li
                  key={t.id}
                  className="flex items-center gap-3 rounded-lg bg-slate-50 px-3 py-2 ring-1 ring-slate-100"
                >
                  <input
                    type="checkbox"
                    defaultChecked={t.status === 'done'}
                    className="h-4 w-4 rounded border-slate-300 text-indigo-600"
                  />
                  <div className="min-w-0 flex-1">
                    <div className="text-sm font-medium text-slate-900">{t.title}</div>
                    <div className="text-[11px] text-slate-500">
                      {t.assignee} • due {formatThaiDate(t.due)}
                    </div>
                  </div>
                  <Badge tone={t.priority === 'high' ? 'red' : t.priority === 'medium' ? 'amber' : 'slate'}>
                    {t.priority}
                  </Badge>
                </li>
              ))}
            </ul>
          </CardBody>
        </Card>
      </div>
    </AppShell>
  );
}
