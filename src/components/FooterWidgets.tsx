import React from 'react';
import { Calendar, ShieldCheck, Quote, Clock, CheckCircle } from 'lucide-react';

export const FooterWidgets: React.FC = () => {
  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8 text-left">
      {/* Widget A: Cuộc họp tiếp theo */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800/80 rounded-2xl p-6 shadow-sm dark:shadow-xl relative overflow-hidden group hover:border-[#0097A7]/40 dark:hover:border-[#0097A7]/40 transition-all duration-300">
        {/* Soft layout line left accent matching image style */}
        <div className="absolute left-0 top-0 bottom-0 w-1 bg-[#0097A7]" />
        
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-[#0097A7]/5 border border-[#0097A7]/10 flex items-center justify-center text-[#0097A7] group-hover:scale-105 transition-transform">
            <Calendar size={20} />
          </div>
          <div>
            <span className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest block mb-1">
              CUỘC HỌP TIẾP THEO
            </span>
            <span className="text-base font-bold text-slate-800 dark:text-white group-hover:text-[#0097A7] dark:group-hover:text-[#0097A7] transition-all duration-300">
              14:30 - Ngày mai
            </span>
            <div className="flex items-center gap-1 mt-1 text-[10px] text-slate-500 dark:text-slate-400 font-medium">
              <Clock size={10} />
              <span>Phòng họp VIP, Tầng 38</span>
            </div>
          </div>
        </div>
      </div>

      {/* Widget B: Tình trạng tài sản */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800/80 rounded-2xl p-6 shadow-sm dark:shadow-xl relative overflow-hidden group hover:border-emerald-500/40 dark:hover:border-emerald-500/40 transition-all duration-300">
        <div className="absolute left-0 top-0 bottom-0 w-1 bg-emerald-500" />
        
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-emerald-500/5 border border-emerald-500/10 flex items-center justify-center text-emerald-500 dark:text-emerald-400 group-hover:scale-105 transition-transform">
            <ShieldCheck size={20} />
          </div>
          <div>
            <span className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest block mb-1">
              TÌNH TRẠNG TÀI SẢN
            </span>
            <span className="text-base font-bold text-slate-800 dark:text-white group-hover:text-emerald-500 dark:group-hover:text-emerald-400 transition-all duration-300">
              98.2% Đã xác thực
            </span>
            <div className="flex items-center gap-1 mt-1 text-[10px] text-slate-500 dark:text-slate-400 font-medium">
              <CheckCircle size={10} className="text-emerald-500" />
              <span>Được bảo chứng bởi Ernst & Young</span>
            </div>
          </div>
        </div>
      </div>

      {/* Widget C: Thông điệp từ Senior Partner */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800/80 rounded-2xl p-6 shadow-sm dark:shadow-xl flex flex-col justify-between group hover:border-[#0097A7]/30 dark:hover:border-[#0097A7]/30 transition-all duration-300 relative overflow-hidden">
        {/* Accent floating right side visual quotation mark overlay */}
        <div className="absolute right-3 bottom-0 text-slate-100 dark:text-slate-800 select-none opacity-20 dark:opacity-25 pointer-events-none translate-y-2 translate-x-1">
          <Quote size={84} strokeWidth={1} />
        </div>

        <div>
          <div className="flex items-center gap-1.5 mb-2.5">
            <Quote size={12} className="text-[#0097A7]" />
            <span className="text-[10px] font-bold text-[#0097A7] uppercase tracking-widest block">
              THÔNG ĐIỆP TỪ SENIOR PARTNER
            </span>
          </div>
          <p className="text-xs text-slate-600 dark:text-slate-300 font-medium leading-relaxed italic pr-10">
            &ldquo;Danh mục của quý khách đang duy trì đà tăng trưởng ổn định trong quý 2.&rdquo;
          </p>
        </div>
      </div>
    </div>
  );
};
