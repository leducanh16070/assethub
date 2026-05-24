import { Transaction, ProjectMock, ApproverMock } from './types';

export const mockProjects: ProjectMock[] = [
  { id: '1', name: 'The Heritage Tower' },
  { id: '2', name: 'Global Equity Fund II' },
  { id: '3', name: 'Swiss Core Asset' },
  { id: '4', name: 'Nexus Multi-Sig Custody' },
  { id: '5', name: 'Riverside Residence' },
  { id: '6', name: 'Sunrise Tech Park' }
];

export const mockApprovers: ApproverMock[] = [
  { id: 'appr-1', name: 'Trần Minh Hoàng', role: 'Giám đốc Tài chính (CFO)' },
  { id: 'appr-2', name: 'Lê Hoàng Hải', role: 'Giám đốc Vận hành (COO)' },
  { id: 'appr-3', name: 'Nguyễn Thị Kim Chi', role: 'Quản lý Tài sản cấp cao' },
  { id: 'appr-4', name: 'Phạm Minh Đức', role: 'Phó Tổng Giám đốc' }
];

export const mockTransactions: Transaction[] = [
  {
    id: 'TXN-ORD-2026-001',
    date: '2026-05-18',
    type: 'revenue',
    projectOrAsset: 'The Heritage Tower',
    amount: 155000000,
    status: 'Đã duyệt',
    executor: 'Nguyễn Văn A',
    revenueType: 'Cho thuê tài sản',
    riskLevel: 'Thấp',
    transparencyLevel: 'Rất Cao',
    notes: 'Tiền thuê văn phòng định kỳ quý 2 sàn tầng 15 & 16.'
  },
  {
    id: 'TXN-ORD-2026-002',
    date: '2026-05-20',
    type: 'expense',
    projectOrAsset: 'Global Equity Fund II',
    amount: 35000000,
    status: 'Đã duyệt',
    executor: 'Nguyễn Văn A',
    notes: 'Hóa đơn tiền điện, điều hòa trung tâm & phí quản lý tháng 5.',
    category: 'Vận hành',
    paymentMethod: 'Chuyển khoản',
    expectedApprover: 'Lê Hoàng Hải',
    vatAmount: 3500000,
    totalAmount: 38500000
  },
  {
    id: 'TXN-ORD-2026-003',
    date: '2026-05-22',
    type: 'expense',
    projectOrAsset: 'The Heritage Tower',
    amount: 120000000,
    status: 'Chờ duyệt',
    executor: 'Phạm Thùy Linh',
    notes: 'Chi phí môi giới, hoa hồng cho đối tác dẫn khách thuê lô Shophouse mặt tiền.',
    category: 'Hoa hồng',
    paymentMethod: 'Chuyển khoản',
    expectedApprover: 'Trần Minh Hoàng',
    vatAmount: 12000000,
    totalAmount: 132000000
  },
  {
    id: 'TXN-ORD-2026-004',
    date: '2026-05-23',
    type: 'revenue',
    projectOrAsset: 'Global Equity Fund II',
    amount: 45000000,
    status: 'Chờ duyệt',
    executor: 'Nguyễn Văn A',
    revenueType: 'Cổ tức',
    riskLevel: 'Trung bình',
    transparencyLevel: 'Cao',
    notes: 'Cổ tức định kỳ từ danh mục cổ phiếu thuộc quỹ Global Equity.'
  },
  {
    id: 'TXN-ORD-2026-005',
    date: '2026-05-24',
    type: 'expense',
    projectOrAsset: 'Swiss Core Asset',
    amount: 8000000,
    status: 'Từ chối',
    executor: 'Trần Văn Hùng',
    notes: 'Chi phí mua thiết bị văn phòng, bàn làm việc phụ phát sinh.',
    category: 'Khác',
    paymentMethod: 'Tiền mặt',
    expectedApprover: 'Nguyễn Thị Kim Chi',
    vatAmount: 800000,
    totalAmount: 8800000
  },
  {
    id: 'TXN-ORD-2026-006',
    date: '2026-05-24',
    type: 'revenue',
    projectOrAsset: 'Riverside Residence',
    amount: 72000000,
    status: 'Đã duyệt',
    executor: 'Nguyễn Văn A',
    revenueType: 'Phí dịch vụ',
    riskLevel: 'Thấp',
    transparencyLevel: 'Rất Cao',
    notes: 'Phí tư vấn quản lý bất động sản cao cấp Riverside quý 1.'
  }
];
