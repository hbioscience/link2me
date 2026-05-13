import type { Company } from '@/types/h2o/user';
import type { Farm } from '@/types/h2o/pond';
import type { User } from '@/types/h2o/user';

export const mockCompany: Company = {
  id: 'co-001',
  name: 'Siam Aqua Wealth Co., Ltd.',
  nameTh: 'บริษัท สยามอควาเวลธ์ จำกัด',
  taxId: '0105561234567',
  province: 'สมุทรสาคร',
  fiscalYearStart: '01-01',
  baseCurrency: 'THB',
};

export const mockFarm: Farm = {
  id: 'farm-001',
  name: 'ฟาร์มสมุทรสาคร 1',
  province: 'สมุทรสาคร',
  totalPonds: 14,
  activePonds: 11,
};

export const mockUser: User = {
  id: 'usr-001',
  name: 'คุณวีระชัย ตันติเสรี',
  email: 'veerachai@siamaqua.co.th',
  role: 'ceo',
  company: mockCompany.name,
};
