import React, { useState, useMemo } from 'react';
import { StickyBar } from '../../components/StickyBar';
import { 
  ResponsiveContainer, 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  Tooltip,
  Cell
} from 'recharts';
import { 
  FileText, 
  Clock, 
  Filter, 
  Search, 
  ArrowUpRight, 
  ArrowDownRight, 
  Download, 
  TrendingUp, 
  AlertTriangle,
  Lightbulb,
  Building,
  DollarSign,
  Briefcase,
  Users
} from 'lucide-react';

export const FinancialDeepReport: React.FC = () => {
  const [filterPeriod, setFilterPeriod] = useState('Q3 2024');
  const [filterAsset, setFilterAsset] = useState('all');
  const [filterSegment, setFilterSegment] = useState('all');
  const [filterStaff, setFilterStaff] = useState('all');

  // Cashflow Trend data matching image 24 (Months T1 -> T12 with highlighted index)
  const cashflowTrend = [
    { month: 'T1', val: 1.1 },
    { month: 'T2', val: 1.5 },
    { month: 'T3', val: 1.8 },
    { month: 'T4', val: 1.4 },
    { month: 'T5', val: 2.1, highlight: true }, // Highlighted Month
    { month: 'T6', val: 1.3 },
    { month: 'T7', val: 1.7 },
    { month: 'T8', val: 1.2 },
    { month: 'T9', val: 1.9 },
    { month: 'T10 (DỰ BÁO)', val: 2.2, forecast: true },
    { month: 'T11', val: 2.3, forecast: true },
    { month: 'T12', val: 2.4, forecast: true }
  ];

  // Asset Allocations details
  const assetAllocations = [
    { name: 'Bất động sản', percentage: 45.0, color: '#0097A7' },
    { name: 'Chứng khoán', percentage: 30.0, color: '#10b981' },
    { name: 'Trái phiếu', percentage: 15.0, color: '#3b82f6' },
    { name: 'Khác', percentage: 10.0, color: '#64748b' }
  ];

  // Detailed client accounts P&L list matching image 24 exactly
  const clientAccounts = [
    { 
      name: 'Tập đoàn Alpha Prime', 
      code: 'AP-2024-01', 
      totalCapital: 12500000000, 
      currentVal: 14125000000, 
      plVnd: 1625000000, 
      plPct: 13.0, 
      status: 'stable', 
      statusLabel: 'Ổn định' 
    },
    { 
      name: 'Lê Hoàng Nam', 
      code: 'LHN-9912', 
      totalCapital: 4200000000, 
      currentVal: 4010000000, 
      plVnd: -190000000, 
      plPct: -4.5, 
      status: 'risk', 
      statusLabel: 'Rủi ro' 
    },
    { 
      name: 'Quỹ đầu tư Việt Thắng', 
      code: 'VTF-0042', 
      totalCapital: 25000000000, 
      currentVal: 26850000000, 
      plVnd: 1850000000, 
      plPct: 7.4, 
      status: 'growth', 
      statusLabel: 'Tăng trưởng' 
    }
  ];

  return (
    <div className="space-y-6">
      <StickyBar
        title="Báo cáo Phân tích chuyên sâu"
        subtitle="Tổng quan sức khỏe tài chính toàn diện, xu hướng lợi nhuận ròng, dòng tiền và dự phòng chiến lược."
        badgeLabel="BÁO CÁO PHÂN TÍCH"
        badgeColor="emerald"
        actionsSlot={
          <div className="flex gap-2">
            <button className="flex items-center gap-1 bg-[#0097A7] text-white text-xs font-bold px-3 py-2 rounded-xl uppercase hover:bg-[#00838F] cursor-pointer">
              <Download size={14} /> Xuất PDF
            </button>
          </div>
        }
        filtersSlot={
          <div className="flex flex-wrap items-center gap-3.5 pt-2">
            <div>
              <span className="text-[10px] font-sans font-extrabold text-slate-400 dark:text-slate-550 block mb-1 uppercase tracking-wider">
                Khoảng thời gian
              </span>
              <select
                value={filterPeriod}
                onChange={(e) => setFilterPeriod(e.target.value)}
                className="bg-white dark:bg-slate-900 border border-slate-205 dark:border-slate-800 text-slate-700 dark:text-slate-200 text-[11px] px-3.5 py-2.5 rounded-xl font-bold outline-none focus:border-[#0097A7] cursor-pointer"
              >
                <option value="Q3 2024">Q3 2024 (01/07 - 30/09)</option>
                <option value="Q4 2024">Q4 2024 (Dự báo)</option>
                <option value="all-year">Cả năm 2024</option>
              </select>
            </div>

            <div>
              <span className="text-[10px] font-sans font-extrabold text-slate-400 dark:text-slate-550 block mb-1 uppercase tracking-wider">
                Loại tài sản
              </span>
              <select
                value={filterAsset}
                onChange={(e) => setFilterAsset(e.target.value)}
                className="bg-white dark:bg-slate-900 border border-slate-205 dark:border-slate-800 text-slate-700 dark:text-slate-200 text-[11px] px-3.5 py-2.5 rounded-xl font-bold outline-none focus:border-[#0097A7] cursor-pointer"
              >
                <option value="all">Tất cả tài sản</option>
                <option value="realestate">Bất động sản</option>
                <option value="equity">Cổ phiếu</option>
                <option value="debt">Trái phiếu</option>
              </select>
            </div>

            <div>
              <span className="text-[10px] font-sans font-extrabold text-slate-400 dark:text-slate-550 block mb-1 uppercase tracking-wider">
                Phân khúc khách hàng
              </span>
              <select
                value={filterSegment}
                onChange={(e) => setFilterSegment(e.target.value)}
                className="bg-white dark:bg-slate-900 border border-slate-205 dark:border-slate-800 text-slate-700 dark:text-slate-200 text-[11px] px-3.5 py-2.5 rounded-xl font-bold outline-none focus:border-[#0097A7] cursor-pointer"
              >
                <option value="all">Phân khúc High-Net-Worth</option>
                <option value="uhnw">Ultra-High-Net-Worth</option>
                <option value="family">Family Office</option>
              </select>
            </div>

            <div>
              <span className="text-[10px] font-sans font-extrabold text-slate-400 dark:text-slate-550 block mb-1 uppercase tracking-wider">
                Nhân sự phụ trách
              </span>
              <select
                value={filterStaff}
                onChange={(e) => setFilterStaff(e.target.value)}
                className="bg-white dark:bg-slate-900 border border-slate-205 dark:border-slate-800 text-slate-700 dark:text-slate-200 text-[11px] px-3.5 py-2.5 rounded-xl font-bold outline-none focus:border-[#0097A7] cursor-pointer"
              >
                <option value="all">Tất cả chuyên viên</option>
                <option value="lh-hoang">Lê Minh Hoàng</option>
                <option value="thu-thao">Nguyễn Thu Thảo</option>
              </select>
            </div>

            <button className="bg-slate-900 dark:bg-white text-white dark:text-slate-950 text-xs font-bold px-5 py-2.5 rounded-xl uppercase hover:opacity-90 self-end transition-all cursor-pointer shadow-sm">
              Áp dụng bộ lọc
            </button>
          </div>
        }
      />

      {/* 4 Indicators cards row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        
        {/* Metric 1 */}
        <div className="p-6 bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800/80 rounded-3xl text-left flex flex-col justify-between shadow-sm">
          <span className="text-[10px] font-bold tracking-widest text-slate-405 dark:text-slate-500 uppercase block">
            TỔNG ROI
          </span>
          <div className="my-2 flex items-baseline gap-1.5">
            <span className="text-3xl font-black text-slate-900 dark:text-white">14.8%</span>
            <span className="text-emerald-500 text-[11px] font-bold font-mono">+2.1%</span>
          </div>
          <div className="w-full bg-slate-100 dark:bg-slate-800 h-1 rounded-full overflow-hidden mt-1">
            <div className="bg-[#0097A7] h-full rounded-full" style={{ width: '70%' }} />
          </div>
        </div>

        {/* Metric 2 */}
        <div className="p-6 bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800/80 rounded-3xl text-left flex flex-col justify-between shadow-sm">
          <span className="text-[10px] font-bold tracking-widest text-slate-405 dark:text-slate-500 uppercase block">
            LỢI NHUẬN RÒNG (P&L)
          </span>
          <div className="my-2">
            <span className="text-3xl font-black text-slate-900 dark:text-white">2.45 tỷ</span>
            <span className="text-slate-405 text-xs font-bold block mt-1">VND</span>
          </div>
          <span className="text-slate-450 dark:text-slate-400 text-[10px] leading-tight font-bold">
            Tăng 120 triệu so với tháng trước
          </span>
        </div>

        {/* Metric 3 */}
        <div className="p-6 bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800/80 rounded-3xl text-left flex flex-col justify-between shadow-sm">
          <span className="text-[10px] font-bold tracking-widest text-slate-405 dark:text-slate-500 uppercase block">
            CHỈ SỐ RỦI RO
          </span>
          <div className="my-2 flex items-baseline gap-1.5">
            <span className="text-3xl font-black text-[#0097A7] dark:text-teal-400">Thấp</span>
            <span className="w-2 h-2 rounded-full bg-emerald-500 inline-block align-middle" />
          </div>
          <div className="w-full bg-slate-100 dark:bg-slate-800 h-1 rounded-full relative mt-1">
            <div className="absolute left-[20%] w-2.5 h-2.5 bg-emerald-500 rounded-full -top-0.5" />
          </div>
        </div>

        {/* Metric 4 */}
        <div className="p-6 bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800/80 rounded-3xl text-left flex flex-col justify-between shadow-sm">
          <span className="text-[10px] font-bold tracking-widest text-slate-450 dark:text-slate-550 uppercase block">
            DỰ BÁO TĂNG TRƯỞNG
          </span>
          <div className="my-2">
            <span className="text-3xl font-black text-slate-900 dark:text-white">+5.2%</span>
          </div>
          <span className="text-slate-405 text-[10px] uppercase font-bold block">
            Dựa trên dữ liệu thị trường Q4
          </span>
        </div>
      </div>

      {/* Middle Section: Cashflow Trend Chart and Allocation */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left Trend Chart (2 columns) */}
        <div className="lg:col-span-2 p-6 bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800/80 rounded-3xl text-left flex flex-col justify-between shadow-sm">
          <div>
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-extrabold tracking-widest uppercase text-slate-800 dark:text-white">
                Xu hướng dòng tiền & Dự báo
              </h3>
              <div className="flex gap-2">
                <button className="text-[10px] font-bold px-2.5 py-1.5 border border-slate-200 dark:border-slate-800 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition-all cursor-pointer">
                  Xuất Excel
                </button>
                <button className="text-[10px] font-bold px-2.5 py-1.5 border border-slate-200 dark:border-slate-800 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition-all cursor-pointer">
                  Xuất PDF
                </button>
              </div>
            </div>
            <p className="text-[10px] text-slate-405 dark:text-slate-500 font-bold uppercase mt-1">
              Phân tích dòng tiền vào/ra trong 12 tháng gần nhất
            </p>
          </div>

          <div className="h-68 w-full mt-6">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={cashflowTrend} margin={{ top: 20, right: 10, left: -25, bottom: 0 }}>
                <XAxis 
                  dataKey="month" 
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
                  tickFormatter={(v) => `${v}B`}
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
                  formatter={(v) => [`${v}B VND`, 'Giá trị ròng']}
                />
                <Bar dataKey="val" radius={[4, 4, 0, 0]}>
                  {cashflowTrend.map((entry, index) => {
                    let cellColor = '#cbd5e1'; // Class Default grey
                    if (entry.highlight) {
                      cellColor = '#000000'; // Dark theme highlight
                    } else if (entry.forecast) {
                      cellColor = '#94a3b8'; // Forecast dashed representation color
                    }
                    return (
                      <Cell 
                        key={`cell-${index}`} 
                        fill={cellColor}
                        className={entry.highlight ? 'fill-slate-900 dark:fill-teal-400' : 'fill-slate-250 dark:fill-slate-700 hover:fill-[#0097A7] transition-all'} 
                      />
                    );
                  })}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Right Asset Allocation */}
        <div className="lg:col-span-1 p-6 bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800/80 rounded-3xl text-left flex flex-col justify-between shadow-sm">
          <div>
            <h3 className="text-xs font-extrabold tracking-widest uppercase text-slate-850 dark:text-white mb-4">
              Phân bổ Tài sản
            </h3>
            
            <div className="space-y-4">
              {assetAllocations.map((alloc) => (
                <div key={alloc.name} className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs font-bold uppercase">
                    <span className="flex items-center gap-1.5 text-slate-750 dark:text-slate-300">
                      <span className="w-2 h-2 rounded-full" style={{ backgroundColor: alloc.color }} />
                      {alloc.name}
                    </span>
                    <span className="font-mono text-slate-900 dark:text-white">{alloc.percentage.toFixed(1)}%</span>
                  </div>
                  <div className="w-full bg-slate-105 dark:bg-slate-800 h-2 rounded-full overflow-hidden">
                    <div className="h-full rounded-full transition-all" style={{ backgroundColor: alloc.color, width: `${alloc.percentage}%` }} />
                  </div>
                </div>
              ))}
            </div>
          </div>

          <button className="w-full bg-slate-50 hover:bg-slate-100 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 py-3 rounded-xl text-xs font-bold uppercase tracking-widest shadow-sm mt-6 cursor-pointer transition-all">
            Xem chi tiết danh mục
          </button>
        </div>
      </div>

      {/* Deep P&L table by client accounts block */}
      <div className="p-6 bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800/80 rounded-3xl text-left shadow-sm">
        <div className="flex items-center justify-between mb-6 border-b border-slate-100 dark:border-slate-800 pb-3">
          <h3 className="text-xs font-extrabold tracking-widest text-[#0097A7] dark:text-teal-400 uppercase">
            Báo cáo P&L Chuyên sâu theo Khách hàng
          </h3>
          <button className="text-[10px] font-bold border border-slate-205 dark:border-slate-800 rounded-lg px-3.5 py-1.5 hover:bg-slate-50 dark:hover:bg-slate-800 transition-all text-slate-405 uppercase tracking-wide cursor-pointer flex items-center gap-1">
            <Download size={13} />
            <span>Xuất tất cả (Excel)</span>
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left uppercase font-bold">
            <thead>
              <tr className="border-b border-slate-100 dark:border-slate-800 text-[9px] font-bold text-slate-405 dark:text-slate-500 uppercase tracking-widest">
                <th className="pb-3">Khách hàng</th>
                <th className="pb-3 text-right">Tổng vốn đầu tư</th>
                <th className="pb-3 text-right">Giá trị hiện tại</th>
                <th className="pb-3 text-right">P&L (VND)</th>
                <th className="pb-3 text-right">P&L (%)</th>
                <th className="pb-3 text-center">Trạng thái</th>
                <th className="pb-3 text-center">Thao tác</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/50">
              {clientAccounts.map((account) => (
                <tr key={account.name} className="hover:bg-slate-50 dark:hover:bg-slate-800/15 transition-all text-[11px] tracking-wide">
                  <td className="py-4">
                    <span className="text-slate-850 dark:text-slate-105 block">{account.name}</span>
                    <span className="text-[9px] text-slate-410 dark:text-slate-500 block font-mono mt-0.5">{account.code}</span>
                  </td>
                  <td className="py-4 text-right font-mono text-slate-650 dark:text-slate-405">
                    {account.totalCapital.toLocaleString()}
                  </td>
                  <td className="py-4 text-right font-mono text-slate-850 dark:text-slate-100">
                    {account.currentVal.toLocaleString()}
                  </td>
                  <td className={`py-4 text-right font-mono ${account.plVnd >= 0 ? 'text-emerald-500' : 'text-rose-500'}`}>
                    {account.plVnd >= 0 ? '+' : ''}{account.plVnd.toLocaleString()}
                  </td>
                  <td className={`py-4 text-right font-mono ${account.plPct >= 0 ? 'text-emerald-500' : 'text-rose-500'}`}>
                    {account.plPct >= 0 ? '+' : ''}{account.plPct.toFixed(1)}%
                  </td>
                  <td className="py-4 text-center">
                    <span className={`inline-block text-[10px] font-mono font-bold tracking-widest px-2.5 py-1 rounded-md ${
                      account.status === 'growth' 
                        ? 'bg-emerald-500/10 text-emerald-500' 
                        : account.status === 'stable'
                        ? 'bg-[#0097A7]/10 text-[#0097A7] dark:text-teal-400'
                        : 'bg-rose-500/10 text-rose-500'
                    }`}>
                      {account.statusLabel}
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

      {/* Strategy advice bottom banner */}
      <div className="p-6 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800/80 rounded-3xl flex flex-col md:flex-row items-center justify-between gap-6 text-left relative overflow-hidden">
        {/* Subtle background lightbulb decorator */}
        <div className="absolute right-[-20px] top-[-20px] w-48 h-48 bg-[#0097A7]/5 rounded-full blur-3xl pointer-events-none" />
        
        <div className="space-y-2 flex-1">
          <div className="flex items-center gap-2 text-[#0097A7] font-black text-xs uppercase tracking-widest font-mono">
            <Lightbulb size={16} />
            <span>Tư vấn Chiến lược Quý 4</span>
          </div>
          <p className="text-slate-[650] dark:text-slate-350 text-xs leading-relaxed max-w-4xl font-semibold">
            Dựa trên phân tích dòng tiền và dự báo tài chính, chúng tôi đề xuất tái cơ cấu 15% tỷ trọng từ Bất động sản sang các kênh Trái phiếu chính phủ để tối ưu hóa tính thanh khoản trong bối cảnh thị trường cuối năm biến động.
          </p>
          <span className="text-[10px] font-bold text-slate-400 block tracking-widest font-mono">
            CẬP NHẬT 2 GIỜ TRƯỚC
          </span>
        </div>

        <button className="bg-slate-900 dark:bg-[#0097A7] hover:opacity-90 text-white text-xs font-black py-3.5 px-6 rounded-xl uppercase tracking-widest shrink-0 transition-opacity cursor-pointer shadow-md">
          Xem chi tiết đề xuất
        </button>
      </div>

    </div>
  );
};
