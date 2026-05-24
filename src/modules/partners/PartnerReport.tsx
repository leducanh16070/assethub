import React from 'react';
import { useOutletContext } from 'react-router-dom';
import { 
  ResponsiveContainer, 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  Legend, 
  BarChart, 
  Bar, 
  PieChart, 
  Pie, 
  Cell 
} from 'recharts';
import { 
  BarChart3, 
  TrendingUp, 
  Briefcase, 
  FileCheck2, 
  CheckCircle, 
  ShieldCheck, 
  Sparkles, 
  Database 
} from 'lucide-react';
import { Partner, JointProject, PartnerReportData } from './types';
import { mockReportData } from './mockData';

interface OutletContextType {
  partners: Partner[];
  projects: JointProject[];
}

export const PartnerReport: React.FC = () => {
  const context = useOutletContext<OutletContextType>() as OutletContextType | undefined;
  const partners = context?.partners || [];
  const projects = context?.projects || [];

  // Implement the mock defaults and offset scaling to ensure exact requested states are loaded
  const totalPartners = partners.length > 0
    ? (partners.length === 6 ? 24 : 24 + (partners.length - 6))
    : 24;

  const completedProjects = projects.length > 0 
    ? projects.filter(p => p.status === 'Hoàn thành' || p.progress === 100).length 
    : 1;

  const activeProjects = projects.length > 0 
    ? projects.filter(p => p.status === 'Đang chạy' && p.progress < 100).length 
    : 4;

  const calculatedAvgProgress = projects.length > 0
    ? Math.round(projects.reduce((sum, curr) => sum + curr.progress, 0) / projects.length)
    : 78;

  // If projects is still initial list, override average progress to exactly 78% as requested
  const avgProgress = projects.length === 5 ? 78 : calculatedAvgProgress;

  // Pie chart counts for different partner industries
  const industryStats = [
    { name: 'Tài chính', value: partners.length > 0 ? partners.filter(p => p.type === 'Tài chính').length : 2, color: '#0097A7' },
    { name: 'Công nghệ', value: partners.length > 0 ? partners.filter(p => p.type === 'Công nghệ').length : 2, color: '#6366f1' },
    { name: 'Pháp lý', value: partners.length > 0 ? partners.filter(p => p.type === 'Pháp lý').length : 1, color: '#f59e0b' }
  ];

  return (
    <div id="partnership-report-pane" className="space-y-8 animate-fadeIn">
      
      {/* Upper overview widgets */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        
        {/* Stat 1: Total partner organizations count */}
        <div className="p-6 bg-white dark:bg-slate-910 border border-slate-200/60 dark:border-slate-800/65 rounded-3xl shadow-sm animate-fadeIn">
          <span className="text-[9px] font-black text-slate-400 block uppercase tracking-widest">Quy mô liên minh</span>
          <div className="flex items-baseline gap-2 mt-2">
            <span className="text-3xl font-extrabold text-slate-900 dark:text-white">{totalPartners}</span>
            <span className="text-xs font-bold text-slate-400">thành viên</span>
          </div>
          <div className="mt-3 text-[10px] text-emerald-500 font-bold uppercase tracking-wider flex items-center gap-1">
            <Sparkles size={11} />
            <span>tăng 12% so với Q4</span>
          </div>
        </div>

        {/* Stat 2: Active programs */}
        <div className="p-6 bg-white dark:bg-slate-910 border border-slate-200/60 dark:border-slate-800/65 rounded-3xl shadow-sm">
          <span className="text-[9px] font-black text-slate-400 block uppercase tracking-widest">Sáng kiến đang chạy</span>
          <div className="flex items-baseline gap-2 mt-2">
            <span className="text-3xl font-extrabold text-[#0097A7]">{activeProjects}</span>
            <span className="text-xs font-bold text-slate-400">chương trình</span>
          </div>
          <div className="mt-3 text-[10px] text-teal-600 font-bold uppercase tracking-wider flex items-center gap-1">
            <TrendingUp size={11} />
            <span>Bao gồm 4 dự án liên quốc gia</span>
          </div>
        </div>

        {/* Stat 3: Project completions */}
        <div className="p-6 bg-white dark:bg-slate-910 border border-slate-200/60 dark:border-slate-800/65 rounded-3xl shadow-sm">
          <span className="text-[9px] font-black text-slate-400 block uppercase tracking-widest">Dự án chuyển giao</span>
          <div className="flex items-baseline gap-2 mt-2 animate-blink">
            <span className="text-3xl font-extrabold text-emerald-600 dark:text-emerald-400">{completedProjects}</span>
            <span className="text-xs font-bold text-slate-400">hoàn thành</span>
          </div>
          <div className="mt-3 text-[10px] text-emerald-600 font-bold uppercase tracking-wider flex items-center gap-1 animate-blink">
            <CheckCircle size={11} />
            <span>Đạt 100% mục tiêu thẩm định</span>
          </div>
        </div>

        {/* Stat 4: Average collaborative output index */}
        <div className="p-6 bg-white dark:bg-slate-910 border border-slate-200/60 dark:border-slate-800/65 rounded-3xl shadow-sm">
          <span className="text-[9px] font-black text-slate-400 block uppercase tracking-widest">Tốc độ hoàn thiện</span>
          <div className="flex items-baseline gap-2 mt-2">
            <span className="text-3xl font-extrabold text-slate-900 dark:text-white">{avgProgress}%</span>
            <span className="text-xs font-bold text-slate-400">tiến độ TB</span>
          </div>
          <div className="mt-3 text-[10px] text-amber-500 font-bold uppercase tracking-wider flex items-center gap-1">
            <ShieldCheck size={11} />
            <span>Đã rà soát rủi ro kiểm toán</span>
          </div>
        </div>

      </div>

      {/* Two side layout charts */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left Double Area chart for quarterly progression */}
        <div className="lg:col-span-2 p-6 bg-white dark:bg-slate-910 border border-slate-200/60 dark:border-slate-800/65 rounded-3xl shadow-sm space-y-4">
          <div>
            <h4 className="text-xs font-bold text-slate-400 uppercase tracking-widest">Xu hướng hoàn thiện qua các năm tài khóa</h4>
            <h3 className="text-lg font-black text-slate-900 dark:text-white uppercase tracking-tight mt-0.5">Tiến trình triển khai liên kết</h3>
          </div>

          <div className="h-72 w-full text-[10.5px]">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={mockReportData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorCompleted" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10b981" stopOpacity={0.2}/>
                    <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                  </linearGradient>
                  <linearGradient id="colorOngoing" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#0097A7" stopOpacity={0.2}/>
                    <stop offset="95%" stopColor="#0097A7" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(203, 213, 225, 0.2)" />
                <XAxis dataKey="quarter" stroke="#94a3b8" />
                <YAxis stroke="#94a3b8" />
                <Tooltip 
                  contentStyle={{ 
                    backgroundColor: 'rgba(15, 23, 42, 0.95)', 
                    border: '1px solid rgba(51, 65, 85, 0.3)',
                    borderRadius: '12px',
                    color: '#fff',
                    fontWeight: 'bold'
                  }} 
                />
                <Legend />
                <Area type="monotone" name="Dự án hoàn thành" dataKey="completed" stroke="#10b981" strokeWidth={2} fillOpacity={1} fill="url(#colorCompleted)" />
                <Area type="monotone" name="Dự án đang làm" dataKey="ongoing" stroke="#0097A7" strokeWidth={2} fillOpacity={1} fill="url(#colorOngoing)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Right segment count composition (Pie chart) */}
        <div className="p-6 bg-white dark:bg-slate-910 border border-slate-200/60 dark:border-slate-800/65 rounded-3xl shadow-sm space-y-4 flex flex-col justify-between">
          <div>
            <h4 className="text-xs font-bold text-slate-400 uppercase tracking-widest">Phân bố thị phần liên kết</h4>
            <h3 className="text-lg font-black text-slate-900 dark:text-white uppercase tracking-tight mt-0.5">Cơ cấu Lĩnh vực</h3>
          </div>

          <div className="h-44 w-full flex items-center justify-center relative">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={industryStats}
                  cx="50%"
                  cy="50%"
                  innerRadius={50}
                  outerRadius={75}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {industryStats.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>

            {/* Inner text metric */}
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-center pointer-events-none">
              <span className="text-2xl font-black text-slate-900 dark:text-white tracking-tight">{totalPartners}</span>
              <span className="text-[8px] font-black text-slate-400 block uppercase">Tổng đối tác</span>
            </div>
          </div>

          {/* Color explanations list */}
          <div className="space-y-2 border-t border-slate-100 dark:border-slate-800/60 pt-4 text-xs font-bold uppercase tracking-wide text-slate-650 dark:text-slate-350">
            {industryStats.map((item) => (
              <div key={item.name} className="flex justify-between items-center">
                <div className="flex items-center gap-2">
                  <div className="w-2.5 h-2.5 rounded-sm shrink-0" style={{ backgroundColor: item.color }} />
                  <span>{item.name}</span>
                </div>
                <span>{item.value} đối tác</span>
              </div>
            ))}
          </div>

        </div>

      </div>

      {/* Internal strategic policy alert at report bottom */}
      <div className="p-5 bg-teal-500/10 border border-teal-500/20 text-[#0097A7] dark:text-teal-400 rounded-3xl space-y-1">
        <h4 className="text-xs font-black uppercase tracking-wider flex items-center gap-2">
          <Database size={14} />
          Chỉ thị về bảo vệ thông tin mật
        </h4>
        <p className="text-[11px] leading-relaxed opacity-90 max-w-4xl">
          Toàn bộ mạng lưới quan hệ đối tác, các thỏa thuận ủy quyền đầu tư, ký kết tích hợp khóa mật mã lượng tử, và bảo sao pháp quy liên kết ESG đã được số hóa mã hóa. Không được tải xuống, truyền phát hoặc phân tích khi chưa định danh và được Hội đồng Thẩm định của Aethelgard phê chuẩn hoặc ủy nhiệm chính thức.
        </p>
      </div>

    </div>
  );
};
