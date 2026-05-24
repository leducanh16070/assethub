import React, { useState } from 'react';
import { 
  DetailedAsset 
} from './assetData';
import { 
  Building2, 
  MapPin, 
  ChevronLeft, 
  ShieldCheck, 
  Clock, 
  UserSquare2, 
  FileText, 
  ChevronDown, 
  Download,
  AlertTriangle,
  Flame,
  ExternalLink,
  Percent,
  TrendingUp,
  Vault
} from 'lucide-react';

interface AssetDetailProps {
  darkMode: boolean;
  selectedAssetId: string;
  onBack: () => void;
  assetsState: DetailedAsset[];
  onSelectSubView: (viewId: string, assetId?: string) => void;
}

export const AssetDetail: React.FC<AssetDetailProps> = ({ 
  darkMode, 
  selectedAssetId, 
  onBack,
  assetsState,
  onSelectSubView
}) => {
  // Graceful fallback to select different assets dynamically inside detail page
  const [currentId, setCurrentId] = useState(selectedAssetId || assetsState[0]?.id || '');
  
  const asset = assetsState.find(a => a.id === currentId) || assetsState[0];

  if (!asset) {
    return (
      <div className="p-8 text-center text-slate-400">
        Không có dữ liệu chi tiết cho tài sản này.
      </div>
    );
  }

  const formatVND = (num: number) => {
    return new Intl.NumberFormat('vi-VN').format(num) + ' VND';
  };

  const roundedInMillions = (num: number) => {
    return new Intl.NumberFormat('vi-VN').format(num) + ' M';
  };

  return (
    <div className="space-y-6 animate-fadeIn transition-colors duration-250">
      
      {/* Top action nav and selector */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-4">
        <button 
          onClick={onBack}
          className="inline-flex items-center gap-2 text-xs font-bold text-[#0097A7] dark:text-teal-400 hover:text-slate-900 dark:hover:text-white transition-colors duration-200 cursor-pointer"
        >
          <ChevronLeft size={16} />
          <span>Quay lại danh mục</span>
        </button>

        {/* Dynamic Detail Selector */}
        <div className="relative inline-block w-full sm:w-64">
          <select
            value={currentId}
            onChange={e => setCurrentId(e.target.value)}
            className="appearance-none w-full bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-800 dark:text-white text-[11px] font-bold rounded-lg pl-3 pr-8 py-2 focus:outline-none focus:border-[#0097A7] transition-all cursor-pointer text-left uppercase tracking-wide"
          >
            {assetsState.map(a => (
              <option key={a.id} value={a.id}>
                {a.name}
              </option>
            ))}
          </select>
          <ChevronDown size={14} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 dark:text-slate-500 pointer-events-none" />
        </div>
      </div>

      {/* Main Asset Header */}
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <span className="bg-slate-950 text-white text-[9px] font-black px-2.0 py-0.5 rounded-sm tracking-wider uppercase font-mono">
              {asset.typeLabel}
            </span>
            <span className="text-slate-400 dark:text-slate-500 font-mono text-[10px] uppercase font-bold">
              ID: {asset.id}
            </span>
          </div>
          <h1 className="text-xl md:text-2xl lg:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
            {asset.name}
          </h1>
          <div className="flex items-center gap-1.5 text-slate-500 dark:text-slate-400 text-xs">
            <MapPin size={13} className="text-slate-400" />
            <span>{asset.location}</span>
          </div>
        </div>

        <div className="text-left md:text-right space-y-1">
          <span className="text-[9px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest block">
            GIÁ TRỊ HIỆN TẠI
          </span>
          <div className="text-2xl lg:text-3xl font-black text-slate-950 dark:text-white font-mono tracking-tight">
            {formatVND(asset.value)}
          </div>
          <span className="text-[10px] text-emerald-500 font-bold block">
            &nbsp;▲ +{asset.growth6M}% so với năm trước
          </span>
        </div>
      </div>

      {/* Hero row styling: Image Box + Right Ownership Ring */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column Component: Stylized Visual Card */}
        <div className="lg:col-span-2 bg-slate-950 text-white p-6 rounded-2xl border border-slate-900 relative min-h-[220px] flex flex-col justify-between overflow-hidden shadow-xl">
          <div className="absolute right-0 top-0 bottom-0 w-1/2 bg-gradient-to-l from-[#0097A7]/10 to-transparent blur-3xl pointer-events-none" />
          
          <div className="space-y-2">
            <div className="text-[9px] font-black tracking-widest text-[#0097A7] uppercase font-mono">
              Asset Workspace Core
            </div>
            <div className="text-xl md:text-2xl lg:text-3xl font-black text-slate-100 tracking-wider">
              {asset.name}
            </div>
          </div>

          <div className="bg-slate-900/50 p-4 rounded-xl border border-slate-800/80 max-w-md mt-6">
            <span className="text-[8px] font-black text-slate-400 tracking-widest uppercase block mb-1">
              CHỦ SỞ HỮU BIỂU QUYẾT
            </span>
            <div className="text-xs font-bold text-white block">
              {asset.owner}
            </div>
            <div className="text-[10px] font-mono text-slate-500 mt-1">
              Pháp nhân - Mã số thuế: {asset.ownerTaxId}
            </div>
          </div>
        </div>

        {/* Right Column: Visual Donut Chart Block */}
        <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800/85 shadow-sm dark:shadow-xl flex flex-col justify-between">
          <h4 className="text-xs font-bold text-slate-900 dark:text-white uppercase tracking-wider">
            Cấu trúc sở hữu
          </h4>

          <div className="my-4 flex items-center justify-center relative">
            {/* Elegant Ring mimicking the 70% ring shown in Screenshot 3 */}
            <div className="relative w-36 h-36 flex items-center justify-center">
              <svg className="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
                <circle cx="50" cy="50" r="40" stroke={darkMode ? '#1e293b' : '#f1f5f9'} strokeWidth="8" fill="transparent" />
                <circle cx="50" cy="50" r="40" stroke="#0097A7" strokeWidth="8" fill="transparent" strokeDasharray="251.2" strokeDashoffset={251.2 * (1 - 0.7)} />
              </svg>
              <div className="absolute flex flex-col items-center">
                <span className="text-2xl font-black text-slate-950 dark:text-white">70%</span>
                <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">Đa số</span>
              </div>
            </div>
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-xs">
              <span className="flex items-center gap-2.5 text-slate-600 dark:text-slate-350">
                <span className="w-2.5 h-2.5 rounded-full bg-[#0097A7]" />
                {asset.owner}
              </span>
              <span className="font-extrabold text-slate-900 dark:text-white font-mono">70%</span>
            </div>
            <div className="flex items-center justify-between text-xs">
              <span className="flex items-center gap-2.5 text-slate-600 dark:text-slate-350">
                <span className="w-2.5 h-2.5 rounded-full bg-slate-400" />
                Venture Partners
              </span>
              <span className="font-extrabold text-slate-900 dark:text-white font-mono">25%</span>
            </div>
            <div className="flex items-center justify-between text-xs">
              <span className="flex items-center gap-2.5 text-slate-600 dark:text-slate-350">
                <span className="w-2.5 h-2.5 rounded-full bg-slate-200 dark:bg-slate-800" />
                Cá nhân khác
              </span>
              <span className="font-extrabold text-slate-900 dark:text-white font-mono">5%</span>
            </div>
          </div>
        </div>
      </div>

      {/* Downward stats row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left column: Phân tích rủi ro / Risk indexes */}
        <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800/85 shadow-sm dark:shadow-xl space-y-6">
          <div className="flex items-center justify-between">
            <h4 className="text-xs font-bold text-slate-950 dark:text-white uppercase tracking-wider">
              Phân tích rủi ro
            </h4>
            
            <span className="inline-flex items-center px-2 py-0.5 rounded text-[9px] font-bold bg-emerald-500/10 border border-emerald-500/25 text-emerald-500 dark:text-emerald-400 uppercase tracking-wider">
              RỦI RO THẤP
            </span>
          </div>

          <div className="space-y-3">
            <div className="flex items-baseline gap-2">
              <span className="text-4xl font-extrabold text-slate-950 dark:text-white font-mono">
                {asset.riskRating}
              </span>
              <span className="text-xs text-slate-450 dark:text-slate-500 font-bold">/ 100</span>
            </div>

            <div className="h-1.5 w-full bg-slate-100 dark:bg-slate-950 rounded-full overflow-hidden">
              <div className="bg-emerald-500 h-1.5 rounded-full" style={{ width: `${asset.riskRating}%` }} />
            </div>
          </div>

          <div className="bg-slate-50 dark:bg-slate-950/60 p-4 rounded-xl border border-slate-100 dark:border-slate-900">
            <span className="text-[8px] font-black text-slate-400 tracking-widest uppercase block mb-1">
              CHI TIẾT RỦI RO
            </span>
            <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400 leading-relaxed">
              {asset.riskDetails}
            </p>
          </div>

          <div className="space-y-2 pt-2 border-t border-slate-150 dark:border-slate-800/60 text-xs font-bold">
            <div className="flex items-center gap-2 text-slate-700 dark:text-emerald-400">
              <ShieldCheck size={15} />
              <span>Pháp lý hoàn thiện (Sổ hồng)</span>
            </div>
            <div className="flex items-center gap-2 text-slate-700 dark:text-emerald-400">
              <ShieldCheck size={15} />
              <span>Tỷ lệ lấp đầy: {asset.occupancyRate}%</span>
            </div>
          </div>
        </div>

        {/* Center/Right column: Quản lý tài chính (Hàng tháng) */}
        <div className="lg:col-span-2 bg-white dark:bg-slate-900 p-6 md:p-8 rounded-2xl border border-slate-200 dark:border-slate-800/85  shadow-sm dark:shadow-xl space-y-6">
          <h4 className="text-xs font-bold text-slate-900 dark:text-white uppercase tracking-wider">
            Quản lý tài chính (Hàng tháng)
          </h4>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 border-b border-slate-100 dark:border-slate-800 pb-6">
            <div className="border-l-2 border-[#0097A7] pl-3">
              <span className="text-[9px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest">
                Dòng tiền từ TS
              </span>
              <div className="text-base font-black text-slate-950 dark:text-white mt-1 font-mono">
                {roundedInMillions(asset.financials.monthlyInflow)}
              </div>
              <span className="text-[9px] text-slate-405 dark:text-slate-400 font-semibold block mt-1">
                Lợi nhuận cho thuê & vận hành
              </span>
            </div>

            <div className="border-l-2 border-slate-355 pl-3">
              <span className="text-[9px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest block">
                Chi phí vận hành
              </span>
              <div className="text-base font-black text-slate-950 dark:text-white mt-1 font-mono">
                ({roundedInMillions(asset.financials.monthlyOutflow)})
              </div>
              <span className="text-[9px] text-slate-405 dark:text-slate-400 font-semibold block mt-1">
                Phí quản lý, bảo trì, thuế
              </span>
            </div>

            <div className="border-l-2 border-emerald-500 pl-3">
              <span className="text-[9px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest block">
                Lợi nhuận ròng
              </span>
              <div className="text-base font-black text-emerald-500 mt-1 font-mono">
                {roundedInMillions(asset.financials.netProfit)}
              </div>
              <span className="text-[9px] text-emerald-400 font-semibold block mt-1 uppercase tracking-wider">
                Tỷ suất sinh lời: {asset.financials.netYield}% / Năm
              </span>
            </div>
          </div>

          {/* Minimal monthly column block diagram */}
          <div className="space-y-3">
            <div className="flex justify-between items-end h-24 gap-3 bg-slate-50 dark:bg-slate-950/60 p-4 rounded-xl border border-slate-150 dark:border-slate-850">
              <div className="bg-[#0097A7] h-[40%] rounded-sm flex-1 hover:opacity-85 transition-opacity" />
              <div className="bg-[#0097A7] h-[58%] rounded-sm flex-1 hover:opacity-85 transition-opacity" />
              <div className="bg-[#0097A7] h-[45%] rounded-sm flex-1 hover:opacity-85 transition-opacity" />
              <div className="bg-[#0097A7] h-[82%] rounded-sm flex-1 hover:opacity-85 transition-opacity" />
              <div className="bg-slate-300 dark:bg-slate-800 h-[60%] rounded-sm flex-1 hover:opacity-85 transition-opacity" />
              <div className="bg-[#0097A7] h-[100%] rounded-sm flex-1 hover:opacity-85 transition-opacity" />
            </div>
            <div className="flex justify-between text-[9px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider font-mono">
              <span>T1</span>
              <span>T2</span>
              <span>T3</span>
              <span>T4</span>
              <span>T5</span>
              <span>T6</span>
            </div>
          </div>
        </div>
      </div>

      {/* Downward Row 2: Managing Team (Left) + Vault (Right) */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Team Grid (Spans 1/3) */}
        <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800/85 shadow-sm dark:shadow-xl flex flex-col justify-between">
          <div className="space-y-4">
            <h4 className="text-xs font-bold text-slate-900 dark:text-white uppercase tracking-wider">
              Đội ngũ quản lý
            </h4>

            <div className="divide-y divide-slate-100 dark:divide-slate-800 space-y-3 pt-1">
              {asset.team.map((member, index) => (
                <div key={index} className="flex items-center justify-between py-3">
                  <div className="flex items-center gap-3">
                    <div className={`w-9 h-9 rounded-lg ${member.avatarBg || 'bg-slate-100'} flex items-center justify-center font-bold text-xs text-white shrink-0`}>
                      {member.initials}
                    </div>
                    <div className="text-left">
                      <span className="text-[8px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-wider font-mono">
                        {member.role}
                      </span>
                      <span className="text-xs font-bold text-slate-900 dark:text-slate-200 block">
                        {member.name}
                      </span>
                    </div>
                  </div>

                  <span className="bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 px-2.5 py-1 text-[9px] font-bold text-slate-505 dark:text-slate-405 rounded-md font-mono uppercase">
                    {member.details}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <button className="w-full py-3 bg-slate-100 hover:bg-slate-200 dark:bg-slate-950 dark:hover:bg-slate-800 text-slate-900 dark:text-slate-200 border border-slate-200 dark:border-slate-850 rounded-xl text-xs font-black uppercase tracking-wide transition-colors duration-200 cursor-pointer mt-4">
            Thêm nhân sự
          </button>
        </div>

        {/* Vault Archive File list (Spans 2/3) */}
        <div className="lg:col-span-2 bg-white dark:bg-slate-900 p-6 md:p-8 rounded-2xl border border-slate-200 dark:border-slate-800/85 shadow-sm dark:shadow-xl space-y-6">
          <div className="flex items-center justify-between">
            <h4 className="text-xs font-bold text-slate-900 dark:text-white uppercase tracking-wider">
              Kho hồ sơ (Vault)
            </h4>
            
            <button className="text-xs text-[#0097A7] dark:text-teal-400 hover:underline font-extrabold cursor-pointer">
              Tải lên tài liệu
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {asset.vaultFiles.map((file, index) => (
              <div 
                key={file.id}
                className="bg-slate-50 dark:bg-slate-950/65 border border-slate-200 dark:border-slate-850 p-4 rounded-xl flex items-center justify-between group hover:border-[#0097A7]/50 transition-all cursor-pointer"
              >
                <div className="flex items-center gap-3 w-[80%]">
                  <div className="w-9 h-9 rounded-lg bg-white dark:bg-slate-900 border border-slate-150 dark:border-slate-800 flex items-center justify-center text-slate-500 dark:text-slate-400 shrink-0 group-hover:text-[#0097A7] transition-colors">
                    <FileText size={18} />
                  </div>
                  <div className="text-left min-w-0">
                    <span className="text-xs font-extrabold text-slate-800 dark:text-slate-200 truncate block">
                      {file.name}
                    </span>
                    <span className="text-[9px] font-semibold text-slate-400 dark:text-slate-500 mt-0.5 block">
                      {file.updatedAt} • {file.size}
                    </span>
                  </div>
                </div>

                <button className="w-8 h-8 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex items-center justify-center text-slate-400 dark:text-slate-500 hover:text-slate-900 dark:hover:text-white hover:border-slate-350 transition-colors cursor-pointer">
                  <Download size={13} />
                </button>
              </div>
            ))}
          </div>
        </div>

      </div>

    </div>
  );
};
