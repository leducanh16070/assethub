import React from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { 
  Building, 
  TrendingUp, 
  History, 
  ShieldAlert, 
  MoreHorizontal, 
  User, 
  Activity, 
  CheckCircle, 
  Smartphone, 
  Calendar,
  AlertCircle,
  Phone,
  FileText,
  Users,
  Compass,
  Plus
} from 'lucide-react';
import { mockClients, ClientDecisionMaker, ClientOwnedAsset } from '../../mock/clientData';

export const ClientDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  // Find client, fall back to default
  const client = mockClients.find(c => c.id === id) || mockClients[0];

  // Allocation Colors mapping helper
  const getAllocationColor = (category: string) => {
    switch (category) {
      case 'realEstate': return 'bg-teal-500';
      case 'equities': return 'bg-emerald-500';
      case 'privateDebt': return 'bg-blue-500';
      case 'alternatives': return 'bg-amber-500';
      case 'liquidity': return 'bg-slate-400';
      default: return 'bg-slate-500';
    }
  };

  const getEventIcon = (type: string) => {
    switch (type) {
      case 'call':
        return <Phone size={14} className="text-teal-500" />;
      case 'report':
        return <FileText size={14} className="text-blue-500" />;
      case 'agreement':
        return <CheckCircle size={14} className="text-emerald-500" />;
      case 'meeting':
        return <Users size={14} className="text-amber-500" />;
      default:
        return <Activity size={14} className="text-slate-400" />;
    }
  };

  return (
    <div className="space-y-6 text-left">
      {/* 1. Client Premium Dossier Summary Header */}
      <div className="p-8 md:p-10 rounded-3xl bg-white dark:bg-slate-950 border border-slate-200/80 dark:border-slate-800/80 shadow-sm transition-all duration-250 flex flex-col lg:flex-row lg:items-center justify-between gap-8">
        <div className="space-y-4 max-w-2xl">
          <div className="flex flex-wrap items-center gap-2.5">
            <span className="bg-[#0097A7]/10 dark:bg-teal-500/10 text-[#0097A7] dark:text-teal-400 text-[10px] font-black tracking-widest uppercase px-3 py-1 rounded-md font-mono select-none">
              {client.segment}
            </span>
            <span className="text-[10px] font-mono tracking-wider font-bold text-slate-400 dark:text-slate-500 uppercase">
              Mã: {client.code}
            </span>
          </div>

          <h2 className="text-2xl md:text-3.5xl font-black text-slate-900 dark:text-white tracking-tight uppercase leading-none">
            {client.name}
          </h2>

          <p className="text-slate-505 dark:text-slate-400 text-xs md:text-sm leading-relaxed font-normal">
            {client.description}
          </p>
        </div>

        {/* Global Total Assets Under Management widget */}
        <div className="text-left py-4 px-6 rounded-2xl bg-slate-50 dark:bg-slate-900/40 border border-slate-200/40 dark:border-slate-800/40 shrink-0 self-start lg:self-center min-w-[240px]">
          <span className="text-[10px] font-bold tracking-wider text-slate-400 dark:text-slate-500 uppercase">
            Tổng tài sản quản lý (AUM)
          </span>
          <div className="text-3xl font-black text-slate-900 dark:text-white tracking-wider mt-1.5 font-sans">
            {client.aumFormatted}
          </div>
          <p className="text-[10px] font-bold text-emerald-500 flex items-center gap-1 mt-2 font-mono">
            <TrendingUp size={12} />
            +{client.aumGrowthPct}% so với Quý trước
          </p>
        </div>
      </div>

      {/* 2. Double Horizontal Blocks: AUM Strategic Allocation vs Interaction Log */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* LEFT COLUMN: Deep Strategic Asset Allocation details with specific indicators (Spans 2 cols) */}
        <div className="lg:col-span-2 space-y-6">
          <div className="p-6 md:p-8 rounded-3xl bg-white dark:bg-slate-950 border border-slate-200/80 dark:border-slate-800/80 shadow-sm transition-colors duration-250 flex flex-col justify-between min-h-[420px]">
            <div>
              <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-900 pb-4 mb-6">
                <h3 className="text-xs font-black tracking-widest text-slate-400 dark:text-slate-500 uppercase">
                  Phân phối tài sản chiến lược
                </h3>
              </div>

              {/* Multi Category Custom progress visualization */}
              <div className="space-y-5">
                {/* Visual combined bar */}
                <div className="h-4 rounded-full bg-slate-100 dark:bg-slate-900 overflow-hidden flex">
                  {Object.entries(client.allocation).map(([key, value]) => {
                    const widthPct = `${value}%`;
                    return value > 0 ? (
                      <div 
                        key={key} 
                        style={{ width: widthPct }} 
                        className={`${getAllocationColor(key)} h-full transition-all duration-300 first:rounded-l-full last:rounded-r-full`}
                        title={`${key.toUpperCase()}: ${value}%`}
                      />
                    ) : null;
                  })}
                </div>

                {/* Sub Categorized numerical blocks representing strategic indicators */}
                <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 pt-2">
                  {[
                    { key: 'realEstate', label: 'REAL ESTATE', pct: client.allocation.realEstate },
                    { key: 'equities', label: 'EQUITIES', pct: client.allocation.equities },
                    { key: 'privateDebt', label: 'PRIVATE DEBT', pct: client.allocation.privateDebt },
                    { key: 'alternatives', label: 'ALTERNATIVES', pct: client.allocation.alternatives },
                    { key: 'liquidity', label: 'LIQUIDITY', pct: client.allocation.liquidity }
                  ].map(item => (
                    <div key={item.key} className="text-left space-y-1 p-2 bg-slate-50/50 dark:bg-slate-900/20 rounded-xl border border-slate-100 dark:border-slate-900/40">
                      <div className="flex items-center gap-1.5">
                        <span className={`w-2 h-2 rounded-full ${getAllocationColor(item.key)}`} />
                        <span className="text-[9px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest">
                          {item.label}
                        </span>
                      </div>
                      <span className="text-sm font-black text-slate-950 dark:text-white font-sans block pt-0.5">
                        {item.pct}%
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Bottom Strategic Indicators matched with the specification screenshot */}
            <div className="grid grid-cols-3 gap-4 border-t border-slate-100 dark:border-slate-900 pt-6 mt-8">
              <div className="text-left">
                <span className="text-[9px] font-black tracking-widest text-slate-400 dark:text-slate-500 uppercase">
                  Rủi ro hệ thống
                </span>
                <p className="text-base font-extrabold text-slate-900 dark:text-white mt-1">
                  {client.systemicRisk}
                </p>
              </div>

              <div className="text-left">
                <span className="text-[9px] font-black tracking-widest text-slate-400 dark:text-slate-500 uppercase">
                  Thanh khoản 30 ngày
                </span>
                <p className="text-base font-extrabold text-[#0097A7] dark:text-teal-400 mt-1 font-mono">
                  ${client.liquidity30Days}
                </p>
              </div>

              <div className="text-left">
                <span className="text-[9px] font-black tracking-widest text-slate-400 dark:text-slate-500 uppercase">
                  Biến động mục tiêu
                </span>
                <p className="text-base font-extrabold text-slate-900 dark:text-white mt-1 font-mono">
                  {client.targetVolatility}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN: Chronological Interaction Timeline (Spans 1 col) */}
        <div className="lg:col-span-1">
          <div className="p-6 md:p-8 rounded-3xl bg-white dark:bg-slate-950 border border-slate-200/80 dark:border-slate-800/80 shadow-sm transition-colors duration-250 h-full flex flex-col justify-between">
            <div className="space-y-4">
              <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-900 pb-4 mb-4">
                <h3 className="text-xs font-black tracking-widest text-slate-400 dark:text-slate-500 uppercase">
                  Lịch sử tương tác
                </h3>
                <button className="text-slate-400 hover:text-[#0097A7] dark:hover:text-teal-400 cursor-pointer p-0.5 rounded-md hover:bg-slate-100 dark:hover:bg-slate-900 transition-colors">
                  <Plus size={16} />
                </button>
              </div>

              {/* Vertical timeline items */}
              <div className="relative border-l border-slate-200 dark:border-slate-800 pl-4 space-y-6 py-2">
                {client.timeline.map((event, index) => (
                  <div key={index} className="relative group text-left">
                    {/* Visual Dot */}
                    <span className="absolute -left-[23px] top-1 bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 w-4 h-4 rounded-full flex items-center justify-center shadow-xs">
                      {getEventIcon(event.type)}
                    </span>
                    
                    <div className="space-y-1">
                      <div className="flex items-center justify-between">
                        <span className="text-[9px] font-black tracking-wider text-slate-400 dark:text-slate-500 uppercase">
                          {event.date} {event.time && `• ${event.time}`}
                        </span>
                      </div>
                      <h4 className="text-xs font-bold text-slate-900 dark:text-white group-hover:text-[#0097A7] transition-colors leading-tight">
                        {event.title}
                      </h4>
                      <p className="text-[11px] text-slate-405 dark:text-slate-450 leading-relaxed font-normal">
                        {event.description}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <button className="w-full mt-6 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 hover:border-[#0097A7] dark:hover:border-teal-400/50 hover:bg-slate-50 dark:hover:bg-slate-900/60 transition-all font-bold text-[10px] uppercase tracking-wider text-slate-500 dark:text-slate-450 cursor-pointer">
              Xem tất cả tương tác
            </button>
          </div>
        </div>
      </div>

      {/* 3. Decision snapshot and Risk Spectrum section */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Left side: Decision structures */}
        <div className="p-6 md:p-8 rounded-3xl bg-white dark:bg-slate-950 border border-slate-200/80 dark:border-slate-800/80 shadow-sm transition-colors duration-250 space-y-6">
          <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-900 pb-4">
            <h3 className="text-xs font-black tracking-widest text-slate-400 dark:text-slate-500 uppercase">
              Cấu trúc ra quyết định
            </h3>
            <button 
              onClick={() => navigate(`/clients/decision/${client.id}`)}
              className="text-[#0097A7] hover:text-[#00838F] text-[10px] font-bold uppercase tracking-wider transition-colors cursor-pointer"
            >
              Xem Sơ Đồ
            </button>
          </div>

          <div className="space-y-4">
            {client.decisionMakers.map((maker, idx) => (
              <div 
                key={idx} 
                className="flex items-center justify-between p-3 rounded-2xl border border-slate-100 dark:border-slate-900/60 bg-slate-50/50 dark:bg-slate-900/10 text-xs"
              >
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center font-bold text-[10px] text-slate-500 dark:text-slate-400 border border-slate-200/40 dark:border-slate-700/40">
                    {maker.initials}
                  </div>
                  <div>
                    <h4 className="font-bold text-slate-950 dark:text-white">{maker.name}</h4>
                    <p className="text-[10px] text-slate-400 dark:text-slate-500">{maker.role}</p>
                  </div>
                </div>

                <span className={`px-2.5 py-0.5 rounded-md text-[9px] font-black uppercase font-mono border ${
                  maker.authority === 'Veto Power'
                    ? 'bg-slate-950 text-white border-transparent dark:bg-slate-800 dark:border-slate-700'
                    : maker.authority === 'Executor'
                    ? 'bg-slate-100 text-slate-700 dark:bg-slate-900 dark:text-slate-350 border-slate-200 dark:border-slate-800'
                    : 'bg-slate-100/60 text-slate-500 dark:bg-slate-900/50 dark:text-slate-450 border-slate-200/60 dark:border-slate-850'
                }`}>
                  {maker.authority}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Right side: Premium Risk Spectrum container */}
        <div className="p-6 md:p-8 rounded-3xl bg-[#0a0f1d] text-white border border-slate-800/30 shadow-sm flex flex-col justify-between min-h-[280px]">
          <div className="space-y-1">
            <span className="text-[9px] font-black tracking-widest text-[#0097A7] uppercase">
              RISK SPECTRUM
            </span>
            <h3 className="text-xl md:text-2xl font-semibold tracking-tight leading-relaxed max-w-sm">
              {client.riskText.replaceAll('tăng trưởng mạnh', '✈️ tăng trưởng mạnh')}
            </h3>
          </div>

          {/* Interactive Styled Slider bar representation */}
          <div className="space-y-4 py-4">
            <div className="relative pt-1">
              <div className="overflow-hidden h-1.5 text-xs flex rounded bg-slate-800">
                <div 
                  style={{ width: `${client.riskSliderPosition}%` }} 
                  className="shadow-none flex flex-col text-center whitespace-nowrap text-white justify-center bg-gradient-to-r from-teal-500 to-[#0097A7] rounded-full transition-all duration-300"
                />
              </div>
              
              {/* Slider thumb marker placement */}
              <div 
                style={{ left: `calc(${client.riskSliderPosition}% - 6px)` }} 
                className="absolute top-0 w-3 h-3 rounded-full bg-white border-2 border-[#0097A7] shadow-md transition-all duration-300"
              />
            </div>

            <div className="flex justify-between items-center text-[10px] font-bold tracking-wider text-slate-500 uppercase">
              <span>CONSERVATIVE</span>
              <span>AGGRESSIVE</span>
            </div>
          </div>
        </div>
      </div>

      {/* 4. Custody list of owned assets */}
      <div className="bg-white dark:bg-slate-950 rounded-3xl border border-slate-200/80 dark:border-slate-800/80 overflow-hidden shadow-sm transition-colors duration-250">
        <div className="p-6 border-b border-slate-100 dark:border-slate-900">
          <h3 className="text-xs font-black tracking-widest text-slate-400 dark:text-slate-500 uppercase">
            Danh mục tài sản sở hữu
          </h3>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full border-collapse">
            <thead>
              <tr className="bg-slate-50/50 dark:bg-slate-900/30 text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider text-left border-b border-slate-100 dark:border-slate-900">
                <th className="py-4 px-6">Tên Tài Sản</th>
                <th className="py-4 px-6">Phần loại</th>
                <th className="py-4 px-6 text-right">Giá Trị Hiện Tại</th>
                <th className="py-4 px-6 text-right">Lợi Nhuận Năm</th>
                <th className="py-4 px-6 text-center">Thao Tác</th>
              </tr>
            </thead>
            <tbody>
              {client.ownedAssets.map((asset) => (
                <tr 
                  key={asset.id}
                  className="group border-b border-slate-100 dark:border-slate-900/60 hover:bg-slate-50/20 dark:hover:bg-slate-900/10 transition-colors duration-150 text-xs text-slate-800 dark:text-slate-300"
                >
                  <td className="py-4 px-6">
                    <div className="text-left font-bold text-slate-900 dark:text-white text-xs">
                      {asset.name}
                    </div>
                    {asset.type && (
                      <span className="text-[10px] text-slate-405 dark:text-slate-505 font-medium mt-0.5 block">
                        {asset.type}
                      </span>
                    )}
                  </td>
                  <td className="py-4 px-6 text-left">
                    <span className="inline-block px-2 py-0.5 rounded-md text-[9px] font-bold uppercase tracking-wider bg-slate-100 dark:bg-slate-900 text-slate-500 dark:text-slate-400 border border-slate-200/50 dark:border-slate-800/10">
                      {asset.category}
                    </span>
                  </td>
                  <td className="py-4 px-6 text-right font-black font-sans text-slate-900 dark:text-slate-100">
                    ${asset.value.toLocaleString()}
                  </td>
                  <td className={`py-4 px-6 text-right font-black font-mono ${asset.yieldPct >= 0 ? 'text-emerald-500' : 'text-rose-500'}`}>
                    {asset.yieldPct >= 0 ? '+' : ''}{asset.yieldPct}%
                  </td>
                  <td className="py-4 px-6 text-center">
                    <button className="text-slate-400 hover:text-[#0097A7] dark:hover:text-teal-400 transition-colors p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-900 inline-flex items-center justify-center cursor-pointer">
                      <MoreHorizontal size={14} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
