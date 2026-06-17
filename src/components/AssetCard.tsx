import React from 'react';
import { 
  Building2, 
  Trash2, 
  Edit, 
  MapPin, 
  DollarSign, 
  Layers, 
  ExternalLink,
  Award,
  ShieldCheck,
  TrendingUp,
  Coins
} from 'lucide-react';

interface AssetCardProps {
  asset: any;
  translateType: (type: string) => string;
  formatVND: (num: number) => string;
  getPrimaryOwnerLabel: (assetItem: any) => string;
  onViewDetails: (asset: any) => void;
  onEdit: (asset: any, e: React.MouseEvent) => void;
  onDelete: (id: string, code: string, e: React.MouseEvent) => void;
}

export const AssetCard: React.FC<AssetCardProps> = ({
  asset,
  translateType,
  formatVND,
  getPrimaryOwnerLabel,
  onViewDetails,
  onEdit,
  onDelete
}) => {
  // Determine accent color theme based on asset type
  const getTypeTheme = (type: string) => {
    switch (type) {
      case 'real_estate':
        return {
          bg: 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20',
          dot: 'bg-emerald-500',
          accent: 'text-emerald-500',
          icon: <Building2 size={16} />
        };
      case 'equity':
        return {
          bg: 'bg-indigo-505/10 bg-indigo-500/10 text-indigo-500 border-indigo-500/20',
          dot: 'bg-indigo-500',
          accent: 'text-indigo-500',
          icon: <Layers size={16} />
        };
      case 'bond':
        return {
          bg: 'bg-amber-500/10 text-amber-500 border-amber-500/20',
          dot: 'bg-amber-500',
          accent: 'text-amber-500',
          icon: <Award size={16} />
        };
      case 'cash':
        return {
          bg: 'bg-[#0097A7]/10 text-[#0097A7] border-[#0097A7]/20',
          dot: 'bg-[#0097A7]',
          accent: 'text-[#0097A7]',
          icon: <Coins size={16} />
        };
      default:
        return {
          bg: 'bg-slate-500/10 text-slate-500 border-slate-500/20',
          dot: 'bg-slate-500',
          accent: 'text-slate-500',
          icon: <Building2 size={16} />
        };
    }
  };

  const theme = getTypeTheme(asset.type);

  return (
    <div 
      onClick={() => onViewDetails(asset)}
      className="group bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800/80 rounded-2xl p-5 hover:border-[#0097A7] dark:hover:border-[#0097A7] hover:shadow-lg dark:hover:shadow-none hover:scale-101 transition-all duration-300 cursor-pointer flex flex-col justify-between space-y-4"
      id={`asset-card-${asset.id}`}
    >
      {/* Top row: Type Tag & Operations controls */}
      <div className="flex items-center justify-between gap-2">
        <div className={`px-2.5 py-1 rounded-md text-[9px] font-black tracking-wider uppercase border flex items-center gap-1.5 ${theme.bg}`}>
          {theme.icon}
          <span>{translateType(asset.type)}</span>
        </div>

        {/* Action icons (hidden by default, shown on card hover) */}
        <div className="flex items-center gap-1 lg:opacity-0 lg:group-hover:opacity-100 transition-opacity duration-300">
          <button
            onClick={(e) => {
              e.stopPropagation();
              onEdit(asset, e);
            }}
            className="p-1.5 rounded-lg bg-slate-50 hover:bg-amber-500/10 text-slate-400 hover:text-amber-600 dark:bg-slate-950 dark:hover:bg-amber-500/10 transition-colors"
            title="Sửa"
          >
            <Edit size={12} />
          </button>
          <button
            onClick={(e) => {
              e.stopPropagation();
              onDelete(asset.id, asset.assetCode, e);
            }}
            className="p-1.5 rounded-lg bg-slate-50 hover:bg-rose-500/10 text-slate-400 hover:text-rose-600 dark:bg-slate-950 dark:hover:bg-rose-500/10 transition-colors"
            title="Xóa"
          >
            <Trash2 size={12} />
          </button>
        </div>
      </div>

      {/* Asset Name, Code and Value column */}
      <div className="space-y-1.5 text-left">
        <span className="text-[10px] font-bold font-mono text-[#0097A7] dark:text-teal-400 uppercase tracking-wider block">
          {asset.assetCode || 'CHƯA CÓ MÃ'}
        </span>
        <h3 className="text-sm font-black text-slate-950 dark:text-white group-hover:text-[#0097A7] dark:group-hover:text-teal-400 transition-colors leading-snug truncate">
          {asset.name}
        </h3>
        
        {asset.location && (
          <p className="text-[10.5px] text-slate-400 dark:text-slate-500 font-semibold flex items-center gap-1 leading-none mt-1 truncate">
            <MapPin size={11.5} className="shrink-0" />
            {asset.location}
          </p>
        )}
      </div>

      {/* Valuation block */}
      <div className="pt-3 border-t border-slate-100 dark:border-slate-800/60 flex items-end justify-between">
        <div className="text-left">
          <span className="text-[9px] font-bold text-slate-400 dark:text-slate-500 block uppercase">ĐỊNH GIÁ HIỆN THỜI</span>
          <span className="text-[13px] font-black font-mono text-slate-900 dark:text-slate-100 mt-0.5 block">
            {formatVND(asset.value)}
          </span>
        </div>

        <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-[8px] font-black uppercase tracking-wider border ${
          (asset.status || 'active').toLowerCase() === 'active'
            ? 'bg-emerald-500/10 text-emerald-500 border-emerald-500/15'
            : 'bg-amber-500/10 text-amber-500 border-amber-500/15'
        }`}>
          {(asset.status || 'active').toLowerCase() === 'active' ? 'SINH LỜI' : 'TẠM KHÓA'}
        </span>
      </div>

      {/* Bottom row: Primary Owner label */}
      <div className="pt-2 flex items-center justify-between text-slate-450 dark:text-slate-450 text-[10.5px] font-bold">
        <div className="flex items-center gap-1.5 truncate">
          <Award size={13} className="text-amber-500 shrink-0" />
          <span className="truncate">{getPrimaryOwnerLabel(asset)}</span>
        </div>
        
        {/* Detail launch button */}
        <button 
          onClick={(e) => {
            e.stopPropagation();
            onViewDetails(asset);
          }}
          className="text-[#0097A7] dark:text-teal-400 hover:underline p-1 flex items-center gap-0.5 shrink-0"
        >
          <span className="text-[9px] uppercase tracking-wide font-black">Xem</span>
          <ExternalLink size={9.5} />
        </button>
      </div>

    </div>
  );
};
