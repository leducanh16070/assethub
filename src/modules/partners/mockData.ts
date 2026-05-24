import { Partner, JointProject, PartnerReportData } from './types';

export const initialPartners: Partner[] = [
  {
    id: "PT-01",
    name: "Swiss Capital Group",
    type: "Tài chính",
    email: "contact@swiss-capital.ch",
    phone: "+41 22 789 2200",
    website: "https://swiss-capital.ch",
    status: "Đang hoạt động",
    project: "Quản lý Quỹ Hưu trí G2",
    description: "Đối tác Tài chính Quốc tế, chuyên quản lý các danh mục tài sản hưu trí quốc gia và các quỹ ủy thác toàn cầu.",
    progress: 88
  },
  {
    id: "PT-02",
    name: "Nexus Quantum",
    type: "Công nghệ",
    email: "dev@nexus-q.io",
    phone: "+1 (415) 555-0192",
    website: "https://nexus-quantum.io",
    status: "Đang đánh giá",
    project: "Tích hợp Vi Lạnh A1",
    description: "Đối tác Công nghệ Blockchain, phát triển các giải pháp mật mã học lượng tử và hệ thống chữ ký số phi tập trung.",
    progress: 95
  },
  {
    id: "PT-03",
    name: "Hogan & Moore",
    type: "Pháp lý",
    email: "legal@hoganmoore.com",
    phone: "+44 20 7946 0958",
    website: "https://hoganmoore.co.uk",
    status: "Đang tạm dừng",
    project: "Chứng nhận ESG Toàn cầu",
    description: "Tư vấn Pháp lý & Tuân thủ, kiểm soát rủi ro pháp lý toàn diện và cấu trúc thuế ưu đãi cho các quỹ đầu tư xanh.",
    progress: 40
  },
  {
    id: "PT-04",
    name: "Aegis Custody Services",
    type: "Tài chính",
    email: "ops@aegis-custody.com",
    phone: "+65 6789 0123",
    website: "https://aegis-custody.sg",
    status: "Đang hoạt động",
    project: "Giải pháp Két Kỹ thuật số L3",
    description: "Dịch vụ Lưu ký Ủy thác có tính bảo an cao, được cấp phép bởi Cơ quan Tiền tệ Singapore.",
    progress: 75
  },
  {
    id: "PT-05",
    name: "Vanguard Tech Labs",
    type: "Công nghệ",
    email: "contact@vanguard-labs.dev",
    phone: "+84 24 3975 4400",
    website: "https://vanguard-labs.dev",
    status: "Đang hoạt động",
    project: "Phát triển Hệ thống Core Asset Hub",
    description: "Đơn vị gia công phần mềm chất lượng cao, chuyên cung cấp hạ tầng hạ tầng đám mây phân tán.",
    progress: 60
  },
  {
    id: "PT-06",
    name: "Apex Global Legal",
    type: "Pháp lý",
    email: "info@apex-legal.com",
    phone: "+1 (212) 555-0144",
    website: "https://apex-legal.corp",
    status: "Đang hoạt động",
    project: "Sáp nhập FinTech Euro-Asia",
    description: "Liên minh luật sư quốc tế, đồng hành pháp lý trong các thương vụ mua bán sáp nhập xuyên biên giới.",
    progress: 10
  }
];

export const initialProjects: JointProject[] = [
  {
    id: "PRJ-01",
    name: "Hệ thống Ủy thác Kỹ thuật số",
    description: "Phát triển hạ tầng nền tảng quản lý tài sản số phi tập trung thế hệ mới, tối ưu hóa lớp bảo mật đa chữ ký.",
    partnerName: "Nexus Quantum",
    timeline: "Q4 2024",
    progress: 65,
    status: "Đang chạy"
  },
  {
    id: "PRJ-02",
    name: "Kiểm toán Danh mục Bền vững",
    description: "Báo cáo tuân thủ hàng năm về các chỉ số ESG của danh mục đầu tư trọng điểm châu Âu.",
    partnerName: "Swiss Capital Group",
    timeline: "Q1 2025",
    progress: 20,
    status: "Đang chạy"
  },
  {
    id: "PRJ-03",
    name: "Giao diện API Ngân hàng Mở",
    description: "Tối ưu hóa luồng dữ liệu kết nối trực tiếp đến các ngân hàng thụy sĩ, nâng độ trễ thấp dưới 50ms.",
    partnerName: "Nexus Quantum",
    timeline: "Q3 2024",
    progress: 95,
    status: "Đang chạy"
  },
  {
    id: "PRJ-04",
    name: "Chứng nhận Pháp lý Xuyên biên giới",
    description: "Đăng ký thành lập công ty đại diện quản lý tài sản tại vùng thuế thấp Cayman cho phân hệ Swiss Core.",
    partnerName: "Hogan & Moore",
    timeline: "Q2 2025",
    progress: 45,
    status: "Kế hoạch"
  },
  {
    id: "PRJ-05",
    name: "Hạ tầng Multi-Sig Custody",
    description: "Triển khai lớp bảo mật nâng cao cho toàn bộ két kỹ thuật số cấp độ doanh nghiệp.",
    partnerName: "Aegis Custody Services",
    timeline: "Q4 2024",
    progress: 100,
    status: "Hoàn thành"
  }
];

export const mockReportData: PartnerReportData[] = [
  { quarter: "Q1 2024", completed: 2, ongoing: 4, planned: 1 },
  { quarter: "Q2 2024", completed: 3, ongoing: 5, planned: 2 },
  { quarter: "Q3 2024", completed: 5, ongoing: 6, planned: 3 },
  { quarter: "Q4 2024", completed: 8, ongoing: 7, planned: 4 },
  { quarter: "Q1 2025", completed: 10, ongoing: 9, planned: 6 },
  { quarter: "Q2 2025", completed: 11, ongoing: 12, planned: 8 }
];
