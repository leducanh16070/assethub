import React from 'react';
import { Asset } from '../types';
import { 
  Building2, 
  TrendingUp, 
  Gem, 
  Map, 
  Landmark,
  ArrowUpRight,
  ChevronRight
} from 'lucide-react';

interface AssetTableProps {
  assets: Asset[];
}

export const AssetTable: React.FC<AssetTableProps> = ({ assets }) => {
  // Safe helper to format values
  const formatValue = (value: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      maximumFractionDigits: 0,
    }).format(value);
  };

  // Maps custom union tags to actual Lucide component templates
  const renderAssetIcon = (iconType: Asset['iconType']) => {
    switch (iconType) {
      case 'building':
        return <Building2 size={16} className="text-[#0097A7]" />;
      case 'chart':
        return <TrendingUp size={16} className="text-blue-500 shadow-sm" />;
      case 'diamond':
        return <Gem size={16} className="text-indigo-500" />;
      case 'map':
        return <Map size={16} className="text-amber-500" />;
      case 'bank':
        return <Landmark size={16} className="text-emerald-500" />;
      default:
        return <Building2 size={16} className="text-[#0097A7]" />;
    }
  };

  return (
    <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800/80 rounded-2xl p-6 shadow-sm dark:shadow-xl text-left transition-colors duration-250">
      {/* Table Header Controls */}
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-xs font-bold tracking-wider text-slate-400 dark:text-slate-500 uppercase">
          TOP 5 TÀI SẢN HIỆU SUẤT CAO
        </h3>
        {/* Dynamic click view all trigger */}
        <button className="text-xs font-bold text-slate-500 dark:text-slate-400 hover:text-[#0097A7] dark:hover:text-[#0097A7] transition-all flex items-center gap-1 group cursor-pointer">
          <span>Xem tất cả</span>
          <ChevronRight size={14} className="group-hover:translate-x-0.5 transition-transform" />
        </button>
      </div>

      {/* Responsive Overflow Wrapper */}
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            {/* Table heads */}
            <tr className="border-b border-slate-200 dark:border-slate-800/60 pb-3 text-[10px] font-extrabold tracking-widest text-[#0097A7] uppercase">
              <th className="py-3 px-1 text-left">TÀI SẢN</th>
              <th className="py-3 px-1 text-right">GIÁ TRỊ</th>
              <th className="py-3 px-1 text-right">HIỆU SUẤT (YTD)</th>
              <th className="py-3 px-1 text-right pr-4">QUẢN LÝ BỞI</th>
            </tr>
          </thead>
          
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800/30">
            {assets.map((asset) => (
              <tr 
                key={asset.id} 
                className="group hover:bg-slate-100/50 dark:hover:bg-slate-950/40 rounded-xl transition-all duration-200"
              >
                {/* Column 1: Asset Details */}
                <td className="py-4 px-1 flex items-center gap-4">
                  {/* Rounded icon box matching standard screenshot widgets */}
                  <div className="w-10 h-10 rounded-xl bg-slate-100 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 flex items-center justify-center group-hover:border-[#0097A7]/30 transition-colors">
                    {renderAssetIcon(asset.iconType)}
                  </div>
                  <div className="flex flex-col text-left">
                    <span className="text-xs font-bold text-slate-800 dark:text-white group-hover:text-slate-950 dark:group-hover:text-white transition-colors">
                      {asset.name}
                    </span>
                    <span className="text-[10px] font-bold tracking-wider text-slate-400 dark:text-slate-500 uppercase mt-0.5">
                      {asset.type}
                    </span>
                  </div>
                </td>

                {/* Column 2: Financial Valuation */}
                <td className="py-4 px-1 text-right text-xs font-extrabold text-slate-800 dark:text-white font-mono">
                  {formatValue(asset.value)}
                </td>

                {/* Column 3: Performance indicators */}
                <td className="py-4 px-1 text-right">
                  <span className="text-xs font-bold text-emerald-500 font-mono bg-emerald-500/5 dark:bg-emerald-500/5 border border-emerald-500/10 px-2 py-1 rounded-lg">
                    +{asset.performance}%
                  </span>
                </td>

                {/* Column 4: Manager block and user avatar indicator */}
                <td className="py-4 px-1 pr-4">
                  <div className="flex items-center justify-end gap-2.5">
                    {/* Tiny initial indicator circular bubble logo */}
                    <div className="w-6 h-6 rounded-lg bg-slate-100 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 flex items-center justify-center text-[10px] font-extrabold text-slate-500 dark:text-slate-400 group-hover:text-[#0097A7] group-hover:border-[#0097A7]/30 transition-colors">
                      {asset.manager.initials}
                    </div>
                    <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 group-hover:text-slate-800 dark:group-hover:text-slate-200 transition-colors hidden sm:inline">
                      {asset.manager.name}
                    </span>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};
