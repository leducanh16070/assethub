export interface DetailedAsset {
  id: string;
  name: string;
  type: string;
  typeLabel: string;
  value: number;
  growth6M: number;
  status: string;
  statusColor: string;
  owner: string;
  ownerTaxId: string;
  location: string;
  riskRating: number; // e.g. 24 / 100
  riskLevel: 'Thấp' | 'Trung bình' | 'Cao';
  riskLevelColor: string;
  riskDetails: string;
  legalVerified: boolean;
  occupancyRate: number; // e.g. 95%
  financials: {
    monthlyInflow: number;
    monthlyOutflow: number;
    netProfit: number;
    netYield: number;
  };
  team: {
    role: string;
    name: string;
    details: string;
    initials: string;
    avatarBg?: string;
  }[];
  vaultFiles: {
    id: string;
    name: string;
    updatedAt: string;
    size: string;
    type: 'pdf' | 'doc' | 'sheet';
  }[];
  fluctuationHistory: {
    date: string;
    value: number;
    changePct: number;
    auditor: string;
    status: string;
  }[];
  chartHistory: {
    year: string;
    value: number;
  }[];
}

export const mockDetailedAssets: DetailedAsset[] = [
  {
    id: 'ASSET-8829-VN',
    name: 'The Penthouse - Heritage West Lake',
    type: 'Bất động sản',
    typeLabel: 'BẤT ĐỘNG SẢN',
    value: 142500000000,
    growth6M: 12.4,
    status: 'Sinh lời',
    statusColor: 'emerald',
    owner: 'Elysium Holding Corp.',
    ownerTaxId: '0102XXXXXX',
    location: 'Quận Tây Hồ, Hà Nội, Việt Nam',
    riskRating: 24,
    riskLevel: 'Thấp',
    riskLevelColor: 'emerald',
    riskDetails: 'Tài sản có tính thanh khoản cao tại khu vực trung tâm. Rủi ro pháp lý đã được thẩm định 100%. Biến động thị trường thứ cấp thấp.',
    legalVerified: true,
    occupancyRate: 95,
    financials: {
      monthlyInflow: 850000000,
      monthlyOutflow: 120000000,
      netProfit: 730000000,
      netYield: 6.1
    },
    team: [
      { role: 'PHỤ TRÁCH TRỰC TIẾP', name: 'Lê Minh Hoàng', details: 'HOA HỒNG 0.5%', initials: 'MH', avatarBg: 'bg-teal-500' },
      { role: 'CỘNG TÁC VIÊN & TƯ VẤN', name: 'Nguyễn Phương', details: 'Legal Consultant • 20tr/tháng', initials: 'NP', avatarBg: 'bg-emerald-500' },
      { role: 'CỘNG TÁC VIÊN & TƯ VẤN', name: 'Trần Anh', details: 'Broker • 1.5% phí GD', initials: 'TA', avatarBg: 'bg-[#0097A7]' }
    ],
    vaultFiles: [
      { id: 'v-1', name: 'Hợp đồng mua bán', updatedAt: '12/01/2024', size: '14.2 MB', type: 'pdf' },
      { id: 'v-2', name: 'Giấy chứng nhận QSDĐ', updatedAt: 'Bản gốc kỹ thuật số', size: '4.8 MB', type: 'pdf' },
      { id: 'v-3', name: 'Hợp đồng tín dụng Techcombank', updatedAt: 'Lãi suất cố định 2 năm', size: '2.1 MB', type: 'pdf' },
      { id: 'v-4', name: 'Báo cáo thẩm định 2023', updatedAt: 'Đơn vị: Savills VN', size: '8.5 MB', type: 'pdf' }
    ],
    fluctuationHistory: [
      { date: '15/03/2024', value: 142500000000, changePct: 4.2, auditor: 'Savills Vietnam', status: 'Hoàn tất' },
      { date: '10/09/2023', value: 136750000000, changePct: 1.8, auditor: 'Internal Team', status: 'Hoàn tất' },
      { date: '15/03/2023', value: 134300000000, changePct: 0.0, auditor: 'Knight Frank', status: 'Hoàn tất' },
      { date: '20/08/2022', value: 122200000000, changePct: 15.5, auditor: 'Savills Vietnam', status: 'Hoàn tất' }
    ],
    chartHistory: [
      { year: '2018', value: 92000000000 },
      { year: '2019', value: 101000000000 },
      { year: '2020', value: 114000000000 },
      { year: '2521', value: 108000000000 },
      { year: '2022', value: 122200000000 },
      { year: '2023', value: 136750000000 },
      { year: '2024', value: 142500000000 }
    ]
  },
  {
    id: 'ASSET-3129-VN',
    name: 'Biệt thự Lakeview Quận 2',
    type: 'Bất động sản',
    typeLabel: 'BẤT ĐỘNG SẢN',
    value: 45000000000,
    growth6M: 8.5,
    status: 'Sinh lời',
    statusColor: 'emerald',
    owner: 'Gia tộc Lê',
    ownerTaxId: '0103XXXXXX',
    location: 'Khu đô thị Lakeview City, Quận 2, TP. Hồ Chí Minh',
    riskRating: 18,
    riskLevel: 'Thấp',
    riskLevelColor: 'emerald',
    riskDetails: 'Khu vực hạ tầng giao thông kết nối hoàn thiện, pháp lý minh bạch hoàn chỉnh, nhu cầu thuê phân khúc cao cấp ổn định.',
    legalVerified: true,
    occupancyRate: 88,
    financials: {
      monthlyInflow: 250000000,
      monthlyOutflow: 35000000,
      netProfit: 215000000,
      netYield: 5.7
    },
    team: [
      { role: 'PHỤ TRÁCH TRỰC TIẾP', name: 'Lê Minh Tuấn', details: 'HOA HỒNG 0.5%', initials: 'MT', avatarBg: 'bg-indigo-500' }
    ],
    vaultFiles: [
      { id: 'v-1', name: 'Sổ hồng căn biệt thự Lakeview', updatedAt: 'Bản gốc trực tuyến', size: '5.2 MB', type: 'pdf' },
      { id: 'v-2', name: 'Hợp đồng cho thuê vận hành', updatedAt: 'Ký cùng Savills VN', size: '1.8 MB', type: 'sheet' }
    ],
    fluctuationHistory: [
      { date: '15/03/2024', value: 45000000000, changePct: 8.5, auditor: 'Savills Vietnam', status: 'Hoàn tất' },
      { date: '10/09/2023', value: 41470000000, changePct: 2.1, auditor: 'Internal Team', status: 'Hoàn tất' }
    ],
    chartHistory: [
      { year: '2020', value: 34000000000 },
      { year: '2021', value: 38000000000 },
      { year: '2022', value: 39500000000 },
      { year: '2023', value: 41470000000 },
      { year: '2024', value: 45000000000 }
    ]
  },
  {
    id: 'ASSET-5521-VN',
    name: 'VinGroup (VIC) - 2.5 triệu cổ phần',
    type: 'Cổ phần',
    typeLabel: 'CỔ PHẦN',
    value: 122500000000,
    growth6M: -3.2,
    status: 'Nắm giữ',
    statusColor: 'amber',
    owner: 'Elysium Asset Services',
    ownerTaxId: '0105XXXXXX',
    location: 'Sàn HOSE (Mã: VIC), Việt Nam',
    riskRating: 55,
    riskLevel: 'Trung bình',
    riskLevelColor: 'amber',
    riskDetails: 'Cổ phiếu Bluechip đầu ngành nhưng nhạy cảm với biến động vĩ mô và lãi suất ngân hàng quốc gia.',
    legalVerified: true,
    occupancyRate: 100,
    financials: {
      monthlyInflow: 695000000,
      monthlyOutflow: 0,
      netProfit: 695000000,
      netYield: 6.8
    },
    team: [
      { role: 'CỐ VẤN ĐẦU TƯ', name: 'Nguyễn Phương', details: 'Tư vấn phân bổ chứng khoán', initials: 'NP', avatarBg: 'bg-emerald-500' }
    ],
    vaultFiles: [
      { id: 'v-1', name: 'Giấy chứng nhận mở tài khoản lưu ký', updatedAt: 'VPS Securities', size: '1.2 MB', type: 'pdf' },
      { id: 'v-2', name: 'Báo cáo quản trị tài sản VIC', updatedAt: 'Cập nhật Q4/2023', size: '3.1 MB', type: 'doc' }
    ],
    fluctuationHistory: [
      { date: '15/03/2024', value: 122500000000, changePct: -3.2, auditor: 'Internal Team', status: 'Hoàn tất' },
      { date: '10/09/2023', value: 126550000000, changePct: 1.5, auditor: 'Internal Team', status: 'Hoàn tất' }
    ],
    chartHistory: [
      { year: '2020', value: 98000000000 },
      { year: '2021', value: 145000000000 },
      { year: '2022', value: 112000000000 },
      { year: '2023', value: 126550000000 },
      { year: '2024', value: 122500000000 }
    ]
  },
  {
    id: 'ASSET-1029-VN',
    name: 'Quỹ dự phòng HSBC (USD)',
    type: 'Tiền mặt & Tương đương',
    typeLabel: 'TIỀN MẶT & ĐỒNG THỂ',
    value: 25000000000,
    growth6M: 2.1,
    status: 'Ổn định',
    statusColor: 'emerald',
    owner: 'Gia tộc Lê',
    ownerTaxId: '0100XXXXXX',
    location: 'HSBC Chi nhánh TP.HCM, Việt Nam',
    riskRating: 12,
    riskLevel: 'Thấp',
    riskLevelColor: 'emerald',
    riskDetails: 'Tài sản gửi bằng tỷ giá ngoại tệ thanh khoản gần như tuyệt đối, rủi ro vỡ nợ dưới ngưỡng tối thiểu.',
    legalVerified: true,
    occupancyRate: 100,
    financials: {
      monthlyInflow: 372000000,
      monthlyOutflow: 0,
      netProfit: 372000000,
      netYield: 4.2
    },
    team: [
      { role: 'CHUYÊN VIÊN THEO DÕI', name: 'Trần Anh', details: 'Broker quản lý tiền gửi', initials: 'TA', avatarBg: 'bg-[#0097A7]' }
    ],
    vaultFiles: [
      { id: 'v-1', name: 'Biên bản gửi tiền ủy thác ký quỹ', updatedAt: 'HSBC Hoàn Kiếm', size: '0.9 MB', type: 'pdf' }
    ],
    fluctuationHistory: [
      { date: '15/03/2024', value: 25000000000, changePct: 2.1, auditor: 'Standard Chartered', status: 'Hoàn tất' }
    ],
    chartHistory: [
      { year: '2021', value: 20000000000 },
      { year: '2022', value: 23200000000 },
      { year: '2023', value: 24450000000 },
      { year: '2024', value: 25000000000 }
    ]
  },
  {
    id: 'ASSET-2239-VN',
    name: 'Bitcoin Portfolio Trust',
    type: 'Tiền mã hóa',
    typeLabel: 'TIỀN MÃ HÓA',
    value: 8600000000,
    growth6M: 45.8,
    status: 'Biến động cao',
    statusColor: 'amber',
    owner: 'Elysium Digital Trust',
    ownerTaxId: '0200XXXXXX',
    location: 'Ledger Cold Storage (Chữ ký đa phần)',
    riskRating: 85,
    riskLevel: 'Cao',
    riskLevelColor: 'rose',
    riskDetails: 'Tài sản kỹ thuật số có biên độ sụt giảm/tăng trưởng rất mạnh, định giá theo thời gian thực chuyển đổi liên tục.',
    legalVerified: true,
    occupancyRate: 100,
    financials: {
      monthlyInflow: 126000000,
      monthlyOutflow: 8000000,
      netProfit: 118000000,
      netYield: 15.4
    },
    team: [
      { role: 'QUẢN TRỊ AN NINH', name: 'Lê Minh Tuấn', details: 'Key holder', initials: 'MT', avatarBg: 'bg-indigo-500' }
    ],
    vaultFiles: [
      { id: 'v-1', name: 'Tài liệu quản trị ví multi-sig', updatedAt: 'An ninh cấp 4', size: '1.5 MB', type: 'doc' }
    ],
    fluctuationHistory: [
      { date: '15/03/2024', value: 8600000000, changePct: 45.8, auditor: 'Internal Team', status: 'Hoàn tất' },
      { date: '10/09/2023', value: 5900000000, changePct: 12.4, auditor: 'Internal Team', status: 'Hoàn tất' }
    ],
    chartHistory: [
      { year: '2022', value: 3200000000 },
      { year: '2023', value: 5900000000 },
      { year: '2024', value: 8600000000 }
    ]
  }
];

export interface PLRecord {
  id: string;
  assetId: string;
  assetName: string;
  type: 'Doanh thu' | 'Chi phí' | 'Hoa hồng';
  category: string;
  amount: number;
  date: string;
  explanation: string;
  status: 'Đã thực hiện' | 'Dự kiến' | 'Đang xử lý';
}

export const mockPLRecords: PLRecord[] = [
  {
    id: 'PL-3001',
    assetId: 'ASSET-8829-VN',
    assetName: 'The Penthouse - Heritage West Lake',
    type: 'Doanh thu',
    category: 'Thuê mặt bằng',
    amount: 125000.00, // Styled as dollars or can be custom formatted
    date: '2024-03-24',
    explanation: 'Thanh toán kỳ hạn Q4 - TechLink Corp',
    status: 'Đã thực hiện'
  },
  {
    id: 'PL-3002',
    assetId: 'ASSET-8829-VN',
    assetName: 'The Penthouse - Heritage West Lake',
    type: 'Chi phí',
    category: 'Bảo trì hệ thống',
    amount: -14200.00,
    date: '2024-03-22',
    explanation: 'Sửa chữa hệ thống HVAC tầng 12-15',
    status: 'Đã thực hiện'
  },
  {
    id: 'PL-3003',
    assetId: 'ASSET-8829-VN',
    assetName: 'The Penthouse - Heritage West Lake',
    type: 'Chi phí',
    category: 'Điện & Nước',
    amount: -32500.00,
    date: '2024-03-18',
    explanation: 'Hóa đơn tiện ích tháng 10',
    status: 'Dự kiến'
  },
  {
    id: 'PL-3004',
    assetId: 'ASSET-8829-VN',
    assetName: 'The Penthouse - Heritage West Lake',
    type: 'Doanh thu',
    category: 'Phí dịch vụ',
    amount: 45800.00,
    date: '2024-03-15',
    explanation: 'Quản lý & an ninh tòa nhà',
    status: 'Đã thực hiện'
  },
  {
    id: 'PL-3005',
    assetId: 'ASSET-8829-VN',
    assetName: 'The Penthouse - Heritage West Lake',
    type: 'Chi phí',
    category: 'Marketing',
    amount: -5000.00,
    date: '2024-03-10',
    explanation: 'Quảng cáo cho thuê diện tích trống',
    status: 'Đã thực hiện'
  },
  {
    id: 'PL-3006',
    assetId: 'ASSET-3129-VN',
    assetName: 'Biệt thự Lakeview Quận 2',
    type: 'Doanh thu',
    category: 'Thu nhập cho thuê',
    amount: 120000000,
    date: '2024-03-08',
    explanation: 'Thu nhập cho thuê Villa Coastline B2',
    status: 'Đang xử lý'
  },
  {
    id: 'PL-3007',
    assetId: 'ASSET-1029-VN',
    assetName: 'Quỹ dự phòng HSBC (USD)',
    type: 'Doanh thu',
    category: 'Lãi suất tiết kiệm',
    amount: 8500000,
    date: '2024-03-05',
    explanation: 'Tiền lãi định kỳ Standard Chartered',
    status: 'Đã thực hiện'
  }
];

export interface CashflowItem {
  id: string;
  date: string;
  type: 'Cổ tức' | 'Phí vận hành BĐS' | 'Cho thuê' | 'Lãi tiết kiệm' | 'Khác';
  typeLabel: string;
  assetName: string;
  status: 'Hoàn tất' | 'Đang xử lý' | 'Lỗi';
  amount: number;
}

export const mockCashflowExploitation: CashflowItem[] = [
  { id: 'cf-101', date: '12/09/2023', type: 'Cổ tức', typeLabel: 'Cổ tức định kỳ', assetName: 'VNDirect Securities', status: 'Hoàn tất', amount: 45200000 },
  { id: 'cf-102', date: '10/09/2023', type: 'Phí vận hành BĐS', typeLabel: 'Phí vận hành BĐS', assetName: 'Aethel-North Tower', status: 'Hoàn tất', amount: -12800000 },
  { id: 'cf-103', date: '08/09/2023', type: 'Cho thuê', typeLabel: 'Thu nhập cho thuê', assetName: 'Villa Coastline B2', status: 'Đang xử lý', amount: 120000000 },
  { id: 'cf-104', date: '05/09/2023', type: 'Lãi tiết kiệm', typeLabel: 'Lãi suất tiết kiệm', assetName: 'Standard Chartered', status: 'Hoàn tất', amount: 8500000 }
];
