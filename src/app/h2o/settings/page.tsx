import { Settings as SettingsIcon } from 'lucide-react';
import { AppShell } from '@/components/h2o/layout/app-shell';
import { PagePlaceholder } from '@/components/h2o/ui/page-placeholder';

export default function SettingsPage() {
  return (
    <AppShell title="Settings" subtitle="ตั้งค่าระบบ ผู้ใช้ ฟาร์ม และการแจ้งเตือน">
      <PagePlaceholder
        title="Settings"
        description="จัดการบริษัท ฟาร์ม บ่อ ทีม สิทธิ์การใช้งาน การแจ้งเตือน และการเชื่อมต่อระบบภายนอก"
        icon={SettingsIcon}
        features={[
          'Company & farm profile',
          'User roles & permissions',
          'Notification rules',
          'Bank / OCR / e-Tax integration',
          'AI CFO Copilot tuning',
        ]}
      />
    </AppShell>
  );
}
