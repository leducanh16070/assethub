import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { motion, AnimatePresence } from 'motion/react';
import { 
  AlertTriangle, 
  Bell, 
  TrendingUp, 
  TrendingDown, 
  Clock, 
  Zap, 
  ArrowRight, 
  Activity, 
  ShieldAlert,
  RefreshCw,
  Info,
  CheckCircle2
} from 'lucide-react';
import { 
  LineChart, 
  Line, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer
} from 'recharts';
import { AnimatedCounter } from '../../components/common/AnimatedCounter';
import { StatCard } from '../../components/common/StatCard';
import { Sparkline } from '../../components/charts/Sparkline';
import { 
  riskIndicators as mockIndicators, 
  exposureChartData as mockChartData, 
  alerts as mockAlerts 
} from './mockRiskData';
import api from '../../services/api';

import { useOfflineFallback } from '../../hooks/useOfflineFallback';

export const RiskDashboard: React.FC = () => {
  const navigate = useNavigate();
  const { clientId } = useParams<{ clientId?: string }>();
  const endpoint = clientId ? `/clients/${clientId}/risk/dashboard` : '/risk/dashboard';
  
  // States of backend data
  const [indicators, setIndicators] = useState(mockIndicators);
  const [chartData, setChartData] = useState(mockChartData);
  const [alertList, setAlertList] = useState(mockAlerts);
  const [lastUpdated, setLastUpdated] = useState('14:32, 24 Tháng 5, 2024');
  const [systemStatus, setSystemStatus] = useState('SYSTEM STATUS • ASSETHUB PRIVATE • API HOẠT ĐỘNG');
  
  const [timeFilter, setTimeFilter] = useState<'1m' | '3m' | 'ytd'>('ytd');

  useEffect(() => {
    console.log('✅ [RiskDashboard] MOUNTED');
    return () => console.log('❌ [RiskDashboard] UNMOUNTED');
  }, []);

  // Load from backend API using useOfflineFallback
  const { data: dashboardData, loading, isOfflineMode, refetch: fetchDashboardData } = useOfflineFallback<any>(endpoint, {
    fallbackData: {
      riskIndicators: mockIndicators,
      exposureChartData: mockChartData,
      alerts: mockAlerts,
      lastUpdated: '14:32, 24 Tháng 5, 2024',
      systemStatus: 'SYSTEM STATUS • ASSETHUB PRIVATE • DỰ PHÒNG CỤC BỘ'
    }
  });

  useEffect(() => {
    if (dashboardData) {
      setIndicators(dashboardData.riskIndicators || mockIndicators);
      setChartData(dashboardData.exposureChartData || mockChartData);
      setAlertList(dashboardData.alerts || mockAlerts);
      if (dashboardData.lastUpdated) {
        setLastUpdated(dashboardData.lastUpdated);
      }
      if (isOfflineMode) {
        setSystemStatus('SYSTEM STATUS • ASSETHUB PRIVATE • DỰ PHÒNG CỤC BỘ (OFFLINE)');
      } else if (dashboardData.systemStatus) {
        setSystemStatus(dashboardData.systemStatus);
      }
    }
  }, [dashboardData, isOfflineMode]);

  // Filter line chart data
  const activeChartSeries = chartData[timeFilter] || mockChartData[timeFilter];
  const isRefreshing = loading;

  return (
    <motion.div 
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, ease: 'easeOut' }}
      className="p-6 space-y-6 max-w-[1440px] mx-auto text-slate-800 dark:text-slate-100 transition-colors duration-200"
      id="risk-dashboard-main"
    >
      {/* 1. Header trang */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between pb-5 border-b border-slate-200/80 dark:border-slate-800/80 gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <span className="text-[10px] items-center px-2 py-0.5 rounded-full font-bold bg-[#0097A7]/10 dark:bg-teal-500/10 text-[#0097A7] dark:text-teal-400 border border-[#0097A7]/20 dark:border-teal-500/20 uppercase tracking-widest font-mono">
              {systemStatus}
            </span>
          </div>
          <h1 className="text-3xl font-black tracking-tight text-slate-900 dark:text-white uppercase mt-1 flex items-center gap-3">
            Tổng quan Rủi ro
            {isOfflineMode && (
              <span className="text-xs bg-amber-100 dark:bg-amber-950/40 text-amber-800 dark:text-amber-300 px-2.5 py-0.5 rounded font-mono font-bold animate-pulse normal-case tracking-normal border border-amber-200 dark:border-amber-900/30">
                Dữ liệu cục bộ
              </span>
            )}
          </h1>
          <div className="flex items-center gap-1.5 text-xs text-slate-400 dark:text-slate-500 font-mono">
            <Clock size={13} className="text-[#0097A7]" />
            <span>Cập nhật lần cuối: {lastUpdated}</span>
            {isRefreshing ? (
              <span className="text-[10px] text-teal-500 flex items-center gap-1 ml-2">
                <RefreshCw size={10} className="animate-spin" />
                Đang đồng bộ...
              </span>
            ) : (
              <button 
                onClick={() => fetchDashboardData(true)} 
                className="text-[10px] text-slate-400 hover:text-[#0097A7] flex items-center gap-1 ml-2 cursor-pointer transition-colors"
                title="Đồng bộ thủ công"
              >
                <RefreshCw size={10} />
                Làm mới
              </button>
            )}
          </div>
        </div>
        
        {/* Actions slot in header */}
        <div className="flex flex-wrap items-center gap-3">
          <button 
            onClick={() => navigate(`/clients/${clientId || 'vinh-thinh'}/risk/volatility`)}
            className="px-5 py-2.5 text-xs font-black bg-[#0097A7]/10 hover:bg-[#0097A7]/20 text-[#0097A7] dark:text-teal-400 rounded-xl transition-all duration-200 uppercase tracking-wider flex items-center gap-2 cursor-pointer border border-[#0097A7]/25"
          >
            <Activity size={14} className="text-[#0097A7] dark:text-teal-450" />
            <span>Biến động & Tương quan</span>
          </button>
          <button 
            onClick={() => navigate('/risk/simulation')}
            className="px-5 py-2.5 text-xs font-black bg-[#0097A7] hover:bg-[#00838F] text-white rounded-xl shadow-lg shadow-[#0097A7]/15 hover:shadow-[#0097A7]/25 transition-all duration-200 uppercase tracking-wider flex items-center gap-2 cursor-pointer border border-[#0097A7]"
          >
            <Zap size={14} className="animate-pulse" />
            <span>NEW STRESS TEST</span>
          </button>
        </div>
      </div>

      {loading ? (
        <div className="py-24 text-center space-y-4">
          <div className="w-10 h-10 border-4 border-[#0097A7] border-t-transparent rounded-full animate-spin mx-auto" />
          <p className="text-xs text-slate-400 uppercase tracking-widest font-mono animate-pulse">Đang định chuẩn hóa hệ số rủi ro...</p>
        </div>
      ) : (
        <div className="space-y-6">
          {/* 2. 4 thẻ chỉ số rủi ro (dạng gauge 2x2 trên desktop) */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6" id="risk-indicators-grid">
            {/* Market Risk Card */}
            <div className="p-6 bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800/80 rounded-3xl shadow-sm flex flex-col sm:flex-row items-center justify-between gap-6 hover:shadow-md transition-shadow">
              <div className="space-y-2 text-center sm:text-left flex-1 min-w-0">
                <div className="flex items-center justify-center sm:justify-start gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-[#EF4444] animate-pulse" />
                  <span className="text-[10px] font-black tracking-widest text-slate-400 dark:text-slate-500 uppercase font-mono">
                    RỦI RO THỊ TRƯỜNG
                  </span>
                </div>
                <h3 className="text-xl font-bold text-slate-900 dark:text-white flex items-center justify-center sm:justify-start gap-1">
                  <span className="font-mono text-2xl font-black text-[#EF4444]">
                    <AnimatedCounter value={indicators.marketRisk?.value || 72} decimals={0} prefix="" suffix="" />
                  </span>
                  <span className="text-xs text-slate-400">/100</span>
                  <span className="text-xs font-black uppercase bg-[#EF4444]/10 text-[#EF4444] px-2 py-0.5 rounded-md ml-2 border border-[#EF4444]/10">
                    {indicators.marketRisk?.level || 'Rất Cao'}
                  </span>
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed font-medium">
                  {indicators.marketRisk?.desc || 'Biến động tỷ giá hối đoái, lãi suất ngân hàng và danh mục cổ phiếu đầu tư.'}
                </p>
              </div>
              <div className="shrink-0 flex items-center justify-center">
                {/* SVG circular progress indicator */}
                <div className="relative w-28 h-28">
                  <svg className="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
                    <circle cx="50" cy="50" r="40" stroke="currentColor" strokeWidth="8" fill="transparent" className="text-slate-100 dark:text-slate-800/60" />
                    <circle cx="50" cy="50" r="40" stroke="#EF4444" strokeWidth="8" strokeDasharray={`${2.512 * (indicators.marketRisk?.value || 72)} 251.2`} strokeLinecap="round" fill="transparent" />
                  </svg>
                  <div className="absolute inset-0 flex flex-col items-center justify-center">
                    <span className="text-xl font-black font-mono text-slate-800 dark:text-white">
                      <AnimatedCounter value={indicators.marketRisk?.value || 72} decimals={0} prefix="" suffix="%" />
                    </span>
                    <span className="text-[9px] font-bold text-rose-500 font-mono tracking-tighter uppercase">Critically High</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Liquidity Risk Card */}
            <div className="p-6 bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800/80 rounded-3xl shadow-sm flex flex-col sm:flex-row items-center justify-between gap-6 hover:shadow-md transition-shadow">
              <div className="space-y-2 text-center sm:text-left flex-1 min-w-0">
                <div className="flex items-center justify-center sm:justify-start gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-[#F97316]" />
                  <span className="text-[10px] font-black tracking-widest text-slate-400 dark:text-slate-500 uppercase font-mono">
                    RỦI RO THANH KHOẢN
                  </span>
                </div>
                <h3 className="text-xl font-bold text-slate-900 dark:text-white flex items-center justify-center sm:justify-start gap-1">
                  <span className="font-mono text-2xl font-black text-[#F97316]">
                    <AnimatedCounter value={indicators.liquidityRisk?.value || 45} decimals={0} prefix="" suffix="" />
                  </span>
                  <span className="text-xs text-slate-400">/100</span>
                  <span className="text-xs font-black uppercase bg-[#F97316]/10 text-[#F97316] px-2 py-0.5 rounded-md ml-2 border border-[#F97316]/10">
                    {indicators.liquidityRisk?.level || 'Trung bình'}
                  </span>
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed font-medium">
                  {indicators.liquidityRisk?.desc || 'Khả năng thanh toán nhanh nghĩa vụ đáo hạn tại các chi nhánh và quỹ mặt.'}
                </p>
              </div>
              <div className="shrink-0 flex items-center justify-center">
                {/* SVG circular progress indicator */}
                <div className="relative w-28 h-28">
                  <svg className="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
                    <circle cx="50" cy="50" r="40" stroke="currentColor" strokeWidth="8" fill="transparent" className="text-slate-100 dark:text-slate-800/60" />
                    <circle cx="50" cy="50" r="40" stroke="#F97316" strokeWidth="8" strokeDasharray={`${2.512 * (indicators.liquidityRisk?.value || 45)} 251.2`} strokeLinecap="round" fill="transparent" />
                  </svg>
                  <div className="absolute inset-0 flex flex-col items-center justify-center">
                    <span className="text-xl font-black font-mono text-slate-800 dark:text-white">
                      <AnimatedCounter value={indicators.liquidityRisk?.value || 45} decimals={0} prefix="" suffix="%" />
                    </span>
                    <span className="text-[9px] font-bold text-amber-500 font-mono tracking-tighter uppercase">MODERATE</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Legal Risk Card */}
            <div className="p-6 bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800/80 rounded-3xl shadow-sm flex flex-col sm:flex-row items-center justify-between gap-6 hover:shadow-md transition-shadow">
              <div className="space-y-2 text-center sm:text-left flex-1 min-w-0">
                <div className="flex items-center justify-center sm:justify-start gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-[#10B981]" />
                  <span className="text-[10px] font-black tracking-widest text-slate-400 dark:text-slate-500 uppercase font-mono">
                    RỦI RO PHÁP LÝ
                  </span>
                </div>
                <h3 className="text-xl font-bold text-slate-900 dark:text-white flex items-center justify-center sm:justify-start gap-1">
                  <span className="font-mono text-2xl font-black text-[#10B981]">
                    <AnimatedCounter value={indicators.legalRisk?.value || 18} decimals={0} prefix="" suffix="" />
                  </span>
                  <span className="text-xs text-slate-400">/100</span>
                  <span className="text-xs font-black uppercase bg-[#10B981]/10 text-[#10B981] px-2 py-0.5 rounded-md ml-2 border border-[#10B981]/10">
                    {indicators.legalRisk?.level || 'Thấp'}
                  </span>
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed font-medium">
                  {indicators.legalRisk?.desc || 'Mức độ tuân thủ điều luật hiện hành, rủi ro kiện tụng và pháp lý giấy tờ dự án.'}
                </p>
              </div>
              <div className="shrink-0 flex items-center justify-center">
                {/* SVG circular progress indicator */}
                <div className="relative w-28 h-28">
                  <svg className="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
                    <circle cx="50" cy="50" r="40" stroke="currentColor" strokeWidth="8" fill="transparent" className="text-slate-100 dark:text-slate-800/60" />
                    <circle cx="50" cy="50" r="40" stroke="#10B981" strokeWidth="8" strokeDasharray={`${2.512 * (indicators.legalRisk?.value || 18)} 251.2`} strokeLinecap="round" fill="transparent" />
                  </svg>
                  <div className="absolute inset-0 flex flex-col items-center justify-center">
                    <span className="text-xl font-black font-mono text-slate-800 dark:text-white">
                      <AnimatedCounter value={indicators.legalRisk?.value || 18} decimals={0} prefix="" suffix="%" />
                    </span>
                    <span className="text-[9px] font-bold text-emerald-500 font-mono tracking-tighter uppercase">SECURE</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Operational Risk Card */}
            <div className="p-6 bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800/80 rounded-3xl shadow-sm flex flex-col sm:flex-row items-center justify-between gap-6 hover:shadow-md transition-shadow">
              <div className="space-y-2 text-center sm:text-left flex-1 min-w-0">
                <div className="flex items-center justify-center sm:justify-start gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-[#F59E0B]" />
                  <span className="text-[10px] font-black tracking-widest text-slate-400 dark:text-slate-500 uppercase font-mono">
                    RỦI RO VẬN HÀNH
                  </span>
                </div>
                <h3 className="text-xl font-bold text-slate-900 dark:text-white flex items-center justify-center sm:justify-start gap-1">
                  <span className="font-mono text-2xl font-black text-[#F59E0B]">
                    <AnimatedCounter value={indicators.operationalRisk?.value || 54} decimals={0} prefix="" suffix="" />
                  </span>
                  <span className="text-xs text-slate-400">/100</span>
                  <span className="text-xs font-black uppercase bg-[#F59E0B]/10 text-[#F59E0B] px-2 py-0.5 rounded-md ml-2 border border-[#F59E0B]/10">
                    {indicators.operationalRisk?.level || 'Cảnh báo'}
                  </span>
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed font-medium">
                  {indicators.operationalRisk?.desc || 'Hạ tầng hệ thống, bảo mật thông tin nội bộ, sai sót trong quyết định phân quyền.'}
                </p>
              </div>
              <div className="shrink-0 flex items-center justify-center">
                {/* SVG circular progress indicator */}
                <div className="relative w-28 h-28">
                  <svg className="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
                    <circle cx="50" cy="50" r="40" stroke="currentColor" strokeWidth="8" fill="transparent" className="text-slate-100 dark:text-slate-800/60" />
                    <circle cx="50" cy="50" r="40" stroke="#F59E0B" strokeWidth="8" strokeDasharray={`${2.512 * (indicators.operationalRisk?.value || 54)} 251.2`} strokeLinecap="round" fill="transparent" />
                  </svg>
                  <div className="absolute inset-0 flex flex-col items-center justify-center">
                    <span className="text-xl font-black font-mono text-slate-800 dark:text-white">
                      <AnimatedCounter value={indicators.operationalRisk?.value || 54} decimals={0} prefix="" suffix="%" />
                    </span>
                    <span className="text-[9px] font-bold text-amber-500 font-mono tracking-tighter uppercase">WARNING</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            
            {/* 3. Biểu đồ Tổng quan Danh mục (Portfolio Exposure) */}
            <div className="lg:col-span-2 p-6 bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800/80 rounded-3xl shadow-sm flex flex-col" id="portfolio-exposure-section">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between pb-4 border-b border-slate-100 dark:border-slate-800 gap-4">
                <div className="space-y-0.5">
                  <h3 className="text-sm font-black uppercase tracking-wider text-slate-900 dark:text-white flex items-center gap-2">
                    <Activity className="text-[#0097A7]" size={16} />
                    Biểu đồ Tổng quan Danh mục (Portfolio Exposure)
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Theo dõi cấp độ phơi nhiễm và rủi ro quy mô phơi theo dòng thời gian chọn lọc.
                  </p>
                </div>

                {/* Filter Selector */}
                <div className="flex bg-slate-105 dark:bg-slate-950 p-1 rounded-xl border border-slate-200/60 dark:border-slate-800/80 self-start sm:self-center">
                  {(['1m', '3m', 'ytd'] as const).map((filter) => (
                    <button
                      key={filter}
                      onClick={() => setTimeFilter(filter)}
                      className={`px-3 py-1.5 text-[10px] font-black uppercase tracking-wider rounded-lg transition-all duration-200 cursor-pointer ${
                        timeFilter === filter 
                          ? 'bg-white dark:bg-slate-850 text-[#0097A7] dark:text-teal-450 shadow-sm' 
                          : 'text-slate-400 hover:text-slate-850 dark:hover:text-slate-200'
                      }`}
                    >
                      {filter === '1m' ? '1 THÁNG' : filter === '3m' ? '3 THÁNG' : 'YTD'}
                    </button>
                  ))}
                </div>
              </div>

              <div className="h-[300px] w-full font-mono text-xs my-4 select-none">
                <ResponsiveContainer width="100%" height={300}>
                  <LineChart data={activeChartSeries} margin={{ top: 10, right: 15, left: -20, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" className="dark:stroke-slate-800/40" />
                    <XAxis 
                      dataKey="month" 
                      stroke="#94A3B8" 
                      tickLine={false} 
                      axisLine={false} 
                      padding={{ left: 10, right: 10 }} 
                      tick={{ fontSize: 10, fontWeight: 'bold' }}
                    />
                    <YAxis 
                      stroke="#94A3B8" 
                      tickLine={false} 
                      axisLine={false} 
                      domain={[0, 100]}
                      tick={{ fontSize: 10, fontWeight: 'bold' }}
                      tickFormatter={(v) => `${v}M`}
                    />
                    <Tooltip 
                      contentStyle={{ 
                        backgroundColor: '#0F172A', 
                        border: '1px solid #1E293B', 
                        borderRadius: '12px',
                        color: '#F8FAFC',
                        fontSize: '11px',
                        fontFamily: 'monospace'
                      }} 
                    />
                    <Line 
                      type="monotone" 
                      dataKey="value" 
                      name="Exposure ($M)" 
                      stroke="#0097A7" 
                      strokeWidth={3} 
                      dot={{ r: 4, stroke: '#0097A7', strokeWidth: 2, fill: '#FFFFFF' }}
                      activeDot={{ r: 6, stroke: '#0097A7', strokeWidth: 2, fill: '#F59E0B' }} 
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>

              {/* Grid values overlay helper */}
              <div className="grid grid-cols-3 gap-4 pt-4 border-t border-slate-100 dark:border-slate-800 font-mono">
                <div className="space-y-0.5 text-center sm:text-left">
                  <span className="text-[9px] text-slate-400 dark:text-slate-500 font-bold block uppercase tracking-widest">
                    Phơi nhiễm đỉnh (MAX)
                  </span>
                  <span className="text-lg font-black text-slate-900 dark:text-white block">
                    $82M
                  </span>
                </div>
                <div className="space-y-0.5 text-center border-l border-slate-100 dark:border-slate-800">
                  <span className="text-[9px] text-slate-400 dark:text-slate-500 font-bold block uppercase tracking-widest">
                    Vốn phòng rủi ro
                  </span>
                  <span className="text-lg font-black text-[#0097A7] dark:text-teal-400 block">
                    $24.5M
                  </span>
                </div>
                <div className="space-y-0.5 text-center border-l border-slate-100 dark:border-slate-800 sm:text-right sm:pr-2">
                  <span className="text-[9px] text-slate-400 dark:text-slate-500 font-bold block uppercase tracking-widest">
                    Trạng thái giới hạn
                  </span>
                  <span className="text-xs font-black text-emerald-500 uppercase flex items-center justify-center sm:justify-end gap-1 mt-1">
                    <CheckCircle2 size={12} />
                    <span>AN TOÀN</span>
                  </span>
                </div>
              </div>
            </div>

            {/* 4. Cảnh báo quan trọng (Alert Timeline + Action box) */}
            <div className="p-6 bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800/80 rounded-3xl shadow-sm flex flex-col justify-between" id="alert-timeline-section">
              <div className="space-y-4">
                <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
                  <h3 className="text-sm font-black uppercase tracking-wider text-slate-900 dark:text-white flex items-center gap-2">
                    <Bell className="text-rose-500 animate-swing" size={16} />
                    Cảnh báo quan trọng
                  </h3>
                  <span className="bg-rose-550/10 text-rose-500 border border-rose-500/15 font-mono text-[9px] font-black px-2 py-0.5 rounded-full uppercase">
                    {alertList.filter(a => a.severity === 'high').length} Khẩn cấp
                  </span>
                </div>

                {/* List container */}
                <div className="space-y-3 max-h-[300px] overflow-y-auto pr-1">
                  <AnimatePresence>
                    {alertList.map((alert) => (
                      <motion.div 
                        initial={{ opacity: 0, x: 10 }}
                        animate={{ opacity: 1, x: 0 }}
                        key={alert.id}
                        className={`p-3.5 rounded-2xl border transition-all flex items-start gap-3 group ${
                          alert.severity === 'high' 
                            ? 'bg-rose-500/5 hover:bg-rose-500/10 border-rose-500/10 dark:border-rose-500/20' 
                            : alert.severity === 'medium'
                            ? 'bg-amber-500/5 hover:bg-amber-500/10 border-amber-500/10 dark:border-amber-500/25'
                            : 'bg-blue-500/5 hover:bg-blue-500/10 border-blue-500/10 dark:border-blue-500/20'
                        }`}
                      >
                        <div className={`p-1.5 rounded-lg shrink-0 mt-0.5 ${
                          alert.severity === 'high' 
                            ? 'bg-rose-500/10 text-rose-500' 
                            : alert.severity === 'medium'
                            ? 'bg-amber-500/10 text-amber-500'
                            : 'bg-blue-500/10 text-blue-500'
                        }`}>
                          <AlertTriangle size={13} strokeWidth={2.5} />
                        </div>
                        <div className="min-w-0 flex-1 space-y-0.5 text-left">
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-[11px] font-black text-slate-900 dark:text-white uppercase tracking-tight group-hover:text-[#0097A7] transition-colors leading-tight">
                              {alert.title}
                            </span>
                          </div>
                          <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed font-semibold">
                            {alert.description}
                          </p>
                          <span className="text-[10px] text-slate-400 dark:text-slate-500 mt-1 block font-mono">
                            {alert.timeAgo}
                          </span>
                        </div>
                      </motion.div>
                    ))}
                  </AnimatePresence>
                </div>
              </div>

              {/* 5. Nút hành động */}
              <div className="pt-4 border-t border-slate-100 dark:border-slate-850 flex flex-col gap-2 mt-4">
                <button 
                  onClick={() => navigate(`/clients/${clientId || 'vinh-thinh'}/risk/volatility`)}
                  className="w-full py-3 text-[11px] font-black uppercase tracking-widest text-[#0097A7] hover:text-[#00838F] dark:text-teal-400 dark:hover:text-teal-300 bg-[#0097A7]/5 hover:bg-[#0097A7]/10 dark:bg-teal-500/5 dark:hover:bg-teal-500/10 border border-[#0097A7]/25 dark:border-teal-500/20 rounded-xl transition-all duration-200 flex items-center justify-center gap-2 cursor-pointer"
                >
                  <span>Mở Phân tích biến động & Tương quan</span>
                  <ArrowRight size={13} />
                </button>
                <button 
                  onClick={() => navigate('/risk/simulation')}
                  className="w-full py-2.5 text-[11px] font-black uppercase tracking-widest text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-300 bg-slate-100/50 hover:bg-slate-100 dark:bg-slate-800/30 dark:hover:bg-slate-800/60 border border-slate-200 dark:border-slate-800 rounded-xl transition-all duration-200 flex items-center justify-center gap-2 cursor-pointer"
                >
                  <span>Mở Stress Test Simulation Engine</span>
                  <ArrowRight size={13} />
                </button>
                <button 
                  onClick={() => alert(`Xem tất cả cảnh báo đã được cập nhật lưu vết kiểm toán nội bộ.`)}
                  className="w-full py-2.5 text-[10px] font-bold text-slate-400 hover:text-slate-650 dark:text-slate-500 dark:hover:text-slate-350 bg-transparent text-center transition-all cursor-pointer uppercase tracking-widest"
                >
                  Xem tất cả cảnh báo
                </button>
              </div>
            </div>

          </div>

          {/* Core compliance instructions widgets */}
          <div className="p-5 bg-slate-950 text-slate-100 rounded-3xl border border-slate-900 shadow-sm flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div className="flex items-center gap-3.5">
              <div className="p-2.5 bg-slate-900 border border-slate-800 rounded-2xl text-[#0097A7] shrink-0">
                <Info size={16} />
              </div>
              <div className="text-left space-y-0.5">
                <h4 className="text-xs font-black uppercase tracking-wider text-slate-200">
                  Cập nhật pháp quy & chỉ số cam kết tài chính (Basel III)
                </h4>
                <p className="text-[11px] text-slate-405 leading-relaxed tracking-wide font-medium">
                  Hệ thống giám sát phơi nhiễm danh mục đầu tư đang vận hành tuân thủ hoàn toàn quy chuẩn tối ưu hóa tỷ lệ an toàn vốn. Toàn bộ khế ước vay được đồng bộ hóa.
                </p>
              </div>
            </div>
            <button 
              onClick={() => navigate('/risk/covenants')}
              className="text-[10px] font-black text-slate-100 hover:text-white bg-[#0097A7] hover:bg-[#00838F] px-4 py-2.5 rounded-xl uppercase tracking-wider transition-all cursor-pointer shadow-md shrink-0 whitespace-nowrap self-start md:self-center"
            >
              Xem Chi Tiết Khế Ước
            </button>
          </div>

        </div>
      )}
    </motion.div>
  );
};

export default RiskDashboard;
