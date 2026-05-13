import { AppShell } from '@/components/h2o/layout/app-shell';
import { KpiGrid } from '@/components/h2o/dashboard/kpi-grid';
import { DecisionAlertStrip } from '@/components/h2o/dashboard/decision-alert-strip';
import { CashflowTideChart } from '@/components/h2o/dashboard/cashflow-tide-chart';
import { CfoPulseRing } from '@/components/h2o/dashboard/cfo-pulse-ring';
import { CreditControlTower } from '@/components/h2o/dashboard/credit-control-tower';
import { PondMap } from '@/components/h2o/dashboard/pond-map';
import { HarvestStrategyEngine } from '@/components/h2o/dashboard/harvest-strategy-engine';
import { AiCfoCopilot } from '@/components/h2o/dashboard/ai-cfo-copilot';
import { DecisionLog } from '@/components/h2o/dashboard/decision-log';
import { ScenarioMini } from '@/components/h2o/dashboard/scenario-mini';

export default function CEOCockpitPage() {
  return (
    <AppShell
      title="วันนี้ต้องตัดสินใจอะไร?"
      subtitle="CEO Cockpit • Siam Aqua Wealth • ฟาร์มสมุทรสาคร 1"
    >
      <div className="space-y-5">
        {/* A: Top KPIs */}
        <KpiGrid />

        {/* B: Decision alert strip */}
        <DecisionAlertStrip />

        {/* C + D: Cashflow + Pulse */}
        <div className="grid gap-5 xl:grid-cols-3">
          <div className="xl:col-span-2">
            <CashflowTideChart />
          </div>
          <CfoPulseRing />
        </div>

        {/* E: Credit Control Tower */}
        <CreditControlTower />

        {/* F: Pond Map */}
        <PondMap />

        {/* G: Harvest Strategy Engine */}
        <HarvestStrategyEngine />

        {/* H + I + scenario */}
        <div className="grid gap-5 xl:grid-cols-3">
          <ScenarioMini />
          <AiCfoCopilot />
          <DecisionLog />
        </div>
      </div>
    </AppShell>
  );
}
