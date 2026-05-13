export type EntityType = 'customer' | 'supplier';

export interface Customer {
  id: string;
  name: string;
  contactPerson?: string;
  phone?: string;
  category: 'wholesaler' | 'restaurant' | 'export' | 'processor';
  creditTermsDays: number;
  creditLimit: number;
  riskScore: number; // 0..100
  totalLifetime: number;
}

export interface Supplier {
  id: string;
  name: string;
  category: 'feed' | 'chemical' | 'utility' | 'labor' | 'service';
  paymentTermsDays: number;
  strategicImportance: 'critical' | 'high' | 'medium' | 'low';
}

export interface ARRecord {
  id: string;
  customerId: string;
  customerName: string;
  invoiceNumber: string;
  invoiceDate: string;
  dueDate: string;
  amount: number;
  balance: number;
  status: 'current' | 'due-soon' | 'overdue' | 'paid';
  daysOverdue: number;
  riskLevel: 'low' | 'medium' | 'high';
}

export interface APRecord {
  id: string;
  supplierId: string;
  supplierName: string;
  invoiceNumber: string;
  invoiceDate: string;
  dueDate: string;
  amount: number;
  balance: number;
  status: 'current' | 'due-soon' | 'overdue' | 'paid';
  daysToDue: number;
  priority: 'critical' | 'high' | 'medium' | 'low';
  rationale?: string;
}

export interface CollisionRisk {
  date: string;
  apAmount: number;
  arAmount: number;
  netGap: number; // positive = surplus, negative = shortfall
  severity: 'safe' | 'tight' | 'danger';
}
