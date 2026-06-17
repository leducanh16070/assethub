import React, { useState } from 'react';
import { 
  Eye, 
  Download, 
  Calendar, 
  TrendingUp, 
  TrendingDown, 
  DollarSign, 
  Building2, 
  User, 
  FileText,
  Minimize2,
  Maximize2,
  X,
  AlertTriangle,
  Award,
  BarChart3,
  ShieldAlert
} from 'lucide-react';

export interface DemoData {
  company: {
    name: string;
    logo?: string;
    industry: string;
    foundedYear: number;
    owner: string;
    email: string;
    phone: string;
  };
  financials: {
    year: number;
    revenue: number;
    expense: number;
    profit: number;
    asset: number;
    liability: number;
    equity: number;
  }[];
  projects: {
    id: string;
    name: string;
    code: string;
    type: string;
    status: string;
    investment: number;
    revenue: number;
    profit: number;
    roi: number;
    owner: string;
  }[];
  riskProfile: {
    overallScore: number;
    marketRisk: number;
    financialRisk: number;
    operationalRisk: number;
    legalRisk: number;
    recommendations: string[];
  };
}

interface DemoViewerProps {
  onClose: () => void;
  onImport?: (data: DemoData) => void;
}

export function DemoViewer({ onClose, onImport }: DemoViewerProps) {
  const [activeTab, setActiveTab] = useState('overview');
  const [isFullscreen, setIsFullscreen] = useState(false);

  // Dữ liệu demo cho công ty "Alpha Capital Partners"
  const demoData: DemoData = {
    company: {
      name: 'Alpha Capital Partners',
      industry: 'Quản lý quỹ đầu tư / Private Equity',
      foundedYear: 2015,
      owner: 'Nguyễn Minh Hoàng',
      email: 'contact@alphacapital.vn',
      phone: '+84 28 3825 1234',
    },
    financials: [
      { year: 2021, revenue: 125000000000, expense: 98000000000, profit: 27000000000, asset: 450000000000, liability: 180000000000, equity: 270000000000 },
      { year: 2022, revenue: 168000000000, expense: 125000000000, profit: 43000000000, asset: 520000000000, liability: 210000000000, equity: 310000000000 },
      { year: 2023, revenue: 245000000000, expense: 178000000000, profit: 67000000000, asset: 680000000000, liability: 250000000000, equity: 430000000000 },
      { year: 2024, revenue: 312000000000, expense: 220000000000, profit: 92000000000, asset: 850000000000, liability: 290000000000, equity: 560000000000 },
    ],
    projects: [
      { id: 'PRJ-001', name: 'Quỹ Công nghệ Xanh', code: 'GC-2024', type: 'Private Equity', status: 'Đang hoạt động', investment: 150000000000, revenue: 210000000000, profit: 60000000000, roi: 40, owner: 'Alpha Capital Partners' },
      { id: 'PRJ-002', name: 'Bất động sản Vinhomes Riverside', code: 'VHR-2023', type: 'Real Estate', status: 'Hoàn thành', investment: 250000000000, revenue: 380000000000, profit: 130000000000, roi: 52, owner: 'Alpha Capital Partners' },
      { id: 'PRJ-003', name: 'Năng lượng tái tạo Bình Thuận', code: 'RE-2025', type: 'Infrastructure', status: 'Đang triển khai', investment: 320000000000, revenue: 0, profit: -15000000000, roi: -4.7, owner: 'Alpha Capital Partners' },
    ],
    riskProfile: {
      overallScore: 6.5,
      marketRisk: 45,
      financialRisk: 35,
      operationalRisk: 55,
      legalRisk: 25,
      recommendations: [
        'Tăng cường giám sát dòng tiền dự án năng lượng tái tạo',
        'Đa dạng hóa danh mục đầu tư sang các ngành có rủi ro thấp hơn',
        'Xem xét phương án thoái vốn một phần tại dự án bất động sản đã hoàn thành để tối ưu hóa vốn lưu động'
      ],
    },
  };

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND', maximumFractionDigits: 0 }).format(value);
  };

  const formatNumber = (value: number) => {
    if (Math.abs(value) >= 1e9) return `${(value / 1e9).toFixed(1)} tỷ`;
    if (Math.abs(value) >= 1e6) return `${(value / 1e6).toFixed(0)} triệu`;
    return value.toLocaleString();
  };

  return (
    <div id="demo-viewer-overlay" className={`fixed inset-0 bg-slate-900/60 backdrop-blur-xs z-50 flex items-center justify-center p-4 transition-all duration-300`}>
      <div 
        id="demo-viewer-canvas" 
        className={`bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100 flex flex-col shadow-2xl transition-all duration-300 border border-slate-200 dark:border-slate-800 ${
          isFullscreen ? 'w-full h-full rounded-none' : 'w-full max-w-5xl h-[88vh] rounded-2xl'
        }`}
      >
        {/* Header */}
        <div id="demo-viewer-header" className="flex justify-between items-center p-5 border-b border-slate-100 dark:border-slate-850 bg-white dark:bg-slate-900 sticky top-0 z-10 rounded-t-2xl">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-gradient-to-br from-[#0097A7] to-teal-700 rounded-xl flex items-center justify-center shadow-lg shadow-teal-500/10">
              <span className="text-white font-black text-lg font-sans">A</span>
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-base font-black text-slate-900 dark:text-slate-100">{demoData.company.name}</h1>
                <span className="px-2 py-0.5 text-[9px] font-black uppercase tracking-wider text-[#0097A7] bg-teal-500/10 rounded-md">Live Demo</span>
              </div>
              <p className="text-xs text-slate-450 dark:text-slate-450 font-medium">Bản dùng thử - Dữ liệu mô phỏng doanh nghiệp tham chiếu</p>
            </div>
          </div>
          <div className="flex gap-2 items-center">
            {onImport && (
              <button 
                id="btn-import-demo"
                onClick={() => onImport(demoData)} 
                className="px-3.5 py-1.5 bg-[#0097A7] hover:bg-teal-600 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer shadow-md shadow-teal-500/10"
              >
                <Download size={13} /> Sử dụng dữ liệu này
              </button>
            )}
            <button 
              id="btn-toggle-fullscreen"
              onClick={() => setIsFullscreen(!isFullscreen)} 
              className="p-1.5 hover:bg-slate-50 dark:hover:bg-slate-950 text-slate-400 hover:text-slate-655 rounded-xl transition-all cursor-pointer"
              title={isFullscreen ? "Thu nhỏ" : "Toàn màn hình"}
            >
              {isFullscreen ? <Minimize2 size={15} /> : <Maximize2 size={15} />}
            </button>
            <button 
              id="btn-close-demo"
              onClick={onClose} 
              className="p-1.5 hover:bg-slate-50 dark:hover:bg-slate-950 text-slate-450 hover:text-slate-655 rounded-xl border border-slate-100 dark:border-slate-850 transition-colors cursor-pointer"
            >
              <X size={15} />
            </button>
          </div>
        </div>

        {/* Tabs Control Grid */}
        <div id="demo-viewer-tabs-container" className="border-b border-slate-100 dark:border-slate-850 px-5 bg-slate-50/50 dark:bg-slate-950/20">
          <div className="flex gap-1 overflow-x-auto">
            {[
              { id: 'overview', label: 'Tổng quan công ty', icon: Building2 },
              { id: 'financial', label: 'Báo cáo tài chính', icon: DollarSign },
              { id: 'projects', label: 'Danh sách dự án', icon: FileText },
              { id: 'risk', label: 'Phân tích rủi ro SWOT', icon: ShieldAlert },
            ].map(tab => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button 
                  key={tab.id} 
                  id={`tab-demo-${tab.id}`}
                  onClick={() => setActiveTab(tab.id)} 
                  className={`flex items-center gap-1.5 px-4 py-3 text-xs font-bold transition-all border-b-2 cursor-pointer ${
                    isActive 
                      ? 'border-[#0097A7] text-[#0097A7] dark:text-teal-400 font-black' 
                      : 'border-transparent text-slate-450 hover:text-slate-700 dark:hover:text-slate-300'
                  }`}
                >
                  <Icon size={14} /> {tab.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Scrollable Content Pane */}
        <div id="demo-viewer-content" className="flex-1 overflow-y-auto p-6 space-y-6">
          
          {/* OVERVIEW TAB */}
          {activeTab === 'overview' && (
            <div className="space-y-6 animate-fadeIn">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="bg-slate-50 dark:bg-slate-950/60 rounded-2xl p-4 border border-slate-100 dark:border-slate-850">
                  <span className="block text-[9px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest">Lĩnh vực hoạt động</span>
                  <p className="text-sm font-bold text-slate-800 dark:text-slate-150 mt-1">{demoData.company.industry}</p>
                </div>
                <div className="bg-slate-50 dark:bg-slate-950/60 rounded-2xl p-4 border border-slate-100 dark:border-slate-850">
                  <span className="block text-[9px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest">Năm lập nghiệp</span>
                  <p className="text-sm font-bold text-slate-800 dark:text-slate-150 mt-1">{demoData.company.foundedYear}</p>
                </div>
                <div className="bg-slate-50 dark:bg-slate-950/60 rounded-2xl p-4 border border-slate-100 dark:border-slate-850">
                  <span className="block text-[9px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest">Đồng sáng lập / Chủ quản</span>
                  <p className="text-sm font-bold text-slate-800 dark:text-slate-150 mt-1">{demoData.company.owner}</p>
                </div>
              </div>

              {/* Highlight Dashboard Metrics card */}
              <div className="bg-gradient-to-r from-teal-500/5 to-indigo-500/5 dark:from-teal-900/10 dark:to-indigo-900/10 rounded-2xl p-6 border border-teal-500/10 dark:border-teal-500/5">
                <div className="flex items-center gap-2 mb-4">
                  <BarChart3 size={16} className="text-[#0097A7]" />
                  <h3 className="text-sm font-black text-slate-800 dark:text-slate-100 uppercase tracking-wider">Hiệu suất tài chính tổng quát (2024)</h3>
                </div>
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                  <div className="p-3 bg-white dark:bg-slate-900 rounded-xl border border-slate-100 dark:border-slate-800">
                    <span className="text-[9px] text-slate-400 dark:text-slate-500 block font-bold uppercase">Doanh thu lũy kế</span>
                    <span className="text-sm font-black text-slate-800 dark:text-slate-100 block mt-1">{formatCurrency(demoData.financials[3].revenue)}</span>
                  </div>
                  <div className="p-3 bg-white dark:bg-slate-900 rounded-xl border border-slate-100 dark:border-slate-800">
                    <span className="text-[9px] text-slate-400 dark:text-slate-500 block font-bold uppercase">Lợi nhuận ròng</span>
                    <span className="text-sm font-black text-emerald-550 block mt-1">{formatCurrency(demoData.financials[3].profit)}</span>
                  </div>
                  <div className="p-3 bg-white dark:bg-slate-900 rounded-xl border border-slate-100 dark:border-slate-800">
                    <span className="text-[9px] text-slate-400 dark:text-slate-500 block font-bold uppercase">Tổng tài sản AUM</span>
                    <span className="text-sm font-black text-slate-800 dark:text-slate-100 block mt-1">{formatCurrency(demoData.financials[3].asset)}</span>
                  </div>
                  <div className="p-3 bg-white dark:bg-slate-900 rounded-xl border border-slate-100 dark:border-slate-800">
                    <span className="text-[9px] text-slate-400 dark:text-slate-500 block font-bold uppercase">Vốn chủ sở hữu</span>
                    <span className="text-sm font-black text-indigo-550 block mt-1">{formatCurrency(demoData.financials[3].equity)}</span>
                  </div>
                </div>
              </div>

              {/* Informational helpful box */}
              <div className="bg-amber-50 dark:bg-amber-950/10 rounded-2xl p-4 border border-amber-200/50 dark:border-amber-950/20 flex gap-3 text-xs leading-normal">
                <div className="p-1 bg-amber-500/10 text-amber-600 dark:text-amber-400 rounded-lg max-h-[28px]">
                  <AlertTriangle size={15} />
                </div>
                <div>
                  <p className="font-bold text-amber-800 dark:text-amber-350">Lưu ý mô phỏng:</p>
                  <p className="text-amber-700 dark:text-amber-400/80 mt-0.5">
                    Dữ liệu trên là minh họa cho phân hệ quản trị một công ty quản lý quỹ Alpha Capital. Bạn có thể nhấn <strong>"Sử dụng dữ liệu này"</strong> ở phía trên để hệ thống tự động thiết kế và tạo các báo cáo mẫu giúp trải nghiệm hệ thống trọn vẹn hơn.
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* FINANCIAL TAB */}
          {activeTab === 'financial' && (
            <div className="space-y-4 animate-fadeIn">
              <div className="flex gap-2 items-center justify-between">
                <div>
                  <h3 className="text-sm font-black text-slate-800 dark:text-slate-100">BẢNG CÂN ĐỐI KẾ TOÁN & KẾT QUẢ KINH DOANH LŨY KẾ</h3>
                  <p className="text-[10px] text-slate-450 mt-0.5">Tiến trình tăng trưởng tài chính doanh nghiệp từ năm 2021 đến năm 2024</p>
                </div>
              </div>

              <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-850 rounded-2xl overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full border-collapse text-left text-xs">
                    <thead>
                      <tr className="bg-slate-50 dark:bg-slate-950 border-b border-slate-100 dark:border-slate-850 text-slate-500">
                        <th className="p-3.5 font-bold uppercase">Chỉ tiêu tài chính (VND)</th>
                        {demoData.financials.map(f => (
                          <th key={f.year} className="p-3.5 font-black text-right font-mono">NĂM {f.year}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-slate-850 font-medium">
                      {(
                        [
                          { label: 'Doanh thu hoạt động', key: 'revenue', isProfit: false },
                          { label: 'Tổng chi phí hoạt động', key: 'expense', isProfit: false },
                          { label: 'Lợi nhuận ròng sau thuế', key: 'profit', isProfit: true },
                          { label: 'Tổng tài sản (AUM)', key: 'asset', isProfit: false },
                          { label: 'Nợ phải trả phải thu', key: 'liability', isProfit: false },
                          { label: 'Vốn chủ sở hữu thực có', key: 'equity', isProfit: false },
                        ] as const
                      ).map(row => (
                        <tr key={row.label} className="hover:bg-slate-50/50 dark:hover:bg-slate-950/20">
                          <td className="p-3.5 font-bold text-slate-700 dark:text-slate-350">{row.label}</td>
                          {demoData.financials.map(f => {
                            const val = f[row.key as keyof typeof f];
                            return (
                              <td key={f.year} className={`p-3.5 text-right font-mono font-bold ${
                                row.isProfit 
                                  ? val >= 0 ? 'text-[#0097A7] dark:text-teal-400 font-extrabold' : 'text-rose-500'
                                  : 'text-slate-600 dark:text-slate-300'
                              }`}>
                                {formatCurrency(val)}
                              </td>
                            );
                          })}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* PROJECTS TAB */}
          {activeTab === 'projects' && (
            <div className="space-y-4 animate-fadeIn">
              <div className="flex flex-col gap-1">
                <h3 className="text-sm font-black text-slate-800 dark:text-slate-100">DANH MỤC DỰ ÁN ĐẦU TƯ GIAI ĐOẠN 2023 - 2025</h3>
                <p className="text-[10px] text-slate-450">Chi tiết tỷ trọng phân bổ vốn, doanh thu thực tế và chỉ số ROI của các dự án trọng điểm</p>
              </div>

              <div className="grid grid-cols-1 gap-4">
                {demoData.projects.map(p => {
                  const isProfit = p.profit >= 0;
                  return (
                    <div key={p.id} className="bg-white dark:bg-slate-950/40 rounded-2xl border border-slate-100 dark:border-slate-850 p-5 space-y-4 transition-all hover:border-[#0097A7]/40 relative overflow-hidden group">
                      <div className="flex justify-between items-start">
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="text-[10px] font-black text-[#0097A7] font-mono">{p.code}</span>
                            <span className="w-1.5 h-1.5 bg-slate-300 dark:bg-slate-755 rounded-full"></span>
                            <span className="text-xs font-bold text-slate-500">{p.type}</span>
                          </div>
                          <h4 className="text-sm font-black text-slate-800 dark:text-slate-100 mt-1 transition-colors group-hover:text-[#0097A7]">{p.name}</h4>
                        </div>
                        <span className={`px-2.5 py-1 text-[10px] font-black rounded-full uppercase ${
                          p.status === 'Hoàn thành' 
                            ? 'bg-emerald-50 text-emerald-600 dark:bg-emerald-900/10' 
                            : p.status === 'Đang hoạt động' 
                            ? 'bg-blue-50 text-blue-600 dark:bg-blue-900/10' 
                            : 'bg-amber-50 text-amber-600 dark:bg-amber-900/10'
                        }`}>
                          {p.status}
                        </span>
                      </div>

                      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 pt-4 border-t border-slate-100 dark:border-slate-850 text-xs">
                        <div>
                          <span className="text-[9px] text-slate-400 dark:text-slate-555 block font-bold uppercase">Tổng vốn đầu tư</span>
                          <span className="font-extrabold text-slate-700 dark:text-slate-300 font-mono italic block">{formatNumber(p.investment)}đ</span>
                        </div>
                        <div>
                          <span className="text-[9px] text-slate-400 dark:text-slate-555 block font-bold uppercase">Doanh thu đạt</span>
                          <span className="font-extrabold text-slate-700 dark:text-slate-300 font-mono block">{formatNumber(p.revenue)}đ</span>
                        </div>
                        <div>
                          <span className="text-[9px] text-slate-400 dark:text-slate-555 block font-bold uppercase">Lợi nhuận lũy kế</span>
                          <span className={`font-black font-mono block ${isProfit ? 'text-emerald-500' : 'text-rose-500'}`}>
                            {p.profit > 0 ? '+' : ''}{formatNumber(p.profit)}đ
                          </span>
                        </div>
                        <div>
                          <span className="text-[9px] text-slate-400 dark:text-slate-555 block font-bold uppercase">ROI Dự kiến</span>
                          <span className={`font-black block font-mono ${p.roi >= 0 ? 'text-[#0097A7]' : 'text-rose-500'}`}>
                            {p.roi >= 0 ? `+${p.roi}%` : `${p.roi}%`}
                          </span>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* RISK TAB */}
          {activeTab === 'risk' && (
            <div className="space-y-6 animate-fadeIn">
              <div className="bg-white dark:bg-slate-950/40 rounded-2xl p-5 border border-slate-100 dark:border-slate-850 space-y-4">
                <div className="flex gap-2 items-center">
                  <ShieldAlert size={16} className="text-amber-500" />
                  <h3 className="font-black text-xs uppercase tracking-wider text-slate-800 dark:text-slate-100">Chỉ số rủi ro hệ thống</h3>
                </div>

                <div className="flex flex-col md:flex-row items-start md:items-center gap-6">
                  {/* Gauge */}
                  <div className="flex flex-col items-center">
                    <div className="relative flex items-center justify-center w-24 h-24 rounded-full border-8 border-slate-100 dark:border-slate-850">
                      <div className="absolute inset-0 flex flex-col items-center justify-center">
                        <span className="text-xl font-black text-slate-800 dark:text-slate-100 font-sans">{demoData.riskProfile.overallScore}</span>
                        <span className="text-[8px] text-slate-400 font-bold uppercase">trên 10</span>
                      </div>
                    </div>
                    <span className="text-[10px] font-black uppercase text-amber-500 mt-2 font-mono">Trung bình - Cao</span>
                  </div>

                  {/* Risks breakdown columns */}
                  <div className="flex-1 w-full grid grid-cols-2 md:grid-cols-4 gap-4 text-xs font-medium">
                    {[
                      { key: 'marketRisk', name: 'RỦI RO THỊ TRƯỜNG', val: demoData.riskProfile.marketRisk },
                      { key: 'financialRisk', name: 'RỦI RO TÀI CHÍNH', val: demoData.riskProfile.financialRisk },
                      { key: 'operationalRisk', name: 'RỦI RO VẬN HÀNH', val: demoData.riskProfile.operationalRisk },
                      { key: 'legalRisk', name: 'RỦI RO PHÁP LÝ', val: demoData.riskProfile.legalRisk },
                    ].map(r => (
                      <div key={r.key} className="space-y-1.5 p-3 bg-slate-50 dark:bg-slate-950 rounded-xl border border-slate-100 dark:border-slate-850">
                        <span className="text-[8px] text-slate-400 block font-bold tracking-wider">{r.name}</span>
                        <span className="font-extrabold font-mono text-sm text-slate-750 block">{r.val}%</span>
                        <div className="w-full bg-slate-200 dark:bg-slate-800 rounded-full h-1">
                          <div 
                            className={`h-1 rounded-full ${r.val > 50 ? 'bg-rose-500' : 'bg-teal-500'}`}
                            style={{ width: `${r.val}%` }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Recommendations Box */}
              <div className="bg-[#E1F5FE]/30 dark:bg-teal-950/5 rounded-2xl p-5 border border-teal-500/10 space-y-3">
                <div className="flex gap-2 items-center">
                  <Award size={15} className="text-[#0097A7]" />
                  <span className="text-[10px] text-[#0097A7] font-black uppercase tracking-wider">Khuyến nghị từ Hội đồng rủi ro</span>
                </div>
                <ul className="text-xs space-y-2 text-slate-650 dark:text-slate-350 font-medium">
                  {demoData.riskProfile.recommendations.map((rec, i) => (
                    <li key={i} className="flex gap-2 items-start">
                      <span className="text-[#0097A7] mt-0.5">✦</span>
                      <span>{rec}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
