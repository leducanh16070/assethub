import React, { useState } from 'react';
import { StickyBar } from '../../components/StickyBar';
import { 
  ResponsiveContainer, 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  Tooltip 
} from 'recharts';
import { 
  Briefcase, 
  TrendingUp, 
  Filter, 
  Search, 
  ArrowUpRight, 
  Download, 
  Calendar,
  AlertOctagon,
  Percent,
  TrendingDown
} from 'lucide-react';

export const PortfolioReport: React.FC = () => {
  const [filterPeriod, setFilterPeriod] = useState<'12' | 'quarter' | 'all'>('12');
  const [searchTerm, setSearchTerm] = useState('');

  // Mock Consolidated Asset Entities matching Image 19
  const originalEntities = [
    { name: 'Elysium Holdings LLC', category: 'Bất động sản', revenue: 2400000, profit: 820000, type: 'BẤT ĐỘNG SẢN' },
    { name: 'Vanguard Tech Fund', category: 'Venture Capital', revenue: 1100000, profit: 142000, type: 'MẠO HIỂM' },
    { name: 'Aeon Capital Advisory', category: 'Cổ phiếu', revenue: 1900000, profit: -45000, type: 'CỔ PHIẾU' },
    { name: 'Royal Plaza REITs', category: 'Bất động sản', revenue: 3200000, profit: 410000, type: 'BẤT ĐỘNG SẢN' },
    { name: 'Genesis BioTech Incubator', category: 'Y tế sản xuất', revenue: 1500000, profit: 320000, type: 'VĂN PHÒNG GIA ĐÌNH' }
  ];

  const filteredEntities = originalEntities.filter(e =>
    e.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    e.category.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // Growth Trend Chart Data
  const trendData = [
    { name: 'T1', nav: 25 },
    { name: 'T2', nav: 27 },
    { name: 'T3', nav: 26 },
    { name: 'T4', nav: 30 },
    { name: 'T5', nav: 32 },
    { name: 'T6', nav: 34 },
    { name: 'T7', nav: 33 },
    { name: 'T8', nav: 36 },
    { name: 'T9', nav: 39 },
    { name: 'T15', nav: 42.89 }
  ];

  return (
    <div className="space-y-6">
      <StickyBar
        title="Báo cáo Hợp nhất"
        subtitle="Tổng hợp toàn diện dữ liệu tài chính từ cấu trúc sở hữu đa tầng. Đưa mọi chỉ số về tỷ giá trung tâm."
        badgeLabel="HỢP NHẤT TOÀN DIỆN"
        badgeColor="emerald"
        actionsSlot={
          <button className="flex items-center gap-2 bg-[#0097A7] text-white text-xs font-bold px-4 py-2.5 rounded-xl uppercase hover:bg-[#00838F] cursor-pointer">
            <Download size={14} /> Xuất Dữ Liệu
          </button>
        }
        filtersSlot={
          <div className="flex items-center gap-3">
            <span className="text-[10px] font-bold text-slate-400 dark:text-slate-550 uppercase flex items-center gap-1 leading-none">
              <Filter size={11} /> Khoảng thời gian:
            </span>
            <div className="flex p-0.5 bg-slate-100 dark:bg-slate-900 rounded-lg border border-slate-200/50 dark:border-slate-800/50">
              <button
                onClick={() => setFilterPeriod('12')}
                className={`px-3 py-1 text-[10px] font-bold uppercase rounded-md transition-all cursor-pointer ${
                  filterPeriod === '12' ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-sm' : 'text-slate-405'
                }`}
              >
                12 Tháng
              </button>
              <button
                onClick={() => setFilterPeriod('quarter')}
                className={`px-3 py-1 text-[10px] font-bold uppercase rounded-md transition-all cursor-pointer ${
                  filterPeriod === 'quarter' ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-sm' : 'text-slate-405'
                }`}
              >
                Quý
              </button>
              <button
                onClick={() => setFilterPeriod('all')}
                className={`px-3 py-1 text-[10px] font-bold uppercase rounded-md transition-all cursor-pointer ${
                  filterPeriod === 'all' ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-sm' : 'text-slate-405'
                }`}
              >
                Tất cả thực thể
              </button>
            </div>
          </div>
        }
        searchSlot={
          <div className="relative">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 dark:text-slate-500 w-4 h-4" />
            <input
              type="text"
              placeholder="Tìm kiếm thực thể..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs pl-10 pr-4 py-2 rounded-xl w-full outline-none focus:border-[#0097A7] dark:text-white"
            />
          </div>
        }
      />

      {/* Main layout (Ảnh 19 layout: Left spans 2, Right spans 1) */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left: TỔNG TÀI SẢN THUẦN (NAV) Chart */}
        <div className="lg:col-span-2 p-6 bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800/80 rounded-3xl shadow-sm flex flex-col justify-between text-left">
          <div>
            <span className="text-[10px] font-bold tracking-widest text-slate-400 dark:text-slate-550 uppercase">
              Tổng tài sản thuần (NAV)
            </span>
            <div className="flex items-baseline gap-2 mt-2">
              <span className="text-4xl font-black tracking-tight text-slate-900 dark:text-white">
                $42,892,100
              </span>
              <span className="text-xl font-bold text-slate-400 dark:text-slate-500">.00</span>
            </div>
            <div className="flex items-center gap-1 text-emerald-500 text-xs font-bold mt-2">
              <ArrowUpRight size={14} />
              <span>+12.4% sụt giảm so với kỳ trước</span>
            </div>
          </div>

          <div className="h-64 w-full mt-6">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={trendData} margin={{ top: 10, right: 0, left: -25, bottom: 0 }}>
                <XAxis 
                  dataKey="name" 
                  tick={{ fontSize: 10, fontWeight: '700' }} 
                  stroke="#94a3b8" 
                  axisLine={false} 
                  tickLine={false} 
                />
                <YAxis 
                  tick={{ fontSize: 10, fontWeight: '700' }} 
                  stroke="#94a3b8" 
                  axisLine={false} 
                  tickLine={false} 
                  tickFormatter={(v) => `$${v}M`}
                />
                <Tooltip 
                  contentStyle={{
                    backgroundColor: 'rgba(15, 23, 42, 0.9)',
                    borderColor: 'rgba(30, 41, 59, 1)',
                    borderRadius: '12px',
                    color: '#fff',
                    fontFamily: 'monospace',
                    fontSize: '11px'
                  }}
                  formatter={(v) => [`$${v}M`, 'Giá trị hợp nhất']}
                />
                <Bar 
                  dataKey="nav" 
                  fill="#cbd5e1" 
                  radius={[4, 4, 0, 0]}
                  style={{ fill: 'var(--color-bar, #cbd5e1)' }} 
                  className="fill-slate-300 dark:fill-slate-700 hover:fill-[#0097A7] transition-all cursor-pointer"
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Right: Risk profile details */}
        <div className="lg:col-span-1 p-6 bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800/80 rounded-3xl shadow-sm text-left flex flex-col justify-between">
          <div className="space-y-1">
            <span className="text-[10px] font-bold tracking-widest text-slate-400 dark:text-slate-550 uppercase">
              Chỉ số rủi ro hợp nhất
            </span>
            <div className="pt-2">
              <span className="text-3xl font-black text-slate-900 dark:text-white">Vừa phải</span>
              <p className="text-[11px] text-slate-500 mt-1">Hệ số Sharpe: 1.82</p>
            </div>
          </div>

          {/* Dải màu rủi ro Trượt */}
          <div className="my-6">
            <div className="flex justify-between text-[9px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest mb-2">
              <span>Thấp</span>
              <span>Cao</span>
            </div>
            {/* Color gradient track */}
            <div className="w-full h-2 rounded-full bg-gradient-to-r from-emerald-500 via-amber-500 to-rose-500 relative">
              {/* Con trỏ định vị ở dải vừa phải (giữa) */}
              <div className="absolute left-[55%] -top-1 w-4 h-4 bg-slate-900 dark:bg-white border-2 border-white dark:border-slate-900 rounded-full shadow-md cursor-pointer -translate-x-1/2" />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4 border-t border-slate-100 dark:border-slate-800 pt-4">
            <div className="bg-slate-50 dark:bg-slate-800/30 p-3 rounded-xl">
              <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wider block">VOLATILITY</span>
              <span className="text-base font-extrabold text-slate-800 dark:text-slate-100 mt-1 block">4.2%</span>
            </div>
            <div className="bg-slate-50 dark:bg-slate-800/30 p-3 rounded-xl">
              <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wider block">BETA</span>
              <span className="text-base font-extrabold text-slate-800 dark:text-slate-100 mt-1 block">0.85</span>
            </div>
          </div>
        </div>
      </div>

      {/* Lower Section: Entity Details & Central Cashflow */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Entities and P&L */}
        <div className="lg:col-span-2 p-6 bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800/80 rounded-3xl shadow-sm text-left">
          <div className="flex items-center justify-between mb-4 border-b border-slate-100 dark:border-slate-800 pb-3">
            <h3 className="text-sm font-extrabold tracking-widest uppercase text-slate-850 dark:text-white">
              Báo cáo P&L theo thực thể
            </h3>
            <button className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 text-xs font-bold uppercase transition-colors">
              •••
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs uppercase font-bold">
              <thead>
                <tr className="border-b border-slate-100 dark:border-slate-800 text-[9px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider">
                  <th className="pb-3">Thực thể</th>
                  <th className="pb-3">Doanh thu (VND equivalent)</th>
                  <th className="pb-3 text-right">Lợi nhuận ròng</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800/50">
                {filteredEntities.map((ent) => (
                  <tr key={ent.name} className="hover:bg-slate-50 dark:hover:bg-slate-800/10 transition-colors text-[11px] tracking-wide">
                    <td className="py-3.5 space-y-0.5">
                      <span className="block text-slate-800 dark:text-slate-200">{ent.name}</span>
                      <span className="block text-[9px] text-slate-400 dark:text-slate-500 font-semibold">{ent.category}</span>
                    </td>
                    <td className="py-3.5 text-slate-500 dark:text-slate-400 font-mono">
                      ${(ent.revenue).toLocaleString()}
                    </td>
                    <td className={`py-3.5 text-right font-mono ${ent.profit >= 0 ? 'text-emerald-500' : 'text-rose-500'}`}>
                      {ent.profit >= 0 ? '+' : ''}${(ent.profit).toLocaleString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Central Cashflow bar representations */}
        <div className="lg:col-span-1 p-6 bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800/80 rounded-3xl shadow-sm text-left flex flex-col justify-between">
          <div>
            <h4 className="text-[10px] font-extrabold tracking-widest text-slate-400 dark:text-slate-500 uppercase">
              Dòng tiền tập trung (Cash Flow)
            </h4>
          </div>

          <div className="space-y-6 my-6">
            {/* Inflow bar */}
            <div className="space-y-2">
              <div className="flex justify-between items-baseline text-xs font-bold">
                <span className="text-slate-405 uppercase tracking-wide">INFLOW</span>
                <span className="text-lg font-black text-slate-900 dark:text-white font-mono">$12.4M</span>
              </div>
              <div className="w-full bg-slate-105 dark:bg-slate-800 h-8 rounded-lg overflow-hidden relative">
                {/* 100% thick black block representation */}
                <div className="bg-slate-900 dark:bg-slate-300 h-full w-[85%] rounded-lg transition-all" />
              </div>
            </div>

            {/* Outflow bar */}
            <div className="space-y-2">
              <div className="flex justify-between items-baseline text-xs font-bold">
                <span className="text-slate-405 uppercase tracking-wide">OUTFLOW</span>
                <span className="text-lg font-black text-slate-900 dark:text-white font-mono">$8.2M</span>
              </div>
              <div className="w-full bg-slate-105 dark:bg-slate-800 h-8 rounded-lg overflow-hidden relative">
                {/* 55% grey block representation */}
                <div className="bg-slate-600 dark:bg-slate-500 h-full w-[55%] rounded-lg transition-all" />
              </div>
            </div>
          </div>

          <div className="text-[10px] text-slate-400 hover:text-slate-600 cursor-pointer text-center font-bold tracking-widest transition-colors">
            XEM CHI TIẾT DÒNG TIỀN TRUNG TÂM
          </div>
        </div>

      </div>
    </div>
  );
};
