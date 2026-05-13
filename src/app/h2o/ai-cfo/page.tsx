import { AppShell } from '@/components/h2o/layout/app-shell';
import { AiCfoCopilot } from '@/components/h2o/dashboard/ai-cfo-copilot';

export default function AiCfoPage() {
  return (
    <AppShell
      title="AI CFO Copilot"
      subtitle="ผู้ช่วยตัดสินใจ — เชื่อมข้อมูลเงินสด เครดิต บ่อกุ้งแบบ realtime"
    >
      <div className="mx-auto h-[calc(100vh-9rem)] max-w-3xl">
        <AiCfoCopilot />
      </div>
    </AppShell>
  );
}
