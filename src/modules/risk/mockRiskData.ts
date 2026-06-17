// mockRiskData.ts
export interface RiskIndicator {
  value: number;
  level: string;
  color: string;
  desc?: string;
}

export interface ExposureData {
  month: string;
  value: number;
}

export interface RiskAlert {
  id: number;
  title: string;
  description: string;
  timeAgo: string;
  severity: 'high' | 'medium' | 'low';
}

export const riskIndicators: Record<string, RiskIndicator> = {
  marketRisk: { value: 72, level: 'Rất Cao', color: '#EF4444', desc: 'Biến động thị trường phái sinh, tỷ giá & lãi suất thả nổi.' },
  liquidityRisk: { value: 45, level: 'Trung bình', color: '#F97316', desc: 'Dòng tiền ngắn hạn, tiến độ hoàn nghĩa vụ đáo hạn.' },
  legalRisk: { value: 18, level: 'Thấp', color: '#10B981', desc: 'Danh mục cam kết điều khoản, pháp lý vận hành.' },
  operationalRisk: { value: 54, level: 'Cảnh báo', color: '#F59E0B', desc: 'Hệ thống hạ tầng, bảo mật máy chủ & dịch vụ lõi.' }
};

export const exposureChartData: Record<'1m' | '3m' | 'ytd', ExposureData[]> = {
  ytd: [
    { month: 'JAN', value: 45 }, { month: 'FEB', value: 52 }, { month: 'MAR', value: 48 },
    { month: 'APR', value: 61 }, { month: 'MAY', value: 58 }, { month: 'JUN', value: 72 },
    { month: 'JUL', value: 68 }, { month: 'AUG', value: 75 }, { month: 'SEP', value: 82 }
  ],
  '3m': [
    { month: 'JUL', value: 68 }, { month: 'AUG', value: 75 }, { month: 'SEP', value: 82 }
  ],
  '1m': [
    { month: 'W1', value: 78 }, { month: 'W2', value: 80 }, { month: 'W3', value: 79 }, { month: 'W4', value: 82 }
  ]
};

export const alerts: RiskAlert[] = [
  { id: 1, title: 'Covenant Breach Alert - Entity X', description: 'Vi phạm tỷ lệ thanh khoản hiện hành tại chi nhánh miền Nam.', timeAgo: '12 phút trước', severity: 'high' },
  { id: 2, title: 'Biến động Tỷ giá USD/VND', description: 'Vượt ngưỡng tham chiếu +/- 2% trong phiên giao dịch sáng.', timeAgo: '1 giờ trước', severity: 'high' },
  { id: 3, title: 'Truy cập bất thường - Core Banking', description: 'Nhiều lần đăng nhập sai từ IP ngoài lãnh thổ.', timeAgo: '3 giờ trước', severity: 'medium' },
  { id: 4, title: 'Thông báo Quy định mới (SB)', description: 'Dự thảo quy định về an toàn vốn Basel III áp dụng từ 2025.', timeAgo: '5 giờ trước', severity: 'low' }
];
