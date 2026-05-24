import React, { useState, useMemo } from 'react';
import { StickyBar } from '../../components/StickyBar';
import { StaffMember, PerformanceKPI, mockMonthlyKPIs } from '../../mock/staffData';
import { 
  ResponsiveContainer, 
  ComposedChart, 
  Area, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  Legend,
  Line
} from 'recharts';
import { 
  Award, 
  TrendingUp, 
  Percent, 
  CheckCircle2, 
  AlertTriangle, 
  ArrowUpRight, 
  Download, 
  ArrowDownRight, 
  ShieldAlert,
  Coins,
  ChevronRight,
  Activity
} from 'lucide-react';

interface PerformanceReportProps {
  staffList: StaffMember[];
  kpiData?: PerformanceKPI[];
}

export const PerformanceReport: React.FC<PerformanceReportProps> = ({ 
  staffList, 
  kpiData = mockMonthlyKPIs 
}) => {
  const [selectedStaffId, setSelectedStaffId] = useState('all');
  const [timePeriod, setTimePeriod] = useState<'30' | '90' | 'year'>('30');

  // Filter staff list to get premium members
  const eliteStaff = useMemo(() => {
    return staffList
      .filter(member => member.cumulativeCommissions > 200000000)
      .sort((a, b) => b.cumulativeCommissions - a.cumulativeCommissions)
      .slice(0, 3);
  }, [staffList]);

  // Adjust chart data based on selected staff or default aggregate
  const chartData = useMemo(() => {
    if (selectedStaffId === 'all') {
      return kpiData;
    }
    // Multiply default by index or factor to simulate specific staff data realism
    const staffIndex = staffList.findIndex(s => s.id === selectedStaffId) || 1;
    const multiplier = 0.3 + (staffIndex * 0.15);
    return kpiData.map(d => ({
      month: d.month,
      aumGrowth: Math.round(d.aumGrowth * multiplier),
      commission: Math.round(d.commission * multiplier)
    }));
  }, [selectedStaffId, kpiData, staffList]);

  // Calculations for current months commission targets
  const currentMonthCommission = 1840000000; // 1.84B to align with Image 7
  const currentMonthPlanned = 2105000000;
  const targetCompletedPct = ((currentMonthCommission / currentMonthPlanned) * 100).toFixed(0);

  return (
    <div className="space-y-6 animate-fadeIn transition-colors duration-250">
      
      {/* Title top header via StickyBar */}
      <StickyBar
        title="Báo cáo Hiệu suất & Hoa hồng"
        subtitle="Quản lý hiệu suất đội ngũ cộng tác viên chuyên trách và giám sát dòng tiền hoa hồng dự kiến."
        badgeLabel="Báo Cáo Hiệu Suất"
        badgeColor="blue"
        actionsSlot={
          <div className="flex gap-2">
            <select
              value={selectedStaffId}
              onChange={(e) => setSelectedStaffId(e.target.value)}
              className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-800 dark:text-slate-200 text-xs px-3.5 py-2.5 rounded-xl font-bold outline-none uppercase tracking-wider cursor-pointer focus:border-[#0097A7] shadow-sm shrink-0"
            >
              <option value="all">Tổng hợp đội ngũ</option>
              {staffList.map(s => (
                <option key={s.id} value={s.id}>{s.name} ({s.id})</option>
              ))}
            </select>
          </div>
        }
      />

      {/* KPI Stats Top Grid (Inspired by the 3 elegant slots in Ảnh 7) */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        
        {/* KPI Card 1: TĂNG TRƯỞNG AUM */}
        <div id="metric-aum-growth" className="p-6 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800/80 rounded-3xl shadow-sm text-left flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <div className="space-y-1">
              <span className="text-slate-400 dark:text-slate-500 text-[10px] font-bold tracking-widest uppercase block">Tăng trưởng AUM trong kỳ</span>
              <div className="text-2xl font-black text-slate-900 dark:text-white font-mono mt-1">
                482.5B <span className="text-xs font-semibold text-slate-400">VND</span>
              </div>
            </div>
            <span className="text-xs font-mono font-black text-emerald-500 bg-emerald-500/10 px-2.5 py-1 rounded-lg">
              +12.4%
            </span>
          </div>
          {/* Visual Sparkline preview */}
          <div className="h-6 flex items-end gap-1 mt-6">
            <div className="h-1/5 w-full bg-slate-100 dark:bg-slate-800 rounded-sm" />
            <div className="h-2/5 w-full bg-slate-100 dark:bg-slate-800 rounded-sm" />
            <div className="h-1/5 w-full bg-slate-200 dark:bg-slate-800 rounded-sm" />
            <div className="h-3/5 w-full bg-slate-200 dark:bg-slate-700/80 rounded-sm" />
            <div className="h-4/5 w-full bg-[#0097A7]/50 rounded-sm" />
            <div className="h-full w-full bg-[#0097A7] rounded-sm" />
          </div>
        </div>

        {/* KPI Card 2: TỶ LỆ GIỮ CHÂN */}
        <div id="metric-retention" className="p-6 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800/80 rounded-3xl shadow-sm text-left flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <div className="space-y-1">
              <span className="text-slate-400 dark:text-slate-500 text-[10px] font-bold tracking-widest uppercase block">Tỷ lệ giữ chân khách hàng</span>
              <div className="text-2xl font-black text-slate-900 dark:text-white font-mono mt-1">
                98.2%
              </div>
            </div>
            <div className="text-emerald-500 bg-emerald-500/10 p-2 rounded-lg border border-emerald-500/15">
              <CheckCircle2 size={16} />
            </div>
          </div>
          <div className="mt-6 space-y-1.5">
            <p className="text-[10px] text-slate-404 dark:text-slate-550 font-semibold leading-relaxed">
              Vượt mục tiêu hợp chuẩn 2.4%. Duy trì mức độ hài lòng tuyệt đối trong phân khúc Private Office.
            </p>
          </div>
        </div>

        {/* KPI Card 3: DÒNG TIỀN MỚI */}
        <div id="metric-net-cashflow" className="p-6 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800/80 rounded-3xl shadow-sm text-left flex flex-col justify-between md:col-span-2 lg:col-span-1">
          <div className="flex items-center justify-between">
            <div className="space-y-1">
              <span className="text-slate-400 dark:text-slate-500 text-[10px] font-bold tracking-widest uppercase block">Dòng tiền ròng mới tháng này</span>
              <div className="text-2xl font-black text-slate-900 dark:text-white font-mono mt-1">
                +24.8B <span className="text-xs font-semibold text-slate-400">VND</span>
              </div>
            </div>
            <div className="text-[#0097A7] bg-[#0097A7]/10 p-2 rounded-lg border border-[#0097A7]/15">
              <Coins size={16} />
            </div>
          </div>
          <div className="mt-6 flex items-center justify-between">
            <p className="text-[10px] text-slate-500 font-semibold font-sans">
              +12 nhân sự mới đóng góp
            </p>
            {/* Tiny contact overlapping avatars */}
            <div className="flex -space-x-1.5 overflow-hidden">
              <div className="w-6 h-6 rounded-full bg-slate-200 dark:bg-slate-800 border-2 border-white dark:border-slate-900" />
              <div className="w-6 h-6 rounded-full bg-[#0097A7]/30 border-2 border-white dark:border-slate-900" />
              <div className="w-6 h-6 rounded-full bg-emerald-400/30 border-2 border-white dark:border-slate-900" />
            </div>
          </div>
        </div>
      </div>

      {/* Main interactive charts row (Ảnh 7 visual detail layout) */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left Spans 2: Composed Recharts for AUM & Commission */}
        <div className="lg:col-span-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800/80 rounded-3xl p-6 shadow-sm flex flex-col justify-between">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 mb-6">
            <div className="text-left">
              <h3 className="text-sm font-extrabold text-slate-900 dark:text-white tracking-widest uppercase">
                Tăng trưởng AUM theo nhân sự
              </h3>
              <p className="text-slate-400 text-xs mt-0.5 font-semibold">
                Dòng tiền tăng trưởng lũy kế định kỳ (Billion VND) vs tỷ lệ hoa hồng dự phòng.
              </p>
            </div>

            {/* In-chart Time Period selector */}
            <div className="flex border border-slate-200 dark:border-slate-800 p-0.5 bg-slate-50 dark:bg-slate-950 rounded-lg shrink-0 select-none">
              {(['30', '90', 'year'] as const).map((period) => (
                <button
                  key={period}
                  onClick={() => setTimePeriod(period)}
                  className={`px-3 py-1.5 text-[9px] font-bold rounded uppercase tracking-wider transition-all cursor-pointer ${
                    timePeriod === period
                      ? 'bg-slate-100 hover:bg-slate-200 dark:bg-slate-850 text-slate-900 dark:text-white shadow-xs'
                      : 'text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
                  }`}
                >
                  {period === '30' ? '30 ngày qua' : period === '90' ? '90 ngày qua' : 'Năm nay'}
                </button>
              ))}
            </div>
          </div>

          {/* Recharts responsive container */}
          <div className="h-80 w-full font-mono text-xs text-slate-400">
            <ResponsiveContainer width="100%" height="100%">
              <ComposedChart
                data={chartData}
                margin={{ top: 10, right: 10, bottom: 0, left: -20 }}
              >
                <defs>
                  <linearGradient id="aumColor" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#0097A7" stopOpacity={0.25}/>
                    <stop offset="95%" stopColor="#0097A7" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" className="dark:hidden" />
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" className="hidden dark:block" />
                
                <XAxis 
                  dataKey="month" 
                  stroke="#94a3b8" 
                  fontSize={10} 
                  fontWeight="bold" 
                  tickLine={false} 
                  axisLine={false}
                />
                <YAxis 
                  yAxisId="left"
                  stroke="#94a3b8" 
                  fontSize={10} 
                  fontWeight="bold" 
                  tickLine={false} 
                  axisLine={false}
                />
                <YAxis 
                  yAxisId="right"
                  orientation="right"
                  stroke="#10b981" 
                  fontSize={10} 
                  fontWeight="bold" 
                  tickLine={false} 
                  axisLine={false}
                />

                <Tooltip 
                  contentStyle={{ 
                    backgroundColor: '#0f172a',
                    border: '1px solid #1e293b', 
                    borderRadius: '12px',
                    color: '#f8fafc',
                    fontFamily: 'sans-serif',
                    fontSize: '11px',
                    fontWeight: 'normal'
                  }}
                />
                <Legend 
                  wrapperStyle={{ 
                    fontSize: '10px', 
                    fontFamily: 'sans-serif', 
                    fontWeight: 'bold',
                    paddingTop: '15px'
                  }} 
                />

                <Area 
                  yAxisId="left"
                  type="monotone" 
                  name="Tăng trưởng AUM (VND)" 
                  dataKey="aumGrowth" 
                  stroke="#0097A7" 
                  strokeWidth={2.5}
                  fillOpacity={1} 
                  fill="url(#aumColor)" 
                />
                <Line
                  yAxisId="left"
                  type="monotone"
                  name="Xu hướng hoàn thành KPI"
                  dataKey="aumGrowth"
                  stroke="#006064"
                  strokeWidth={1}
                  strokeDasharray="5 5"
                  dot={false}
                />
                <Bar 
                  yAxisId="right"
                  name="Hoa hồng tích hợp (M VND)" 
                  dataKey="commission" 
                  barSize={20} 
                  fill="#10b981" 
                  radius={[4, 4, 0, 0]} 
                />
              </ComposedChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Right Spans 1: Current Month Commissions & Action targets (Ảnh 7 visual) */}
        <div className="lg:col-span-1 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800/80 rounded-3xl p-6 shadow-sm flex flex-col justify-between">
          <div className="space-y-4">
            <span className="text-slate-400 dark:text-slate-500 text-[10px] font-bold tracking-widest uppercase block text-left">Hoa hồng tháng này</span>
            
            <div className="text-left py-3 border-b border-slate-100 dark:border-slate-800">
              <strong className="text-3xl font-black text-slate-850 dark:text-white block font-mono">1.84B <span className="text-base font-semibold text-slate-400">VND</span></strong>
              <span className="text-[10px] font-bold text-slate-404 dark:text-slate-500 block uppercase tracking-wider mt-1">VND • Đã đối soát & phê duyệt</span>
            </div>

            <div className="space-y-3.5 text-xs text-left pt-2">
              <div className="flex justify-between font-bold">
                <span className="text-slate-400">Thựct tế giải ngân:</span>
                <span className="text-slate-805 dark:text-slate-200 font-mono">1.842.000.000 đ</span>
              </div>
              <div className="flex justify-between font-bold">
                <span className="text-slate-400">Dự kiến (Unrealized):</span>
                <span className="text-slate-805 dark:text-slate-200 font-mono">2.105.000.000 đ</span>
              </div>
              
              <div className="space-y-1.5 pt-2">
                <div className="flex justify-between font-bold text-[10px] text-slate-400 uppercase tracking-widest">
                  <span>Tỷ lệ hoàn thành mục tiêu</span>
                  <span className="text-[#0097A7]">{targetCompletedPct}%</span>
                </div>
                {/* Slim progress bar indicating completion progress */}
                <div className="w-full bg-slate-100 dark:bg-slate-850 h-2 rounded-full overflow-hidden border border-slate-100/60 dark:border-slate-800">
                  <div className="bg-[#0097A7] h-full" style={{ width: `${targetCompletedPct}%` }} />
                </div>
              </div>
            </div>
          </div>

          <button 
            onClick={() => alert('Đang kết xuất tệp kê khai thuế PDF...')}
            className="w-full mt-6 py-3 bg-[#0a0f1d] dark:bg-slate-950/60 hover:bg-[#0097A7] hover:text-white hover:border-transparent dark:hover:bg-[#0097A7] border border-slate-200 dark:border-slate-850 text-slate-400 dark:text-slate-400 font-black text-xs uppercase tracking-widest rounded-2xl transition-all cursor-pointer flex items-center justify-center gap-2"
          >
            <span>Xuất báo cáo thuế (PDF)</span>
            <Download size={14} />
          </button>
        </div>
      </div>

      {/* Grid: Bottom ranker card & Risk advice warnings */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Left: Top outstanding advisors (NHÂN SỰ XUẤT SẮC - Ảnh 7 Table) */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800/80 rounded-3xl p-6 shadow-sm text-left">
          <h3 className="text-sm font-extrabold text-slate-950 dark:text-white tracking-widest uppercase mb-4 border-b border-slate-100 dark:border-slate-800 pb-2 flex items-center gap-2">
            <Award size={16} className="text-amber-500" />
            <span>Nhân sự xuất sắc định kỳ</span>
          </h3>

          <div className="flow-root">
            <ul className="divide-y divide-slate-100 dark:divide-slate-850">
              {eliteStaff.map((member, index) => (
                <li key={member.id} className="py-4 flex items-center justify-between gap-4">
                  <div className="flex items-center gap-3.5 min-w-0">
                    {/* Rank indicator badge */}
                    <span className="w-6 h-6 rounded-full bg-amber-500/10 text-amber-600 dark:text-amber-500 border border-amber-500/15 font-black text-xs flex items-center justify-center shrink-0">
                      {index + 1}
                    </span>

                    <div className="w-9 h-9 rounded-xl bg-slate-100 dark:bg-slate-800 overflow-hidden shrink-0 flex items-center justify-center border border-slate-200 dark:border-slate-700">
                      <svg viewBox="0 0 100 100" className="w-full h-full text-slate-500 dark:text-slate-400">
                        <circle cx="50" cy="40" r="22" fill="#1e293b" />
                        <path d="M15 90 C 20 62, 80 62, 85 90 Z" fill="#334155" />
                      </svg>
                    </div>

                    <div className="text-left min-w-0">
                      <strong className="text-slate-850 dark:text-slate-200 block text-xs tracking-tight">{member.name}</strong>
                      <span className="text-[10px] text-slate-400 uppercase tracking-wider font-bold block mt-0.5">{member.role}</span>
                    </div>
                  </div>

                  {/* Perf highlights */}
                  <div className="text-right shrink-0">
                    <strong className="block text-xs font-mono font-black text-slate-900 dark:text-white">{member.aumManaged}</strong>
                    <span className="text-[10px] text-emerald-500 font-bold font-mono block mt-0.5">{member.successRate} Coef.</span>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Right side: Security & Risk advisor Advice block (Ảnh 7 visual details) */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800/80 rounded-3xl p-6 shadow-sm flex flex-col justify-between text-left">
          <div className="space-y-4">
            <h3 className="text-sm font-extrabold text-slate-950 dark:text-white tracking-widest uppercase pb-2 border-b border-slate-100 dark:border-slate-800 flex items-center gap-2">
              <ShieldAlert size={16} className="text-rose-500" />
              <span>Phân tích rủi ro hệ thống</span>
            </h3>

            <p className="text-xs text-slate-505 dark:text-slate-400 font-medium leading-relaxed italic border-l-2 border-[#0097A7]/30 pl-3">
              &ldquo;Phát hiện sự sụt giảm nhẹ trong tính thanh khoản lưu kho tại 02 tài khoản Portfolio (AUM &gt; 50B). Đã xuất thông báo cụ thể đề xuất RM Lê Minh Hoàng và RM Nguyễn Thu Thảo chủ động kiểm tra trạng thái duy trì trước kỳ báo cáo thuế cuối năm.&rdquo;
            </p>
          </div>

          <div className="mt-6 pt-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
            <div className="text-left">
              <span className="text-[9px] text-slate-400 uppercase font-black tracking-widest block">Chỉ số rủi ro hệ thống</span>
              <strong className="text-emerald-500 block text-sm tracking-widest font-black uppercase mt-0.5">Thấp</strong>
            </div>

            {/* Slider bar visual indicating low risk */}
            <div className="w-32 h-1.5 bg-gradient-to-r from-emerald-500 via-amber-400 to-rose-600 rounded-full relative">
              <div className="w-3 h-3 rounded-full bg-slate-900 dark:bg-white absolute -top-[3px] left-[15%] shadow border border-emerald-500" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
