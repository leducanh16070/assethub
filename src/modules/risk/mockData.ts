export interface RiskAlert {
  id: string;
  type: 'critical' | 'warning' | 'info' | 'success';
  title: string;
  desc: string;
  time: string;
}

export interface BankAccount {
  id: string;
  bank: string;
  branch: string;
  accountNumber: string;
  currency: string;
  balance: string;
  status: 'active' | 'warning';
}

export interface FinancialObligation {
  id: string;
  category: string;
  entity: string;
  dueDate: string;
  valueVND: number;
  status: 'ACTIVE' | 'NEAR_TERM' | 'STANDBY';
  covenantStatus: 'good' | 'warning' | 'critical';
  covenantLabel: string;
}

export interface CovenantMetric {
  id: string;
  metric: string;
  requirement: string;
  status: 'compliant' | 'warning' | 'alert';
  lastChecked: string;
}

export interface DocumentRecord {
  id: string;
  fileName: string;
  size: string;
  date: string;
}

export interface TransactionEvent {
  id: string;
  category: string;
  title: string;
  desc: string;
  date: string;
  status: 'success' | 'warning' | 'info';
}

export interface FXExposure {
  pair: string;
  value: string;
  riskLevel: 'High' | 'Stable' | 'Monitor';
}

export interface InterestRateSensitivity {
  bucket: string;
  assets: string;
  liabilities: string;
  gap: string;
  sensitivity: string;
}

export interface BottleneckIndicator {
  id: string;
  title: string;
  value: string;
  description: string;
  status: 'critical' | 'stable' | 'warning';
}

export const mockRiskAlerts: RiskAlert[] = [
  {
    id: 'a1',
    type: 'critical',
    title: 'Covenant Breach Alert - Entity X',
    desc: 'Vi phạm tỷ lện thanh khoản hiện hành tại chi nhánh miền Nam.',
    time: '12 phút trước'
  },
  {
    id: 'a2',
    type: 'warning',
    title: 'Biến động Tỷ giá USD/VND',
    desc: 'Vượt ngưỡng tham chiếu +/- 2% trong phiên giao dịch sáng.',
    time: '1 giờ trước'
  },
  {
    id: 'a3',
    type: 'warning',
    title: 'Truy cập bất thường - Core Banking',
    desc: 'Nhiều lần đăng nhập sai từ IP ngoài lãnh thổ.',
    time: '3 giờ trước'
  },
  {
    id: 'a4',
    type: 'info',
    title: 'Thông báo Quy định mới (SBV)',
    desc: 'Dự thảo quy định về an toàn vốn Basel III áp dụng từ 2025.',
    time: '5 giờ trước'
  }
];

export const mockBankAccounts: BankAccount[] = [
  {
    id: 'b1',
    bank: 'Vietcombank',
    branch: 'VCB - CN Hội sở',
    accountNumber: '00110042XXXXX',
    currency: 'VND',
    balance: '850,230,000,000',
    status: 'active'
  },
  {
    id: 'b2',
    bank: 'Vietcombank',
    branch: 'VCB - CN TP.HCM',
    accountNumber: '00710015XXXXX',
    currency: 'USD',
    balance: '11,500,000',
    status: 'active'
  },
  {
    id: 'b3',
    bank: 'BIDV',
    branch: 'BIDV - CN Hà Thành',
    accountNumber: '12010000XXXXX',
    currency: 'VND',
    balance: '680,300,000,000',
    status: 'warning' // Dưới ngưỡng
  },
  {
    id: 'b4',
    bank: 'Techcombank',
    branch: 'TCB Techcombank - Corporate',
    accountNumber: '19028888XXXXX',
    currency: 'VND',
    balance: '450,000,000,000',
    status: 'active'
  }
];

export const mockFinancialObligations: FinancialObligation[] = [
  {
    id: 'ob1',
    category: 'Khoản vay Hạn mức',
    entity: 'South Region HQ',
    dueDate: '15/08/2025',
    valueVND: 45000000000,
    status: 'ACTIVE',
    covenantStatus: 'good',
    covenantLabel: 'Tuân thủ tốt'
  },
  {
    id: 'ob2',
    category: 'Trái phiếu Corporate',
    entity: 'Global Dev Corp',
    dueDate: '22/12/2024',
    valueVND: 120000000000,
    status: 'NEAR_TERM',
    covenantStatus: 'warning',
    covenantLabel: 'Cảnh báo rủi ro'
  },
  {
    id: 'ob3',
    category: 'Bảo lãnh Dự án',
    entity: 'Logistics Division',
    dueDate: '05/01/2026',
    valueVND: 12500000000,
    status: 'STANDBY',
    covenantStatus: 'critical',
    covenantLabel: 'Chưa kích hoạt'
  },
  {
    id: 'ob4',
    category: 'Khoản vay Trung hạn',
    entity: 'Manufacturing Corp',
    dueDate: '10/06/2027',
    valueVND: 68390000000,
    status: 'ACTIVE',
    covenantStatus: 'good',
    covenantLabel: 'Tuân thủ tốt'
  }
];

export const mockCovenantMetrics: CovenantMetric[] = [
  {
    id: 'c1',
    metric: 'Tỷ lệ Nợ/Vốn chủ sở hữu (D/E)',
    requirement: '< 2.5x',
    status: 'compliant',
    lastChecked: '30/09/2023'
  },
  {
    id: 'c2',
    metric: 'Hệ số thanh toán lãi vay (ICR)',
    requirement: '> 3.0x',
    status: 'compliant',
    lastChecked: '30/09/2023'
  },
  {
    id: 'c3',
    metric: 'Duy trì vốn điều lệ tối thiểu',
    requirement: '500 tỷ VND',
    status: 'warning',
    lastChecked: '15/10/2023'
  }
];

export const mockDocuments: DocumentRecord[] = [
  {
    id: 'doc1',
    fileName: 'Hop-dong-Bao-lanh-EVN-00842.pdf',
    size: '2.4 MB',
    date: '12/05/2023'
  },
  {
    id: 'doc2',
    fileName: 'Giay-chung-nhan-tai-san-Alpha.docx',
    size: '1.1 MB',
    date: '10/05/2023'
  },
  {
    id: 'doc3',
    fileName: 'Ho-so-Phap-ly-Nang-luc.zip',
    size: '15.8 MB',
    date: '10/05/2023'
  }
];

export const mockTransactionEvents: TransactionEvent[] = [
  {
    id: 'ev1',
    category: 'Thu phí',
    title: 'Kỳ thu phí Bảo lãnh Q4/2023',
    desc: 'Thực hiện thu phí định kỳ số tiền 112.500.000 VND. Trạng thái: Hoàn tất.',
    date: '20/12/2023',
    status: 'success'
  },
  {
    id: 'ev2',
    category: 'Hạn mức',
    title: 'Điều chỉnh Hạn mức Phụ lục 02',
    desc: 'Cập nhật giá trị bảo lãnh từ 40 tỷ lên 45 tỷ VND theo yêu cầu bổ sung từ EVN.',
    date: '15/08/2023',
    status: 'info'
  },
  {
    id: 'ev3',
    category: 'Bảo lãnh',
    title: 'Phát hành Bảo lãnh Gốc',
    desc: 'Bảo lãnh BL-2023-00842 chính thức được phê duyệt và phát hành cho EVN.',
    date: '12/05/2023',
    status: 'success'
  }
];

export const mockFXExposures: FXExposure[] = [
  { pair: 'USD/VND', value: '$425.4M', riskLevel: 'High' },
  { pair: 'EUR/VND', value: '€112.8M', riskLevel: 'Stable' },
  { pair: 'JPY/VND', value: '¥2.1B', riskLevel: 'Monitor' }
];

export const mockInterestRateSensitivities: InterestRateSensitivity[] = [
  { bucket: '0 - 3 Tháng', assets: '$1,240M', liabilities: '$1,100M', gap: '+$140M', sensitivity: '1.12x' },
  { bucket: '3 - 12 Tháng', assets: '$850M', liabilities: '$920M', gap: '-$70M', sensitivity: '0.92x' },
  { bucket: '1 - 5 Năm', assets: '$2,100M', liabilities: '$1,850M', gap: '+$250M', sensitivity: '1.13x' },
  { bucket: '> 5 Năm', assets: '$940M', liabilities: '$1,150M', gap: '-$210M', sensitivity: '0.81x' }
];

export const mockBottlenecks: BottleneckIndicator[] = [
  {
    id: 'bn1',
    title: 'THANH KHOẢN KHẨN CẤP',
    value: '82%',
    description: 'Hạn mức vay qua đêm tại NHNN đang tiệm cận ngưỡng trần. Rủi ro thiếu hụt thanh khoản trong 48h tới.',
    status: 'critical'
  },
  {
    id: 'bn2',
    title: 'VẬN HÀNH GIAO DỊCH',
    value: '14ms',
    description: 'Độ trễ xử lý lệnh (Latency) đang ở mức tối ưu. Hệ thống core banking đáp ứng tốt tải trọng hiện tại.',
    status: 'stable'
  },
  {
    id: 'bn3',
    title: 'GIỚI HẠN TÀI SẢN ĐẢM BẢO',
    value: '64%',
    description: 'Mức sử dụng tài sản đảm bảo (Collateral) tăng 12% so với tuần trước. Cần bổ sung danh mục G-Bond.',
    status: 'warning'
  }
];

export const mockCrossEntityExposure = [
  { from: 'Entity A', to: 'Entity B', exposure: '$45.2M', risk: 'low' },
  { from: 'Entity B', to: 'Entity D', exposure: '$112.5M', risk: 'high' },
  { from: 'Entity C', to: 'Entity A', exposure: '$12.1M', risk: 'low' },
  { from: 'Entity D', to: 'Entity C', exposure: '$65.8M', risk: 'medium' },
  { from: 'Entity E', to: 'Entity F', exposure: '$5.4M', risk: 'low' }
];
