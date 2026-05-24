import React, { useState } from 'react';
import { 
  ShieldAlert, 
  CheckCircle, 
  AlertTriangle, 
  Clock, 
  User, 
  ChevronDown, 
  Award, 
  TrendingDown, 
  Sparkles,
  Map,
  Plus
} from 'lucide-react';
import { StickyBar } from '../../components/StickyBar';

interface RiskIncident {
  id: string;
  name: string;
  meta: string;
  impactLevel: 'KHẨN CẤP' | 'CAO' | 'TRUNG BÌNH';
  impactValue: string;
  colorClass: string;
}

export const RiskCenter: React.FC = () => {
  const [slaPeriod, setSlaPeriod] = useState<'week' | 'month'>('week');
  const [showAddIncident, setShowAddIncident] = useState(false);

  // SLA numbers based on period
  const teamSlas = slaPeriod === 'week' 
    ? { secops: 92, dev: 78, legal: 64 }
    : { secops: 95, dev: 84, legal: 71 };

  // Stateful priority list
  const [incidents, setIncidents] = useState<RiskIncident[]>([
    {
      id: 'inc-1',
      name: 'Rò rỉ dữ liệu hạ tầng - Zone 7',
      meta: 'Đã chờ 4 giờ • Phụ trách: SecOps',
      impactLevel: 'KHẨN CẤP',
      impactValue: '$2.4M Risk',
      colorClass: 'border-l-4 border-red-600'
    },
    {
      id: 'inc-2',
      name: 'Lỗi đồng bộ API đối tác tài chính',
      meta: 'Đã chờ 12 giờ • Phụ trách: DevTeam A',
      impactLevel: 'CAO',
      impactValue: '$850K Risk',
      colorClass: 'border-l-4 border-amber-500'
    },
    {
      id: 'inc-3',
      name: 'Yêu cầu cấp quyền quản trị bất thường',
      meta: 'Đã chờ 1 ngày • Phụ trách: IT Support',
      impactLevel: 'TRUNG BÌNH',
      impactValue: '$120K Risk',
      colorClass: 'border-l-4 border-slate-400'
    }
  ]);

  // Form states for adding simulated tasks
  const [newName, setNewName] = useState('');
  const [newLevel, setNewLevel] = useState<'KHẨN CẤP' | 'CAO' | 'TRUNG BÌNH'>('CAO');
  const [newImpact, setNewImpact] = useState('');
  const [newAssignee, setNewAssignee] = useState('');

  const handleAddIncident = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim()) return;

    const color = newLevel === 'KHẨN CẤP' 
      ? 'border-l-4 border-red-600' 
      : newLevel === 'CAO' 
      ? 'border-l-4 border-amber-500' 
      : 'border-l-4 border-slate-400';

    const item: RiskIncident = {
      id: `inc-${Date.now()}`,
      name: newName,
      meta: `Vừa xong • Phụ trách: ${newAssignee || 'General Support'}`,
      impactLevel: newLevel,
      impactValue: `$${newImpact || '50'}K Risk`,
      colorClass: color
    };

    setIncidents(prev => [item, ...prev]);
    setShowAddIncident(false);
    setNewName('');
    setNewImpact('');
    setNewAssignee('');
  };

  return (
    <div id="risk-center-root" className="space-y-6">

      {/* Dynamic Header */}
      <StickyBar 
        title={
          <div className="flex items-center gap-2">
            <span className="text-[10px] font-bold tracking-widest text-[#0097A7] uppercase">Tổng hệ thống</span>
            <span className="text-slate-350 dark:text-slate-650 font-mono">/</span>
            <span className="text-xs uppercase font-extrabold text-slate-550 dark:text-slate-400 tracking-tight">Trung tâm xử lý khẩn cấp</span>
          </div>
        }
        subtitle="Báo cáo định kỳ hệ thống • Cập nhật: 14:30 Hôm nay"
        actionsSlot={
          <button 
            onClick={() => setShowAddIncident(true)}
            className="flex items-center gap-1.5 bg-[#0097A7] hover:bg-[#0097A7]/95 text-white px-5 py-2.5 rounded-xl text-xs font-black uppercase transition-all duration-300 shadow shadow-[#0097A7]/20 cursor-pointer"
          >
            <Plus size={15} />
            Khai báo rủi ro mới
          </button>
        }
      />

      {/* Top Indicators Row */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        
        {/* Total Events card */}
        <div className="bg-white dark:bg-slate-900 border border-slate-205 dark:border-slate-800 p-6 rounded-3xl flex items-center justify-between shadow-sm relative overflow-hidden">
          <div className="space-y-2">
            <span className="text-[10px] font-black uppercase tracking-wider text-slate-400 dark:text-slate-500">
              Tổng số biến cố rủi ro
            </span>
            <h3 className="text-4xl font-extrabold text-slate-900 dark:text-white leading-none">
              1,248
            </h3>
            <p className="text-[10px] text-amber-500 font-extrabold uppercase tracking-wide">
              ~ +12% so với tháng trước
            </p>
          </div>
          <div className="w-11 h-11 rounded-xl bg-amber-500/10 flex items-center justify-center text-amber-500 shrink-0">
            <AlertTriangle size={20} />
          </div>
        </div>

        {/* Resolved events card */}
        <div className="bg-slate-950 text-white border border-slate-800 p-6 rounded-3xl flex items-center justify-between shadow-sm relative overflow-hidden">
          <div className="space-y-2">
            <span className="text-[10px] font-black uppercase tracking-wider text-slate-450">
              Đã xử lý dứt điểm
            </span>
            <h3 className="text-4xl font-extrabold text-white leading-none">
              912
            </h3>
            <p className="text-[10px] text-teal-400 font-bold uppercase tracking-wide">
              Hiệu suất phục hồi: 73.1%
            </p>
          </div>
          <div className="w-11 h-11 rounded-xl bg-teal-500/10 flex items-center justify-center text-teal-400 shrink-0 border border-teal-500/15">
            <CheckCircle size={20} />
          </div>
        </div>

        {/* Overdue risk items card */}
        <div className="bg-white dark:bg-slate-900 border border-slate-205 dark:border-slate-800/85 p-6 rounded-3xl flex items-center justify-between shadow-sm relative overflow-hidden">
          <div className="space-y-2">
            <span className="text-[10px] font-black uppercase tracking-wider text-slate-400 dark:text-slate-500">
              Quá hạn / Cần can thiệp
            </span>
            <h3 className="text-4xl font-extrabold text-[#0097A7] leading-none">
              42
            </h3>
            <p className="text-[10px] text-red-500 font-bold uppercase tracking-wide animate-pulse">
              Yêu cầu chỉ đạo khẩn cấp
            </p>
          </div>
          <div className="w-11 h-11 rounded-xl bg-red-500/10 flex items-center justify-center text-red-500 shrink-0">
            <ShieldAlert size={20} />
          </div>
        </div>

      </div>

      {/* Main operational sections */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Left Side: Priority queues & SLAs (Spans 7/12) */}
        <div className="lg:col-span-7 space-y-6">
          
          {/* Incidents priority row list */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6">
            <div className="flex justify-between items-center mb-5">
              <div>
                <h4 className="text-base font-extrabold text-slate-900 dark:text-white">
                  Ưu tiên khắc phục
                </h4>
                <p className="text-[11px] text-slate-400 dark:text-slate-550 mt-0.5">Sắp xếp theo rủi ro sụt giảm AUM cao nhất trong hệ thống</p>
              </div>
              <span className="text-[10px] font-bold text-[#0097A7] uppercase tracking-wide hover:underline cursor-pointer">XEM TẤT CẢ</span>
            </div>

            <div className="space-y-3.5">
              {incidents.map((inc) => (
                <div 
                  key={inc.id}
                  className={`p-4 rounded-2xl bg-slate-50/50 dark:bg-slate-950/25 border border-slate-100 dark:border-slate-850 flex items-center justify-between gap-4 transition-all hover:bg-slate-50 dark:hover:bg-slate-950/40 ${inc.colorClass}`}
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className={`text-[9px] font-black px-1.5 py-0.5 rounded tracking-wide ${
                        inc.impactLevel === 'KHẨN CẤP'
                          ? 'text-red-500 bg-red-500/10'
                          : inc.impactLevel === 'CAO'
                          ? 'text-amber-500 bg-amber-500/10'
                          : 'text-slate-500 bg-slate-550/10'
                      }`}>
                        {inc.impactLevel}
                      </span>
                      <h5 className="text-xs font-black text-slate-800 dark:text-white">{inc.name}</h5>
                    </div>
                    <p className="text-[10px] text-slate-450 dark:text-slate-500 font-medium">{inc.meta}</p>
                  </div>

                  <strong className="text-xs font-black text-slate-900 dark:text-white shrink-0">
                    {inc.impactValue}
                  </strong>
                </div>
              ))}
            </div>
          </div>

          {/* Teams SLA Performance indicator progress block */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6">
            <div className="flex justify-between items-center mb-6">
              <div>
                <h4 className="text-base font-extrabold text-slate-900 dark:text-white">
                  Hiệu suất xử lý các Team
                </h4>
                <p className="text-[11px] text-slate-400 dark:text-slate-550 mt-0.5">Dựa trên tốc độ xử lý rủi ro trung bình (SLA)</p>
              </div>

              {/* Selector filter */}
              <div className="relative">
                <select 
                  value={slaPeriod} 
                  onChange={(e) => setSlaPeriod(e.target.value as 'week' | 'month')}
                  className="bg-slate-50 dark:bg-slate-950 px-3 py-1.5 rounded-lg text-[10px] font-black uppercase text-slate-650 dark:text-slate-350 tracking-wider inline-flex items-center border border-slate-200 dark:border-slate-800 focus:outline-none"
                >
                  <option value="week">TUẦN NÀY</option>
                  <option value="month">THÁNG NÀY</option>
                </select>
              </div>
            </div>

            <div className="space-y-5">
              {/* SecOps Team block */}
              <div className="space-y-1.5">
                <div className="flex justify-between text-xs font-bold">
                  <span className="text-slate-700 dark:text-slate-300 uppercase tracking-wide">AN NHIỆM MẠNG (SECOPS)</span>
                  <span className="text-emerald-500 font-black">{teamSlas.secops}% SLA</span>
                </div>
                <div className="w-full h-2.5 bg-slate-100 dark:bg-slate-950 rounded-full overflow-hidden">
                  <div className="h-full bg-emerald-500 rounded-full transition-all duration-500" style={{ width: `${teamSlas.secops}%` }} />
                </div>
              </div>

              {/* Dev team block */}
              <div className="space-y-1.5">
                <div className="flex justify-between text-xs font-bold">
                  <span className="text-slate-700 dark:text-slate-300 uppercase tracking-wide">PHÁT TRIỂN HỆ THỐNG</span>
                  <span className="text-amber-500 font-black">{teamSlas.dev}% SLA</span>
                </div>
                <div className="w-full h-2.5 bg-slate-100 dark:bg-slate-950 rounded-full overflow-hidden">
                  <div className="h-full bg-amber-500 rounded-full transition-all duration-500" style={{ width: `${teamSlas.dev}%` }} />
                </div>
              </div>

              {/* Legal team */}
              <div className="space-y-1.5">
                <div className="flex justify-between text-xs font-bold">
                  <span className="text-slate-700 dark:text-slate-300 uppercase tracking-wide">TUÂN THỦ & PHÁP LÝ</span>
                  <span className="text-orange-500 font-black">{teamSlas.legal}% SLA</span>
                </div>
                <div className="w-full h-2.5 bg-slate-100 dark:bg-slate-950 rounded-full overflow-hidden">
                  <div className="h-full bg-orange-500 rounded-full transition-all duration-500" style={{ width: `${teamSlas.legal}%` }} />
                </div>
              </div>
            </div>
          </div>

        </div>

        {/* Right Side: AUM Reduction roadmap milestones (Spans 5/12) */}
        <div className="lg:col-span-5 bg-white dark:bg-slate-900 border border-slate-205 dark:border-slate-800 rounded-3xl p-6 flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-2 mb-6">
              <Sparkles className="text-[#0097A7]" size={18} />
              <h4 className="text-base font-extrabold text-slate-900 dark:text-white">
                Lộ trình giảm AUM Risk
              </h4>
            </div>

            {/* Vertically aligned milestones */}
            <div className="relative border-l border-slate-200 dark:border-slate-800 pl-6 ml-3 space-y-6">
              
              {/* Milestone 1 */}
              <div className="relative">
                <span className="absolute -left-9 top-1.5 w-3.5 h-3.5 bg-emerald-500 rounded-full border-2 border-white dark:border-slate-900 shadow" />
                <div>
                  <span className="text-[9px] font-mono font-bold uppercase text-slate-400">THÁNG 10, 2023</span>
                  <h5 className="text-xs font-black text-slate-800 dark:text-white mt-1">Hoàn thiện tường lửa 2.0</h5>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1 leading-relaxed">
                    Nâng cấp hệ thống phát hiện xâm nhập AI cho các ví lạnh lưu trữ tài sản chính.
                  </p>
                  <span className="text-[8px] font-extrabold text-emerald-500 bg-emerald-500/10 px-2 py-0.5 rounded uppercase tracking-wider inline-block mt-2">
                    Đã xong | -15% Risk Impact
                  </span>
                </div>
              </div>

              {/* Milestone 2 */}
              <div className="relative">
                <span className="absolute -left-9 top-1.5 w-3.5 h-3.5 bg-amber-500 rounded-full border-2 border-white dark:border-slate-900" />
                <div className="p-3 bg-slate-50/50 dark:bg-slate-950/40 rounded-2xl border border-dashed border-slate-150 dark:border-slate-800">
                  <span className="text-[9px] font-mono font-bold uppercase text-slate-400">THÁNG 12, 2023</span>
                  <h5 className="text-xs font-black text-slate-800 dark:text-white mt-1">Kiểm toán SOC2 Type II</h5>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1 leading-relaxed">
                    Hoàn tất báo cáo minh bạch cho các quỹ đối tác chiến lược tại khu vực EMEA.
                  </p>
                  <span className="text-[8px] font-extrabold text-amber-500 bg-amber-500/10 px-2 py-0.5 rounded uppercase tracking-wider inline-block mt-2 animate-pulse">
                    Đang thực hiện | 80% tiến độ
                  </span>
                </div>
              </div>

              {/* Milestone 3 */}
              <div className="relative">
                <span className="absolute -left-9 top-1.5 w-3.5 h-3.5 bg-slate-350 dark:bg-slate-700 rounded-full border-2 border-white dark:border-slate-900" />
                <div>
                  <span className="text-[9px] font-mono font-bold uppercase text-slate-400">Q1, 2024</span>
                  <h5 className="text-xs font-black text-slate-850 dark:text-slate-200 mt-1">Mạng lưới phòng thủ phân tán</h5>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1 leading-relaxed">
                    Triển khai hệ thống node phi tập trung để giảm thiểu rủi ro điểm lỗi duy nhất.
                  </p>
                  <span className="text-[8px] font-bold text-slate-450 bg-slate-100 dark:bg-slate-800 px-2 py-0.5 rounded uppercase tracking-wider inline-block mt-2">
                    Kế hoạch
                  </span>
                </div>
              </div>

            </div>
          </div>

          {/* Goal 2024 Box */}
          <div className="bg-slate-950 text-white rounded-2xl p-5 border border-slate-850 mt-6 relative overflow-hidden">
            <span className="text-[9px] font-black uppercase text-[#0097A7] tracking-widest block mb-1">
              Mục tiêu chiến lược 2024
            </span>
            <h5 className="text-sm font-black text-white">
              Duy trì 0.00% Deficit
            </h5>
            <p className="text-[11px] text-slate-400 mt-1.5 leading-relaxed">
              Bảo vệ tối đa quyền lợi khách hàng, thực thi giải pháp phòng vệ đa quy định.
            </p>

            <div className="w-full h-1 bg-slate-800 rounded-full mt-4 overflow-hidden">
              <div className="h-full bg-[#0097A7] w-full" />
            </div>
          </div>

        </div>

      </div>

      {/* Add incident stateful modal */}
      {showAddIncident && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 w-full max-w-md shadow-2xl">
            <h3 className="text-lg font-black text-slate-900 dark:text-white uppercase mb-4">
              Khai báo rủi ro khẩn cấp
            </h3>
            
            <form onSubmit={handleAddIncident} className="space-y-4">
              <div>
                <label className="text-[10px] font-extrabold text-slate-450 block uppercase mb-1">Tên biến cố / rủi ro</label>
                <input 
                  type="text" 
                  placeholder="Ví dụ: Rò rỉ thông tin tệp" 
                  value={newName} 
                  onChange={(e) => setNewName(e.target.value)}
                  className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-205 dark:border-slate-850 rounded-xl px-4 py-2 text-xs text-slate-900 dark:text-white"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-[10px] font-extrabold text-slate-450 block uppercase mb-1">Mức độ khẩn</label>
                  <select 
                    value={newLevel}
                    onChange={(e) => setNewLevel(e.target.value as any)}
                    className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-205 dark:border-slate-850 rounded-xl px-4 py-2 text-xs"
                  >
                    <option value="KHẨN CẤP">KHẨN CẤP</option>
                    <option value="CAO">MỨC ĐỘ CAO</option>
                    <option value="TRUNG BÌNH">TRUNG BÌNH</option>
                  </select>
                </div>
                <div>
                  <label className="text-[10px] font-extrabold text-slate-450 block uppercase mb-1">Impact (USD K)</label>
                  <input 
                    type="number" 
                    placeholder="850" 
                    value={newImpact}
                    onChange={(e) => setNewImpact(e.target.value)}
                    className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-205 dark:border-slate-850 rounded-xl px-4 py-2 text-xs"
                  />
                </div>
              </div>

              <div>
                <label className="text-[10px] font-extrabold text-slate-450 block uppercase mb-1">Nhóm chịu trách nhiệm</label>
                <input 
                  type="text" 
                  placeholder="Ví dụ: SecOps / Risk-Committee" 
                  value={newAssignee}
                  onChange={(e) => setNewAssignee(e.target.value)}
                  className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-205 dark:border-slate-850 rounded-xl px-4 py-2 text-xs text-slate-900 dark:text-white"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-100 dark:border-slate-850">
                <button 
                  type="button" 
                  onClick={() => setShowAddIncident(false)}
                  className="px-4 py-2 hover:bg-slate-150 text-xs text-slate-500 rounded-xl uppercase font-bold cursor-pointer"
                >
                  HỦY BỎ
                </button>
                <button 
                  type="submit"
                  className="bg-[#0097A7] text-white font-extrabold text-xs px-5 py-2.5 rounded-xl uppercase transition-colors cursor-pointer"
                >
                  BÁO CÁO NGAY
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};
