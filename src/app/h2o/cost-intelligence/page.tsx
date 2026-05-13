import { BarChart3 } from 'lucide-react';
import { AppShell } from '@/components/h2o/layout/app-shell';
import { PagePlaceholder } from '@/components/h2o/ui/page-placeholder';

export default function CostIntelligencePage() {
  return (
    <AppShell
      title="Cost Intelligence"
      subtitle="ตรวจหาต้นทุนรั่ว — feed, เคมี, ไฟฟ้า, แรงงาน"
    >
      <PagePlaceholder
        title="Cost Intelligence"
        description="ระบบจับ pattern ของต้นทุนรั่ว และเปรียบเทียบ unit cost รายบ่อ รายลอต รายผู้ขาย เพื่อชี้จุดที่ควรแก้"
        icon={BarChart3}
        features={[
          'Unit cost / kg shrimp รายบ่อ',
          'Feed lot vs FCR vs cost variance',
          'Anomaly detector สำหรับ outflow',
          'เปรียบเทียบราคาผู้ขาย feed/chemical',
        ]}
      />
    </AppShell>
  );
}
