export type UserRole = 'ceo' | 'farm_manager' | 'finance' | 'operator' | 'admin';

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  avatarUrl?: string;
  company: string;
}

export interface Approval {
  id: string;
  requestedBy: string;
  type: 'payment' | 'harvest' | 'transfer' | 'expense';
  description: string;
  amount?: number;
  status: 'pending' | 'approved' | 'rejected';
  date: string;
}

export interface AuditLogEntry {
  id: string;
  actor: string;
  action: string;
  target: string;
  date: string;
}

export interface Task {
  id: string;
  title: string;
  assignee: string;
  due: string;
  status: 'todo' | 'doing' | 'done';
  priority: 'low' | 'medium' | 'high';
  pondId?: string;
}

export interface Company {
  id: string;
  name: string;
  nameTh: string;
  taxId: string;
  province: string;
  fiscalYearStart: string;
  baseCurrency: 'THB';
}
