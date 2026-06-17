export interface Partner {
  id: string;
  name: string;
  type: 'Tài chính' | 'Công nghệ' | 'Pháp lý';
  taxCode?: string;
  email: string;
  phone?: string;
  website?: string;
  status: 'Đang hoạt động' | 'Đang đánh giá' | 'Đang tạm dừng';
  project: string;
  description: string;
  progress?: number;
}

export interface JointProject {
  id: string;
  name: string;
  description: string;
  partnerName: string;
  timeline: string;
  progress: number;
  status: 'Đang chạy' | 'Kế hoạch' | 'Hoàn thành';
}

export interface PartnerReportData {
  quarter: string;
  completed: number;
  ongoing: number;
  planned: number;
}
