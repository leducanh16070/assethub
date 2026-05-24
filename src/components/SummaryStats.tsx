import React from 'react';
import { SummaryStats as SummaryStatsType } from '../types';
import { AlertTriangle, PieChart } from 'lucide-react';

interface SummaryStatsProps {
  stats: SummaryStatsType;
}

export const SummaryStats: React.FC<SummaryStatsProps> = ({ stats }) => {
  // Translate labels
  const riskLabels = {
    safe: 'AN TOÀN',
    medium: 'TRUNG BÌNH',
    high: 'RỦI RO'
  };

  return (
    <div className="flex flex-col gap-6 h-full">
      {/* Risk Index Card */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800/80 rounded-2xl p-6 shadow-sm dark:shadow-xl flex flex-col justify-between transition-all duration-300 transform hover:scale-[1.02] hover:shadow-md hover:border-[#0097A7]/30 dark:hover:border-[#0097A7]/20">
        <div>
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-xs font-bold tracking-wider text-slate-400 dark:text-slate-500 uppercase">
              CHỈ SỐ RỦI RO DANH MỤC
            </h3>
            {/* Soft indicator pill matches 'medium' */}
            <span className="flex items-center gap-1 text-[10px] font-bold text-amber-500 bg-amber-500/10 px-2.5 py-1 rounded-md border border-amber-500/20">
              <AlertTriangle size={11} />
              {riskLabels[stats.riskIndex]}
            </span>
          </div>

          {/* Tri-color slider gauge bar */}
          <div className="relative mt-8 mb-5">
            {/* The multi-stop track */}
            <div className="h-2 rounded-full w-full flex overflow-hidden">
              <div className="h-full w-1/3 bg-[#0097A7]" /> {/* Safe section */}
              <div className="h-full w-1/3 bg-amber-500" /> {/* Medium section */}
              <div className="h-full w-1/3 bg-rose-500" /> {/* Risk section */}
            </div>

            {/* Pointer Pin representing current risk */}
            <div 
              className="absolute top-1/2 -translate-y-1/2 w-4 h-4 bg-white border-2 border-[#0097A7] dark:border-slate-950 rounded-full shadow-lg flex items-center justify-center transition-all duration-500 hover:scale-125 cursor-pointer"
              style={{ left: `calc(${stats.riskScore}% - 8px)` }}
            >
              <div className="w-1.5 h-1.5 bg-slate-950 dark:bg-slate-950 rounded-full" />
            </div>
          </div>

          {/* Labels underneath */}
          <div className="flex justify-between items-center text-[10px] font-extrabold text-slate-400 dark:text-slate-500 px-1">
            <span className={`${stats.riskScore <= 33 ? 'text-[#0097A7]' : ''}`}>AN TOÀN</span>
            <span className={`${stats.riskScore > 33 && stats.riskScore <= 66 ? 'text-amber-500' : ''}`}>TRUNG BÌNH</span>
            <span className={`${stats.riskScore > 66 ? 'text-rose-500' : ''}`}>RỦI RO</span>
          </div>
        </div>
      </div>

      {/* Asset Allocation Card */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800/80 rounded-2xl p-6 shadow-sm dark:shadow-xl flex flex-col justify-between flex-grow transition-all duration-300 transform hover:scale-[1.02] hover:shadow-md hover:border-[#0097A7]/30 dark:hover:border-[#0097A7]/20">
        <div>
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-xs font-bold tracking-wider text-slate-400 dark:text-slate-500 uppercase">
              PHÂN BỔ TÀI SẢN
            </h3>
            <PieChart size={14} className="text-[#0097A7]" />
          </div>

          {/* Allocation List */}
          <div className="space-y-5.5">
            {/* Item 1 */}
            <div className="group">
              <div className="flex items-center justify-between text-xs mb-2">
                <div className="flex items-center gap-3">
                  <span className="w-2.5 h-2.5 rounded-full bg-[#0097A7] border border-cyan-400/30 group-hover:scale-110 transition-transform" />
                  <span className="font-semibold text-slate-600 dark:text-slate-300 group-hover:text-slate-900 dark:group-hover:text-white transition-colors">
                    Bất động sản
                  </span>
                </div>
                <span className="font-mono font-bold text-slate-800 dark:text-white text-sm">
                  {stats.allocation.realEstate}%
                </span>
              </div>
              {/* Progress gauge visual trail */}
              <div className="h-1.5 bg-slate-100 dark:bg-slate-950 rounded-full overflow-hidden">
                <div 
                  className="h-full bg-[#0097A7] rounded-full transition-all duration-1000"
                  style={{ width: `${stats.allocation.realEstate}%` }}
                />
              </div>
            </div>

            {/* Item 2 */}
            <div className="group">
              <div className="flex items-center justify-between text-xs mb-2">
                <div className="flex items-center gap-3">
                  <span className="w-2.5 h-2.5 rounded-full bg-blue-500 border border-blue-400/30 group-hover:scale-110 transition-transform" />
                  <span className="font-semibold text-slate-600 dark:text-slate-300 group-hover:text-slate-900 dark:group-hover:text-white transition-colors">
                    Cổ phần (Private Equity)
                  </span>
                </div>
                <span className="font-mono font-bold text-slate-800 dark:text-white text-sm">
                  {stats.allocation.privateEquity}%
                </span>
              </div>
              <div className="h-1.5 bg-slate-100 dark:bg-slate-950 rounded-full overflow-hidden">
                <div 
                  className="h-full bg-blue-500 rounded-full transition-all duration-1000"
                  style={{ width: `${stats.allocation.privateEquity}%` }}
                />
              </div>
            </div>

            {/* Item 3 */}
            <div className="group">
              <div className="flex items-center justify-between text-xs mb-2">
                <div className="flex items-center gap-3">
                  <span className="w-2.5 h-2.5 rounded-full bg-slate-400 border border-slate-300/30 group-hover:scale-110 transition-transform" />
                  <span className="font-semibold text-slate-600 dark:text-slate-300 group-hover:text-slate-900 dark:group-hover:text-white transition-colors">
                    Tiền mặt & Tương đương
                  </span>
                </div>
                <span className="font-mono font-bold text-slate-800 dark:text-white text-sm">
                  {stats.allocation.cashEquivalents}%
                </span>
              </div>
              <div className="h-1.5 bg-slate-100 dark:bg-slate-950 rounded-full overflow-hidden">
                <div 
                  className="h-full bg-slate-400 rounded-full transition-all duration-1000"
                  style={{ width: `${stats.allocation.cashEquivalents}%` }}
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
