import React, { useState, useMemo } from 'react';
import { useHybridData } from '../../hooks/useHybridData';
import { ProjectReportForm } from './ProjectReportForm';
import { DemoViewer } from '../../components/demo/DemoViewer';
import { 
  Plus, 
  Search, 
  Filter, 
  Trash2, 
  Edit3, 
  DollarSign, 
  Percent, 
  MapPin, 
  AlertTriangle, 
  User, 
  FileText, 
  TrendingUp, 
  Clock, 
  ChevronRight, 
  Calendar,
  X,
  FileSpreadsheet,
  CheckCircle,
  HelpCircle,
  TrendingDown,
  Eye
} from 'lucide-react';
import { ProjectReportFormData } from '../../schemas/reportSchema';

const INITIAL_FALLBACK_REPORTS: any[] = [
  {
    id: 'rep-vinhthinh',
    projectCode: 'PRJ-VT2-RESORT',
    projectName: 'Khu du lịch sinh thái Vĩnh Thịnh Giai đoạn 2',
    projectType: 'real_estate',
    projectStatus: 'operating',
    startDate: '2024-01-15',
    expectedEndDate: '2030-12-31',
    description: 'Xây dựng khu nghỉ dưỡng sinh thái, villa cao cấp kết hợp trung tâm tổ chức hội nghị và chăm sóc sức khoẻ tiêu chuẩn quốc tế.',
    location: 'Vĩnh Tường, Vĩnh Phúc',
    sector: 'Bất động sản nghỉ dưỡng',
    mainOwner: {
      name: 'Vinh Thinh Land JSC',
      type: 'company',
      taxCode: '010123567-009',
      address: 'Tòa nhà V-Capital, Cầu Giấy, Hà Nội',
      phone: '024-3990-2211',
      email: 'investor@vinhthinhland.vn',
      ownership: 75
    },
    coOwners: [
      { name: 'Quỹ Đô thị bền vững V-EF', type: 'fund', ownership: 20, investedAmount: 150000000000 },
      { name: 'Lê Minh Anh (HNW)', type: 'individual', ownership: 5, investedAmount: 37500000000 }
    ],
    legalRepresentative: {
      name: 'Nguyễn Văn Thịnh',
      position: 'Tổng giám đốc',
      phone: '0912.888.777',
      email: 'thinh.nv@vinhthinhland.vn'
    },
    totalInvestment: 750000000000,
    investedCapital: 620000000000,
    outstandingCapital: 130000000000,
    totalRevenue: 280000000000,
    revenueBreakdown: { sales: 210000000000, services: 55000000000, other: 15000000000 },
    totalExpenses: 195000000000,
    expenseBreakdown: { operating: 110000000000, personnel: 45000000000, marketing: 15000000000, interest: 10000000000, depreciation: 12000000000, tax: 3000000000, other: 0 },
    grossProfit: 170000000000,
    operatingProfit: 95000000000,
    netProfit: 85000000000,
    profitMargin: 30.36,
    roi: 11.33,
    irr: 14.5,
    paybackPeriod: 48,
    overallScore: 8.5,
    riskScore: 3.5,
    potentialScore: 9,
    strengths: ['Vị trí đắc địa ven sông Hồng', 'Đầy đủ giấy phép xây dựng', 'Thương hiệu uy tín đã hiện hữu'],
    weaknesses: ['Vốn đầu tư ban đầu lớn', 'Thời gian xây dựng kéo dài do thời tiết'],
    opportunities: ['Nhu cầu nghỉ dưỡng vùng ven tăng vọt sau dịch', 'Sắp hoàn thiện cao tốc liên kết vùng'],
    threats: ['Lạm phát chi phí nguyên vật liệu sắt thép', 'Cạnh tranh từ các dự án Hoà Bình'],
    recommendation: 'strong_buy',
    actionPlan: 'Ưu tiên đẩy nhanh tiến độ bàn giao phân khu biệt thự ven hồ trong Quý 3/2026.',
    riskLevel: 'medium',
    riskFactors: [
      { factor: 'Biến động lãi suất vay', impact: 'medium', probability: 40, mitigation: 'Cố định biên độ lãi suất kỳ hạn 3 năm' }
    ],
    marketRisk: 30,
    financialRisk: 45,
    operationalRisk: 35,
    legalRisk: 10,
    regulatoryRisk: 15,
    documents: [
      { id: 'doc-1', name: 'Giấy chứng nhận QSDĐ Số VT-992288.pdf', type: 'legal', fileUrl: 'https://cdn.example.com/srv', uploadDate: '2024-02-01', uploadedBy: 'Phòng Pháp chế' }
    ],
    reports: [
      { period: 'Q1/2026', date: '2026-03-31', revenue: 85000000000, expense: 58000000000, profit: 27000000000, notes: 'Doanh thu bàn giao đợt 1 phân khu Sunshine' },
      { period: 'Q2/2026', date: '2026-06-30', revenue: 95000000000, expense: 62000000000, profit: 33000000000, notes: 'Vận hành thương mại ổn định phân khu ẩm thực ven hồ' }
    ],
    createdBy: 'Lê Hoài Nam',
    createdAt: '2024-01-20T10:00:00Z',
    updatedAt: '2026-05-30T09:12:00Z'
  },
  {
    id: 'rep-startup-ecotech',
    projectCode: 'PRJ-VE-ECOTECH',
    projectName: 'Startup Công nghệ Xanh EcoTech Solutions',
    projectType: 'startup',
    projectStatus: 'planning',
    startDate: '2025-05-01',
    expectedEndDate: '2031-12-31',
    description: 'Phát triển giải pháp xử lý nước thải sinh hoạt và công nghiệp ứng dụng công nghệ lọc sinh học thông minh tuần hoàn khép kín.',
    location: 'Khu công nghệ cao Hoà Lạc, Hà Nội',
    sector: 'Môi trường / Công nghệ sinh học',
    mainOwner: {
      name: 'EcoTech Group Global',
      type: 'company',
      taxCode: '0319985533',
      address: 'Tòa nhà TechHub, Thảo Điền, TP. Thủ Đức',
      phone: '028-7300-8888',
      email: 'founders@ecotech.global',
      ownership: 60
    },
    coOwners: [
      { name: 'Quỹ sáng chế xanh GreenCap', type: 'fund', ownership: 30, investedAmount: 45000000000 },
      { name: 'Sáng lập viên Nguyễn Tuấn Kiệt', type: 'individual', ownership: 10, investedAmount: 15000000000 }
    ],
    legalRepresentative: {
      name: 'Nguyễn Tuấn Kiệt',
      position: 'CEO / Đồng sáng lập',
      phone: '0909.111.444',
      email: 'kiet.nguyen@ecotech.global'
    },
    totalInvestment: 150000000000,
    investedCapital: 60000000000,
    outstandingCapital: 90000000000,
    totalRevenue: 35000000000,
    revenueBreakdown: { sales: 25000000000, services: 10000000000, other: 0 },
    totalExpenses: 42000000000,
    expenseBreakdown: { operating: 15000000000, personnel: 18000000000, marketing: 6000000000, interest: 0, depreciation: 3000000000, tax: 0, other: 0 },
    grossProfit: 10000000000,
    operatingProfit: -7000000000,
    netProfit: -7000000000,
    profitMargin: -20.0,
    roi: -4.67,
    irr: 22.0,
    paybackPeriod: 60,
    overallScore: 7.2,
    riskScore: 7.5,
    potentialScore: 9.5,
    strengths: ['Công nghệ độc quyền được cấp bằng sáng chế EU', 'Hỗ trợ chính phủ cho mảng môi trường tốt'],
    weaknesses: ['Thị trường Việt Nam còn mới, thói quen khó thay đổi', 'Hao hụt dòng tiền R&D thời kỳ đầu'],
    opportunities: ['Chính sách bắt buộc xử lý nước thải chuẩn bị ban hành', 'Xu hướng ESG toàn cầu của các tập đoàn FDI'],
    threats: ['Cạnh tranh từ các thiết bị lọc giá rẻ nhập khẩu Trung Quốc'],
    recommendation: 'hold',
    actionPlan: 'Hoàn thiện vận hành thử nghiệm tại 2 nhà máy thí điểm ở Bình Dương để lấy dữ liệu chào thầu.',
    riskLevel: 'high',
    riskFactors: [
      { factor: 'Rủi ro công nghệ trục trặc kỹ thuật', impact: 'high', probability: 30, mitigation: 'Lắp đặt song song cảm biến đo kiểm độc lập' }
    ],
    marketRisk: 70,
    financialRisk: 80,
    operationalRisk: 60,
    legalRisk: 40,
    regulatoryRisk: 25,
    documents: [],
    reports: [
      { period: 'Q1/2026', date: '2026-03-31', revenue: 15000000000, expense: 20000000000, profit: -5000000000, notes: 'Lắp ráp hệ thống R&D đợt 2' }
    ],
    createdBy: 'Nguyễn Minh Hoàng',
    createdAt: '2025-05-10T14:00:00Z',
    updatedAt: '2026-05-25T11:22:00Z'
  }
];

export default function ProjectReportList() {
  const { data: reports, deleteItem, refetch } = useHybridData<any>('project_reports', {
    fallbackData: INITIAL_FALLBACK_REPORTS
  });

  // UI state variables
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedType, setSelectedType] = useState('all');
  const [selectedRisk, setSelectedRisk] = useState('all');
  const [selectedStatus, setSelectedStatus] = useState('all');
  const [selectedItem, setSelectedItem] = useState<any | null>(null);
  const [formOpen, setFormOpen] = useState(false);
  const [editData, setEditData] = useState<any | null>(null);
  const [showDemo, setShowDemo] = useState(false);

  const handleImportDemo = async (data: any) => {
    try {
      for (const p of data.projects) {
        let standardType = 'other';
        if (p.type === 'Private Equity') standardType = 'private_equity';
        else if (p.type === 'Real Estate') standardType = 'real_estate';
        else if (p.type === 'Infrastructure') standardType = 'infrastructure';

        let standardStatus = 'planning';
        if (p.status === 'Đang hoạt động') standardStatus = 'operating';
        else if (p.status === 'Hoàn thành') standardStatus = 'exited';
        else if (p.status === 'Đang triển khai') standardStatus = 'execution';

        const payload = {
          id: p.id,
          projectCode: p.code,
          projectName: p.name,
          projectType: standardType,
          projectStatus: standardStatus,
          totalInvestment: p.investment,
          investedCapital: p.investment,
          totalRevenue: p.revenue,
          netProfit: p.profit,
          roi: p.roi,
          mainOwner: {
            name: p.owner,
            type: 'company',
            ownership: 100,
            taxCode: '0319989911',
            address: 'Tòa nhà Alpha Office, Quận 1, TP. HCM',
            phone: '+84 28 3825 1234',
            email: 'contact@alphacapital.vn'
          },
          coOwners: [],
          riskLevel: p.roi < 0 ? 'high' : 'medium',
          riskFactors: [],
          createdBy: 'Lê Hoài Nam',
          description: `Báo cáo phân tích đầu tư dự án ${p.name} thuộc tệp dữ liệu mẫu mẫu Alpha Capital.`
        };

        await fetch('/api/project_reports', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        });
      }
      setShowDemo(false);
      refetch();
    } catch (err) {
      console.error('Lỗi khi nạp dữ liệu demo:', err);
    }
  };

  // Type converter helpers
  const getTypeText = (type: string) => {
    switch (type) {
      case 'real_estate': return 'Bất động sản nghỉ dưỡng';
      case 'infrastructure': return 'Cơ sở hạ tầng';
      case 'private_equity': return 'Cổ phần tư nhân';
      case 'startup': return 'Startup / Venture';
      case 'fund': return 'Quỹ đầu tư';
      default: return 'Khác';
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'planning': 
        return <span className="px-2.5 py-1 text-[10px] font-black rounded-full bg-blue-50 text-blue-600 dark:bg-blue-900/10 dark:text-blue-400 capitalize whitespace-nowrap">Lập kế hoạch</span>;
      case 'execution': 
        return <span className="px-2.5 py-1 text-[10px] font-black rounded-full bg-amber-50 text-amber-600 dark:bg-amber-900/10 dark:text-amber-400 capitalize whitespace-nowrap">Đang triển khai</span>;
      case 'operating': 
        return <span className="px-2.5 py-1 text-[10px] font-black rounded-full bg-emerald-50 text-emerald-600 dark:bg-emerald-900/10 dark:text-emerald-400 capitalize whitespace-nowrap">Đang vận hành</span>;
      case 'exited': 
        return <span className="px-2.5 py-1 text-[10px] font-black rounded-full bg-slate-100 text-slate-600 dark:bg-slate-900/30 dark:text-slate-400 capitalize whitespace-nowrap">Đã thoái vốn</span>;
      default: 
        return <span className="px-2.5 py-1 text-[10px] font-black rounded-full bg-rose-50 text-rose-600 dark:bg-rose-900/10 dark:text-rose-450 capitalize whitespace-nowrap">Tạm dừng</span>;
    }
  };

  const getRiskBadge = (level: string) => {
    switch (level) {
      case 'low': return <span className="text-[10px] font-bold text-emerald-600 px-2 py-0.5 rounded-md bg-emerald-50 dark:bg-emerald-900/10 uppercase font-mono">Thấp</span>;
      case 'medium': return <span className="text-[10px] font-bold text-amber-500 px-2 py-0.5 rounded-md bg-amber-50 dark:bg-amber-900/10 uppercase font-mono">Trung bình</span>;
      case 'high': return <span className="text-[10px] font-bold text-rose-500 px-2 py-0.5 rounded-md bg-rose-50 dark:bg-rose-900/10 uppercase font-mono">Cao</span>;
      default: return <span className="text-[10px] font-bold text-red-600 px-2 py-0.5 rounded-md bg-red-100 font-black dark:bg-red-950/20 uppercase font-mono animate-pulse">Chí mạng</span>;
    }
  };

  const getRecommendationBadge = (rec: string) => {
    switch (rec) {
      case 'strong_buy': return <span className="px-2 py-0.5 rounded bg-emerald-500 text-white text-[9px] font-black uppercase">Strong Buy</span>;
      case 'buy': return <span className="px-2 py-0.5 rounded bg-[#0097A7] text-white text-[9px] font-black uppercase">Buy</span>;
      case 'hold': return <span className="px-2 py-0.5 rounded bg-amber-500 text-white text-[9px] font-black uppercase">Hold</span>;
      case 'sell': return <span className="px-2 py-0.5 rounded bg-rose-500 text-white text-[9px] font-black uppercase">Sell</span>;
      default: return <span className="px-2 py-0.5 rounded bg-red-700 text-white text-[9px] font-black uppercase">Strong Sell</span>;
    }
  };

  // Memoized filter lists
  const filteredReports = useMemo(() => {
    const list = Array.isArray(reports) ? reports : [];
    return list.filter(item => {
      const pName = item.projectName || '';
      const pCode = item.projectCode || '';
      const pSector = item.sector || '';
      const oName = item.mainOwner?.name || '';

      const matchSearch = pName.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          pCode.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          pSector.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          oName.toLowerCase().includes(searchTerm.toLowerCase());

      const matchType = selectedType === 'all' || item.projectType === selectedType;
      const matchRisk = selectedRisk === 'all' || item.riskLevel === selectedRisk;
      const matchStatus = selectedStatus === 'all' || item.projectStatus === selectedStatus;

      return matchSearch && matchType && matchRisk && matchStatus;
    });
  }, [reports, searchTerm, selectedType, selectedRisk, selectedStatus]);

  // Aggregate Key Statistics
  const stats = useMemo(() => {
    let totalTarget = 0;
    let totalPaid = 0;
    let totalNetPrf = 0;
    let totalRoiSum = 0;
    let countWithRoi = 0;

    filteredReports.forEach(item => {
      totalTarget += item.totalInvestment || 0;
      totalPaid += item.investedCapital || 0;
      totalNetPrf += item.netProfit || 0;
      if (item.roi) {
        totalRoiSum += item.roi;
        countWithRoi++;
      }
    });

    const averageRoi = countWithRoi > 0 ? totalRoiSum / countWithRoi : 0;

    return {
      totalTarget,
      totalPaid,
      totalNetPrf,
      averageRoi
    };
  }, [filteredReports]);

  // Handle delete click action
  const handleDelete = async (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (window.confirm('Bạn có chắc chắn muốn xóa báo cáo phân tích dự án này không?')) {
      await deleteItem(id);
      if (selectedItem?.id === id) {
        setSelectedItem(null);
      }
      refetch();
    }
  };

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-6">
      {/* Header and Call to Actions */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-xl font-black text-slate-850 dark:text-slate-100 flex items-center gap-2">
            <span className="w-2.5 h-6 bg-[#0097A7] rounded-sm block"></span>
            Báo cáo đầu tư & Phân tích dự án
          </h1>
          <p className="text-xs text-slate-450 dark:text-slate-300 mt-1">
            Hồ sơ báo cáo phân tích đa dạng tài sản đầu tư, cấu trúc cổ đông, SWOT và dòng tiền kinh doanh định kỳ.
          </p>
        </div>

        <div className="flex gap-2.5">
          <button
            onClick={() => setShowDemo(true)}
            className="flex items-center gap-1.5 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-755 text-slate-700 dark:text-slate-200 px-4 py-2 text-xs font-bold uppercase tracking-wider rounded-xl transition duration-150 cursor-pointer border border-slate-200 dark:border-slate-700 shadow-xs"
          >
            <Eye size={14} />Xem demo
          </button>

          <button
            onClick={() => {
              setEditData(null);
              setFormOpen(true);
            }}
            className="flex items-center gap-1.5 bg-[#0097A7] hover:bg-teal-600 text-white px-4 py-2 text-xs font-bold uppercase tracking-wider rounded-xl transition duration-150 cursor-pointer shadow-lg shadow-teal-500/10"
          >
            <Plus size={14} />Thêm báo cáo đầu tư
          </button>
        </div>
      </div>

      {/* KPI Tiles Dashboard */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-4 bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800/80 rounded-2xl flex items-center gap-3 shadow-xs">
          <div className="p-2.5 bg-amber-500/10 text-amber-600 rounded-xl">
            <DollarSign size={18} />
          </div>
          <div>
            <span className="block text-[9px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-wider">Tổng vốn cam kết</span>
            <span className="text-[14px] font-black text-slate-800 dark:text-slate-150">{(stats.totalTarget / 1e9).toFixed(2)}B VND</span>
          </div>
        </div>

        <div className="p-4 bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800/80 rounded-2xl flex items-center gap-3 shadow-xs">
          <div className="p-2.5 bg-[#0097A7]/10 text-[#0097A7] dark:text-teal-400 rounded-xl">
            <Clock size={18} />
          </div>
          <div>
            <span className="block text-[9px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-wider">Đã giải quân thực thụ</span>
            <span className="text-[14px] font-black text-slate-800 dark:text-slate-150">{(stats.totalPaid / 1e9).toFixed(2)}B VND</span>
          </div>
        </div>

        <div className="p-4 bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800/80 rounded-2xl flex items-center gap-3 shadow-xs">
          <div className={`p-2.5 rounded-xl ${stats.totalNetPrf >= 0 ? 'bg-emerald-500/10 text-emerald-500' : 'bg-rose-500/10 text-rose-500'}`}>
            <TrendingUp size={18} />
          </div>
          <div>
            <span className="block text-[9px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-wider">Lũy kế lợi nhuận ròng</span>
            <span className={`text-[14px] font-black ${stats.totalNetPrf >= 0 ? 'text-emerald-555' : 'text-rose-555'}`}>
              {(stats.totalNetPrf / 1e6).toFixed(1)}M VND
            </span>
          </div>
        </div>

        <div className="p-4 bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800/80 rounded-2xl flex items-center gap-3 shadow-xs">
          <div className="p-2.5 bg-indigo-500/10 text-indigo-500 rounded-xl">
            <Percent size={18} />
          </div>
          <div>
            <span className="block text-[9px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-wider">ROI Trung bình</span>
            <span className="text-[14px] font-black text-slate-850 dark:text-slate-100">{stats.averageRoi.toFixed(2)}%</span>
          </div>
        </div>
      </div>

      {/* Filter and search utilities controls */}
      <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-100 dark:border-slate-800/85 grid grid-cols-1 md:grid-cols-4 gap-3 shadow-xs">
        {/* Text Input Search */}
        <div className="relative">
          <Search className="absolute left-3 top-2.5 text-slate-400" size={14} />
          <input 
            type="text" 
            value={searchTerm}
            onChange={e => setSearchTerm(e.target.value)}
            placeholder="Tìm theo tên dự án, mã..."
            className="w-full pl-9 pr-4 py-2 text-xs bg-slate-50 dark:bg-slate-950 border border-slate-205 dark:border-slate-805 rounded-xl text-slate-800"
          />
        </div>

        {/* Selected asset type filter */}
        <div className="flex items-center gap-2">
          <span className="text-[10px] font-extrabold text-slate-400 uppercase tracking-wider whitespace-nowrap">Loại</span>
          <select 
            value={selectedType}
            onChange={e => setSelectedType(e.target.value)}
            className="w-full text-xs p-1.5 border border-slate-200 bg-slate-50 dark:bg-slate-950 rounded-xl"
          >
            <option value="all">Tất cả tài sản</option>
            <option value="real_estate">Bất động sản nghỉ dưỡng</option>
            <option value="infrastructure">Cơ sở hạ tầng</option>
            <option value="private_equity">Cổ phần tư nhân</option>
            <option value="startup">Startup / Venture</option>
            <option value="fund">Quỹ đầu tư</option>
          </select>
        </div>

        {/* Selected risk type filter */}
        <div className="flex items-center gap-2">
          <span className="text-[10px] font-extrabold text-slate-400 uppercase tracking-wider whitespace-nowrap">Rủi ro</span>
          <select 
            value={selectedRisk}
            onChange={e => setSelectedRisk(e.target.value)}
            className="w-full text-xs p-1.5 border border-slate-200 bg-slate-50 dark:bg-slate-950 rounded-xl"
          >
            <option value="all">Mọi rủi ro</option>
            <option value="low">Thấp</option>
            <option value="medium">Trung bình</option>
            <option value="high">Cao</option>
            <option value="critical">Chí mạng</option>
          </select>
        </div>

        {/* Selected status type filter */}
        <div className="flex items-center gap-2">
          <span className="text-[10px] font-extrabold text-slate-400 uppercase tracking-wider whitespace-nowrap">Trạng thái</span>
          <select 
            value={selectedStatus}
            onChange={e => setSelectedStatus(e.target.value)}
            className="w-full text-xs p-1.5 border border-slate-200 bg-slate-50 dark:bg-slate-950  rounded-xl"
          >
            <option value="all">Mọi trạng thái</option>
            <option value="planning">Lập kế hoạch</option>
            <option value="execution">Đang thực hiện</option>
            <option value="operating">Đang vận hành</option>
            <option value="exited">Đã thoái vốn</option>
            <option value="suspended">Tạm dừng</option>
          </select>
        </div>
      </div>

      {/* Main Dual Layout: List + Detail pane inspector */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        
        {/* Left Hand: Reports Lists */}
        <div className={`space-y-3 ${selectedItem ? 'lg:col-span-7' : 'lg:col-span-12'}`}>
          {filteredReports.length === 0 ? (
            <div className="bg-white dark:bg-slate-900 border border-dashed border-slate-200/80 rounded-2xl p-12 text-center text-slate-450 dark:text-slate-500">
              <HelpCircle className="mx-auto mb-2 opacity-50" size={32} />
              <p className="text-xs font-bold">Không tìm thấy báo cáo phân tích dự án nào phù hợp.</p>
              <p className="text-[10px] mt-0.5">Vui lòng điều chỉnh bộ lọc hoặc đổi sang từ khoá tìm kiếm khác.</p>
            </div>
          ) : (
            filteredReports.map(item => {
              const isSelected = selectedItem?.id === item.id;
              const hasProfit = (item.netProfit || 0) >= 0;
              return (
                <div
                  key={item.id}
                  onClick={() => setSelectedItem(item)}
                  className={`bg-white dark:bg-slate-900 border rounded-2xl p-4 cursor-pointer transition-all duration-150 hover:-translate-y-0.5 group relative ${
                    isSelected 
                      ? 'border-[#0097A7] ring-1 ring-teal-500/10 shadow-md shadow-teal-500/5' 
                      : 'border-slate-100 hover:border-slate-250 dark:border-slate-800'
                  }`}
                >
                  <div className="flex justify-between items-start">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="text-[10px] font-black text-[#0097A7] font-mono select-none">{item.projectCode}</span>
                        <span className="w-1.5 h-1.5 bg-slate-300 dark:bg-slate-800 rounded-full"></span>
                        <span className="text-xs font-bold text-slate-450">{getTypeText(item.projectType)}</span>
                      </div>

                      <h2 className="text-sm font-black text-slate-800 dark:text-slate-100 transition-colors group-hover:text-[#0097A7] leading-tight">
                        {item.projectName}
                      </h2>
                    </div>

                    <div className="flex flex-col items-end gap-1.5">
                      {getStatusBadge(item.projectStatus)}
                      {getRiskBadge(item.riskLevel)}
                    </div>
                  </div>

                  <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mt-4 pt-3 border-t border-slate-100 dark:border-slate-850 text-[11px] leading-tight font-medium text-slate-500">
                    <div className="flex items-center gap-1.5">
                      <DollarSign size={13} className="text-amber-500" />
                      <div>
                        <span className="block text-[8px] text-slate-400 dark:text-slate-500 uppercase font-bold">Vốn giải ngân</span>
                        <span className="font-bold text-slate-750 font-mono italic">
                          {item.investedCapital ? (item.investedCapital / 1e9).toFixed(1) + 'B đ' : 'N/A'}
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5">
                      <TrendingUp size={13} className="text-emerald-500" />
                      <div>
                        <span className="block text-[8px] text-slate-400 dark:text-slate-500 uppercase font-bold">ROI dự kiến</span>
                        <span className="font-extrabold text-slate-750 font-mono text-emerald-500">
                          {item.roi ? `${item.roi}%` : 'N/A'}
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5 truncate">
                      <User size={13} className="text-indigo-400" />
                      <div className="truncate max-w-[124px]">
                        <span className="block text-[8px] text-slate-400 dark:text-slate-500 uppercase font-bold">Chủ sỡ hữu</span>
                        <span className="font-bold text-slate-750 truncate block">
                          {item.mainOwner?.name || 'N/A'}
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5 justify-end text-right">
                      <div>
                        <span className="block text-[8px] text-slate-400 dark:text-slate-500 uppercase font-bold">Thành quả P&L</span>
                        <span className={`font-black font-mono text-xs ${hasProfit ? 'text-emerald-500' : 'text-rose-500'}`}>
                          {item.netProfit ? (item.netProfit / 1e6).toFixed(0) + 'M đ' : '0 đ'}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Operational Hover Controls */}
                  <div className="absolute right-3 top-3 opacity-0 group-hover:opacity-100 transition-opacity flex items-center gap-1 bg-white dark:bg-slate-900 border p-1 rounded-lg">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        setEditData(item);
                        setFormOpen(true);
                      }}
                      className="p-1 text-slate-500 hover:text-[#0097A7] dark:hover:text-teal-400 hover:bg-slate-50 dark:hover:bg-slate-950 rounded transition-colors"
                      title="Sửa báo cáo"
                    >
                      <Edit3 size={13} />
                    </button>
                    <button
                      onClick={(e) => handleDelete(item.id, e)}
                      className="p-1 text-rose-450 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/20 rounded transition-colors"
                      title="Xoá báo cáo"
                    >
                      <Trash2 size={13} />
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Right Hand: Inspection details Drawer */}
        {selectedItem && (
          <div className="lg:col-span-5 bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-2xl p-5 space-y-4 shadow-sm animate-fadeIn self-start sticky top-24">
            <div className="flex justify-between items-center pb-2.5 border-b border-slate-100 dark:border-slate-850">
              <div>
                <span className="text-[10px] font-black text-[#0097A7] font-mono uppercase">Kiểm chứng hồ sơ chi tiết</span>
                <span className="block text-xs font-semibold text-slate-450">{selectedItem.projectCode}</span>
              </div>
              <button 
                onClick={() => setSelectedItem(null)}
                className="p-1 hover:bg-slate-50 dark:hover:bg-slate-950 text-slate-400 hover:text-slate-650 rounded-xl transition-colors cursor-pointer"
              >
                <X size={15} />
              </button>
            </div>

            {/* Overall SWOT indicators and Rec metrics */}
            <div className="flex justify-between items-center bg-[#E1F5FE]/50 dark:bg-teal-950/10 p-3 rounded-xl">
              <div>
                <span className="block text-[8px] font-black text-[#0097A7] uppercase tracking-wider">Hội đồng Khuyến nghị</span>
                <p className="text-xs font-black text-slate-750 dark:text-slate-100 mt-0.5">{selectedItem.actionPlan || 'Hold'}</p>
              </div>
              {getRecommendationBadge(selectedItem.recommendation || 'hold')}
            </div>

            {/* Financial Ledger Section */}
            <div className="space-y-2">
              <span className="text-[9px] font-black text-slate-400 dark:text-slate-500 uppercase block tracking-wider">KẾT CẤU TÀI CHÍNH TRIỂN KHAI</span>
              <div className="grid grid-cols-2 gap-2 text-xs">
                <div className="p-2 bg-slate-50 dark:bg-slate-950 rounded-lg">
                  <span className="text-[8px] text-slate-400 block font-bold">VỐN CAM KẾT</span>
                  <span className="font-extrabold font-mono text-slate-700">{(selectedItem.totalInvestment || 0).toLocaleString()}đ</span>
                </div>
                <div className="p-2 bg-slate-50 dark:bg-slate-950 rounded-lg">
                  <span className="text-[8px] text-slate-400 block font-bold">LỢI NHUẬN RÒNG</span>
                  <span className={`font-black font-mono ${(selectedItem.netProfit || 0) >= 0 ? 'text-[#0097A7]' : 'text-rose-500'}`}>
                    {(selectedItem.netProfit || 0).toLocaleString()}đ
                  </span>
                </div>
              </div>
            </div>

            {/* Primary owners breakdown */}
            <div className="space-y-2">
              <span className="text-[9px] font-black text-slate-400 dark:text-slate-500 uppercase block tracking-wider">CẤU TRÚC PHÂN CHIA SỞ HỮU GỐC</span>
              <div className="bg-slate-50 dark:bg-slate-950 p-3 rounded-xl text-xs space-y-1.5 leading-normal">
                <div className="flex justify-between font-bold">
                  <span>{selectedItem.mainOwner?.name || 'N/A'} (Chính)</span>
                  <span className="text-[#0097A7]">{selectedItem.mainOwner?.ownership || 100}%</span>
                </div>
                {selectedItem.coOwners?.map((co: any, i: number) => (
                  <div key={i} className="flex justify-between text-slate-500 text-[11px] pb-1 border-b border-dashed border-slate-150-dark border-slate-850">
                    <span>{co.name}</span>
                    <span>{co.ownership}%</span>
                  </div>
                ))}
              </div>
            </div>

            {/* SWOT Summary */}
            <div className="space-y-2">
              <span className="text-[9px] font-black text-slate-400 dark:text-slate-500 uppercase block tracking-wider">TÓM TẮT THẾ MẠNH CHỦ QUAN</span>
              {selectedItem.strengths && selectedItem.strengths.length > 0 ? (
                <div className="flex flex-wrap gap-1">
                  {selectedItem.strengths.map((st: string, idx: number) => (
                    <span key={idx} className="bg-emerald-50 dark:bg-emerald-900/10 text-emerald-600 border border-emerald-500/10 text-[9px] font-bold px-2 py-0.5 rounded-full">
                      ✓ {st}
                    </span>
                  ))}
                </div>
              ) : (
                <span className="text-[10px] text-slate-400 block">Chưa khai báo điểm mạnh phân tích.</span>
              )}
            </div>

            {/* Periodic reports summaries */}
            <div className="space-y-2">
              <span className="text-[9px] font-black text-slate-400 dark:text-slate-500 uppercase block tracking-wider">DỮ LIỆU CÁC KỲ LŨY KẾ ({selectedItem.reports?.length || 0})</span>
              {selectedItem.reports && selectedItem.reports.length > 0 ? (
                <div className="space-y-1.5 max-h-32 overflow-y-auto">
                  {selectedItem.reports.map((p: any, idx: number) => (
                    <div key={idx} className="flex justify-between items-center bg-slate-50 dark:bg-slate-950 p-2 rounded-lg text-[10px] leading-snug">
                      <div>
                        <span className="font-extrabold text-[#0097A7] block">{p.period}</span>
                        <span className="text-slate-400">{p.notes || 'Không ghi chú'}</span>
                      </div>
                      <div className="text-right">
                        <span className="font-bold text-slate-700 block font-mono">+{p.revenue?.toLocaleString()} đ</span>
                        <span className="text-[9px] text-emerald-500 font-extrabold font-mono">{(p.profit || 0).toLocaleString()}đ</span>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <span className="text-[10px] text-slate-400 block">Chưa ghi nhận báo cáo theo kỳ.</span>
              )}
            </div>

            {/* Control action buttons */}
            <div className="flex gap-2 pt-2 border-t border-slate-100 dark:border-slate-850">
              <button
                onClick={() => {
                  setEditData(selectedItem);
                  setFormOpen(true);
                }}
                className="flex-1 py-1.5 border border-slate-205 dark:border-slate-805 hover:bg-slate-50 dark:hover:bg-slate-950 text-slate-720 dark:text-slate-200 text-xs font-bold uppercase rounded-lg text-center cursor-pointer transition-colors"
              >
                Hiệu chỉnh thông số
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Main create/edit project form modal */}
      {formOpen && (
        <ProjectReportForm 
          onClose={() => {
            setFormOpen(false);
            setEditData(null);
          }}
          onSuccess={() => {
            refetch();
            setSelectedItem(null);
          }}
          initialData={editData}
        />
      )}

      {/* Demo viewer modal */}
      {showDemo && (
        <DemoViewer 
          onClose={() => setShowDemo(false)} 
          onImport={handleImportDemo} 
        />
      )}
    </div>
  );
}
