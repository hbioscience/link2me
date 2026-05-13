import { Calculator } from 'lucide-react';
import { AppShell } from '@/components/h2o/layout/app-shell';
import { PagePlaceholder } from '@/components/h2o/ui/page-placeholder';

export default function AccountingCorePage() {
  return (
    <AppShell
      title="Accounting Core"
      subtitle="บัญชีหลังบ้าน — ผูกกับการตัดสินใจของ CEO Cockpit"
    >
      <PagePlaceholder
        title="Accounting Core"
        description="ระบบบัญชี double-entry ที่ทำงานเงียบๆ ทุกการตัดสินใจของ CEO Cockpit สร้าง journal entry ให้อัตโนมัติ"
        icon={Calculator}
        features={[
          'Chart of accounts สำหรับฟาร์มกุ้ง',
          'Journal & ledger',
          'Biological asset valuation',
          'งบกำไรขาดทุน / งบดุล / งบกระแสเงินสด',
          'รายงานภาษี VAT',
        ]}
      />
    </AppShell>
  );
}
