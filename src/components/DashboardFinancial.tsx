import React, { useState } from 'react';
import { 
  DollarSign, 
  TrendingUp, 
  TrendingDown, 
  ArrowUpRight, 
  ArrowDownRight,
  FileDown, 
  Layers, 
  Building2, 
  PieChart as PieIcon, 
  ShieldCheck, 
  ChevronRight,
  Users2,
  Calendar,
  Briefcase
} from 'lucide-react';
import { 
  ResponsiveContainer, 
  ComposedChart, 
  Bar, 
  Line, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  Legend, 
  PieChart, 
  Pie, 
  Cell 
} from 'recharts';

interface DashboardFinancialProps {
  darkMode: boolean;
}

// 12-month sample financial trends for Revenue vs Expenses
const financialTrendsData = [
  { month: 'Jan', revenue: 65, expenses: 25, profit: 40 },
  { month: 'Feb', revenue: 72, expenses: 28, profit: 44 },
  { month: 'Mar', revenue: 80, expenses: 30, profit: 50 },
  { month: 'Apr', revenue: 95, expenses: 32, profit: 63 },
  { month: 'May', revenue: 88, expenses: 29, profit: 59 },
  { month: 'Jun', revenue: 105, expenses: 35, profit: 70 },
  { month: 'Jul', revenue: 112, expenses: 36, profit: 76 },
  { month: 'Aug', revenue: 115, expenses: 38, profit: 77 },
  { month: 'Sep', revenue: 125, expenses: 40, profit: 85 },
  { month: 'Oct', revenue: 130, expenses: 42, profit: 88 },
  { month: 'Nov', revenue: 138, expenses: 43, profit: 95 },
  { month: 'Dec', revenue: 145, expenses: 45, profit: 100 }
];

// Allocation breakdown
const allocationData = [
  { name: 'Bất động sản', value: 42, color: '#0097A7' },
  { name: 'Cổ phiếu & Vốn', value: 23, color: '#10B981' },
  { name: 'Tiền mặt & Tương đương', value: 23, color: '#F59E0B' },
  { name: 'Đầu tư thay thế', value: 12, color: '#6366F1' }
];

// Best performing projects / assets table dataset
const topProjects = [
  {
    id: 'proj-1',
    name: 'The Heritage Tower',
    category: 'Bất động sản',
    roi: '+18.4%',
    isPositive: true,
    manager: 'Nguyễn Minh Quân',
    initials: 'MQ',
    status: 'high' // Green glow
  },
  {
    id: 'proj-2',
    name: 'Global Equity Fund II',
    category: 'Cổ phiếu',
    roi: '+12.1%',
    isPositive: true,
    manager: 'Lê Thị Thanh Hà',
    initials: 'TH',
    status: 'stable' // Teal glow
  },
  {
    id: 'proj-3',
    name: 'Quỹ trái phiếu chính phủ',
    category: 'Trái phiếu',
    roi: '+6.2%',
    isPositive: true,
    manager: 'Trần Hoàng Long',
    initials: 'HL',
    status: 'stable' // Yellow
  },
  {
    id: 'proj-4',
    name: 'Tech Growth Ventures',
    category: 'Vốn mạo hiểm',
    roi: '+22.5%',
    isPositive: true,
    manager: 'Ngô Bảo Trâm',
    initials: 'BT',
    status: 'high' // Purple glow
  },
  {
    id: 'proj-5',
    name: 'Emerging Markets Debt',
    category: 'Phái sinh',
    roi: '-2.4%',
    isPositive: false,
    manager: 'Phạm Vĩnh Thụy',
    initials: 'VT',
    status: 'risk' // Red glow
  }
];

export const DashboardFinancial: React.FC<DashboardFinancialProps> = ({ darkMode }) => {
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (message: string) => {
    setToastMessage(message);
    setTimeout(() => {
      setToastMessage(null);
    }, 4000);
  };

  const handleExportPDF = () => {
    showToast('📄 Đang chuẩn bị xuất file báo cáo PDF Aureum Financial Management. Vui lòng đợi trong giây lát...');
  };

  return (
    <div className="space-y-6">
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 bg-slate-900 border border-slate-800 text-white dark:bg-white dark:text-slate-950 px-5 py-4 rounded-2xl shadow-2xl flex items-center gap-3 animate-bounce">
          <div className="h-2 w-2 rounded-full bg-[#0097A7] animate-ping" />
          <span className="text-xs font-bold font-sans tracking-wide">{toastMessage}</span>
        </div>
      )}

      {/* 1. Header Welcome banner with subtle mesh backdrop (highly curated premium feel) */}
      <div className="relative rounded-3xl overflow-hidden bg-gradient-to-r from-teal-500/10 via-indigo-500/5 to-transparent border border-slate-200/50 dark:border-slate-800/50 p-6 md:p-8 text-left transition-all duration-300">
        <div className="absolute right-0 top-0 bottom-0 w-1/3 bg-radial-gradient from-[#0097A7]/10 to-transparent pointer-events-none opacity-60" />
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-1.5">
            <span className="text-[10px] font-bold text-[#0097A7] dark:text-[#0097A7] uppercase tracking-widest block">
              AUREUM PRIVATE WEALTH MANAGEMENT
            </span>
            <h2 className="text-xl md:text-2xl font-extrabold text-slate-900 dark:text-white tracking-tight">
              Bảng điều khiển tài chính
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 font-medium max-w-2xl leading-relaxed">
              Chào mừng trở lại, <strong className="text-slate-800 dark:text-slate-100">Ordinex Management</strong>. Dưới đây là tóm tắt danh mục đầu tư và thống kê hiệu suất dòng tiền của bạn.
            </p>
          </div>

          <button 
            onClick={handleExportPDF}
            className="flex items-center gap-2 px-5 py-3 rounded-xl bg-[#0097A7] hover:bg-[#00838F] text-white font-extrabold text-xs tracking-widest uppercase transition-all duration-300 shadow-lg hover:shadow-teal-500/20 shadow-teal-500/10 shrink-0 self-start md:self-center cursor-pointer"
          >
            <FileDown size={14} />
            <span>XUẤT PDF</span>
          </button>
        </div>
      </div>

      {/* 2. Grid containing 4 core premium KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {/* KPI 1: Total AUM */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800/80 rounded-2xl p-6 shadow-sm dark:shadow-xl relative overflow-hidden group hover:border-[#0097A7]/40 dark:hover:border-[#0097A7]/40 transition-all duration-300">
          <div className="absolute left-0 top-0 bottom-0 w-1 bg-[#0097A7]" />
          <div className="flex justify-between items-start mb-4">
            <span className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest">
              TỔNG TÀI SẢN QUẢN LÝ
            </span>
            <div className="p-2 rounded-xl bg-[#0097A7]/5 text-[#0097A7] border border-[#0097A7]/10">
              <Briefcase size={15} />
            </div>
          </div>
          <div className="flex flex-col">
            <span className="text-2xl md:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight font-mono">
              $14.2B
            </span>
            <div className="flex items-center gap-1.5 mt-2 text-[10px] text-slate-500 dark:text-slate-400 font-medium">
              <span className="text-emerald-500 flex items-center font-bold">
                <ArrowUpRight size={12} />
                +14.8%
              </span>
              <span>so với năm ngoái</span>
            </div>
          </div>
        </div>

        {/* KPI 2: Net Revenue */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800/80 rounded-2xl p-6 shadow-sm dark:shadow-xl relative overflow-hidden group hover:border-emerald-500/40 dark:hover:border-emerald-500/40 transition-all duration-300">
          <div className="absolute left-0 top-0 bottom-0 w-1 bg-emerald-500" />
          <div className="flex justify-between items-start mb-4">
            <span className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest">
              DOANH THU THUẦN
            </span>
            <div className="p-2 rounded-xl bg-emerald-500/5 text-emerald-500 border border-emerald-500/10">
              <TrendingUp size={15} />
            </div>
          </div>
          <div className="flex flex-col">
            <span className="text-2xl md:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight font-mono">
              $842.5M
            </span>
            <div className="flex items-center gap-1.5 mt-2 text-[10px] text-slate-500 dark:text-slate-400 font-medium">
              <span className="text-emerald-500 flex items-center font-bold">
                <ArrowUpRight size={12} />
                +8.2%
              </span>
              <span>tháng này</span>
            </div>
          </div>
        </div>

        {/* KPI 3: Total Expenses */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800/80 rounded-2xl p-6 shadow-sm dark:shadow-xl relative overflow-hidden group hover:border-rose-500/30 dark:hover:border-rose-500/30 transition-all duration-300">
          <div className="absolute left-0 top-0 bottom-0 w-1 bg-rose-500" />
          <div className="flex justify-between items-start mb-4">
            <span className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest">
              TỔNG CHI PHÍ
            </span>
            <div className="p-2 rounded-xl bg-rose-500/5 text-rose-500 border border-rose-500/10">
              <TrendingDown size={15} />
            </div>
          </div>
          <div className="flex flex-col">
            <span className="text-2xl md:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight font-mono">
              $310.2M
            </span>
            <div className="flex items-center gap-1.5 mt-2 text-[10px] text-slate-500 dark:text-slate-400 font-medium">
              <span className="text-amber-500 flex items-center font-bold">
                <ArrowUpRight size={12} />
                +4.1%
              </span>
              <span>tăng nhẹ so với dự kiến</span>
            </div>
          </div>
        </div>

        {/* KPI 4: Net Profit */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800/80 rounded-2xl p-6 shadow-sm dark:shadow-xl relative overflow-hidden group hover:border-indigo-500/40 dark:hover:border-indigo-500/40 transition-all duration-300">
          <div className="absolute left-0 top-0 bottom-0 w-1 bg-indigo-500" />
          <div className="flex justify-between items-start mb-4">
            <span className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest">
              LỢI NHUẬN RÒNG
            </span>
            <div className="p-2 rounded-xl bg-indigo-500/5 text-indigo-500 border border-indigo-500/10">
              <DollarSign size={15} />
            </div>
          </div>
          <div className="flex flex-col">
            <span className="text-2xl md:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight font-mono">
              $532.3M
            </span>
            <div className="flex items-center gap-1.5 mt-2 text-[10px] text-slate-500 dark:text-slate-400 font-medium">
              <span className="text-emerald-500 flex items-center font-bold">
                <ArrowUpRight size={12} />
                +15.8%
              </span>
              <span>vượt mục tiêu quý II</span>
            </div>
          </div>
        </div>
      </div>

      {/* 3. Third-layer grid: Chart Comparison & Donut Allocation */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Chart A: Revenue vs Expenses ComposedChart (Spans 2/3) */}
        <div className="lg:col-span-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800/80 rounded-2xl p-6 shadow-sm dark:shadow-xl flex flex-col justify-between text-left transition-colors duration-250">
          <div>
            <span className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest block mb-1">
              SO SÁNH TỔNG QUAN
            </span>
            <h3 className="text-base font-bold text-slate-800 dark:text-white uppercase tracking-wider mb-5">
              Doanh thu vs Chi phí (12 tháng qua)
            </h3>
          </div>

          <div className="h-80 w-full font-mono text-[10px]">
            <ResponsiveContainer width="100%" height="100%">
              <ComposedChart data={financialTrendsData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="reves-rev-grad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#0097A7" stopOpacity={0.4} />
                    <stop offset="95%" stopColor="#0097A7" stopOpacity={0.0} />
                  </linearGradient>
                  <linearGradient id="reves-exp-grad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#F43F5E" stopOpacity={0.4} />
                    <stop offset="95%" stopColor="#F43F5E" stopOpacity={0.0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke={darkMode ? "#1e293b" : "#f1f5f9"} />
                <XAxis 
                  dataKey="month" 
                  stroke={darkMode ? "#475569" : "#94a3b8"} 
                  tickLine={false} 
                  axisLine={false}
                />
                <YAxis 
                  stroke={darkMode ? "#475569" : "#94a3b8"} 
                  tickLine={false} 
                  axisLine={false}
                  tickFormatter={(v) => `$${v}M`}
                />
                <Tooltip 
                  contentStyle={{ 
                    backgroundColor: darkMode ? '#0f172a' : '#ffffff', 
                    borderRadius: '12px', 
                    border: darkMode ? '1px solid #1e293b' : '1px solid #e2e8f0',
                    color: darkMode ? '#ffffff' : '#0f172a',
                    fontFamily: 'Inter, sans-serif'
                  }}
                  cursor={{ stroke: darkMode ? '#1e293b' : '#f1f5f9', strokeWidth: 1 }}
                />
                <Legend 
                  verticalAlign="top" 
                  height={36} 
                  iconType="circle"
                  iconSize={8}
                />
                
                {/* Visual Bars for Revenue & Expenses */}
                <Bar 
                  name="Doanh thu ($M)" 
                  dataKey="revenue" 
                  fill="#0097A7" 
                  radius={[4, 4, 0, 0]} 
                  maxBarSize={18}
                />
                <Bar 
                  name="Chi phí ($M)" 
                  dataKey="expenses" 
                  fill="#F43F5E" 
                  radius={[4, 4, 0, 0]} 
                  maxBarSize={18}
                />
                
                {/* Profit Overlay Line Chart */}
                <Line 
                  name="Lợi nhuận ròng ($M)" 
                  type="monotone" 
                  dataKey="profit" 
                  stroke="#10B981" 
                  strokeWidth={2.5} 
                  dot={{ r: 2, strokeWidth: 1, stroke: '#10B981', fill: '#0f172a' }}
                />
              </ComposedChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Chart B: Category Allocation (Spans 1/3) */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800/80 rounded-2xl p-6 shadow-sm dark:shadow-xl flex flex-col justify-between text-left transition-colors duration-250">
          <div>
            <div className="flex justify-between items-center mb-1">
              <span className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest block">
                DANH MỤC TRỌNG TÂM
              </span>
              <span className="text-[9px] font-extrabold text-emerald-500 bg-emerald-500/10 px-2 py-0.5 rounded uppercase font-mono tracking-wider">
                HIỆU SUẤT CAO
              </span>
            </div>
            <h3 className="text-base font-bold text-slate-800 dark:text-white uppercase tracking-wider mb-4">
              Lợi nhuận theo danh mục
            </h3>
          </div>

          <div className="h-44 w-full relative">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={allocationData}
                  cx="50%"
                  cy="50%"
                  innerRadius={55}
                  outerRadius={75}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {allocationData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip 
                  formatter={(value) => `${value}%`}
                  contentStyle={{ 
                    backgroundColor: darkMode ? '#0f172a' : '#ffffff', 
                    borderRadius: '12px', 
                    border: darkMode ? '1px solid #1e293b' : '1px solid #e2e8f0',
                    color: darkMode ? '#ffffff' : '#0f172a',
                    fontFamily: 'Inter, sans-serif'
                  }}
                />
              </PieChart>
            </ResponsiveContainer>

            {/* Micro display inside the Ring */}
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-center pointer-events-none">
              <span className="text-xs font-semibold text-slate-400 dark:text-slate-500 block">Danh mục</span>
              <span className="text-lg font-black text-slate-900 dark:text-white font-mono">4 nhóm</span>
            </div>
          </div>

          {/* Structured Legend showing colors & percentages */}
          <div className="space-y-2 mt-4 pt-4 border-t border-slate-100 dark:border-slate-900/60">
            {allocationData.map((item, idx) => (
              <div key={idx} className="flex justify-between items-center text-[11px] font-semibold text-slate-600 dark:text-slate-300">
                <div className="flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full block" style={{ backgroundColor: item.color }} />
                  <span>{item.name}</span>
                </div>
                <span className="font-mono text-slate-800 dark:text-white font-bold">{item.value}%</span>
              </div>
            ))}
          </div>
        </div>

      </div>

      {/* 4. Top Projects / Best performing assets List table */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800/80 rounded-2xl p-6 shadow-sm dark:shadow-xl text-left transition-colors duration-250">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
          <div>
            <span className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest block mb-1">
              TOP TÀI SẢN CHIẾM ƯU THẾ
            </span>
            <h3 className="text-base font-bold text-slate-800 dark:text-white uppercase tracking-wider">
              Tài sản & Dự án hiệu quả nhất (Top 5)
            </h3>
          </div>

          <div className="flex items-center gap-2">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
            <span className="text-[10px] text-slate-500 dark:text-slate-400 font-bold uppercase tracking-widest">
              Cập nhật trực tiếp (Thời gian thực)
            </span>
          </div>
        </div>

        {/* Dynamic Table wrapper */}
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-150 dark:border-slate-800 text-[10px] font-extrabold tracking-widest text-[#0097A7] dark:text-[#0097A7] uppercase">
                <th className="pb-4 pt-2">DỰ ÁN / TÀI SẢN</th>
                <th className="pb-4 pt-2">LOẠI HÌNH</th>
                <th className="pb-4 pt-2 text-right">ROI (QUÝ)</th>
                <th className="pb-4 pt-2 pl-6">NGƯỜI QUẢN LÝ</th>
                <th className="pb-4 pt-2 text-right">TRẠNG THÁI</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/65">
              {topProjects.map((proj) => (
                <tr key={proj.id} className="group hover:bg-slate-50/50 dark:hover:bg-slate-900/40 transition-colors duration-200">
                  <td className="py-4 font-bold text-slate-900 dark:text-white text-xs tracking-tight">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-lg bg-[#0097A7]/5 text-[#0097A7] border border-[#0097A7]/15 flex items-center justify-center">
                        <Building2 size={14} />
                      </div>
                      <span className="group-hover:text-[#0097A7] transition-all">{proj.name}</span>
                    </div>
                  </td>
                  <td className="py-4">
                    <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 bg-slate-100 dark:bg-slate-950 px-2.5 py-1 rounded-lg border border-slate-200 dark:border-slate-800">
                      {proj.category}
                    </span>
                  </td>
                  <td className="py-4 text-right">
                    <span className={`text-xs font-bold font-mono ${proj.isPositive ? 'text-emerald-500' : 'text-rose-500'}`}>
                      {proj.roi}
                    </span>
                  </td>
                  <td className="py-4 pl-6">
                    <div className="flex items-center gap-2.5">
                      <div className="w-6 h-6 rounded-md bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 font-extrabold text-[10px] flex items-center justify-center border border-slate-200 dark:border-slate-700 font-mono">
                        {proj.initials}
                      </div>
                      <span className="text-xs font-bold text-slate-700 dark:text-slate-300">{proj.manager}</span>
                    </div>
                  </td>
                  <td className="py-4 text-right">
                    <div className="flex items-center justify-end gap-1.5">
                      <span className={`w-2 height-2 w-2 h-2 rounded-full inline-block ${
                        proj.status === 'high' 
                          ? 'bg-emerald-500 shadow-[0_0_10px_rgba(16,185,129,0.5)]' 
                          : proj.status === 'stable' 
                          ? 'bg-emerald-400' 
                          : proj.status === 'risk' 
                          ? 'bg-rose-500 shadow-[0_0_10px_rgba(244,63,94,0.5)]' 
                          : 'bg-amber-500'
                      }`} />
                      <span className="text-[10px] font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-wider font-mono">
                        {proj.status === 'high' ? 'Cao' : proj.status === 'risk' ? 'Phòng vệ' : 'Ổn định'}
                      </span>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
