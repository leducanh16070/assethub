import { Document, ActivityLog, LegalStatus } from './types';

export const initialDocuments: Document[] = [
  {
    id: "DOC-2026-001",
    name: "SPA_Geneva_Penthouse_Final.pdf",
    type: "Hợp đồng",
    subtype: "Mua bán nhà đất",
    relatedTo: "Bất động sản Châu Âu",
    uploadDate: "2026-05-23",
    size: "4.2 MB",
    status: "Đã ký",
    description: "Hợp đồng chuyển nhượng quyền sở hữu căn hộ Penthouse cao cấp Geneva Thụy Sĩ.",
    isDeleted: false,
    fileUrl: "https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf"
  },
  {
    id: "DOC-2026-002",
    name: "Gold_Trust_Agreement_2026.docx",
    type: "Hợp đồng",
    subtype: "Ủy thác đầu tư",
    relatedTo: "Hợp đồng Ủy thác Gold",
    uploadDate: "2026-05-18",
    size: "1.8 MB",
    status: "Còn hiệu lực",
    description: "Biên bản thỏa thuận quyền ủy thác tài sản đầu tư kim loại quý và vàng miếng dòng Premium.",
    isDeleted: false
  },
  {
    id: "DOC-2026-003",
    name: "Invoice_Artwork_Valuation_021.pdf",
    type: "Chứng từ",
    subtype: "Hóa đơn dịch vụ",
    relatedTo: "Danh mục tranh nghệ thuật Triều Đại",
    uploadDate: "2026-05-22",
    size: "750 KB",
    amount: 245000000,
    currency: "VND",
    description: "Hóa đơn thanh toán thuế và phí giám định bộ sưu tập tranh sơn dầu cổ điển.",
    isDeleted: false
  },
  {
    id: "DOC-2026-004",
    name: "Tax_Statement_Q1_2026.xlsx",
    type: "Chứng từ",
    subtype: "Tờ khai thuế",
    relatedTo: "Bất động sản nghỉ dưỡng Phú Quốc",
    uploadDate: "2026-04-15",
    size: "2.1 MB",
    amount: 1250000000,
    currency: "VND",
    description: "Chứng chứng đóng thuế thu nhập đặc biệt phát sinh từ chuyển nhượng dự án nghỉ dưỡng.",
    isDeleted: false
  },
  {
    id: "DOC-2026-005",
    name: "Portfolio_Performance_Annual_2025.pdf",
    type: "Báo cáo",
    subtype: "Báo cáo thường niên",
    relatedTo: "Hồ sơ Pháp lý 2024",
    uploadDate: "2026-01-20",
    size: "8.5 MB",
    reportType: "Thường niên",
    description: "Báo cáo hợp nhất hiệu suất tăng trưởng ròng tài sản và dòng tiền thụ động năm tài chính 2025.",
    isDeleted: false,
    fileUrl: "https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf"
  },
  {
    id: "DOC-2026-006",
    name: "ESG_Audit_Private_Bank_V1.pdf",
    type: "Báo cáo",
    subtype: "Báo cáo phát triển bền vững",
    relatedTo: "Báo cáo ESG Portfolio",
    uploadDate: "2026-05-10",
    size: "3.4 MB",
    reportType: "Chuyên sâu",
    description: "Phân tích xếp hạng quản trị môi trường và xã hội thuộc chuỗi tài sản ủy thác.",
    isDeleted: false
  },
  {
    id: "DOC-2026-007",
    name: "Property_Ownership_Grand_Horizon.pdf",
    type: "Hợp đồng",
    subtype: "Chứng nhận pháp lý",
    relatedTo: "Biệt thự Grand Horizon Sài Gòn",
    uploadDate: "2026-05-02",
    size: "5.4 MB",
    status: "Chờ ký",
    description: "Chủ quyền nhà đất và trích lục bản đồ địa chính lô biệt thự Grand Horizon.",
    isDeleted: false
  },
  {
    id: "DOC-2026-008",
    name: "Receipt_Crypto_Escrow_Signature.png",
    type: "Chứng từ",
    subtype: "Biên lai giao dịch",
    relatedTo: "Hồ sơ Pháp lý 2024",
    uploadDate: "2026-05-14",
    size: "1.1 MB",
    amount: 4500000000,
    currency: "VND",
    description: "Giấy biên nhận ký quỹ chuyển khoản đảm bảo cho thương vụ hợp nhất cổ phần công nghệ.",
    isDeleted: true
  }
];

export const initialActivities: ActivityLog[] = [
  {
    id: "ACT-001",
    fileName: "SPA_Geneva_Penthouse_Final.pdf",
    fileType: "PDF",
    category: "HỢP ĐỒNG",
    tag: "BẤT ĐỘNG SẢN",
    uploader: "Cố vấn Marcus",
    timeAgo: "được tải lên lúc 14:20 ngày hôm qua"
  },
  {
    id: "ACT-002",
    fileName: "Artwork_Valuation_Certificate.jpg",
    fileType: "IMG",
    category: "CHỜ XỬ LÝ",
    tag: "TÀI SẢN NGHỆ THUẬT",
    uploader: "Chuyên viên Thẩm định",
    timeAgo: "Yêu cầu bổ sung chữ ký số từ phía Khách hàng. Đã xem cách đây 2 giờ.",
    statusColor: "orange",
    statusText: "CHỜ XỬ LÝ"
  },
  {
    id: "ACT-003",
    fileName: "Trust_Deed_Amendment_V2.docx",
    fileType: "DOC",
    category: "ỦY THÁC",
    tag: "ỦY THÁC",
    uploader: "Phòng Pháp chế",
    timeAgo: "Đã cập nhật phiên bản mới nhất"
  }
];

export const initialLegalStatuses: LegalStatus[] = [
  {
    id: "LEGAL-001",
    title: "Xác minh danh tính KYC",
    status: "HOÀN TẤT",
    statusColor: "teal",
    timeframe: "2024 • Đầy đủ"
  },
  {
    id: "LEGAL-002",
    title: "Kiểm toán Thuế nội bộ",
    status: "SẠCH",
    statusColor: "teal",
    timeframe: "Q3 2023 • Không phát hiện sai sót"
  },
  {
    id: "LEGAL-003",
    title: "Cập nhật Điều khoản Ủy thác",
    status: "ĐANG XỬ LÝ",
    statusColor: "orange",
    timeframe: "Pháp chế rà soát bản số 3"
  },
  {
    id: "LEGAL-004",
    title: "Báo cáo ESG Portfolio",
    status: "DỰ KIẾN",
    statusColor: "gray",
    timeframe: "Dự kiến ban hành Q1 2025"
  }
];
