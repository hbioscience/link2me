import { AppShell } from '@/components/h2o/layout/app-shell';
import { ScenarioMini } from '@/components/h2o/dashboard/scenario-mini';
import { CashflowTideChart } from '@/components/h2o/dashboard/cashflow-tide-chart';

export default function ScenarioPage() {
  return (
    <AppShell
      title="Scenario Simulator"
      subtitle="จำลองสถานการณ์ — ปรับตัวแปร แล้วดูผลกระทบทั้งระบบ"
    >
      <div className="grid gap-5 xl:grid-cols-[1fr_2fr]">
        <ScenarioMini />
        <CashflowTideChart />
      </div>
    </AppShell>
  );
}
