import React, { useState, useMemo } from 'react';
import { StickyBar } from '../../components/StickyBar';
import { 
  ResponsiveContainer, 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  BarChart, 
  Bar 
} from 'recharts';
import { 
  Award, 
  TrendingUp, 
  CheckCircle2, 
  AlertTriangle, 
  ArrowUpRight, 
  Activity, 
  Download, 
  ShieldAlert, 
  Coins, 
  Percent, 
  Calendar,
  Filter
} from 'lucide-react';

export const StaffPerformance: React.FC = () => {
  const [timePeriod, setTimePeriod] = useState<'30' | '90' | 'year'>('30');
  const [selectedDept, setSelectedDept] = useState<'all' | 'wealth' | 'family'>('all');
  const [selectedStaff, setSelectedStaff] = useState('all');

  // Interactive dummy data for filters
  const mockMembers = [
    { name: 'Lê Minh Hoàng', id: 'staff-1', dept: 'wealth', sales: 142800000000, commission: 1142400000, performance: 118, rank: 'Senior Associate' },
    { name: 'Nguyễn Thu Thảo', id: 'staff-2', dept: 'wealth', sales: 108400000000, commission: 867200000, performance: 114, rank: 'Lead RM' },
    { name: 'Phan Văn Đức', id: 'staff-3', dept: 'family', sales: 95000000000, commission: 760000000, performance: 102, rank: 'Senior Advisor' },
    { name: 'Trần Mỹ Linh', id: 'staff-4', dept: 'wealth', sales: 82000000000, commission: 656000000, performance: 95, rank: 'RM Specialist' },
    { name: 'Phạm Anh Đức', id: 'staff-5', dept: 'family', sales: 54000000000, commission: 432000000, performance: 88, rank: 'Consultant' }
  ];

  const filteredMembers = useMemo(() => {
    return mockMembers.filter(member => {
      const deptMatch = selectedDept === 'all' || member.dept === selectedDept;
      const staffMatch = selectedStaff === 'all' || member.id === selectedStaff;
      return deptMatch && staffMatch;
    });
  }, [selectedDept, selectedStaff]);

  // Chart data based on selected timePeriod
  const chartData = useMemo(() => {
    if (timePeriod === '30') {
      return [
        { date: '01 Oct', val: 120 },
        { date: '07 Oct', val: 240 },
        { date: '14 Oct', val: 380 },
        { date: '21 Oct', val: 450 },
        { date: '28 Oct', val: 482.5 }
      ];
    } else if (timePeriod === '90') {
      return [
        { date: 'Aug', val: 310 },
        { date: 'Sep', val: 420 },
        { date: 'Oct', val: 482.5 }
      ];
    } else {
      return [
        { date: 'Q1', val: 220 },
        { date: 'Q2', val: 340 },
        { date: 'Q3', val: 412 },
        { date: 'Q4', val: 482.5 }
      ];
    }
  }, [timePeriod]);

  return (
    <div className="space-y-6">
      <StickyBar
        title="Hiệu suất & Hoa hồng"
        subtitle="Quản lý hiệu suất, ghi nhận đóng góp AUM và chi trả hoa hồng định kỳ toàn hệ thống."
        badgeLabel="BÁO CÁO ĐỊNH KỲ"
        badgeColor="emerald"
        actionsSlot={
          <div className="flex gap-2">
            <button className="flex items-center gap-1 bg-[#0097A7] text-white text-xs font-bold px-3 py-2 rounded-xl uppercase hover:bg-[#00838F] cursor-pointer">
              <Download size={14} /> Xuất PDF
            </button>
          </div>
        }
        filtersSlot={
          <div className="flex items-center gap-3 flex-wrap">
            <span className="text-[10px] font-bold text-slate-400 dark:text-slate-550 uppercase flex items-center gap-1 leading-none">
              <Filter size={11} /> Phòng ban:
            </span>
            <select
              value={selectedDept}
              onChange={(e: any) => setSelectedDept(e.target.value)}
              className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-200 text-[11px] px-3 py-1.5 rounded-lg font-semibold outline-none focus:border-[#0097A7] cursor-pointer"
            >
              <option value="all">Tất cả Phòng Ban</option>
              <option value="wealth">Private Wealth Management</option>
              <option value="family">Family Office Advisory</option>
            </select>

            <span className="text-[10px] font-bold text-slate-400 dark:text-slate-550 uppercase flex items-center gap-1 leading-none ml-2">
              Chuyên viên:
            </span>
            <select
              value={selectedStaff}
              onChange={(e: any) => setSelectedStaff(e.target.value)}
              className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-200 text-[11px] px-3 py-1.5 rounded-lg font-semibold outline-none focus:border-[#0097A7] cursor-pointer"
            >
              <option value="all">Tất cả Chuyên Viên</option>
              {mockMembers.map(m => (
                <option key={m.id} value={m.id}>{m.name}</option>
              ))}
            </select>
          </div>
        }
      />

      {/* KPI Cards section (Ảnh 7 upper row) */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        
        {/* Card 1: TĂNG TRƯỞNG AUM */}
        <div className="p-6 bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800/80 rounded-3xl flex flex-col justify-between shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-bold tracking-widest text-slate-400 dark:text-slate-500 uppercase">
              Tăng trưởng AUM
            </span>
            <span className="text-emerald-500 dark:text-emerald-400 text-xs font-black bg-emerald-500/10 px-2 py-0.5 rounded-md">
              +12.4%
            </span>
          </div>
          <div className="my-4">
            <span className="text-3xl md:text-4xl font-extrabold tracking-tight text-slate-900 dark:text-white">
              482.5B
            </span>
            <span className="text-slate-405 text-xs block mt-1">
              VND • Tổng tài sản quản lý
            </span>
          </div>
          {/* Decorative mini bar graphs */}
          <div className="flex items-end gap-1.5 h-8 mt-1">
            <span className="w-full bg-slate-200 dark:bg-slate-800 h-[20%] rounded-md" />
            <span className="w-full bg-slate-200 dark:bg-slate-800 h-[40%] rounded-md" />
            <span className="w-full bg-slate-200 dark:bg-slate-800 h-[30%] rounded-md" />
            <span className="w-full bg-slate-200 dark:bg-slate-800 h-[65%] rounded-md" />
            <span className="w-full bg-slate-950 dark:bg-[#0097A7] h-[100%] rounded-md" />
          </div>
        </div>

        {/* Card 2: TỶ LỆ GIỮ CHÂN */}
        <div className="p-6 bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800/80 rounded-3xl flex flex-col justify-between shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-bold tracking-widest text-slate-400 dark:text-slate-500 uppercase">
              Tỷ lệ giữ chân
            </span>
            <span className="text-slate-400 dark:text-slate-500">
              <CheckCircle2 size={16} className="text-teal-500" />
            </span>
          </div>
          <div className="my-4">
            <span className="text-3xl md:text-4xl font-extrabold tracking-tight text-slate-900 dark:text-white">
              98.2%
            </span>
            <span className="text-slate-405 text-xs block mt-1">
              Khách hàng HNW & UHNW
            </span>
          </div>
          <div className="border-t border-slate-100 dark:border-slate-800 pt-3.5 mt-2">
            <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed">
              Vượt mục tiêu quý 2.4%. Duy trì mức độ hài lòng tuyệt đối trong phân khúc Private Office.
            </p>
          </div>
        </div>

        {/* Card 3: DÒNG TIỀN MỚI */}
        <div className="p-6 bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800/80 rounded-3xl flex flex-col justify-between shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-bold tracking-widest text-slate-400 dark:text-slate-500 uppercase">
              Dòng tiền mới
            </span>
            <div className="flex gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-[#0097A7]" />
              <span className="w-1.5 h-1.5 rounded-full bg-slate-300 dark:bg-slate-700" />
            </div>
          </div>
          <div className="my-4 text-left">
            <span className="text-3xl md:text-4xl font-extrabold tracking-tight text-slate-900 dark:text-white">
              +24.8B
            </span>
            <span className="text-slate-405 text-xs block mt-1">
              VND • Dòng tiền ròng tháng này
            </span>
          </div>
          <div className="flex items-center gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
            <div className="flex -space-x-2">
              <div className="w-6 h-6 rounded-full bg-[#0097A7] text-[9px] text-white flex items-center justify-center font-bold font-mono">LH</div>
              <div className="w-6 h-6 rounded-full bg-emerald-500 text-[9px] text-white flex items-center justify-center font-bold font-mono font-sans">TT</div>
              <div className="w-6 h-6 rounded-full bg-blue-500 text-[9px] text-white flex items-center justify-center font-bold font-mono uppercase">PD</div>
            </div>
            <span className="text-[11px] text-slate-500 dark:text-slate-400 font-bold">
              +12 nhân sự mới đóng góp
            </span>
          </div>
        </div>
      </div>

      {/* Middle Section: Chart and Commission sidebar */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* AUM Growth Chart (Spans 2 columns) */}
        <div className="lg:col-span-2 p-6 bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800/80 rounded-3xl shadow-sm text-left">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
            <h3 className="text-sm font-extrabold tracking-widest uppercase text-slate-800 dark:text-white">
              Tăng trưởng AUM theo nhân sự
            </h3>
            <div className="flex items-center p-0.5 bg-slate-100 dark:bg-slate-800 rounded-lg">
              {(['30', '90', 'year'] as const).map(p => (
                <button
                  key={p}
                  onClick={() => setTimePeriod(p)}
                  className={`px-3 py-1.5 rounded-md text-[10px] font-bold tracking-wider uppercase transition-all cursor-pointer ${
                    timePeriod === p
                      ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-sm'
                      : 'text-slate-400 dark:text-slate-500 hover:text-slate-700 dark:hover:text-slate-300'
                  }`}
                >
                  {p === '30' ? '30 ngày qua' : p === '90' ? '90 ngày qua' : 'Năm nay'}
                </button>
              ))}
            </div>
          </div>

          <div className="h-68 w-full mt-4">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorAumCurve" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#0097A7" stopOpacity={0.25}/>
                    <stop offset="95%" stopColor="#0097A7" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <XAxis 
                  dataKey="date" 
                  tick={{ fontSize: 10, fontWeight: '700' }} 
                  stroke="#94a3b8" 
                  axisLine={false} 
                  tickLine={false} 
                />
                <YAxis 
                  tick={{ fontSize: 10, fontWeight: '700' }} 
                  stroke="#94a3b8" 
                  axisLine={false} 
                  tickLine={false} 
                  tickFormatter={(val) => `${val}B`}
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
                  formatter={(value) => [`${value}B đ`, 'AUM Quản lý']}
                />
                <Area 
                  type="monotone" 
                  dataKey="val" 
                  stroke="#0097A7" 
                  strokeWidth={2.5} 
                  fillOpacity={1} 
                  fill="url(#colorAumCurve)" 
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Right sidebar: Commission Details */}
        <div className="lg:col-span-1 flex flex-col justify-between p-6 bg-slate-950 text-white rounded-3xl shadow-lg border border-slate-900 relative overflow-hidden">
          {/* Subtle geometric pattern overlay */}
          <div className="absolute top-0 right-0 w-32 h-32 bg-teal-500/5 rounded-full blur-2xl pointer-events-none" />
          
          <div className="text-left space-y-1">
            <h4 className="text-[10px] font-extrabold tracking-widest text-[#0097A7] uppercase font-mono">
              Hoa hồng tháng này
            </h4>
            <div className="mt-2">
              <span className="text-4xl font-black tracking-tight">1.84B</span>
              <p className="text-[11px] text-slate-400 mt-1 uppercase font-semibold">
                VND • Đã đối soát & phê duyệt
              </p>
            </div>
          </div>

          <div className="my-6 border-t border-b border-slate-800/80 py-4 space-y-3.5 text-left text-xs font-semibold">
            <div className="flex items-center justify-between">
              <span className="text-slate-400">Thực nhận</span>
              <span className="font-mono text-slate-100">1.842.000.000</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-slate-400">Dự kiến (Unrealized)</span>
              <span className="font-mono text-slate-100">2.105.000.000</span>
            </div>
            
            <div className="space-y-1.5 pt-2">
              <div className="flex justify-between text-[11px]">
                <span className="text-slate-400 font-bold uppercase tracking-wider">Tỷ lệ hoàn thành</span>
                <span className="text-[#0097A7] font-black">87%</span>
              </div>
              <div className="w-full bg-slate-800 h-1.5 rounded-full overflow-hidden">
                <div className="bg-[#0097A7] h-full rounded-full" style={{ width: '87%' }} />
              </div>
            </div>
          </div>

          <button className="w-full flex items-center justify-center gap-2 bg-[#0097A7] hover:bg-[#00838F] text-white py-3.5 rounded-xl text-xs font-black uppercase tracking-widest transition-all cursor-pointer">
            <Download size={14} />
            Xuất báo cáo thuế (PDF)
          </button>
        </div>
      </div>

      {/* Bottom Section: Table of Outstandings & Analytics */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Outstanding Personnel list */}
        <div className="lg:col-span-2 p-6 bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800/80 rounded-3xl shadow-sm text-left">
          <h3 className="text-xs font-extrabold tracking-widest text-[#0097A7] dark:text-teal-400 uppercase mb-4">
            Nhân sự xuất sắc
          </h3>
          
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-100 dark:border-slate-800 text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider">
                  <th className="pb-3">Thành viên</th>
                  <th className="pb-3">Cấp bậc</th>
                  <th className="pb-3 text-right">AUM Đang quản lý</th>
                  <th className="pb-3 text-right">Tăng trưởng</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800/50">
                {filteredMembers.map((member) => (
                  <tr key={member.name} className="hover:bg-slate-50 dark:hover:bg-slate-800/20 transition-colors uppercase font-bold text-[11px] tracking-wide">
                    <td className="py-3.5 flex items-center gap-3">
                      <div className="w-7 h-7 rounded-full bg-slate-100 dark:bg-slate-800 text-[9px] flex items-center justify-center text-slate-600 dark:text-slate-300">
                        {member.name.split(' ').slice(-1)[0][0]}
                      </div>
                      <span className="text-slate-800 dark:text-slate-200">{member.name}</span>
                    </td>
                    <td className="py-3.5 text-slate-500 dark:text-slate-400">
                      {member.rank}
                    </td>
                    <td className="py-3.5 text-right font-mono text-slate-800 dark:text-slate-100">
                      {(member.sales / 1e9).toFixed(1)}B VND
                    </td>
                    <td className="py-3.5 text-right text-emerald-500 font-mono">
                      +{member.performance - 100}%
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Systemic Risk Analysis and Recent actions */}
        <div className="lg:col-span-1 space-y-6 text-left">
          {/* Risk Card */}
          <div className="p-6 bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800/80 rounded-3xl shadow-sm space-y-4">
            <div className="flex items-center gap-2 text-rose-500 dark:text-rose-400 font-black text-xs uppercase tracking-wider">
              <ShieldAlert size={16} />
              Phân tích rủi ro
            </div>
            <p className="text-xs text-slate-550 dark:text-slate-400 leading-relaxed italic">
              &quot;Phát hiện sự sụt giảm dòng tiền tại 02 tài khoản Portfolio mức độ cao (AUM &gt; 50B). Đề xuất RM Lê Minh Hoàng kiểm tra trạng thái duy trì trước kỳ báo cáo cuối năm.&quot;
            </p>
            <div className="border-t border-slate-100 dark:border-slate-800 pt-3 flex items-center justify-between text-[11px] font-bold">
              <span className="text-slate-400 uppercase tracking-wide">Chỉ số rủi ro hệ thống</span>
              <span className="text-emerald-500 font-extrabold uppercase">Thấp</span>
            </div>
            {/* Slide guide visual */}
            <div className="w-full bg-slate-100 dark:bg-slate-800 h-1 rounded-full relative mt-1">
              <div className="absolute left-[15%] w-2 h-2 rounded-full bg-emerald-500 -top-0.5" />
            </div>
          </div>

          {/* Large Transactions block */}
          <div className="p-6 bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800/80 rounded-3xl shadow-sm">
            <h3 className="text-xs font-extrabold tracking-widest text-slate-800 dark:text-white uppercase mb-4">
              Giao dịch lớn gần đây
            </h3>
            <div className="space-y-4">
              <div className="flex items-start gap-3">
                <span className="w-2 h-2 rounded-full bg-[#0097A7] mt-1.5" />
                <div className="space-y-0.5 text-xs">
                  <span className="font-extrabold block text-slate-800 dark:text-slate-200">+5.2B VND Deposit</span>
                  <span className="text-[10px] text-slate-400 dark:text-slate-500">Khách hàng: Private Wealth #082</span>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <span className="w-2 h-2 rounded-full bg-emerald-500 mt-1.5" />
                <div className="space-y-0.5 text-xs">
                  <span className="font-extrabold block text-slate-800 dark:text-slate-200">2.1B VND Dividend</span>
                  <span className="text-[10px] text-slate-400 dark:text-slate-500">Quỹ đầu tư V-Elite Group</span>
                </div>
              </div>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
};
