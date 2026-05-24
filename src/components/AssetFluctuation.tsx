import React, { useState } from 'react';
import { 
  DetailedAsset 
} from './assetData';
import { 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer 
} from 'recharts';
import { 
  ArrowUpRight, 
  BadgeHelp,
  Calendar,
  Building2,
  ChevronDown,
  Clock,
  ExternalLink,
  Info,
  Layers,
  Sparkles,
  TrendingUp,
  Award
} from 'lucide-react';

interface AssetFluctuationProps {
  darkMode: boolean;
  assetsState: DetailedAsset[];
}

export const AssetFluctuation: React.FC<AssetFluctuationProps> = ({ 
  darkMode, 
  assetsState
}) => {
  // Select active asset to track
  const [selectedAssetId, setSelectedAssetId] = useState<string>(assetsState[0]?.id || '');
  const [timeframe, setTimeframe] = useState<'1Y' | '5Y' | 'MAX'>('5Y');

  const selectedAsset = assetsState.find(a => a.id === selectedAssetId) || assetsState[0];

  if (!selectedAsset) {
    return (
      <div className="p-8 text-center text-slate-400">
        Không có dữ liệu tài sản để xem biến động.
      </div>
    );
  }

  const formatVND = (num: number) => {
    return new Intl.NumberFormat('vi-VN').format(num) + ' VND';
  };

  // Static event reasons for price changes, mapped visually per asset type to look extremely premium!
  const fluctuationReasons = [
    { date: 'THÁNG 03, 2024', title: 'Thị trường hồi phục', desc: 'Nhu cầu bất động sản cao cấp khu Đông TP.HCM tăng 15% sau khi các chính sách tín dụng được nới lỏng.' },
    { date: 'THÁNG 08, 2022', title: 'Hạ tầng giao thông', desc: 'Khởi công tuyến đường vành đai và cầu nối trực tiếp vào trung tâm tài chính, tạo đà tăng giá mạnh.' },
    { date: 'THÁNG 12, 2019', title: 'Nâng cấp tài sản', desc: 'Hoàn thiện gói nội thất cao cấp và cảnh quan sân vườn theo tiêu chuẩn quốc tế.' }
  ];

  // Axis styling depending on darkMode
  const gridColor = darkMode ? '#1e293b' : '#e2e8f0';
  const labelColor = darkMode ? '#94a3b8' : '#64748b';

  return (
    <div className="space-y-6 animate-fadeIn transition-colors duration-250">
      
      {/* Dynamic Selector Header */}
      <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-4">
        <div>
          <span className="text-[10px] font-black text-[#0097A7] dark:text-teal-400 tracking-widest uppercase block font-mono">
            Tài sản &rsaquo; {selectedAsset.name}
          </span>
          <h1 className="text-2xl md:text-3xl font-extrabold text-slate-900 dark:text-white mt-1 tracking-tight">
            Định giá & Biến động
          </h1>
          <p className="text-slate-500 dark:text-slate-400 text-xs mt-1">
            Theo dõi lịch sử giá trị thực tế dựa trên các báo cáo thẩm định chuyên sâu và biến động thị trường khu vực.
          </p>
        </div>

        {/* Dropdown selector */}
        <div className="relative inline-block w-full sm:w-80">
          <label className="text-[9px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest block mb-1">
            Chọn tài sản phân tích
          </label>
          <div className="relative">
            <select
              value={selectedAssetId}
              onChange={e => setSelectedAssetId(e.target.value)}
              className="appearance-none w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-800 dark:text-white text-xs font-bold rounded-xl pl-4 pr-10 py-3 focus:outline-none focus:border-[#0097A7] transition-all cursor-pointer shadow-sm text-left uppercase tracking-wide"
            >
              {assetsState.map(a => (
                <option key={a.id} value={a.id}>
                  {a.name} ({a.id})
                </option>
              ))}
            </select>
            <ChevronDown size={14} className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 dark:text-slate-500 pointer-events-none" />
          </div>
        </div>
      </div>

      {/* Primary Row: Chart Canvas (Left) + Performance Summary Side Stats (Right) */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Recharts area chart with custom tooltips */}
        <div className="lg:col-span-2 bg-white dark:bg-slate-900 p-6 md:p-8 rounded-2xl border border-slate-200 dark:border-slate-800/85 shadow-sm dark:shadow-xl space-y-6">
          <div className="flex justify-between items-center">
            <h3 className="text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider font-mono">
              Biểu đồ lịch sử giá trị (2018 - 2024)
            </h3>
            
            {/* Range Toggle Controls */}
            <div className="flex p-1 bg-slate-100 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg">
              {(['1Y', '5Y', 'MAX'] as const).map(item => (
                <button
                  key={item}
                  onClick={() => setTimeframe(item)}
                  className={`px-3 py-1.5 rounded-md text-[9px] font-bold uppercase tracking-wider transition-all duration-200 cursor-pointer ${
                    timeframe === item
                      ? 'bg-[#0097A7] text-white shadow-sm'
                      : 'text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
                  }`}
                >
                  {item}
                </button>
              ))}
            </div>
          </div>

          <div className="h-[280px] w-full mt-4">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={selectedAsset.chartHistory} margin={{ top: 10, right: 10, left: 10, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorValue" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#0097A7" stopOpacity={0.25}/>
                    <stop offset="95%" stopColor="#0097A7" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke={gridColor} vertical={false} />
                <XAxis 
                  dataKey="year" 
                  stroke={labelColor} 
                  fontSize={10} 
                  tickLine={false}
                  axisLine={false} 
                  dy={10}
                  className="font-mono font-bold"
                />
                <YAxis 
                  stroke={labelColor} 
                  fontSize={10} 
                  tickLine={false}
                  axisLine={false}
                  tickFormatter={tick => (tick / 1000000000).toFixed(0) + 'B'}
                  className="font-mono font-bold"
                />
                <Tooltip 
                  formatter={(value: any) => [formatVND(value), 'Định giá']}
                  contentStyle={{
                    backgroundColor: darkMode ? '#0f172a' : '#ffffff',
                    borderColor: '#0097A7',
                    borderRadius: '12px',
                    fontSize: '11px',
                    color: darkMode ? '#fff' : '#000',
                    fontFamily: 'monospace'
                  }}
                />
                <Area 
                  type="monotone" 
                  dataKey="value" 
                  stroke="#0097A7" 
                  strokeWidth={2.5} 
                  fillOpacity={1} 
                  fill="url(#colorValue)" 
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Sidebar key metrics panel */}
        <div className="space-y-6">
          {/* Main indicators card */}
          <div className="bg-[#0b1329] text-white p-6 rounded-2xl border border-slate-800/60 shadow-xl space-y-6 relative overflow-hidden">
            <div className="absolute right-0 top-0 w-24 h-24 bg-[#0097A7]/10 rounded-full blur-2xl" />
            
            <div className="space-y-1">
              <span className="text-[9px] font-bold text-slate-400 tracking-widest uppercase block">
                GIÁ TRỊ HIỆN TẠI
              </span>
              <div className="text-xl md:text-2xl font-black text-[#0097A7] font-mono tracking-tight">
                {formatVND(selectedAsset.value)}
              </div>
              <span className="text-[10px] text-emerald-400 font-bold block mt-1">
                &nbsp;▲ +{selectedAsset.growth6M}% so với năm trước
              </span>
            </div>

            <div className="space-y-4 border-t border-slate-800 pt-5">
              <div>
                <span className="text-[10px] font-semibold text-slate-400 tracking-wider block">
                  Tăng trưởng vòng 5 năm:
                </span>
                <span className="text-base font-bold text-white block mt-0.5">
                  +45.8%
                </span>
              </div>

              <div>
                <span className="text-[10px] font-semibold text-slate-400 tracking-wider block">
                  Lợi nhuận gộp ước tính YTD:
                </span>
                <span className="text-base font-bold text-teal-400 block mt-0.5 font-mono">
                  {(selectedAsset.value * 0.12).toLocaleString('vi-VN')} VND
                </span>
              </div>
            </div>

            <button className="w-full py-3 bg-white hover:bg-slate-100 text-slate-900 text-xs font-black rounded-xl uppercase transition-colors duration-200 cursor-pointer text-center">
              Yêu cầu tái định giá
            </button>
          </div>

          {/* Lý do biến động timeline */}
          <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800/85 shadow-sm space-y-4">
            <h4 className="text-xs font-bold text-slate-950 dark:text-white uppercase tracking-wider">
              Lý do biến động chính
            </h4>
            
            <div className="space-y-4">
              {fluctuationReasons.map((item, index) => (
                <div key={index} className="flex gap-3 items-start relative pl-1">
                  {/* Circle layout dot */}
                  <div className="w-2.5 h-2.5 rounded-full bg-slate-950 dark:bg-emerald-500 border-2 border-white dark:border-slate-900 shadow-sm mt-1 shrink-0 z-10" />
                  {index !== fluctuationReasons.length - 1 && (
                    <div className="absolute left-[5.5px] top-3 bottom-0 w-0.5 bg-slate-100 dark:bg-slate-800" />
                  )}
                  <div className="space-y-1">
                    <span className="text-[9px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest block font-mono">
                      {item.date}
                    </span>
                    <span className="text-xs font-bold text-slate-800 dark:text-slate-200 block">
                      {item.title}
                    </span>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed">
                      {item.desc}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>

        </div>
      </div>

      {/* Tables & Valuations Section */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800/85 shadow-sm dark:shadow-xl overflow-hidden">
        <div className="p-6 border-b border-secondary/15 flex items-center justify-between">
          <h3 className="text-sm font-bold text-slate-900 dark:text-white uppercase tracking-wider">
            Bảng định giá chi tiết
          </h3>
          <button className="text-[#0097A7] dark:text-teal-400 hover:underline text-xs font-bold flex items-center gap-1.5 cursor-pointer">
            <Award size={14} />
            Xuất báo cáo PDF
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 dark:bg-slate-950 text-[10px] font-black tracking-widest text-slate-400 dark:text-slate-500 uppercase border-b border-slate-200 dark:border-slate-800">
                <th className="py-4 px-6">Ngày định giá</th>
                <th className="py-4 px-6">GIÁ TRỊ (VND)</th>
                <th className="py-4 px-6">% BIẾN ĐỘNG</th>
                <th className="py-4 px-6">ĐƠN VỊ THẨM ĐỊNH</th>
                <th className="py-4 px-6 text-right">TRẠNG THÁI</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {selectedAsset.fluctuationHistory.map((row, idx) => (
                <tr key={idx} className="hover:bg-slate-50/50 dark:hover:bg-slate-900/40 transition-colors">
                  <td className="py-4 px-6 text-xs text-slate-600 dark:text-slate-300 font-bold">{row.date}</td>
                  <td className="py-4 px-6 text-xs text-slate-905 dark:text-white font-extrabold font-mono">{formatVND(row.value)}</td>
                  <td className={`py-4 px-6 text-xs font-bold font-mono ${
                    row.changePct > 0 ? 'text-emerald-500' : row.changePct < 0 ? 'text-rose-500' : 'text-slate-400'
                  }`}>
                    {row.changePct > 0 ? `+${row.changePct}%` : row.changePct < 0 ? `${row.changePct}%` : '0.0%'}
                  </td>
                  <td className="py-4 px-6 text-xs text-slate-605 dark:text-slate-400 font-semibold">{row.auditor}</td>
                  <td className="py-4 px-6 text-right">
                    <span className="inline-flex items-center gap-1 bg-emerald-500/10 border border-emerald-500/30 text-emerald-500 dark:text-emerald-400 px-2.5 py-1 rounded-md text-[10px] font-bold tracking-widest uppercase">
                      {row.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Bottom section risk summary */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2">
        <div className="bg-slate-50 dark:bg-slate-950 p-5 rounded-xl border border-slate-200 dark:border-slate-800 text-xs font-bold">
          <div className="flex justify-between items-center mb-2">
            <span className="text-slate-400 uppercase tracking-widest block text-[9px]">PHÂN TÍCH RỦI RO</span>
            <span className="text-amber-500 font-extrabold uppercase tracking-widest text-[10px]">TRUNG BÌNH</span>
          </div>
          <div className="w-full bg-slate-200 dark:bg-slate-800 h-1.5 rounded-full mt-3 overflow-hidden">
            <div className="bg-amber-500 h-1.5 rounded-full w-[50%]" />
          </div>
          <p className="text-[10px] text-slate-400 font-medium leading-relaxed mt-3">
            Dự kiến thời gian chuyển nhượng khoảng 6-9 tháng dựa trên dữ liệu giao dịch khu vực.
          </p>
        </div>
      </div>

    </div>
  );
};
