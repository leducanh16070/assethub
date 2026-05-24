export interface BaseTransaction {
  id: string; // e.g. TXN-ORD-2026-001
  date: string; // YYYY-MM-DD
  type: 'expense' | 'revenue';
  projectOrAsset: string;
  amount: number;
  status: 'Chờ duyệt' | 'Đã duyệt' | 'Từ chối' | 'Nháp';
  executor: string;
  notes?: string;
  attachment?: {
    name: string;
    size: string;
  } | null;
}

export interface ExpenseTransaction extends BaseTransaction {
  type: 'expense';
  category: 'Vận hành' | 'Hoa hồng' | 'Marketing' | 'Khác';
  paymentMethod: 'Chuyển khoản' | 'Tiền mặt' | 'Thẻ tín dụng';
  expectedApprover: string;
  vatAmount: number; // 10% of amount
  totalAmount: number; // amount + vat
}

export interface RevenueTransaction extends BaseTransaction {
  type: 'revenue';
  revenueType: 'Cho thuê tài sản' | 'Cổ tức' | 'Lãi đầu tư' | 'Phí dịch vụ' | 'Khác';
  riskLevel: 'Rất Cao' | 'Cao' | 'Trung bình' | 'Thấp';
  transparencyLevel: 'Rất Cao' | 'Cao' | 'Trung bình' | 'Thấp';
}

export type Transaction = ExpenseTransaction | RevenueTransaction;

export interface ProjectMock {
  id: string;
  name: string;
}

export interface ApproverMock {
  id: string;
  name: string;
  role: string;
}
