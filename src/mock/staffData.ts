export interface AssetManaged {
  id: string;
  name: string;
  type: string;
  status: string;
  progress: number;
  value: string;
  desc?: string;
}

export interface ExploitationLog {
  date: string;
  assetName: string;
  activity: string;
  status: 'Hoàn tất' | 'Đang thực hiện' | 'Chờ duyệt';
  netProfit: string;
}

export interface CommissionStructure {
  maintenanceFee: string;
  performanceBonus: string;
  kpiOverTarget: string;
  riskAppetite: string;
  riskScore: number; // 0 - 100
}

export interface StaffMember {
  id: string;
  name: string;
  role: string;
  roleType: 'manager' | 'specialist' | 'collaborator';
  department: string;
  email: string;
  phone: string;
  joinDate: string;
  cumulativeCommissions: number;
  revenueProgress: number; // percentage, e.g., 85
  revenueTarget: string; // text representation
  revenueCurrent: string; // text representation
  avatarUrl?: string;
  rating?: number; // stars, e.g., 5
  assetsCount?: number;
  aumManaged?: string; // e.g. "$42.8M"
  successRate?: string; // e.g. "98.2%"
  assetsManaged: AssetManaged[];
  commissionStructure: CommissionStructure;
  logs: ExploitationLog[];
  documents?: { name: string; size: string; type: string }[];
}

export interface CommissionPayment {
  id: string;
  date: string;
  recipientName: string;
  recipientId: string;
  project: string;
  amount: number;
  method: string;
  status: 'HOÀN TẤT' | 'ĐANG XỬ LÝ' | 'CHỜ DUYỆT';
}

export interface PerformanceKPI {
  month: string;
  aumGrowth: number;
  commission: number;
}

export const mockStaffMembers: StaffMember[] = [
  {
    id: 'ASSET-M101',
    name: 'Lê Minh Anh',
    role: 'Chuyên viên Cao cấp',
    roleType: 'specialist',
    department: 'Private Equity & Real Estate',
    email: 'minhanh.le@aesthetiq.com',
    phone: '+84 901 234 567',
    joinDate: '2022-04-15',
    cumulativeCommissions: 285500000,
    revenueProgress: 85,
    revenueTarget: '25B đ',
    revenueCurrent: '20.8B đ',
    rating: 5,
    aumManaged: '$35.2M',
    successRate: '95.8%',
    assetsManaged: [
      { id: 'ED-01', name: 'Elysium Diamond Tower', type: 'Căn hộ Siêu sang', status: 'TĂNG TRƯỞNG CAO', progress: 85, value: '12.5B đ', desc: 'Quản lý khai thác thương mại và vận hành tầng cao.' },
      { id: 'VV-02', name: 'Villas at Central Park', type: 'Biệt thự Đô thị', status: 'ỔN ĐỊNH', progress: 45, value: '8.2B đ', desc: 'Cho thuê trung hạn phân khúc cao cấp.' },
      { id: 'LS-03', name: 'Luxury Suite Collection', type: 'Căn hộ Dịch vụ', status: 'KHAI THÁC TỐT', progress: 92, value: '4.1B đ', desc: 'Vận hành Airbnb cao cấp lưu trú ngắn ngày.' }
    ],
    commissionStructure: {
      maintenanceFee: '1.0%',
      performanceBonus: '12%',
      kpiOverTarget: '4%',
      riskAppetite: 'Thận trọng - Bền vững',
      riskScore: 25
    },
    logs: [
      { date: '24/05/2026', assetName: 'Elysium Diamond Tower', activity: 'Gia hạn hợp đồng thuê tầng penthouse 360', status: 'Hoàn tất', netProfit: '+450M đ' },
      { date: '18/05/2026', assetName: 'Villas at Central Park', activity: 'Bảo dưỡng định kỳ bể bơi biệt thự B15', status: 'Hoàn tất', netProfit: '-35M đ' },
      { date: '05/05/2026', assetName: 'Luxury Suite Collection', activity: 'Chạy thử nhóm căn hộ dự án Suite Giai đoạn II', status: 'Đang thực hiện', netProfit: '--' }
    ],
    documents: [
      { name: 'Hợp_Đồng_Chuyên_Viên_LMA.pdf', size: '2.4 MB', type: 'Hợp đồng Lao động' },
      { name: 'Phu_Luc_Doanh_So_Q2_2026.pdf', size: '1.1 MB', type: 'Phụ lục' }
    ]
  },
  {
    id: 'ASSET-S102',
    name: 'Lâm Trần Anh',
    role: 'Senior Asset Specialist',
    roleType: 'specialist',
    department: 'Private Equity & Real Estate',
    email: 'anh.lam@aesthetiq.com',
    phone: '+84 945 999 888',
    joinDate: '2021-10-01',
    cumulativeCommissions: 672000000,
    revenueProgress: 98,
    revenueTarget: '50B đ',
    revenueCurrent: '49.1B đ',
    rating: 5,
    aumManaged: '$42.8M',
    successRate: '98.2%',
    assetsManaged: [
      { id: 'SP-12', name: 'Skyline Plaza - Khu Phức Hợp Q2', type: 'Khu thương mại dịch vụ', status: 'TĂNG TRƯỞNG CAO', progress: 85, value: '25.5B đ', desc: 'Quản lý khai thác thương mại và vận hành tầng cao.' },
      { id: 'HV-05', name: 'The Heritage Villas - Khu Nghỉ Dưỡng', type: 'Biệt thự nghỉ dưỡng diện rộng', status: 'ĐANG BÀN GIAO', progress: 62, value: '17.3B đ', desc: 'Tối ưu hóa lợi nhuận cho thuê ngắn hạn phân khúc siêu sang.' }
    ],
    commissionStructure: {
      maintenanceFee: '1.2%',
      performanceBonus: '15%',
      kpiOverTarget: '5%',
      riskAppetite: 'Thận trọng - Tăng trưởng',
      riskScore: 40
    },
    logs: [
      { date: '24/05/2026', assetName: 'Skyline Plaza Q2', activity: 'Tái ký hợp đồng thuê sàn thương mại Tầng 12', status: 'Hoàn tất', netProfit: '+$124,500' },
      { date: '18/05/2026', assetName: 'The Heritage Villas', activity: 'Kiểm định chất lượng vận hành quý II', status: 'Đang thực hiện', netProfit: '--' },
      { date: '02/05/2026', assetName: 'Lighthouse Tower', activity: 'Giải ngân ngân sách bảo trì hệ thống HVAC', status: 'Hoàn tất', netProfit: '-$12,800' }
    ],
    documents: [
      { name: 'HDLD_Lâm_Trần_Anh_LTA.pdf', size: '3.1 MB', type: 'Hợp đồng Lao động' },
      { name: 'Chứng_Chỉ_Quản_Lý_Tài_Sản_CRE.pdf', size: '4.7 MB', type: 'Chứng chỉ chuyên môn' }
    ]
  },
  {
    id: 'ASSET-C201',
    name: 'Nguyễn Hoàng Nam',
    role: 'Cộng tác viên Chiến lược',
    roleType: 'collaborator',
    department: 'Advisor & Partnership',
    email: 'nam.nguyen@aesthetiq.com',
    phone: '+84 912 345 009',
    joinDate: '2023-01-10',
    cumulativeCommissions: 154000000,
    revenueProgress: 42,
    revenueTarget: '15B đ',
    revenueCurrent: '6.3B đ',
    rating: 4,
    aumManaged: '$11.5M',
    successRate: '90.2%',
    assetsManaged: [
      { id: 'CP-03', name: 'Elysium Central Villa', type: 'Biệt thự Sân vườn', status: 'CHỜ GIAO GIAO', progress: 42, value: '11.5B đ', desc: 'Hỗ trợ tìm kiếm khách hàng thứ cấp.' }
    ],
    commissionStructure: {
      maintenanceFee: '0.8%',
      performanceBonus: '8%',
      kpiOverTarget: '2%',
      riskAppetite: 'Cân bằng',
      riskScore: 50
    },
    logs: [
      { date: '12/05/2026', assetName: 'Elysium Central Villa', activity: 'Đánh giá khảo sát thực địa cùng khách hàng VIP', status: 'Hoàn tất', netProfit: '+15M đ' }
    ],
    documents: [
      { name: 'HDCTV_Nguyễn_Hoàng_Nam.pdf', size: '1.2 MB', type: 'Hợp đồng CTV' }
    ]
  },
  {
    id: 'ASSET-M102',
    name: 'Phạm Thảo Vy',
    role: 'Quản lý Dự án',
    roleType: 'manager',
    department: 'Project Management Office',
    email: 'vy.pham@aesthetiq.com',
    phone: '+84 908 666 777',
    joinDate: '2022-09-01',
    cumulativeCommissions: 412000000,
    revenueProgress: 92,
    revenueTarget: '40B đ',
    revenueCurrent: '36.8B đ',
    rating: 5,
    aumManaged: '$28.9M',
    successRate: '97.5%',
    assetsManaged: [
      { id: 'SP-10', name: 'Saigon Pearl Penthouse', type: 'Penthouse', status: 'BÀN GIAO THÀNH CÔNG', progress: 95, value: '18.4B đ', desc: 'Bàn giao thiết bị nội thất nhập khẩu và kích hoạt dịch vụ thành viên gia tộc.' },
      { id: 'SP-11', name: 'Waterfront Villa District 9', type: 'Biệt thự Sông', status: 'ĐANG XÂY DỰNG', progress: 48, value: '10.5B đ', desc: 'Giám sát tiến độ hoàn thiện phần thô.' }
    ],
    commissionStructure: {
      maintenanceFee: '1.1%',
      performanceBonus: '14%',
      kpiOverTarget: '4.5%',
      riskAppetite: 'Rất thận trọng',
      riskScore: 15
    },
    logs: [
      { date: '21/05/2026', assetName: 'Saigon Pearl Penthouse', activity: 'Nghiệm thu gói bàn giao đợt cuối', status: 'Hoàn tất', netProfit: '+320M đ' },
      { date: '10/05/2026', assetName: 'Waterfront Villa District 9', activity: 'Báo cáo giải ngân tiến độ tầng hầm', status: 'Hoàn tất', netProfit: '--' }
    ],
    documents: [
      { name: 'HDPM_Pham_Thao_Vy.pdf', size: '2.8 MB', type: 'Hợp đồng Lao động' }
    ]
  },
  {
    id: 'ASSET-M2049',
    name: 'Lê Minh Hoàng',
    role: 'Senior Associate',
    roleType: 'specialist',
    department: 'Family Office Client Advisory',
    email: 'hoang.le@aesthetiq.com',
    phone: '+84 933 111 222',
    joinDate: '2020-05-12',
    cumulativeCommissions: 814000000,
    revenueProgress: 78,
    revenueTarget: '142.8B đ',
    revenueCurrent: '111.3B đ',
    rating: 5,
    aumManaged: '142.8B VND',
    successRate: '18.2% Tăng trưởng',
    assetsManaged: [
      { id: 'SL-01', name: 'Skyline Plaza', type: 'Khu thương mại dịch vụ Q1', status: 'TĂNG TRƯỞNG CAO', progress: 78, value: '142.8B đ' }
    ],
    commissionStructure: {
      maintenanceFee: '1.5%',
      performanceBonus: '18%',
      kpiOverTarget: '6%',
      riskAppetite: 'Đột phá - Tăng trưởng',
      riskScore: 75
    },
    logs: [
      { date: '12/05/2026', assetName: 'Skyline Plaza', activity: 'Nhận hoa hồng môi giới đợt I', status: 'Hoàn tất', netProfit: '+45M đ' }
    ]
  },
  {
    id: 'ASSET-M1105',
    name: 'Nguyễn Thu Thảo',
    role: 'Lead Relationship Manager',
    roleType: 'manager',
    department: 'High Net Wealth Advisory',
    email: 'thao.nguyen@aesthetiq.com',
    phone: '+84 905 555 444',
    joinDate: '2021-02-18',
    cumulativeCommissions: 590000000,
    revenueProgress: 88,
    revenueTarget: '108.4B đ',
    revenueCurrent: '95.4B đ',
    rating: 5,
    aumManaged: '108.4B VND',
    successRate: '14.5% Tăng trưởng',
    assetsManaged: [
      { id: 'OH-02', name: 'Oceanic Heights Penthouse', type: 'Biệt thự trên cao', status: 'KHAI THÁC LỚN', progress: 88, value: '108.4B đ' }
    ],
    commissionStructure: {
      maintenanceFee: '1.3%',
      performanceBonus: '16%',
      kpiOverTarget: '5%',
      riskAppetite: 'Cân bằng - An toàn',
      riskScore: 35
    },
    logs: [
      { date: '05/05/2026', assetName: 'Oceanic Heights', activity: 'Hoàn tất giao dịch bàn giao VIP', status: 'Hoàn tất', netProfit: '+82.3M đ' }
    ]
  }
];

export const mockCommissionPayments: CommissionPayment[] = [
  {
    id: 'PAY-1001',
    date: '12/05/2026',
    recipientName: 'Lê Minh Hoàng',
    recipientId: 'AM-2049',
    project: 'Skyline Plaza',
    amount: 45000000,
    method: 'Chuyển khoản',
    status: 'HOÀN TẤT'
  },
  {
    id: 'PAY-1002',
    date: '10/05/2026',
    recipientName: 'Nguyễn Thị Lan Anh',
    recipientId: 'AM-3102',
    project: 'Heritage Villas',
    amount: 120000000,
    method: 'Chuyển khoản',
    status: 'ĐANG XỬ LÝ'
  },
  {
    id: 'PAY-1003',
    date: '08/05/2026',
    recipientName: 'Phan Văn Đức',
    recipientId: 'CTV-882',
    project: 'Skyline Plaza',
    amount: 15500000,
    method: 'Tiền mặt',
    status: 'CHỜ DUYỆT'
  },
  {
    id: 'PAY-1004',
    date: '05/05/2026',
    recipientName: 'Trần Phương Nam',
    recipientId: 'AM-1104',
    project: 'Oceanic Heights',
    amount: 82300000,
    method: 'Chuyển khoản',
    status: 'HOÀN TẤT'
  },
  {
    id: 'PAY-1005',
    date: '28/04/2026',
    recipientName: 'Lê Minh Anh',
    recipientId: 'AM-101',
    project: 'Elysium Diamond Tower',
    amount: 67500000,
    method: 'Chuyển khoản',
    status: 'HOÀN TẤT'
  },
  {
    id: 'PAY-1006',
    date: '15/04/2026',
    recipientName: 'Lâm Trần Anh',
    recipientId: 'ASSET-S102',
    project: 'Skyline Plaza Q2',
    amount: 140000000,
    method: 'Chuyển khoản',
    status: 'HOÀN TẤT'
  }
];

export const mockMonthlyKPIs: PerformanceKPI[] = [
  { month: 'Tháng 01', aumGrowth: 150, commission: 850 },
  { month: 'Tháng 02', aumGrowth: 280, commission: 980 },
  { month: 'Tháng 03', aumGrowth: 220, commission: 1100 },
  { month: 'Tháng 04', aumGrowth: 380, commission: 1400 },
  { month: 'Tháng 05', aumGrowth: 410, commission: 1650 },
  { month: 'Tháng 06', aumGrowth: 485, commission: 1840 }
];
