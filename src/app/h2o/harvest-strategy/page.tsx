import { AppShell } from '@/components/h2o/layout/app-shell';
import { PondMap } from '@/components/h2o/dashboard/pond-map';
import { HarvestStrategyEngine } from '@/components/h2o/dashboard/harvest-strategy-engine';

export default function HarvestStrategyPage() {
  return (
    <AppShell
      title="Harvest Strategy"
      subtitle="ตัดสินใจการจับ — เต็มบ่อ บางส่วน ย้าย หรือรอ"
    >
      <div className="space-y-5">
        <PondMap />
        <HarvestStrategyEngine />
      </div>
    </AppShell>
  );
}
