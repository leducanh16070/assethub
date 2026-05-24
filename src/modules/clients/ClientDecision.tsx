import React from 'react';
import { useParams } from 'react-router-dom';
import { 
  Network, 
  Shield, 
  User, 
  Cpu, 
  CheckCircle, 
  Award, 
  FileText, 
  Activity,
  UserCheck,
  Scale,
  BrainCircuit,
  Zap
} from 'lucide-react';
import { mockClients } from '../../mock/clientData';

export const ClientDecision: React.FC = () => {
  const { id } = useParams<{ id: string }>();

  // Find info, fallback
  const client = mockClients.find(c => c.id === id) || mockClients[0];

  // Map authority names for diagram representation
  const vetoMaker = client.decisionMakers.find(m => m.authority === 'Veto Power');
  const executors = client.decisionMakers.filter(m => m.authority === 'Executor');
  const reviewers = client.decisionMakers.filter(m => m.authority === 'Reviewer');

  return (
    <div className="space-y-6 text-left">
      {/* 1. Main Grid: Entity Profile vs Sơ đồ Ma trận quyền lực */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* LEFT COLUMN: Hồ Sơ Thực Thể & Coat of arms */}
        <div className="lg:col-span-1 p-6 md:p-8 rounded-3xl bg-white dark:bg-slate-950 border border-slate-200/80 dark:border-slate-800/80 shadow-sm transition-colors duration-250 flex flex-col justify-between space-y-6">
          <div className="space-y-5">
            <div className="border-b border-slate-100 dark:border-slate-900 pb-3">
              <h3 className="text-xs font-black tracking-widest text-slate-400 dark:text-slate-500 uppercase">
                Hồ sơ thực thể
              </h3>
            </div>

            {/* Entity metadata */}
            <div className="space-y-3.5 text-xs">
              <div className="flex justify-between items-center py-1.5 border-b border-slate-50 dark:border-slate-900">
                <span className="text-slate-400 font-medium">Tên khách hàng</span>
                <span className="font-bold text-slate-900 dark:text-white max-w-[160px] text-right truncate">{client.name}</span>
              </div>
              <div className="flex justify-between items-center py-1.5 border-b border-slate-50 dark:border-slate-900">
                <span className="text-slate-400 font-medium">Loại hình</span>
                <span className="font-bold text-slate-950 dark:text-white">
                  {client.segment === 'FAMILY OFFICE' ? 'Family Office' : 'Tổ chức Tư nhân'}
                </span>
              </div>
              <div className="flex justify-between items-center py-1.5 border-b border-slate-50 dark:border-slate-900">
                <span className="text-slate-400 font-medium">Thẩm quyền</span>
                <span className="font-bold text-slate-950 dark:text-white">Toàn cầu (Global)</span>
              </div>
              <div className="flex justify-between items-center py-1.5 border-b border-slate-50 dark:border-slate-900">
                <span className="text-slate-400 font-medium">Trạng thái</span>
                <div className="flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                  <span className="font-bold text-slate-950 dark:text-white">Đang hoạt động</span>
                </div>
              </div>
            </div>

            {/* Stylized vector family shield/crest as seen in image 18 */}
            <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-900/40 border border-slate-200/50 dark:border-slate-900 flex items-center justify-center min-h-[140px]">
              <svg viewBox="0 0 100 100" className="w-20 h-20 text-slate-350 dark:text-slate-650">
                <rect width="100" height="100" fill="transparent" />
                {/* Traditional crest representation outline */}
                <path d="M50 15 C 50 15, 80 15, 80 45 C 80 75, 50 90, 50 90 C 50 90, 20 75, 20 45 C 20 15, 50 15, 50 15 Z" fill="none" stroke="currentColor" strokeWidth="2.5" />
                <path d="M50 15 L 50 90" stroke="currentColor" strokeWidth="1.5" strokeDasharray="2 2" />
                <path d="M20 45 L 80 45" stroke="currentColor" strokeWidth="1.5" strokeDasharray="2 2" />
                {/* Inner emblem */}
                <circle cx="50" cy="45" r="10" fill="none" stroke="currentColor" strokeWidth="2" />
                <path d="M46 45 L 54 45 M 50 41 L 50 49" stroke="currentColor" strokeWidth="2" />
                {/* Crown decoration top */}
                <path d="M40 10 L 45 15 L 50 10 L 55 15 L 60 10 L 58 17 L 42 17 Z" fill="currentColor" />
              </svg>
            </div>
          </div>

          {/* Strategic Goals quotes */}
          <div className="p-4 rounded-xl bg-slate-950 text-white border border-slate-800/40 text-[11px] leading-relaxed relative">
            <span className="absolute -top-3 left-4 bg-[#0097A7] text-[8px] font-black tracking-widest px-2 py-0.5 rounded-md text-white uppercase select-none">
              Mục tiêu chiến lược
            </span>
            <p className="italic font-medium pt-1 text-slate-300">
              &ldquo;{client.strategicGoals}&rdquo;
            </p>
          </div>
        </div>

        {/* RIGHT COLUMN: Interactive diagram box of hierarchy */}
        <div className="lg:col-span-2 p-6 md:p-8 rounded-3xl bg-white dark:bg-slate-950 border border-slate-200/80 dark:border-slate-800/80 shadow-sm transition-colors duration-250 flex flex-col justify-between space-y-6">
          <div className="border-b border-slate-100 dark:border-slate-900 pb-3">
            <h3 className="text-xs font-black tracking-widest text-slate-400 dark:text-slate-500 uppercase">
              Sơ đồ ma trận quyền lực
            </h3>
          </div>

          {/* Visual vector network graph reproducing Image 18 layout */}
          <div className="flex flex-col items-center justify-center p-4 space-y-6 min-h-[300px]">
            {/* 1. Peak Head (Veto Power) */}
            {vetoMaker && (
              <div className="flex flex-col items-center">
                <div className="relative group p-4 rounded-2xl bg-white dark:bg-slate-900 border-2 border-[#0097A7] text-center min-w-[200px] shadow-sm">
                  {/* Small avatar block */}
                  <div className="w-10 h-10 rounded-full bg-slate-950 border border-slate-800 mx-auto overflow-hidden flex items-center justify-center mb-2">
                    <svg viewBox="0 0 100 100" className="w-full h-full text-slate-500">
                      <rect width="100" height="100" fill="#0f172a" />
                      <circle cx="50" cy="40" r="18" fill="#334155" />
                      <path d="M20 95 C 25 70, 75 70, 80 95 Z" fill="#475569" />
                    </svg>
                  </div>
                  <h4 className="text-xs font-black text-slate-900 dark:text-white leading-tight">
                    {vetoMaker.name}
                  </h4>
                  <p className="text-[10px] text-slate-400 dark:text-slate-500 font-semibold">{vetoMaker.role}</p>
                  
                  <span className="absolute -bottom-2.5 left-1/2 -translate-x-1/2 bg-slate-950 dark:bg-slate-800 text-white text-[8px] font-black tracking-wider uppercase px-2 py-0.5 rounded border border-slate-750 font-mono">
                    VETO POWER (Người phủ quyết)
                  </span>
                </div>
              </div>
            )}

            {/* Vertical pipe */}
            <div className="w-0.5 h-6 bg-slate-250 dark:bg-slate-850" />

            {/* 2. Middle executors row */}
            <div className="flex flex-wrap items-center justify-center gap-6 w-full">
              {executors.length === 0 ? (
                <div className="text-[10px] text-slate-400 italic">Tự điều công quản</div>
              ) : (
                executors.map((exec, index) => (
                  <div key={index} className="relative p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-900/60 border border-slate-205 dark:border-slate-800 text-center min-w-[170px] shadow-xs">
                    <div className="w-8 h-8 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center font-bold text-[10px] text-slate-500 dark:text-slate-400 mx-auto mb-2 border border-slate-200/40">
                      {exec.initials}
                    </div>
                    <h5 className="text-xs font-bold text-slate-900 dark:text-white leading-tight">{exec.name}</h5>
                    <p className="text-[9px] text-slate-400 dark:text-slate-500 font-semibold">{exec.role}</p>

                    <span className="absolute -bottom-2.5 left-1/2 -translate-x-1/2 bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400 text-[8px] font-black tracking-wider uppercase px-1.5 py-0.5 rounded font-mono">
                      EXECUTOR (Người điều hành)
                    </span>
                  </div>
                ))
              )}
            </div>

            {/* Vertical connector */}
            {reviewers.length > 0 && (
              <div className="w-0.5 h-6 bg-slate-250 dark:bg-slate-850" />
            )}

            {/* 3. Bottom reviewers list */}
            <div className="flex flex-wrap items-center justify-center gap-4 text-[10px]">
              {reviewers.map((rev, index) => (
                <div key={index} className="flex items-center gap-2 p-2 rounded-xl border border-slate-100 dark:border-slate-900 bg-slate-50/20 dark:bg-slate-900/10 hover:border-slate-200 transition-colors">
                  <span className="w-5 h-5 rounded-lg bg-teal-500/10 text-[#0097A7] dark:text-teal-400 flex items-center justify-center font-bold">
                    {rev.initials}
                  </span>
                  <div className="text-left leading-tight">
                    <h6 className="font-bold text-slate-900 dark:text-white">{rev.name}</h6>
                    <span className="text-[8px] text-slate-400 dark:text-slate-500 font-bold uppercase">{rev.role}</span>
                  </div>
                </div>
              ))}
              
              {/* Optional fixed static advisors standard in Image 18 */}
              <div className="flex items-center gap-2 p-2 rounded-xl border border-slate-100 dark:border-slate-905/40 bg-slate-50/20 dark:bg-slate-900/10">
                <span className="w-5 h-5 rounded-lg bg-blue-500/10 text-blue-500 flex items-center justify-center font-bold">⚖️</span>
                <div className="text-left leading-tight">
                  <h6 className="font-bold text-slate-900 dark:text-white">Ban Kiểm soát</h6>
                  <span className="text-[8px] text-slate-400 dark:text-slate-500 font-bold uppercase">REVIEWER</span>
                </div>
              </div>

              <div className="flex items-center gap-2 p-2 rounded-xl border border-slate-100 dark:border-slate-905/40 bg-slate-50/20 dark:bg-slate-900/10">
                <span className="w-5 h-5 rounded-lg bg-amber-500/10 text-amber-500 flex items-center justify-center font-bold">🏛️</span>
                <div className="text-left leading-tight">
                  <h6 className="font-bold text-slate-900 dark:text-white">Cố vấn Thuế</h6>
                  <span className="text-[8px] text-slate-400 dark:text-slate-500 font-bold uppercase">REVIEWER</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 2. Governing definitions explaining role powers */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {[
          {
            title: 'QUYỀN PHỦ QUYẾT (VETO)',
            icon: Shield,
            desc: 'Chủ sở hữu tối cao. Có quyền bác bỏ mọi quyết định đầu tư vượt quá 5% tổng giá trị tài sản ròng hoặc thay đổi cấu trúc pháp lý.',
            color: 'border-l-4 border-l-[#0097A7]'
          },
          {
            title: 'NGƯỜI ĐIỀU HÀNH (EXECUTOR)',
            icon: Cpu,
            desc: 'Chịu trách nhiệm thực thi các chiến lược đã được phê duyệt. Tự quyết trong phạm vi hạn mức ngân sách vận hành gia quốc hằng năm.',
            color: 'border-l-4 border-l-emerald-500'
          },
          {
            title: 'NGƯỜI GIÁM SÁT (REVIEWER)',
            icon: Scale,
            desc: 'Cung cấp báo cáo độc lập và đánh giá giá trị rủi ro hệ thống. Không có quyền trực tiếp tham gia vào việc giải ngân vốn.',
            color: 'border-l-4 border-l-blue-500'
          }
        ].map((item, idx) => {
          const Icon = item.icon;
          return (
            <div 
              key={idx} 
              className={`p-5 rounded-2xl bg-white dark:bg-slate-950 border border-slate-200/80 dark:border-slate-800/80 shadow-xs text-left flex flex-col justify-between space-y-3 ${item.color}`}
            >
              <div className="flex items-center gap-2">
                <Icon size={16} className="text-slate-400 dark:text-slate-500" />
                <h4 className="text-[10px] font-black tracking-wider text-slate-900 dark:text-white uppercase">
                  {item.title}
                </h4>
              </div>
              <p className="text-[11px] text-slate-505 dark:text-slate-400 leading-relaxed font-normal">
                {item.desc}
              </p>
            </div>
          );
        })}
      </div>

      {/* 3. Operational Performance & Risk Preferences indicators */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        
        {/* Governance speed rating */}
        <div className="md:col-span-1 p-6 md:p-8 rounded-3xl bg-white dark:bg-slate-950 border border-slate-200/80 dark:border-slate-800/80 shadow-sm transition-colors text-left flex flex-col justify-between min-h-[160px]">
          <div>
            <span className="text-[9px] font-black tracking-widest text-slate-400 dark:text-slate-500 uppercase pb-2">
              Chỉ số hiệu quả quản trị
            </span>
            <div className="flex items-baseline gap-1 mt-2">
              <span className="text-3xl font-black text-slate-900 dark:text-white font-sans">
                {client.governanceScore}
              </span>
              <span className="text-xs text-slate-400">/ 10.0</span>
            </div>
          </div>
          <p className="text-[10px] text-slate-405 dark:text-slate-500 font-medium leading-relaxed leading-tight">
            ({client.governanceScoreDesc})
          </p>
        </div>

        {/* Risk profile Slider bar matching right element */}
        <div className="md:col-span-2 p-6 md:p-8 rounded-3xl bg-slate-50/50 dark:bg-slate-900/30 border border-slate-200/50 dark:border-slate-850 shadow-xs flex flex-col justify-between min-h-[160px]">
          <span className="text-[9px] font-black tracking-widest text-slate-400 dark:text-slate-500 uppercase">
            Khẩu vị rủi ro hiện tại
          </span>

          <div className="space-y-4 py-3">
            <div className="relative pt-1">
              {/* Simple background track */}
              <div className="overflow-hidden h-1 text-xs flex rounded bg-slate-205 dark:bg-slate-800">
                <div 
                  style={{ width: `${client.riskSliderPosition}%` }} 
                  className="shadow-none flex flex-col text-center whitespace-nowrap text-white justify-center bg-[#0097A7] rounded-full transition-all duration-300"
                />
              </div>
              <div 
                style={{ left: `calc(${client.riskSliderPosition}% - 6px)` }} 
                className="absolute top-0 w-2.5 h-2.5 rounded-full bg-[#0097A7] shadow-sm transition-all duration-350"
              />
            </div>

            <div className="flex justify-between items-center text-[9px] font-bold text-slate-400 dark:text-slate-500 uppercase">
              <span>BẢO THỦ (Conservative)</span>
              <span>MẠO HIỂM (Aggressive)</span>
            </div>
          </div>

          <p className="text-[10px] text-slate-500 dark:text-slate-450 font-bold uppercase flex items-center gap-1.5 pt-1">
            <CheckCircle size={12} className="text-[#0097A7]" /> Khẩu vị thực tế hội đồng: {client.riskAppetiteLabel}
          </p>
        </div>
      </div>
    </div>
  );
};
