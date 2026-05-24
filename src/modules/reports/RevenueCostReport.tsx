import React, { useState, useMemo } from 'react';
import { StickyBar } from '../../components/StickyBar';
import { 
  ResponsiveContainer, 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  Tooltip, 
  Legend 
} from 'recharts';
import { 
  DollarSign, 
  TrendingUp, 
  TrendingDown, 
  Download, 
  Filter, 
  Users, 
  Search, 
  FileText,
  AlertCircle,
  ShieldCheck,
  Percent
} from 'lucide-react';

export const RevenueCostReport: React.FC = () => {
  const [filterPeriod, setFilterPeriod] = useState('Q3 2023');
  const [filterTxType, setFilterTxType] = useState('all');
  const [filterProject, setFilterProject] = useState('all');

  // Comparative trend data (Doanh thu & Chi phí) matching Image 25 (TH 06 -> TH 10)
  const trendData = [
    { name: 'TH 06', 'DOANH THU': 10500000000, 'CHI PHÍ': 3100000000 },
    { name: 'TH 07', 'DOANH THU': 11800000000, 'CHI PHÍ': 3800000000 },
    { name: 'TH 08', 'DOANH THU': 12500000000, 'CHI PHÍ': 4000000000 },
    { name: 'TH 09', 'DOANH THU': 12800000000, 'CHI PHÍ': 4200000000 },
    { name: 'TH 10', 'DOANH THU': 13200000000, 'CHI PHÍ': 4100000000 }
  ];

  // Cost distributions matching Image 25
  const costDistribution = [
    { label: 'Vận hành (40%)', amount: 1680000000, percentage: 40, color: 'bg-slate-900 dark:bg-teal-400' },
    { label: 'Hoa hồng (32%)', amount: 1340000000, percentage: 32, color: 'bg-slate-600 dark:bg-[#0097A7]' },
    { label: 'Marketing (16%)', amount: 670000000, percentage: 16, color: 'bg-slate-400 dark:bg-[#00838F]' },
    { label: 'Khác (12%)', amount: 510000000, percentage: 12, color: 'bg-slate-200 dark:bg-slate-800' }
  ];

  // Transaction row details matching Image 25
  const transactionDetails = [
    {
      project: 'The Grand Prime - Penthouse 01',
      desc: 'Doanh thu phí quản lý',
      manager: 'Lê Hoàng Nam',
      initials: 'HN',
      amount: 850000000,
      date: '12/10/2023',
      status: 'approved',
      statusLabel: 'Đã phê duyệt'
    },
    {
      project: 'Elite Residences - Phase II',
      desc: 'Chi phí Marketing nội thất',
      manager: 'Trần Mỹ Linh',
      initials: 'ML',
      amount: 1250000000,
      date: '10/10/2023',
      status: 'pending',
      statusLabel: 'Chờ phê duyệt'
    },
    {
      project: 'Skyline Tower - Office Suite',
      desc: 'Doanh thu môi giới',
      manager: 'Phạm Anh Đức',
      initials: 'AĐ',
      amount: 420000000,
      date: '08/10/2023',
      status: 'approved',
      statusLabel: 'Đã phê duyệt'
    }
  ];

  return (
    <div className="space-y-6">
      <StickyBar
        title="Doanh thu & Chi phí"
        subtitle="Tổng kết toàn diện doanh số phí dịch vụ, chi phí hoa hồng và hệ số hiệu suất hoạt động."
        badgeLabel="BÁO CÁO TÀI CHÍNH"
        badgeColor="emerald"
        actionsSlot={
          <div className="flex gap-2.5">
            <button className="flex items-center gap-1.5 bg-slate-100 hover:bg-slate-200 dark:bg-slate-900 dark:hover:bg-slate-800 text-slate-800 dark:text-slate-100 border border-slate-205 dark:border-slate-800 text-xs font-bold px-3.5 py-2.5 rounded-xl uppercase tracking-wider cursor-pointer">
              <FileText size={14} /> Tải Excel
            </button>
            <button className="flex items-center gap-1.5 bg-[#0097A7] hover:bg-[#00838F] text-white text-xs font-bold px-3.5 py-2.5 rounded-xl uppercase tracking-wider cursor-pointer shadow-sm">
              <Download size={14} /> Xuất Báo Cáo PDF
            </button>
          </div>
        }
        filtersSlot={
          <div className="flex flex-wrap items-center gap-3.5">
            <div>
              <span className="text-[10px] font-sans font-extrabold text-slate-400 dark:text-slate-550 block mb-1 uppercase tracking-wider">
                Khoảng thời gian
              </span>
              <select
                value={filterPeriod}
                onChange={(e) => setFilterPeriod(e.target.value)}
                className="bg-white dark:bg-slate-900 border border-slate-205 dark:border-slate-800 text-slate-700 dark:text-slate-200 text-[11px] px-3.5 py-2.5 rounded-xl font-bold outline-none focus:border-[#0097A7] cursor-pointer"
              >
                <option value="Q3 2023">Quý 3, 2023</option>
                <option value="Q4 2023">Quý 4, 2023</option>
                <option value="all-2023">Cả năm 2023</option>
              </select>
            </div>

            <div>
              <span className="text-[10px] font-sans font-extrabold text-slate-400 dark:text-slate-550 block mb-1 uppercase tracking-wider">
                Loại giao dịch
              </span>
              <select
                value={filterTxType}
                onChange={(e) => setFilterTxType(e.target.value)}
                className="bg-white dark:bg-slate-900 border border-slate-205 dark:border-slate-800 text-slate-700 dark:text-slate-200 text-[11px] px-3.5 py-2.5 rounded-xl font-bold outline-none focus:border-[#0097A7] cursor-pointer"
              >
                <option value="all">Tất cả giao dịch</option>
                <option value="revenue">Doanh thu trực tiếp</option>
                <option value="cost">Chi phí vận hành</option>
              </select>
            </div>

            <div>
              <span className="text-[10px] font-sans font-extrabold text-slate-400 dark:text-slate-550 block mb-1 uppercase tracking-wider">
                Dự án
              </span>
              <select
                value={filterProject}
                onChange={(e) => setFilterProject(e.target.value)}
                className="bg-white dark:bg-slate-900 border border-slate-205 dark:border-slate-800 text-slate-700 dark:text-slate-200 text-[11px] px-3.5 py-2.5 rounded-xl font-bold outline-none focus:border-[#0097A7] cursor-pointer"
              >
                <option value="all">Tất cả danh mục</option>
                <option value="grand-prime">The Grand Prime</option>
                <option value="elite">Elite Residences</option>
                <option value="skyline">Skyline Tower</option>
              </select>
            </div>

            <button className="bg-slate-900 dark:bg-white text-white dark:text-slate-950 text-xs font-bold px-5 py-2.5 rounded-xl uppercase hover:opacity-90 self-end transition-all cursor-pointer shadow-sm">
              Áp dụng bộ lọc
            </button>
          </div>
        }
      />

      {/* 4 Cards indicator row matching Image 25 Exactly */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        
        {/* Metric 1 */}
        <div className="p-6 bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800/80 rounded-3xl text-left flex flex-col justify-between shadow-sm">
          <span className="text-[10px] font-bold tracking-widest text-slate-405 dark:text-slate-500 uppercase block">
            TỔNG DOANH THU
          </span>
          <div className="my-2">
            <span className="text-3xl font-black text-slate-900 dark:text-white">₫12.8B</span>
          </div>
          <span className="text-emerald-500 text-[10px] font-bold flex items-center gap-1">
            <TrendingUp size={12} />
            +12.4% vs tháng trước
          </span>
        </div>

        {/* Metric 2 */}
        <div className="p-6 bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800/80 rounded-3xl text-left flex flex-col justify-between shadow-sm">
          <span className="text-[10px] font-bold tracking-widest text-slate-405 dark:text-slate-500 uppercase block">
            TỔNG CHI PHÍ
          </span>
          <div className="my-2">
            <span className="text-3xl font-black text-slate-900 dark:text-white">₫4.2B</span>
          </div>
          <span className="text-rose-500 text-[10px] font-bold flex items-center gap-1">
            <TrendingDown size={12} />
            +4.2% lạm phát chi phí
          </span>
        </div>

        {/* Metric 3 */}
        <div className="p-6 bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800/80 rounded-3xl text-left flex flex-col justify-between shadow-sm">
          <span className="text-[10px] font-bold tracking-widest text-[#0097A7] dark:text-teal-400 uppercase block">
            LỢI NHUẬN RÒNG
          </span>
          <div className="my-2">
            <span className="text-3xl font-black text-slate-900 dark:text-white">₫8.6B</span>
          </div>
          <span className="text-emerald-500 text-[10px] font-bold flex items-center gap-1">
            Vượt mục tiêu 8%
          </span>
        </div>

        {/* Metric 4: Stylized premium dark card background as in Image 25 */}
        <div className="p-6 bg-slate-950 border border-slate-900 rounded-3xl text-left flex flex-col justify-between text-white shadow-md relative overflow-hidden">
          {/* Decorative radial gradient */}
          <div className="absolute top-0 right-0 w-24 h-24 bg-[#0097A7]/10 rounded-full blur-2xl pointer-events-none" />
          
          <span className="text-[10px] font-bold tracking-widest text-[#0097A7] uppercase block font-mono">
            TỶ SUẤT LỢI NHUẬN
          </span>
          <div className="my-2">
            <span className="text-3xl font-black">67.2%</span>
          </div>
          <span className="text-[#0097A7] text-[10px] font-semibold tracking-wider uppercase flex items-center gap-1 font-mono">
            ★ Xếp hạng: Tối ưu
          </span>
        </div>
      </div>

      {/* Group comparative charts and cost distributions */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Doanh thu vs Chi phi comparator chart (Spans 2 columns) */}
        <div className="lg:col-span-2 p-6 bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800/80 rounded-3xl text-left flex flex-col justify-between shadow-sm">
          <div>
            <h3 className="text-xs font-extrabold tracking-widest uppercase text-slate-800 dark:text-white">
              Xu hướng Doanh thu & Chi phí
            </h3>
          </div>

          <div className="h-68 w-full mt-6">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={trendData} margin={{ top: 10, right: 0, left: -15, bottom: 0 }}>
                <XAxis 
                  dataKey="name" 
                  tick={{ fontSize: 9, fontWeight: '700' }} 
                  stroke="#94a3b8" 
                  axisLine={false} 
                  tickLine={false} 
                />
                <YAxis 
                  tick={{ fontSize: 9, fontWeight: '700' }} 
                  stroke="#94a3b8" 
                  axisLine={false} 
                  tickLine={false} 
                  tickFormatter={(v) => `₫${(v / 1e9).toFixed(1)}B`}
                />
                <Tooltip 
                  contentStyle={{
                    backgroundColor: 'rgba(15, 23, 42, 0.9)',
                    borderColor: 'rgba(30, 41, 59, 1)',
                    borderRadius: '12px',
                    color: '#fff',
                    fontFamily: 'monospace',
                    fontSize: '11px'
                  }}
                  formatter={(v: any) => [`₫${(v / 1e9).toFixed(1)}B`, '']}
                />
                <Legend 
                  verticalAlign="top" 
                  height={36} 
                  iconType="circle" 
                  wrapperStyle={{ fontSize: '10px', fontWeight: 'bold', textTransform: 'uppercase', letterSpacing: '0.05em' }}
                />
                {/* Group bars comparison: DOANH THU vs CHI PHÍ */}
                <Bar dataKey="DOANH THU" fill="#030712" radius={[3, 3, 0, 0]} className="fill-slate-950 dark:fill-teal-400 group-hover:opacity-80 cursor-pointer" />
                <Bar dataKey="CHI PHÍ" fill="#94a3b8" radius={[3, 3, 0, 0]} className="fill-slate-400 dark:fill-slate-700 group-hover:opacity-80 cursor-pointer" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Cost distribution circular visual bar chart right side */}
        <div className="lg:col-span-1 p-6 bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800/80 rounded-3xl text-left flex flex-col justify-between shadow-sm">
          <div>
            <h3 className="text-xs font-extrabold tracking-widest uppercase text-slate-800 dark:text-white mb-2">
              Phân bổ chi phí
            </h3>
            <span className="text-[10px] text-slate-405 dark:text-slate-500 font-bold block uppercase tracking-wider">
              TỔNG CHI PHÍ: ₫4.2B VND
            </span>
          </div>

          <div className="space-y-4 my-6">
            {costDistribution.map((cost) => (
              <div key={cost.label} className="space-y-1.5">
                <div className="flex items-center justify-between text-xs font-bold uppercase transition-colors">
                  <span className="text-slate-705 dark:text-slate-400">{cost.label}</span>
                  <span className="font-mono text-slate-900 dark:text-white">₫{(cost.amount / 1e9).toFixed(2)}B</span>
                </div>
                {/* Progress Visual Tracker */}
                <div className="w-full bg-slate-100 dark:bg-slate-800 h-2.5 rounded-full overflow-hidden">
                  <div className={`h-full rounded-full ${cost.color}`} style={{ width: `${cost.percentage}%` }} />
                </div>
              </div>
            ))}
          </div>

          <div className="text-[10px] text-slate-400 dark:text-slate-500 font-bold tracking-widest text-center mt-2 uppercase">
            CẬP NHẬT TRỰC TUYẾN • CỔNG KIỂM TOÁN
          </div>
        </div>

      </div>

      {/* Transaction tables */}
      <div className="p-6 bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800/80 rounded-3xl text-left shadow-sm">
        <div className="flex items-center justify-between mb-6 pb-3 border-b border-slate-100 dark:border-slate-800">
          <h3 className="text-xs font-extrabold tracking-widest text-[#0097A7] dark:text-teal-400 uppercase">
            Chi tiết giao dịch
          </h3>
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wide">
            Hiển thị 1-3 trên 45 giao dịch
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left uppercase font-bold">
            <thead>
              <tr className="border-b border-slate-100 dark:border-slate-800 text-[9px] font-bold text-slate-405 dark:text-slate-500 uppercase tracking-widest">
                <th className="pb-3">Dự án / Tài sản</th>
                <th className="pb-3">Nhân sự quản lý</th>
                <th className="pb-3 text-right">Số tiền</th>
                <th className="pb-3">Ngày thực hiện</th>
                <th className="pb-3 text-center">Trạng thái</th>
                <th className="pb-3 text-center">Hành động</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/50">
              {transactionDetails.map((tx, index) => (
                <tr key={index} className="hover:bg-slate-50 dark:hover:bg-slate-800/10 transition-colors text-[11px] tracking-wide">
                  <td className="py-4">
                    <span className="text-slate-850 dark:text-slate-100 block">{tx.project}</span>
                    <span className="text-[9px] text-slate-405 dark:text-slate-500 block font-normal mt-0.5">{tx.desc}</span>
                  </td>
                  <td className="py-4">
                    <div className="flex items-center gap-2.5">
                      <div className="w-6 h-6 rounded-full bg-slate-900 dark:bg-slate-800 text-white dark:text-teal-400 flex items-center justify-center text-[9px] font-mono font-bold">
                        {tx.initials}
                      </div>
                      <span className="text-slate-705 dark:text-slate-350">{tx.manager}</span>
                    </div>
                  </td>
                  <td className="py-4 text-right font-mono text-slate-900 dark:text-white">
                    ₫{tx.amount.toLocaleString()}
                  </td>
                  <td className="py-4 font-mono text-slate-500 dark:text-slate-455">
                    {tx.date}
                  </td>
                  <td className="py-4 text-center">
                    <span className={`inline-block text-[10px] font-mono font-extrabold tracking-widest px-2.5 py-1 rounded-md ${
                      tx.status === 'approved' 
                        ? 'bg-emerald-500/10 text-emerald-500 dark:text-emerald-400' 
                        : 'bg-amber-500/10 text-amber-500 dark:text-amber-400'
                    }`}>
                      {tx.statusLabel}
                    </span>
                  </td>
                  <td className="py-4 text-center">
                    <button className="text-slate-400 hover:text-slate-650 dark:hover:text-slate-200 cursor-pointer">
                      •••
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Styled legal disclaimer footer with system risk level */}
      <div className="pt-6 border-t border-slate-200 dark:border-slate-800/80 flex flex-col md:flex-row items-start justify-between gap-6 text-left">
        <div className="space-y-1 md:max-w-3xl">
          <span className="text-[10px] font-extrabold tracking-widest text-slate-400 dark:text-slate-500 uppercase block">
            Tuyên bố miễn trừ trách nhiệm
          </span>
          <p className="text-[10px] text-slate-405 dark:text-slate-500 leading-relaxed font-semibold">
            Dữ liệu tài chính được trình bày dựa trên các báo cáo tạm thời và có thể thay đổi sau kiểm toán cuối quý. Tất cả các con số là ước tính và không cấu thành lời khuyên đầu tư trực tiếp.
          </p>
        </div>

        {/* Right side check status indicators */}
        <div className="flex items-center gap-4 shrink-0 bg-slate-50 dark:bg-slate-900 px-4 py-3 rounded-2xl border border-slate-100 dark:border-slate-805">
          <div className="text-left space-y-0.5">
            <span className="text-[9px] font-bold text-slate-400 tracking-wider uppercase block">Mức độ rủi ro hệ thống</span>
            {/* 4 steps line green light dots representation */}
            <div className="flex gap-1 items-center mt-1">
              <span className="w-3.5 h-1.5 bg-emerald-500 rounded-sm" />
              <span className="w-3.5 h-1.5 bg-emerald-500 rounded-sm font-sans" />
              <span className="w-3.5 h-1.5 bg-slate-200 dark:bg-slate-800 rounded-sm" />
              <span className="w-3.5 h-1.5 bg-slate-200 dark:bg-slate-800 rounded-sm" />
            </div>
          </div>
          <div className="w-8 h-8 rounded-full bg-emerald-500/10 text-emerald-500 flex items-center justify-center">
            <ShieldCheck size={18} />
          </div>
        </div>
      </div>

    </div>
  );
};
