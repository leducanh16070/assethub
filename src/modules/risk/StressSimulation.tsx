import React, { useState, useMemo, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Play, 
  Sparkles, 
  Info, 
  RefreshCw, 
  HelpCircle, 
  AlertTriangle,
  Flame,
  TrendingDown,
  Coins,
  Shield,
  Clock,
  ArrowRight,
  TrendingUp,
  FileText
} from 'lucide-react';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  Legend, 
  ResponsiveContainer 
} from 'recharts';
import { SimulationResult } from './SimulationResult';

export const StressSimulation: React.FC = () => {
  const [pageLoading, setPageLoading] = useState(true);

  useEffect(() => {
    console.log('✅ [StressSimulation] MOUNTED');
    return () => console.log('❌ [StressSimulation] UNMOUNTED');
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => setPageLoading(false), 300);
    return () => clearTimeout(timer);
  }, []);

  // Navigation & execution states
  const [activeTab, setActiveTab] = useState<'config' | 'report'>('config');
  const [isSimulating, setIsSimulating] = useState(false);

  // Slider states with custom defaults
  const [interestRate, setInterestRate] = useState(2.5); // +2.5%
  const [currencyVol, setCurrencyVol] = useState(1.15); // +1.15%
  const [inflation, setInflation] = useState(3.2); // +3.2%
  const [revenueDrop, setRevenueDrop] = useState(-15); // -15%
  const [opexGrowth, setOpexGrowth] = useState(5.0); // +5%
  const [assetDevaluation, setAssetDevaluation] = useState('Severe'); // Severe 10%
  const [tenantDefault, setTenantDefault] = useState(20); // High 20%
  const [macroScenario, setMacroScenario] = useState('Base Case');
  const [refinancingFailure, setRefinancingFailure] = useState(true);
  const [creditCut, setCreditCut] = useState(false);

  // Trigger high-fidelity loading before unveiling reports
  const handleRunSimulation = () => {
    setIsSimulating(true);
    setTimeout(() => {
      setIsSimulating(false);
      setActiveTab('report');
    }, 1200);
  };

  // Dynamic calculations based on slider states to make it feel deeply realistic and functional
  const simulationResults = useMemo(() => {
    // base references
    let liquidityBase = 22; // 22 Mo
    let dscrBase = 1.40; // 1.40x
    let yieldBase = 5.6; // 5.6%

    // calculate impact factors
    const rateFactor = interestRate * 1.2;
    const revFactor = Math.abs(revenueDrop) * 0.4;
    const opexFactor = opexGrowth * 0.3;
    const defaultFactor = tenantDefault * 0.15;
    const macroFactor = macroScenario === 'Crisis' ? 5 : macroScenario === 'Downturn' ? 2.5 : 0;
    const refiFactor = refinancingFailure ? 2 : 0;
    const creditFactor = creditCut ? 1.5 : 0;

    const totalDecline = rateFactor + revFactor + opexFactor + defaultFactor + macroFactor + refiFactor + creditFactor;

    // Simulated states
    const simLiquidity = Math.max(6, Math.round(liquidityBase - (totalDecline * 1.1)));
    const simDscr = Math.max(0.85, parseFloat((dscrBase - (totalDecline * 0.035)).toFixed(2)));
    const simYield = Math.max(4.2, parseFloat((yieldBase - (totalDecline * 0.05)).toFixed(1)));

    // Deltas
    const liquidityDelta = simLiquidity - liquidityBase;
    const dscrDelta = parseFloat((simDscr - dscrBase).toFixed(2));
    const yieldDelta = parseFloat((simYield - yieldBase).toFixed(1));

    return {
      liquidity: { current: `${liquidityBase} Months`, simulated: `${simLiquidity} Months`, delta: `${liquidityDelta} Mo`, isWarning: simLiquidity < 16 },
      dscr: { current: `${dscrBase}x`, simulated: `${simDscr}x`, delta: `${dscrDelta}`, isCrit: simDscr < 1.20 },
      yield: { current: `${yieldBase}%`, simulated: `${simYield}%`, delta: `${yieldDelta}%`, isWarning: simYield < 5.0 }
    };
  }, [interestRate, currencyVol, inflation, revenueDrop, opexGrowth, assetDevaluation, tenantDefault, macroScenario, refinancingFailure, creditCut]);

  // Recharts impact data dynamic calculation
  const chartData = useMemo(() => {
    // Parse simulated states
    const lSim = parseInt(simulationResults.liquidity.simulated);
    const dSim = parseFloat(simulationResults.dscr.simulated) * 10; // scale up for layout
    const ySim = parseFloat(simulationResults.yield.simulated) * 2; // scale up
    
    return [
      { name: 'Khả năng thanh khoản (Tháng)', 'Trước Stress-test': 22, 'Sau Stress-test': lSim },
      { name: 'AVG DSCR Hộ số (x10)', 'Trước Stress-test': 14, 'Sau Stress-test': dSim },
      { name: 'Lợi suất Portfolio (x2)', 'Trước Stress-test': 11.2, 'Sau Stress-test': ySim },
    ];
  }, [simulationResults]);

  // Function to reset all inputs
  const resetSimulation = () => {
    setInterestRate(2.5);
    setCurrencyVol(1.15);
    setInflation(3.2);
    setRevenueDrop(-15);
    setOpexGrowth(5.0);
    setAssetDevaluation('Severe');
    setTenantDefault(20);
    setMacroScenario('Base Case');
    setRefinancingFailure(true);
    setCreditCut(false);
  };

  return (
    <motion.div 
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.3 }}
      className="p-6 space-y-6 max-w-[1440px] mx-auto text-slate-800 dark:text-slate-100"
      id="simulation-engine-container"
    >
      {/* Structural Header with Quick Navigation Tabs */}
      <div className="sticky top-0 z-10 flex flex-col md:flex-row md:items-center md:justify-between pb-4 border-b border-slate-200/80 dark:border-slate-800 backdrop-blur-md bg-slate-50/80 dark:bg-slate-900/80">
        <div>
          <span className="text-[10px] font-black tracking-widest text-[#0097A7] uppercase block mb-1">
            Cơ động kịch bản vĩ mô
          </span>
          <h1 className="text-2xl font-black tracking-tight text-slate-900 dark:text-white flex items-center gap-2">
            Simulation Engine (Mô phỏng Stress-test)
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Khảo sát khả năng chống đỡ dòng tiền và tài sản dựa trên kịch bản lãi suất dâng cao và khủng hoảng dây chuyền.
          </p>
        </div>
        <div className="flex items-center gap-3 mt-4 md:mt-0">
          <button 
            onClick={resetSimulation}
            className="px-4 py-2 text-xs font-bold border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 text-slate-700 dark:text-slate-350 rounded-md hover:bg-slate-50/15 dark:hover:bg-slate-900 transition-all flex items-center gap-2 cursor-pointer"
          >
            <RefreshCw size={12} />
            Reset tham số
          </button>
        </div>
      </div>

      {/* Tabs Selector Navigation */}
      {pageLoading ? (
        <div className="py-24 text-center space-y-4 col-span-full">
          <div className="w-10 h-10 border-4 border-[#0097A7] border-t-transparent rounded-full animate-spin mx-auto" />
          <p className="text-xs text-slate-400 uppercase tracking-widest font-mono animate-pulse">Đang định hình thuật toán mô phỏng stress-test hệ thống...</p>
        </div>
      ) : (
        <>
          <div className="flex border-b border-slate-200 dark:border-slate-800 gap-6 text-xs font-black uppercase tracking-wider select-none">
        <button
          onClick={() => setActiveTab('config')}
          className={`pb-3 border-b-2 transition-all cursor-pointer ${
            activeTab === 'config' 
              ? 'border-[#0097A7] text-[#0097A7]' 
              : 'border-transparent text-slate-400 hover:text-slate-650 dark:hover:text-slate-350'
          }`}
        >
          Xây dựng kịch bản & Chạy nhanh
        </button>
        <button
          onClick={() => setActiveTab('report')}
          className={`pb-3 border-b-2 transition-all cursor-pointer ${
            activeTab === 'report' 
              ? 'border-[#0097A7] text-[#0097A7]' 
              : 'border-transparent text-slate-400 hover:text-slate-650 dark:hover:text-slate-350'
          }`}
        >
          Báo cáo Kết quả Mô phỏng
        </button>
      </div>

      {/* Screen Route Control Routing */}
      <AnimatePresence mode="wait">
        {isSimulating ? (
          <motion.div
            key="simulation-processor"
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.98 }}
            className="min-h-[460px] flex flex-col items-center justify-center space-y-5 bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-850 p-10 rounded-2xl shadow-sm text-center"
          >
            <div className="relative flex items-center justify-center">
              {/* Spinning peripheral pulse radar circle */}
              <div className="w-16 h-16 border-4 border-[#0097A7]/15 border-t-[#0097A7] rounded-full animate-spin" />
              <Sparkles size={22} className="text-[#0097A7] absolute animate-pulse" />
            </div>
            
            <div className="space-y-1">
              <h3 className="text-sm font-black uppercase tracking-wider text-slate-900 dark:text-white">
                ĐANG CHẠY MÔ PHỎNG SCENARIOS...
              </h3>
              <p className="text-xs text-slate-400 dark:text-slate-500 font-mono max-w-sm">
                Tính toán hệ số bao phủ nợ gốc vay (DSCR) vĩ mô & kiểm tra tác động đến tỷ lệ lợi suất Portfolio.
              </p>
            </div>
          </motion.div>
        ) : activeTab === 'report' ? (
          <SimulationResult
            key="simulation-report-screen"
            interestRate={interestRate}
            currencyVol={currencyVol}
            inflation={inflation}
            revenueDrop={revenueDrop}
            opexGrowth={opexGrowth}
            assetDevaluation={assetDevaluation}
            tenantDefault={tenantDefault}
            macroScenario={macroScenario}
            refinancingFailure={refinancingFailure}
            creditCut={creditCut}
            onBackToConfig={() => setActiveTab('config')}
          />
        ) : (
          <motion.div 
            key="simulation-config-screen"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="grid grid-cols-1 lg:grid-cols-3 gap-6 animate-fadeIn"
          >
            {/* Left Column: Sliders and Configurations */}
            <div className="bg-white dark:bg-slate-950 border border-slate-200/80 dark:border-slate-850 p-6 rounded-lg shadow-sm space-y-6">
              <div className="border-b border-slate-100 dark:border-slate-900 pb-3">
                <h3 className="text-sm font-black uppercase tracking-wide text-slate-900 dark:text-white flex items-center gap-2">
                  <Play size={14} className="text-rose-500 shrink-0 select-none" />
                  Cấu hình Kịch bản Stress-test
                </h3>
              </div>

              <div className="space-y-4 text-xs">
                {/* Interest Rate hike slider */}
                <div className="space-y-2">
                  <div className="flex justify-between font-mono text-[10px]">
                    <span className="font-bold text-slate-500 dark:text-slate-400 uppercase">TĂNG LÃI SUẤT (%)</span>
                    <span className="text-rose-500 font-bold">+{interestRate}%</span>
                  </div>
                  <input 
                    type="range" 
                    min="0" 
                    max="10" 
                    step="0.1" 
                    value={interestRate} 
                    onChange={(e) => setInterestRate(parseFloat(e.target.value))}
                    className="w-full accent-rose-500 h-1.5 bg-slate-150 dark:bg-slate-800 rounded-lg cursor-pointer"
                  />
                </div>

                {/* Currency volatility slider */}
                <div className="space-y-2">
                  <div className="flex justify-between font-mono text-[10px]">
                    <span className="font-bold text-slate-500 dark:text-slate-400 uppercase">BIẾN ĐỘNG TỶ GIÁ (%)</span>
                    <span className="text-rose-500 font-bold">+{currencyVol}%</span>
                  </div>
                  <input 
                    type="range" 
                    min="-10" 
                    max="10" 
                    step="0.05" 
                    value={currencyVol} 
                    onChange={(e) => setCurrencyVol(parseFloat(e.target.value))}
                    className="w-full accent-rose-500 h-1.5 bg-slate-150 dark:bg-slate-800 rounded-lg cursor-pointer"
                  />
                </div>

                {/* Inflation slider */}
                <div className="space-y-2">
                  <div className="flex justify-between font-mono text-[10px]">
                    <span className="font-bold text-slate-500 dark:text-slate-400 uppercase">TỶ LỆ LẠM PHÁT (%)</span>
                    <span className="text-rose-500 font-bold">+{inflation}%</span>
                  </div>
                  <input 
                    type="range" 
                    min="0" 
                    max="15" 
                    step="0.1" 
                    value={inflation} 
                    onChange={(e) => setInflation(parseFloat(e.target.value))}
                    className="w-full accent-rose-500 h-1.5 bg-slate-150 dark:bg-slate-800 rounded-lg cursor-pointer"
                  />
                </div>

                {/* Income decline drop slider */}
                <div className="space-y-2">
                  <div className="flex justify-between font-mono text-[10px]">
                    <span className="font-bold text-slate-500 dark:text-slate-400 uppercase">GIẢM DOANH THU (%)</span>
                    <span className="text-rose-500 font-bold">{revenueDrop}%</span>
                  </div>
                  <input 
                    type="range" 
                    min="-50" 
                    max="0" 
                    step="1" 
                    value={revenueDrop} 
                    onChange={(e) => setRevenueDrop(parseInt(e.target.value))}
                    className="w-full accent-rose-500 h-1.5 bg-slate-150 dark:bg-slate-800 rounded-lg cursor-pointer"
                  />
                </div>

                {/* Operating cost growth slider */}
                <div className="space-y-2">
                  <div className="flex justify-between font-mono text-[10px]">
                    <span className="font-bold text-slate-500 dark:text-slate-400 uppercase">CHI PHÍ VẬN HÀNH (OPEX) (%)</span>
                    <span className="text-rose-500 font-bold">+{opexGrowth}%</span>
                  </div>
                  <input 
                    type="range" 
                    min="0" 
                    max="30" 
                    step="0.5" 
                    value={opexGrowth} 
                    onChange={(e) => setOpexGrowth(parseFloat(e.target.value))}
                    className="w-full accent-rose-500 h-1.5 bg-slate-150 dark:bg-slate-800 rounded-lg cursor-pointer"
                  />
                </div>

                {/* Asset devaluation dropdown */}
                <div className="space-y-1.5">
                  <label className="text-[10px] font-black text-slate-450 uppercase tracking-widest block font-mono">ASSET DEVALUATION</label>
                  <select 
                    value={assetDevaluation}
                    onChange={(e) => setAssetDevaluation(e.target.value)}
                    className="w-full text-xs font-semibold p-2  rounded bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 focus:outline-none focus:ring-1 focus:ring-rose-500"
                  >
                    <option value="None">None (0%)</option>
                    <option value="Base">Moderate (-5%)</option>
                    <option value="Severe">Severe (-10%)</option>
                    <option value="Crash">Critical collapse (-25%)</option>
                  </select>
                </div>

                {/* Tenant default selection slider */}
                <div className="space-y-2">
                  <div className="flex justify-between font-mono text-[10px]">
                    <span className="font-bold text-slate-500 dark:text-slate-400 uppercase">TENANT DEFAULT RISK</span>
                    <span className="text-rose-500 font-bold">High {tenantDefault}%</span>
                  </div>
                  <input 
                    type="range" 
                    min="0" 
                    max="50" 
                    step="5" 
                    value={tenantDefault} 
                    onChange={(e) => setTenantDefault(parseInt(e.target.value))}
                    className="w-full accent-rose-500 h-1.5 bg-slate-150 dark:bg-slate-800 rounded-lg cursor-pointer"
                  />
                </div>

                {/* Macro Scenario Dropdown */}
                <div className="space-y-1.5">
                  <label className="text-[10px] font-black text-slate-450 uppercase tracking-widest block font-mono">KỊCH BẢN VĨ MÔ</label>
                  <select 
                    value={macroScenario}
                    onChange={(e) => setMacroScenario(e.target.value)}
                    className="w-full text-xs font-semibold p-2 rounded bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 focus:outline-none focus:ring-1 focus:ring-rose-500"
                  >
                    <option value="Base Case">Base Case (Moderate growth)</option>
                    <option value="Downturn">Downturn (Economic contraction)</option>
                    <option value="Crisis">Severe Crisis (System crash)</option>
                  </select>
                </div>

                {/* Refinancing / credit Toggles */}
                <div className="space-y-3 pt-2 border-t border-slate-100 dark:border-slate-900">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-slate-500 dark:text-slate-450">Tái cấp vốn thất bại (Refinancing failure)</span>
                    <button 
                      onClick={() => setRefinancingFailure(!refinancingFailure)}
                      className={`w-10 h-5 rounded-full transition-colors relative cursor-pointer ${
                        refinancingFailure ? 'bg-rose-500' : 'bg-slate-200 dark:bg-slate-800'
                      }`}
                    >
                      <span className={`absolute top-0.5 w-4 h-4 bg-white rounded-full transition-transform ${
                        refinancingFailure ? 'right-0.5' : 'left-0.5'
                      }`} />
                    </button>
                  </div>

                  <div className="flex items-center justify-between">
                    <span className="font-bold text-slate-500 dark:text-slate-450">Cắt giảm hạn mức tín dụng (Credit squeeze)</span>
                    <button 
                      onClick={() => setCreditCut(!creditCut)}
                      className={`w-10 h-5 rounded-full transition-colors relative cursor-pointer ${
                        creditCut ? 'bg-rose-500' : 'bg-slate-200 dark:bg-slate-800'
                      }`}
                    >
                      <span className={`absolute top-0.5 w-4 h-4 bg-white rounded-full transition-transform ${
                        creditCut ? 'right-0.5' : 'left-0.5'
                      }`} />
                    </button>
                  </div>
                </div>

                {/* Substantive Play / Execution Action Trigger Button */}
                <div className="pt-4 border-t border-slate-100 dark:border-slate-900">
                  <button
                    onClick={handleRunSimulation}
                    className="w-full py-3 bg-[#0097A7] hover:bg-[#00838F] text-white rounded-xl text-xs font-black tracking-wider uppercase transition-all shadow-md flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <Play size={13} className="text-white fill-white shrink-0" />
                    <span>Chạy kịch bản mô phỏng</span>
                  </button>
                </div>
              </div>
            </div>

            {/* Right 2 Columns: General real-time preview results */}
            <div className="lg:col-span-2 space-y-6">
              
              {/* Liquidity and DSCR simulation feedback metric cards */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {/* Liquidity card */}
                <div className="bg-white dark:bg-slate-950 border border-slate-200/80 dark:border-slate-850 p-5 rounded-lg shadow-sm relative overflow-hidden">
                  <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest block font-mono">LIQUIDITY RUNWAY</span>
                  <div className="text-2xl font-black text-slate-900 dark:text-white mt-1.5 font-mono">
                    {simulationResults.liquidity.simulated}
                  </div>
                  <div className="flex gap-1.5 items-center mt-2">
                    <span className="text-[11px] font-mono text-slate-400">Trước: 22 Months</span>
                    <span className="text-xs font-black text-rose-500 font-mono">({simulationResults.liquidity.delta})</span>
                  </div>
                  {simulationResults.liquidity.isWarning && (
                    <div className="absolute top-2 right-2 text-rose-500">
                      <Flame size={14} className="animate-pulse" />
                    </div>
                  )}
                </div>

                {/* DSCR card */}
                <div className="bg-white dark:bg-slate-950 border border-slate-200/80 dark:border-slate-850 p-5 rounded-lg shadow-sm relative overflow-hidden">
                  <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest block font-mono">AVG. DSCR</span>
                  <div className="text-2xl font-black text-slate-900 dark:text-white mt-1.5 font-mono">
                    {simulationResults.dscr.simulated}
                  </div>
                  <div className="flex gap-1.5 items-center mt-2">
                    <span className="text-[11px] font-mono text-slate-400">Trước: 1.40x</span>
                    <span className="text-xs font-black text-rose-500 font-mono">({simulationResults.dscr.delta})</span>
                  </div>
                  {simulationResults.dscr.isCrit && (
                    <div className="absolute top-2 right-2 text-red-600 font-black text-[9px] bg-red-600/10 px-1.5 py-0.5 rounded border border-red-600/10 animate-bounce font-mono">
                      CRITICAL
                    </div>
                  )}
                </div>

                {/* yield card */}
                <div className="bg-white dark:bg-slate-950 border border-slate-200/80 dark:border-slate-850 p-5 rounded-lg shadow-sm relative overflow-hidden">
                  <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest block font-mono">PORTFOLIO YIELD</span>
                  <div className="text-2xl font-black text-slate-900 dark:text-white mt-1.5 font-mono">
                    {simulationResults.yield.simulated}
                  </div>
                  <div className="flex gap-1.5 items-center mt-2">
                    <span className="text-[11px] font-mono text-slate-400">Trước: 5.6%</span>
                    <span className="text-xs font-black text-rose-500 font-mono">({simulationResults.yield.delta})</span>
                  </div>
                  {simulationResults.yield.isWarning && (
                    <div className="absolute top-2 right-2 text-amber-500">
                      <AlertTriangle size={14} />
                    </div>
                  )}
                </div>
              </div>

              {/* Recharts Impact visual chart column graph */}
              <div className="bg-white dark:bg-slate-950 border border-slate-200/80 dark:border-slate-850 p-5 rounded-lg shadow-sm">
                <h3 className="text-xs font-black uppercase text-slate-500 font-mono border-b border-slate-100 dark:border-slate-900 pb-2.5 mb-4">
                  Phân tích Tác động: Trước / Sau Stress-test
                </h3>

                <div className="h-[210px] w-full font-mono text-[9px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={chartData} margin={{ top: 10, right: 10, left: -25, bottom: 0 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#EEF2F6" className="dark:stroke-slate-900" />
                      <XAxis dataKey="name" stroke="#94A3B8" tickLine={false} />
                      <YAxis stroke="#94A3B8" tickLine={false} axisLine={false} />
                      <Tooltip contentStyle={{ backgroundColor: '#1E293B', color: '#F8FAFC', border: 'none', borderRadius: '4px' }} />
                      <Legend />
                      <Bar dataKey="Trước Stress-test" fill="#64748B" radius={[2, 2, 0, 0]} />
                      <Bar dataKey="Sau Stress-test" fill="#BA1A1A" radius={[2, 2, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>

              {/* Table: Chi tiết thay đổi chỉ số tài chính */}
              <div className="bg-white dark:bg-slate-950 border border-slate-200/80 dark:border-slate-850 rounded-lg shadow-sm overflow-hidden font-mono text-[11px]">
                <div className="p-4 border-b border-slate-100 dark:border-slate-900 bg-slate-50/50 dark:bg-slate-900/10">
                  <span className="text-[10px] font-black text-slate-500 uppercase block">CHI TIẾT BIẾN ĐỘNG CHỈ SỐ TÀI CHÍNH MÔ PHỎNG</span>
                </div>

                <table className="w-full text-left leading-relaxed">
                  <thead className="bg-[#0F172A] text-slate-100 uppercase text-[9px] font-black tracking-wider">
                    <tr>
                      <th className="px-5 py-3">CHỈ SỐ TIÊU BIỂU</th>
                      <th className="px-5 py-3 text-right">HIỆN TẠI BH</th>
                      <th className="px-5 py-3 text-right">MÔ PHỎNG</th>
                      <th className="px-5 py-3 text-center">BIẾN ĐỘNG (%)</th>
                      <th className="px-5 py-3 text-center">TRẠNG THÁI CRIT</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-900">
                    <tr>
                      <td className="px-5 py-3.5 font-bold text-slate-900 dark:text-white font-sans text-xs">Cashflow Net (Monthly)</td>
                      <td className="px-5 py-3.5 text-right font-semibold text-slate-450">$4.2M</td>
                      <td className="px-5 py-3.5 text-right font-black text-slate-900 dark:text-white">${(4.2 * (1 - Math.abs(revenueDrop)/100)).toFixed(2)}M</td>
                      <td className="px-5 py-3.5 text-center text-rose-500 font-bold">{revenueDrop}%</td>
                      <td className="px-5 py-3.5 text-center">
                        <span className="px-1.5 py-0.5 bg-amber-500/10 text-amber-500 rounded border border-amber-500/10 text-[9px] font-bold">WARNING</span>
                      </td>
                    </tr>
                    <tr>
                      <td className="px-5 py-3.5 font-bold text-slate-900 dark:text-white font-sans text-xs">Debt Service Ratio</td>
                      <td className="px-5 py-3.5 text-right font-semibold text-slate-450">1.40x</td>
                      <td className="px-5 py-3.5 text-right font-black text-slate-900 dark:text-white">{simulationResults.dscr.simulated}</td>
                      <td className="px-5 py-3.5 text-center text-rose-500 font-bold">{(parseFloat(simulationResults.dscr.delta) * 100 / 1.40).toFixed(1)}%</td>
                      <td className="px-5 py-3.5 text-center">
                        <span className={`px-1.5 py-0.5 rounded text-[9px] font-bold ${
                          simulationResults.dscr.isCrit 
                            ? 'bg-rose-500/10 text-rose-500 border border-rose-500/10' 
                            : 'bg-emerald-500/10 text-emerald-500 border border-emerald-500/10'
                        }`}>
                          {simulationResults.dscr.isCrit ? 'CRITICAL' : 'STABLE'}
                        </span>
                      </td>
                    </tr>
                    <tr>
                      <td className="px-5 py-3.5 font-bold text-slate-900 dark:text-white font-sans text-xs">Equity Value (Portfolio)</td>
                      <td className="px-5 py-3.5 text-right font-semibold text-slate-450">$842M</td>
                      <td className="px-5 py-3.5 text-right font-black text-slate-900 dark:text-white">
                        ${assetDevaluation === 'Severe' ? '758' : assetDevaluation === 'Crash' ? '631' : '825'}M
                      </td>
                      <td className="px-5 py-3.5 text-center text-rose-500 font-bold">
                        {assetDevaluation === 'Severe' ? '-10%' : assetDevaluation === 'Crash' ? '-25%' : '-2%'}
                      </td>
                      <td className="px-5 py-3.5 text-center">
                        <span className="px-1.5 py-0.5 bg-slate-100 dark:bg-slate-900 text-slate-500 dark:text-slate-400 rounded text-[9px] font-bold">STABLE</span>
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Styled AI Recommendations Card for context guidance */}
      {activeTab === 'config' && !isSimulating && (
        <div className="p-6 bg-slate-950 text-slate-100 rounded border border-[#BA1A1A] shadow-md animate-fadeIn">
          <div className="flex items-center gap-2 border-b border-slate-900 pb-3 mb-4">
            <Sparkles size={16} className="text-[#0097A7] animate-pulse" />
            <span className="text-xs font-black tracking-widest text-[#0097A7] uppercase font-mono">Khuyến nghị AI (Kế hoạch hành động ứng phó)</span>
          </div>

          <ul className="space-y-3 text-xs leading-relaxed text-slate-300 pointer-events-none select-none">
            <li className="flex gap-2 items-start">
              <span className="text-rose-500 font-bold">✓</span>
              <p className="font-sans">
                Ưu tiên cơ cấu lại các khoản vay nợ ngắn hạn có <span className="text-white font-bold">lãi suất thả nổi</span> định kỳ, chuyển sang các gói khố ước bảo lãnh cố định nhằm giảm thiểu tối đa áp lực khi lãi suất vĩ mô tăng mạnh thêm {interestRate}%.
              </p>
            </li>
            <li className="flex gap-2 items-start">
              <span className="text-rose-500 font-bold">✓</span>
              <p className="font-sans">
                Tích lũy bổ sung tối thiểu <span className="text-teal-400 font-bold">15% nguồn vốn nhàn rỗi</span> dự phòng để bù đắp sự sụt giảm nguồn thu trong kịch bản doanh thu ròng điều tiết giảm {revenueDrop}%.
              </p>
            </li>
          </ul>
        </div>
      )}
      </>
      )}
    </motion.div>
  );
};

export default StressSimulation;
