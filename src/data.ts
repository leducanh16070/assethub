import { Asset, MonthlyAUM, CashflowData, SummaryStats } from './types';

export const mockAssets: Asset[] = [
  {
    id: 'asset-1',
    name: 'Villa Vinhome Riverside',
    type: 'Bất động sản cao cấp',
    value: 1250000,
    performance: 18.5,
    manager: {
      name: 'Minh Hoàng',
      initials: 'MH'
    },
    iconType: 'building'
  },
  {
    id: 'asset-2',
    name: 'Cổ phần Tech Start-up A',
    type: 'Private Equity',
    value: 840000,
    performance: 24.2,
    manager: {
      name: 'Anh Nguyễn',
      initials: 'AN'
    },
    iconType: 'chart'
  },
  {
    id: 'asset-3',
    name: 'Bộ sưu tập Đồng hồ Patek',
    type: 'Tài sản xa xỉ',
    value: 420000,
    performance: 8.1,
    manager: {
      name: 'Lê Tú',
      initials: 'LT'
    },
    iconType: 'diamond'
  },
  {
    id: 'asset-4',
    name: 'Đất nền Long Thành',
    type: 'Đầu tư dài hạn',
    value: 710000,
    performance: 5.4,
    manager: {
      name: 'Minh Hoàng',
      initials: 'MH'
    },
    iconType: 'map'
  },
  {
    id: 'asset-5',
    name: 'Trái phiếu Chính phủ',
    type: 'Thu nhập cố định',
    value: 300000,
    performance: 4.8,
    manager: {
      name: 'Quốc Trần',
      initials: 'QT'
    },
    iconType: 'bank'
  }
];

export const mockAUMData: MonthlyAUM[] = [
  { month: 'THÁNG 1', aum: 3450000, barValue: 48 },
  { month: 'THÁNG 2', aum: 3820000, barValue: 72 },
  { month: 'THÁNG 3', aum: 3590000, barValue: 36 },
  { month: 'THÁNG 4', aum: 4100000, barValue: 88 },
  { month: 'THÁNG 5', aum: 3980000, barValue: 58 },
  { month: 'THÁNG 6', aum: 4280500, barValue: 100, isCurrent: true }
];

export const mockCashflowData: CashflowData[] = [
  { month: 'TH1', inflow: 180000, outflow: 95000, net: 85000 },
  { month: 'TH2', inflow: 220000, outflow: 110000, net: 110000 },
  { month: 'TH3', inflow: 290000, outflow: 140000, net: 150000 },
  { month: 'TH4', inflow: 200000, outflow: 125000, net: 75000 },
  { month: 'TH5', inflow: 260000, outflow: 155000, net: 105000 },
  { month: 'TH6', inflow: 320000, outflow: 175000, net: 145200 } // Active month matches $145,200 net
];

export const mockSummaryStats: SummaryStats = {
  totalAUM: 4280500.00,
  aumGrowth: 12.4,
  riskIndex: 'medium',
  riskScore: 68, // Out of 100 to visually place marker on TRUNG BÌNH bar
  allocation: {
    realEstate: 55,
    privateEquity: 30,
    cashEquivalents: 15
  },
  nextMeeting: '14:30 - Ngày mai',
  verificationStatus: 98.2
};
