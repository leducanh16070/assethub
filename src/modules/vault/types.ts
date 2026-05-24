export interface Document {
  id: string;
  name: string;
  type: 'Hợp đồng' | 'Chứng từ' | 'Báo cáo';
  subtype: string;
  relatedTo: string;
  uploadDate: string;
  size: string;
  status?: 'Còn hiệu lực' | 'Hết hạn' | 'Đã ký' | 'Chờ ký' | 'Chờ xử lý';
  amount?: number;
  currency?: string;
  reportType?: 'Định kỳ' | 'Chuyên sâu' | 'Đối soát' | 'Thường niên';
  description?: string;
  isDeleted: boolean;
  fileUrl?: string;
}

export interface ActivityLog {
  id: string;
  fileName: string;
  fileType: string;
  category: string;
  tag: string;
  uploader: string;
  timeAgo: string;
  statusColor?: string;
  statusText?: string;
}

export interface LegalStatus {
  id: string;
  title: string;
  status: string;
  statusColor: string; // 'teal', 'blue', 'orange', 'gray'
  timeframe: string;
}
