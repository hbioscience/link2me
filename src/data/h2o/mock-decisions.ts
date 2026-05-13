import type { DecisionLogEntry } from '@/types/h2o/finance';
import type { Approval, Task } from '@/types/h2o/user';

export const mockDecisionLog: DecisionLogEntry[] = [
  {
    id: 'dec-001',
    date: '2026-05-12',
    title: 'จับบางส่วนบ่อ 2 (50%) ขายลูกค้า B',
    category: 'harvest',
    pondId: 'pond-002',
    amount: 409_500,
    outcome: 'เงินสดเข้า 15 วัน',
    actor: 'CEO',
  },
  {
    id: 'dec-002',
    date: '2026-05-10',
    title: 'จ่าย Feed Plus งวดเดือนเม.ย. 720,000',
    category: 'payment',
    amount: -720_000,
    outcome: 'รักษา supplier critical',
    actor: 'Finance',
  },
  {
    id: 'dec-003',
    date: '2026-05-08',
    title: 'ย้ายกุ้งจากบ่อ 5 ไปบ่อ 9',
    category: 'transfer',
    pondId: 'pond-005',
    outcome: 'ลด stress + เพิ่มการเติบโต',
    actor: 'Farm Manager',
  },
  {
    id: 'dec-004',
    date: '2026-05-06',
    title: 'รับเงินลูกค้า A 800,000 (จาก 2M ค้าง)',
    category: 'collection',
    amount: 800_000,
    outcome: 'AR ลด overdue',
    actor: 'Finance',
  },
  {
    id: 'dec-005',
    date: '2026-04-16',
    title: 'ปิดบ่อ 11 — รอบ 4',
    category: 'close',
    pondId: 'pond-011',
    amount: 280_000,
    outcome: 'กำไรรอบ +280K, FCR 1.40',
    actor: 'CEO',
  },
];

export const mockApprovals: Approval[] = [
  {
    id: 'apr-001',
    requestedBy: 'คุณสมหมาย',
    type: 'payment',
    description: 'จ่าย Feed Plus 850,000 ภายใน 7 วัน',
    amount: 850_000,
    status: 'pending',
    date: '2026-05-13',
  },
  {
    id: 'apr-002',
    requestedBy: 'คุณนงนุช',
    type: 'harvest',
    description: 'จับบางส่วนบ่อ 4 (60%) — ขายลูกค้า D',
    amount: 726_000,
    status: 'pending',
    date: '2026-05-13',
  },
  {
    id: 'apr-003',
    requestedBy: 'คุณวินัย',
    type: 'expense',
    description: 'ซื้อจุลินทรีย์ฉุกเฉินบ่อ 5',
    amount: 38_000,
    status: 'pending',
    date: '2026-05-13',
  },
];

export const mockTasks: Task[] = [
  {
    id: 'tsk-001',
    title: 'นัดทีมจับบางส่วนบ่อ 4',
    assignee: 'คุณวินัย',
    due: '2026-05-15',
    status: 'todo',
    priority: 'high',
    pondId: 'pond-004',
  },
  {
    id: 'tsk-002',
    title: 'ติดตามลูกค้า A — โทรนัดชำระ',
    assignee: 'คุณนงนุช',
    due: '2026-05-14',
    status: 'doing',
    priority: 'high',
  },
  {
    id: 'tsk-003',
    title: 'เจรจาขยายเครดิต Feed Plus 15 วัน',
    assignee: 'คุณวีระชัย',
    due: '2026-05-14',
    status: 'todo',
    priority: 'medium',
  },
];
