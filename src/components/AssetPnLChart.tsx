import React from 'react';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend
} from 'recharts';
import { AssetMonthlyPNL } from '../types';

interface AssetPnLChartProps {
  data: AssetMonthlyPNL[];
  darkMode: boolean;
}

export const AssetPnLChart: React.FC<AssetPnLChartProps> = ({ data, darkMode }) => {
  const formatMonth = (dateStr: string) => {
    try {
      const date = new Date(dateStr);
      return `T${date.getMonth() + 1}/${date.getFullYear().toString().slice(-2)}`;
    } catch (e) {
      return dateStr;
    }
  };

  const formatCurrencySimple = (value: number) => {
    if (value >= 1000000000) {
      return `${(value / 1000000000).toFixed(1)}Bđ`;
    }
    if (value >= 1000000) {
      return `${(value / 1000000).toFixed(0)}M`;
    }
    return value.toLocaleString('vi-VN');
  };

  const formattedData = [...data]
    .sort((a, b) => a.month.localeCompare(b.month))
    .map(d => ({
      ...d,
      formattedMonth: formatMonth(d.month)
    }));

  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-white dark:bg-slate-950 p-4 border border-slate-200 dark:border-slate-800 rounded-xl shadow-xl space-y-2">
          <p className="text-xs font-black text-slate-500 dark:text-slate-400 font-mono uppercase tracking-wide">
            Tháng {label}
          </p>
          <div className="space-y-1.5 text-xs text-left">
            {payload.map((entry: any, index: number) => (
              <div key={index} className="flex items-center gap-6 justify-between">
                <span className="flex items-center gap-1.5 font-medium text-slate-600 dark:text-slate-300">
                  <span className="w-2.5 h-2.5 rounded-sm shrink-0" style={{ backgroundColor: entry.color }} />
                  {entry.name}:
                </span>
                <span className="font-mono font-bold text-slate-900 dark:text-white">
                  {entry.value.toLocaleString('vi-VN')} VND
                </span>
              </div>
            ))}
          </div>
        </div>
      );
    }
    return null;
  };

  if (data.length === 0) {
    return (
      <div className="h-64 flex flex-col items-center justify-center text-slate-400 dark:text-slate-600 border border-dashed border-slate-200 dark:border-slate-800 rounded-2xl bg-slate-50/50 dark:bg-slate-950/20">
        <p className="text-xs font-bold uppercase tracking-wider">Chưa có dữ liệu biểu đồ</p>
        <p className="text-[10px] mt-1 text-slate-400">Hãy thêm báo cáo P&L theo tháng cho tài sản.</p>
      </div>
    );
  }

  return (
    <div className="w-full h-[320px] bg-slate-50/60 dark:bg-slate-950/30 p-4 border border-slate-100 dark:border-slate-900 rounded-2xl">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart
          data={formattedData}
          margin={{ top: 10, right: 10, left: -10, bottom: 0 }}
        >
          <defs>
            <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#0097A7" stopOpacity={0.25} />
              <stop offset="95%" stopColor="#0097A7" stopOpacity={0} />
            </linearGradient>
            <linearGradient id="colorExpense" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#EF4444" stopOpacity={0.15} />
              <stop offset="95%" stopColor="#EF4444" stopOpacity={0} />
            </linearGradient>
            <linearGradient id="colorProfit" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#10B981" stopOpacity={0.3} />
              <stop offset="95%" stopColor="#10B981" stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3.5" stroke={darkMode ? 'rgba(30,41,59,0.5)' : 'rgba(226,232,240,0.5)'} />
          <XAxis
            dataKey="formattedMonth"
            stroke={darkMode ? '#64748b' : '#94a3b8'}
            fontSize={9}
            fontWeight="bold"
            fontFamily="monospace"
            tickLine={false}
          />
          <YAxis
            stroke={darkMode ? '#64748b' : '#94a3b8'}
            fontSize={9}
            fontWeight="bold"
            fontFamily="monospace"
            tickFormatter={formatCurrencySimple}
            tickLine={false}
            axisLine={false}
          />
          <Tooltip content={<CustomTooltip />} />
          <Legend
            verticalAlign="top"
            height={36}
            iconType="circle"
            iconSize={8}
            wrapperStyle={{
              fontSize: 10,
              fontWeight: 'bold',
              fontFamily: 'sans-serif',
              marginBottom: 5
            }}
          />
          <Area
            type="monotone"
            name="Doanh thu"
            dataKey="revenue"
            stroke="#0097A7"
            strokeWidth={2}
            fillOpacity={1}
            fill="url(#colorRevenue)"
            activeDot={{ r: 5 }}
          />
          <Area
            type="monotone"
            name="Chi phí"
            dataKey="expense"
            stroke="#EF4444"
            strokeWidth={1.5}
            fillOpacity={1}
            fill="url(#colorExpense)"
            activeDot={{ r: 4 }}
          />
          <Area
            type="monotone"
            name="Lợi nhuận"
            dataKey="profit"
            stroke="#10B981"
            strokeWidth={2.5}
            fillOpacity={1}
            fill="url(#colorProfit)"
            activeDot={{ r: 6 }}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
};
