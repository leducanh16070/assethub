import React from 'react';
import { Area, Bar, ComposedChart, ResponsiveContainer, XAxis, Tooltip, BarChart } from 'recharts';
import { MonthlyAUM, CashflowData } from '../types';
import { TrendingUp } from 'lucide-react';
import { AnimatedCounter } from './common/AnimatedCounter';

interface AUMChartProps {
  aumData: MonthlyAUM[];
  totalAum?: number;
  growthPct?: number;
  darkMode: boolean;
}

interface CashflowCardProps {
  cashflowData: CashflowData[];
  darkMode: boolean;
}

export const AUMChart: React.FC<AUMChartProps> = ({ aumData, totalAum, growthPct, darkMode }) => {
  const displayTotalAum = totalAum !== undefined ? totalAum : 4280500;
  const displayGrowthPct = growthPct !== undefined ? growthPct : 12.4;

  const formatCurrency = (num: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      maximumFractionDigits: 0,
    }).format(num);
  };

  const CustomAUMTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      const data = payload[0].payload;
      return (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-3.5 shadow-xl text-left">
          <p className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest">{data.month}</p>
          <p className="text-sm font-bold text-slate-800 dark:text-white mt-1 font-mono">{formatCurrency(data.aum)}</p>
          {data.isCurrent && (
            <span className="inline-block mt-1.5 text-[9px] font-bold text-[#0097A7] bg-[#0097A7]/10 px-1.5 py-0.5 rounded border border-[#0097A7]/20 uppercase">
              Thực tế hiện tại
            </span>
          )}
        </div>
      );
    }
    return null;
  };

  return (
    <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800/80 rounded-2xl p-6 shadow-sm dark:shadow-xl flex flex-col justify-between h-full transition-colors duration-250">
      <div>
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-4">
          <div className="text-left">
            <span className="text-xs font-bold tracking-wider text-slate-400 dark:text-slate-500 uppercase block mb-1">
              TỔNG TÀI SẢN QUẢN LÝ (AUM)
            </span>
            <div className="flex items-baseline gap-3">
              <span className="text-2xl md:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight font-mono">
                <AnimatedCounter value={displayTotalAum} prefix="$" suffix="" />
              </span>
              <div className="flex items-center gap-1 text-[11px] font-extrabold text-emerald-500 bg-emerald-500/10 px-2.5 py-1 rounded-full border border-emerald-500/20">
                <TrendingUp size={11} />
                <span>{displayGrowthPct >= 0 ? `+${displayGrowthPct}%` : `${displayGrowthPct}%`}</span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-1.5 text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider bg-slate-100 dark:bg-slate-950 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-800/50 self-start md:self-center">
            <span className="w-1.5 h-1.5 rounded-full bg-[#0097A7] animate-pulse" />
            <span>Chỉ số cập nhật</span>
          </div>
        </div>

        <div className="h-64 w-full relative pt-6">
          <div className="absolute top-0 right-[4.5%] z-10 flex flex-col items-center">
            <span className="bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-950 text-[10px] font-extrabold px-3 py-1 rounded shadow-md border border-slate-800 dark:border-white tracking-wide uppercase">
              Hiện tại
            </span>
            <div className="w-0.5 h-3 bg-slate-900 dark:bg-slate-100" />
          </div>

          <ResponsiveContainer width="100%" height="100%">
            <ComposedChart data={aumData} margin={{ top: 10, right: 30, left: 10, bottom: 0 }}>
              <defs>
                <linearGradient id="aum-area-grad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#0097A7" stopOpacity={0.25} />
                  <stop offset="95%" stopColor="#0097A7" stopOpacity={0.00} />
                </linearGradient>
              </defs>

              <XAxis 
                dataKey="month" 
                stroke={darkMode ? "#475569" : "#94a3b8"} 
                fontSize={10} 
                fontWeight="bold"
                tickLine={false}
                axisLine={false}
                dy={12}
              />

              <Tooltip content={<CustomAUMTooltip />} cursor={{ stroke: darkMode ? 'rgba(255, 255, 255, 0.08)' : 'rgba(0, 0, 0, 0.04)', strokeWidth: 1 }} />

              <Bar 
                dataKey="barValue" 
                radius={[6, 6, 0, 0]} 
                maxBarSize={32}
                shape={(props: any) => {
                  const { x, y, width, height, index } = props;
                  const isLast = index === aumData.length - 1;
                  // In light mode, default bar is active gray. In dark mode, it is slate gray. Last active is always Teal (#0097A7)
                  const defaultBarColor = darkMode ? '#1e293b' : '#e2e8f0';
                  return (
                    <rect 
                      x={x} 
                      y={y} 
                      width={width} 
                      height={height} 
                      rx={5} 
                      ry={5} 
                      fill={isLast ? '#0097A7' : defaultBarColor} 
                      className="transition-all duration-300 hover:opacity-80 cursor-pointer"
                    />
                  );
                }}
              />

              <Area 
                type="monotone" 
                dataKey="aum" 
                stroke="#0097A7" 
                strokeWidth={2.5} 
                fillOpacity={1} 
                fill="url(#aum-area-grad)"
                activeDot={{ r: 5, stroke: '#0097A7', strokeWidth: 2, fill: darkMode ? '#ffffff' : '#0f172a' }}
              />
            </ComposedChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
};

export const CashflowCard: React.FC<CashflowCardProps> = ({ cashflowData, darkMode }) => {
  const formatCurrency = (num: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      maximumFractionDigits: 0,
    }).format(num);
  };

  return (
    <div className="bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800/80 rounded-2xl p-6 shadow-sm dark:shadow-2xl flex flex-col justify-between text-left h-full transition-colors duration-250">
      <div>
        <span className="text-xs font-bold tracking-wider text-slate-400 dark:text-slate-500 uppercase block mb-1">
          DÒNG TIỀN 6 THÁNG (CASHFLOW)
        </span>

        <div className="flex items-baseline justify-between mb-6">
          <span className="text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight font-mono">
            <AnimatedCounter value={145200} prefix="$" suffix="" />
          </span>
          <span className="text-[10px] font-extrabold text-[#0097A7] bg-[#0097A7]/10 px-2.5 py-0.5 rounded border border-[#0097A7]/20">
            +5.2% vs Kỳ trước
          </span>
        </div>

        <div className="space-y-4 mb-8">
          <div>
            <div className="flex justify-between items-center text-[10px] font-bold text-slate-500 dark:text-slate-400 mb-1.5">
              <span className="flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-[#0097A7]" />
                Tổng Thu (Inflow)
              </span>
              <span className="text-[#0097A7] font-mono">$320k</span>
            </div>
            <div className="h-1 bg-slate-100 dark:bg-slate-900 rounded-full overflow-hidden">
              <div className="h-full bg-[#0097A7] rounded-full w-[65%]" />
            </div>
          </div>

          <div>
            <div className="flex justify-between items-center text-[10px] font-bold text-slate-500 dark:text-slate-400 mb-1.5">
              <span className="flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-rose-500" />
                Tổng Chi (Outflow)
              </span>
              <span className="text-rose-500 font-mono">$175k</span>
            </div>
            <div className="h-1 bg-slate-100 dark:bg-slate-900 rounded-full overflow-hidden">
              <div className="h-full bg-rose-500 rounded-full w-[35%]" />
            </div>
          </div>
        </div>

        <div className="h-24 w-full mb-6 relative">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={cashflowData} margin={{ top: 10, right: 0, left: 0, bottom: 0 }}>
              <Tooltip 
                cursor={{ fill: darkMode ? 'rgba(255, 255, 255, 0.04)' : 'rgba(0, 0, 0, 0.02)' }}
                content={({ active, payload }: any) => {
                  if (active && payload && payload.length) {
                    const data = payload[0].payload;
                    return (
                      <div className="bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded px-2.5 py-1.5 text-[10px] text-slate-500 dark:text-slate-400 shadow-md">
                        Net: <strong className="text-slate-800 dark:text-white font-mono">{formatCurrency(data.net)}</strong>
                      </div>
                    );
                  }
                  return null;
                }}
              />
              <Bar 
                dataKey="net" 
                shape={(props: any) => {
                  const { x, y, width, height, index } = props;
                  const isLast = index === cashflowData.length - 1;
                  // Dynamic colors for the cashflow columns
                  const activeColor = darkMode ? '#FFFFFF' : '#0097A7';
                  const inactiveColor = darkMode ? '#1e293b' : '#e2e8f0';
                  return (
                    <rect 
                      x={x} 
                      y={y} 
                      width={width} 
                      height={height} 
                      rx={3} 
                      ry={3} 
                      fill={isLast ? activeColor : inactiveColor} 
                      className="cursor-pointer transition-all hover:opacity-90"
                    />
                  );
                }}
              />
              <XAxis 
                dataKey="month" 
                stroke={darkMode ? "#475569" : "#94a3b8"} 
                fontSize={8} 
                fontWeight="bold"
                tickLine={false}
                axisLine={false}
                dy={4}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <button className="w-full text-center py-3 bg-slate-900 dark:bg-white hover:bg-slate-800 dark:hover:bg-slate-100 text-white dark:text-slate-950 font-extrabold text-xs tracking-widest rounded-xl transition-all duration-300 shadow-sm hover:shadow dark:shadow-md cursor-pointer">
        BÁO CÁO CHI TIẾT
      </button>
    </div>
  );
};
