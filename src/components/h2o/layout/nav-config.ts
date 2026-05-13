import type { LucideIcon } from 'lucide-react';
import {
  Activity,
  BarChart3,
  Bot,
  Brain,
  CalculatorIcon,
  CheckSquare,
  Coins,
  CreditCard,
  FileText,
  GaugeCircle,
  LayoutDashboard,
  Settings,
  Sparkles,
  Users,
  Waves,
} from 'lucide-react';

export interface NavItem {
  href: string;
  labelTh: string;
  labelEn: string;
  icon: LucideIcon;
  badge?: string;
  section: 'cockpit' | 'finance' | 'operations' | 'intel' | 'system';
}

export const navItems: NavItem[] = [
  {
    href: '/h2o',
    labelTh: 'หน้าแรก CEO Cockpit',
    labelEn: 'CEO Cockpit',
    icon: LayoutDashboard,
    section: 'cockpit',
  },
  {
    href: '/h2o/cash-command',
    labelTh: 'Cash Command',
    labelEn: 'Cash Command',
    icon: Waves,
    section: 'finance',
  },
  {
    href: '/h2o/credit-control',
    labelTh: 'Credit Control',
    labelEn: 'Credit Control',
    icon: CreditCard,
    badge: '3',
    section: 'finance',
  },
  {
    href: '/h2o/pond-profit',
    labelTh: 'Pond Profit',
    labelEn: 'Pond Profit',
    icon: Activity,
    section: 'operations',
  },
  {
    href: '/h2o/harvest-strategy',
    labelTh: 'Harvest Strategy',
    labelEn: 'Harvest Strategy',
    icon: GaugeCircle,
    section: 'operations',
  },
  {
    href: '/h2o/cost-intelligence',
    labelTh: 'Cost Intelligence',
    labelEn: 'Cost Intelligence',
    icon: BarChart3,
    section: 'intel',
  },
  {
    href: '/h2o/wealth-dashboard',
    labelTh: 'Wealth Dashboard',
    labelEn: 'Wealth Dashboard',
    icon: Coins,
    section: 'intel',
  },
  {
    href: '/h2o/scenario-simulator',
    labelTh: 'Scenario Simulator',
    labelEn: 'Scenario Simulator',
    icon: Sparkles,
    section: 'intel',
  },
  {
    href: '/h2o/team-kpi',
    labelTh: 'Team KPI',
    labelEn: 'Team KPI',
    icon: Users,
    section: 'operations',
  },
  {
    href: '/h2o/documents',
    labelTh: 'Documents & Approval',
    labelEn: 'Documents & Approval',
    icon: CheckSquare,
    badge: '3',
    section: 'operations',
  },
  {
    href: '/h2o/ai-cfo',
    labelTh: 'AI CFO Copilot',
    labelEn: 'AI CFO Copilot',
    icon: Brain,
    section: 'intel',
  },
  {
    href: '/h2o/accounting-core',
    labelTh: 'Accounting Core',
    labelEn: 'Accounting Core',
    icon: CalculatorIcon,
    section: 'finance',
  },
  {
    href: '/h2o/settings',
    labelTh: 'Settings',
    labelEn: 'Settings',
    icon: Settings,
    section: 'system',
  },
];

export const sectionLabels: Record<NavItem['section'], string> = {
  cockpit: 'ภาพรวม',
  finance: 'การเงิน & เครดิต',
  operations: 'ฟาร์ม & ปฏิบัติการ',
  intel: 'การตัดสินใจ',
  system: 'ระบบ',
};

export const aiAssistantBadge = Bot;
export const documentsBadge = FileText;
