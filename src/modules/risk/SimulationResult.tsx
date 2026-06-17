import React, { useMemo, useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import api from '../../services/api';
import { 
  FileText, 
  TrendingDown, 
  TrendingUp, 
  Coins, 
  ArrowLeft, 
  AlertTriangle, 
  Flame, 
  ShieldAlert, 
  Download, 
  Share2, 
  CheckCircle, 
  HelpCircle,
  TrendingUp as TrendUpIcon,
  Activity,
  Maximize2
} from 'lucide-react';
import { 
  LineChart, 
  Line, 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  Legend, 
  ResponsiveContainer,
  ReferenceLine
} from 'recharts';

interface SimulationResultProps {
  interestRate: number;
  currencyVol: number;
  inflation: number;
  revenueDrop: number;
  opexGrowth: number;
  assetDevaluation: string;
  tenantDefault: number;
  macroScenario: string;
  refinancingFailure: boolean;
  creditCut: boolean;
  onBackToConfig: () => void;
}

export const SimulationResult: React.FC<SimulationResultProps> = ({
  interestRate,
  currencyVol,
  inflation,
  revenueDrop,
  opexGrowth,
  assetDevaluation,
  tenantDefault,
  macroScenario,
  refinancingFailure,
  creditCut,
  onBackToConfig
}) => {
  const [successToast, setSuccessToast] = useState<string | null>(null);
  const [apiResults, setApiResults] = useState<{ shockedDscr: number; liquidityRunwayMonths: number; shockedPortfolioYield: number } | null>(null);
  const [apiLoading, setApiLoading] = useState<boolean>(true);

  useEffect(() => {
    setApiLoading(true);
    api.post('/risk/stress-test', {
      interestRateShock: interestRate,
      revenueDecline: Math.abs(revenueDrop),
      noi: 4200000,
      debt: 3000000,
      cash: 10000000,
      liquidAssets: 12000000,
      monthlyBurnRate: 1000000,
      currentYield: 5.6,
      duration: 4.5
    })
      .then(res => {
        const data = res.data;
        if (data.success) {
          setApiResults({
            shockedDscr: Number(data.results.shockedDscr),
            liquidityRunwayMonths: Number(data.results.liquidityRunwayMonths),
            shockedPortfolioYield: Number(data.results.shockedPortfolioYield)
          });
        }
        setApiLoading(false);
      })
      .catch(err => {
        console.error('Error fetching stress test from backend:', err);
        setApiLoading(false);
      });
  }, [interestRate, revenueDrop]);

  const showToast = (message: string) => {
    setSuccessToast(message);
    setTimeout(() => {
      setSuccessToast(null);
    }, 3000);
  };

  // 1. Math formulas matching default results precisely
  const simulationData = useMemo(() => {
    // Exact baseline indicators
    const baselineYield = 8.0; 
    const baselineDscr = 1.40;
    const baseLiquidity = 22; // Months

    // Impact coefficients 
    const rateCoef = interestRate * 0.6;
    const revCoef = Math.abs(revenueDrop) * 0.12;
    const opexCoef = opexGrowth * 0.1;
    const totalReduction = parseFloat((rateCoef + revCoef + opexCoef).toFixed(2));

    // Simulated Yield & Change
    const portfolioYield = apiResults ? apiResults.shockedPortfolioYield : Math.max(1.5, parseFloat((baselineYield - totalReduction).toFixed(1)));
    const portfolioYieldChange = parseFloat((portfolioYield - baselineYield).toFixed(1));

    // Simulated general impact index
    const totalImpactScore = (interestRate * 1.5) + (Math.abs(revenueDrop) * 1.3) + (opexGrowth * 0.7) + 
      (macroScenario === 'Crisis' ? 18 : macroScenario === 'Downturn' ? 8 : 0) + 
      (refinancingFailure ? 12 : 0) + (creditCut ? 8 : 0);

    // Dynamic risk levels
    let riskLevel: 'Thấp' | 'Trung bình' | 'Cao' = 'Trung bình';
    let riskColor = 'text-amber-600 dark:text-amber-400 bg-amber-50 dark:bg-amber-950/30 border-amber-200/50 dark:border-amber-900/40';
    if (totalImpactScore > 40) {
      riskLevel = 'Cao';
      riskColor = 'text-rose-600 dark:text-rose-400 bg-rose-50 dark:bg-rose-950/30 border-rose-200/50 dark:border-rose-900/40';
    } else if (totalImpactScore < 18) {
      riskLevel = 'Thấp';
      riskColor = 'text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/30 border-emerald-200/50 dark:border-emerald-950/40';
    }

    // Interactive probability percentage
    const probability = Math.min(95.5, Math.max(8.0, parseFloat((12 + (interestRate * 1.8) + (Math.abs(revenueDrop) * 0.3) + (opexGrowth * 0.25)).toFixed(1))));

    // Dynamic DSCR Quarters Calculation
    const dscrData = [
      { 
        quarter: 'Q1', 
        baseline: 1.8, 
        simulation: parseFloat(Math.max(0.5, 1.8 - (interestRate * 0.05 + Math.abs(revenueDrop) * 0.01 + opexGrowth * 0.01)).toFixed(2)) 
      },
      { 
        quarter: 'Q2', 
        baseline: 1.7, 
        simulation: parseFloat(Math.max(0.5, 1.7 - (interestRate * 0.10 + Math.abs(revenueDrop) * 0.02 + opexGrowth * 0.02)).toFixed(2)) 
      },
      { 
        quarter: 'Q3', 
        baseline: 1.6, 
        simulation: parseFloat(Math.max(0.4, 1.6 - (interestRate * 0.15 + Math.abs(revenueDrop) * 0.03 + opexGrowth * 0.03)).toFixed(2)) 
      },
      { 
        quarter: 'Q4', 
        baseline: 1.5, 
        simulation: apiResults ? apiResults.shockedDscr : parseFloat(Math.max(0.3, 1.5 - (interestRate * 0.20 + Math.abs(revenueDrop) * 0.04 + opexGrowth * 0.04)).toFixed(2)) 
      },
    ];

    // Net cash flow baseline avg vs simulation avg
    const baselineAvg = 2.4; // $2.4M
    const simulatedAvg = Math.max(0.1, parseFloat((2.4 - (Math.abs(revenueDrop) * 0.08 + interestRate * 0.14 + opexGrowth * 0.05)).toFixed(1)));

    // Generate cash flows trends over 12 periods (months) for line visualization
    const cashFlowTrend = Array.from({ length: 12 }, (_, i) => {
      const monthLabel = `M${i + 1}`;
      const baseVal = parseFloat((baselineAvg + Math.sin(i * 0.5) * 0.3).toFixed(2));
      
      // simulation slopes down periodically as stressors compound
      const simulatedDegradation = (i + 1) * 0.07 * (1 + (interestRate * 0.15) + (Math.abs(revenueDrop) * 0.03));
      const simVal = parseFloat(Math.max(-0.6, baseVal - simulatedDegradation).toFixed(2));
      
      return {
        month: monthLabel,
        baseline: baseVal,
        simulation: simVal
      };
    });

    // Dynamic warning breach points
    const breachPoints = [];
    if (dscrData[3].simulation < 1.0) {
      breachPoints.push({
        time: 'Q4/2026',
        metric: 'DSCR Coverage Ratio',
        value: `${dscrData[3].simulation}x`,
        description: 'Vi phạm nghiêm trọng khả năng bao phủ nợ vay tối thiểu (ngưỡng an toàn cam kết tín dụng yêu cầu > 1.20x).',
        severity: 'Crit'
      });
    } else if (dscrData[2].simulation < 1.20) {
      breachPoints.push({
        time: 'Q3/2026',
        metric: 'Covenant Threshold',
        value: `${dscrData[2].simulation}x`,
        description: 'Vùng cảnh báo tiệm cận vi phạm cam kết hệ số hiệu quả sinh lời và khả năng phục hồi nợ.',
        severity: 'Warn'
      });
    }

    const simLiquidityMonths = apiResults ? apiResults.liquidityRunwayMonths : Math.max(3, Math.round(baseLiquidity - (totalImpactScore * 0.25)));
    if (simLiquidityMonths < 12) {
      breachPoints.push({
        time: 'Q2/2027',
        metric: 'Liquidity Coverage (LCR)',
        value: `Dưới ngưỡng 100%`,
        description: 'Vi phạm quỹ thanh khoản dự trữ khẩn cấp định kỳ do dòng tiền tích luỹ ròng cạn kiệt trong 12 tháng liên tục.',
        severity: 'Crit'
      });
    }

    if (refinancingFailure) {
      breachPoints.push({
        time: 'Q1/2027',
        metric: 'Refinancing Leverage',
        value: 'Khế ước khóa',
        description: 'Tắc nghẽn nguồn cung cơ cấu đáo hạn nợ gốc khiến rủi ro nợ xấu bùng phát diện rộng.',
        severity: 'Crit'
      });
    }

    if (creditCut) {
      breachPoints.push({
        time: 'Q3/2026',
        metric: 'Credit Line Squeeze',
        value: 'Hạn biên khóa',
        description: 'Suy giảm 20% khả năng giải ngân theo tiến độ buộc phải huy động vốn cứu trợ giá cao ngoài kế hoạch.',
        severity: 'Warn'
      });
    }

    // Catch-all if no breaches to guide elegantly
    if (breachPoints.length === 0) {
      breachPoints.push({
        time: 'Dài hạn',
        metric: 'Sức khỏe tổng thể',
        value: 'Tối ưu',
        description: 'Tất cả chỉ số cam kết tài chính duy trì trong biên độ an toàn mặc cho áp lực vĩ mô dâng cao.',
        severity: 'Safe'
      });
    }

    // Flexible dynamic text output based on custom input results
    let executiveSummaryText = '';
    if (totalImpactScore > 40) {
      executiveSummaryText = `Kịch bản mô phỏng áp lực tài chính cho thấy danh mục đầu tư đang đối mặt với rủi ro thanh khoản nghiêm trọng nếu các biến số thị trường duy trì ở mức dự báo trong 12 tháng tới. Tỷ lệ bao phủ nợ có khả năng vi phạm các cam kết tín dụng quyết định vào Q4 do ảnh hưởng kép từ tăng lãi suất (+${interestRate}%) và suy减 doanh thu (-${Math.abs(revenueDrop)}%).`;
    } else {
      executiveSummaryText = `Dữ liệu biểu đồ phản ánh khả năng chống đỡ tương đối ổn định. Doanh nghiệp chịu áp lực giảm nhẹ lợi nhuận biên nhưng vẫn giữ vững được các cam kết chi trả cốt lõi với ngân hàng thương mại đối tác nhờ thặng dư vốn chủ sở hữu vững mạnh.`;
    }

    return {
      executiveSummaryText,
      riskLevel,
      riskColor,
      probability,
      portfolioYield,
      portfolioYieldChange,
      dscrData,
      baselineAvg,
      simulatedAvg,
      cashFlowTrend,
      breachPoints,
      simLiquidityMonths
    };
  }, [interestRate, currencyVol, inflation, revenueDrop, opexGrowth, macroScenario, refinancingFailure, creditCut, apiResults]);

  const handleExportPDF = () => {
    // Beautiful interactive printing simulation or window print
    showToast('📄 Đang khởi tạo bản in PDF báo cáo chi tiết kết quả mô phỏng...');
    setTimeout(() => {
      window.print();
    }, 1000);
  };

  const handleShare = () => {
    if (navigator.share) {
      navigator.share({
        title: 'Báo cáo Kết quả Mô phỏng Stress-test',
        text: 'Kiểm tra độ chịu lực tài chính vĩ mô của Capital Risk Group',
        url: window.location.href,
      }).catch(() => {
        showToast('🔗 Đã sao chép liên kết chia sẻ dự án vào bộ nhớ tạm!');
      });
    } else {
      navigator.clipboard.writeText(window.location.href);
      showToast('🔗 Đã sao chép liên kết chia sẻ dự án vào bộ nhớ tạm!');
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -20 }}
      transition={{ duration: 0.3 }}
      className="space-y-6"
    >
      {/* Toast Alert */}
      <AnimatePresence>
        {successToast && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="fixed top-6 right-6 z-50 flex items-center gap-2 bg-slate-900 dark:bg-teal-950 text-white dark:text-teal-200 border border-teal-500/20 px-4 py-3 rounded-lg shadow-xl text-xs font-bold"
          >
            <CheckCircle size={15} className="text-teal-400 shrink-0" />
            <span>{successToast}</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Breadcrumb & Navigation Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-xs font-mono font-bold text-slate-400 uppercase tracking-widest">
            <span>Simulation</span>
            <span className="text-slate-200 dark:text-slate-800">/</span>
            <span className="text-teal-400">Report</span>
          </div>
          <h1 className="text-2xl font-black text-slate-900 dark:text-white tracking-tight">
            Báo cáo Kết quả Mô phỏng
          </h1>
        </div>

        {/* Action Controls */}
        <div className="flex items-center gap-2.5">
          <button
            onClick={handleExportPDF}
            className="flex items-center gap-1.5 px-4 py-2 text-xs font-bold bg-white dark:bg-slate-950 text-slate-705 dark:text-slate-350 border border-slate-200 dark:border-slate-850 hover:bg-slate-50 dark:hover:bg-slate-900 rounded-lg transition-all duration-200 shadow-sm cursor-pointer"
          >
            <Download size={13} className="text-[#0097A7]" />
            <span>Xuất PDF</span>
          </button>
          <button
            onClick={handleShare}
            className="flex items-center gap-1.5 px-4 py-2 text-xs font-bold bg-white dark:bg-slate-950 text-slate-705 dark:text-slate-350 border border-slate-200 dark:border-slate-850 hover:bg-slate-50 dark:hover:bg-slate-900 rounded-lg transition-all duration-200 shadow-sm cursor-pointer"
          >
            <Share2 size={13} className="text-[#0097A7]" />
            <span>Chia sẻ</span>
          </button>
        </div>
      </div>

      {/* Main Grid: Executive summary left, Yield gauge card right */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

        {/* Left 2 Columns: Executive Summary & Config Inputs */}
        <div className="lg:col-span-2 bg-white dark:bg-slate-950 border border-slate-200/85 dark:border-slate-850/80 p-6 rounded-xl shadow-sm space-y-6">
          <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-900 pb-4">
            <h2 className="text-sm font-black uppercase text-slate-900 dark:text-white tracking-wide flex items-center gap-2">
              <FileText size={16} className="text-teal-500 shrink-0" />
              Tóm tắt điều hành
            </h2>

            {/* Severity Rating Badge to display risk context */}
            <span className={`px-3 py-1 border text-[10px] font-black uppercase tracking-wider rounded-full ${simulationData.riskColor}`}>
              ⚠️ Mức độ rủi ro: {simulationData.riskLevel}
            </span>
          </div>

          <p className="text-xs text-slate-550 dark:text-slate-350 leading-relaxed font-sans first-letter:text-lg first-letter:font-black">
            {simulationData.executiveSummaryText}
          </p>

          {/* Config Indicator mini boxes showing input variables inside summary block */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
            <div className="bg-slate-50/50 dark:bg-slate-900/40 border border-slate-200/40 dark:border-slate-800/50 p-4 rounded-xl flex flex-col">
              <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest font-mono">Biến số lãi suất</span>
              <span className="text-lg font-mono font-black text-slate-900 dark:text-white mt-1">
                +{interestRate.toFixed(1)}%
              </span>
            </div>

            <div className="bg-slate-50/50 dark:bg-slate-900/40 border border-slate-200/40 dark:border-slate-800/50 p-4 rounded-xl flex flex-col">
              <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest font-mono">Dự báo doanh thu</span>
              <span className="text-lg font-mono font-black text-rose-500 mt-1">
                {revenueDrop}%
              </span>
            </div>
          </div>
        </div>

        {/* Right Column: Dark Modern Yield Card */}
        <div className="bg-[#0b0f19] text-white p-6 rounded-xl border border-slate-850 shadow-md flex flex-col justify-between relative overflow-hidden">
          {/* Subtle background radar circles for a premium design style */}
          <div className="absolute -right-12 -top-12 w-48 h-48 rounded-full border border-slate-800/10 pointer-events-none" />
          <div className="absolute -right-6 -top-6 w-36 h-36 rounded-full border border-slate-800/20 pointer-events-none" />

          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest font-mono">
                PORTFOLIO YIELD (DỰ BÁO)
              </span>
              <Coins size={14} className="text-teal-400" />
            </div>

            <div className="space-y-1">
              <div className="text-5xl font-mono font-black tracking-tight text-white flex items-end">
                <span>{simulationData.portfolioYield.toFixed(1)}%</span>
              </div>
              <div className="flex items-center gap-1 text-xs font-bold">
                {simulationData.portfolioYieldChange < 0 ? (
                  <TrendingDown size={13} className="text-rose-500" />
                ) : (
                  <TrendingUp size={13} className="text-emerald-500" />
                )}
                <span className={simulationData.portfolioYieldChange < 0 ? 'text-rose-500' : 'text-emerald-500'}>
                  {simulationData.portfolioYieldChange >= 0 ? '+' : ''}{simulationData.portfolioYieldChange}% so với Baseline
                </span>
              </div>
            </div>
          </div>

          <div className="mt-8 space-y-2 border-t border-slate-900/80 pt-6">
            <div className="flex justify-between text-[11px] font-mono leading-none">
              <span className="text-slate-400 font-bold">Xác suất xảy ra</span>
              <span className="text-teal-400 font-black">{simulationData.probability}%</span>
            </div>
            
            {/* Visual Progress Bar */}
            <div className="w-full h-1.5 bg-slate-900 rounded-full overflow-hidden">
              <motion.div 
                initial={{ width: 0 }}
                animate={{ width: `${simulationData.probability}%` }}
                transition={{ duration: 0.8, ease: 'easeOut' }}
                className={`h-full rounded-full ${
                  simulationData.probability > 45 ? 'bg-rose-500' : 'bg-teal-500'
                }`}
              />
            </div>

            {/* Live Stress-Test Results Web-Service Overlay */}
            <div className="pt-3.5 border-t border-slate-900/80 mt-3.5 space-y-2 font-mono text-[10px]">
              <div className="flex justify-between items-center text-slate-400">
                <span>DỰ TRỮ THANH KHOẢN:</span>
                <span className="font-bold text-teal-400">{simulationData.simLiquidityMonths} tháng</span>
              </div>
              <div className="flex justify-between items-center text-slate-400">
                <span>SHOCKED DSCR:</span>
                <span className={`font-bold ${simulationData.dscrData[3].simulation < 1.25 ? 'text-rose-500' : 'text-emerald-400'}`}>
                  {simulationData.dscrData[3].simulation.toFixed(2)}x
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Charts Grid: DSCR Comparison and Cash Flow Comparison */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

        {/* DSCR Line Chart Card */}
        <div className="bg-white dark:bg-slate-950 border border-slate-200/85 dark:border-slate-850/80 p-5 rounded-xl shadow-sm flex flex-col justify-between">
          <div className="flex items-center justify-between mb-4 border-b border-slate-50 dark:border-slate-900 pb-3">
            <h3 className="text-xs font-black uppercase text-slate-950 dark:text-slate-100 tracking-wider font-mono">
              Debt Service Coverage (DSCR)
            </h3>
            <button className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-350 cursor-pointer">
              <Maximize2 size={13} />
            </button>
          </div>

          <div className="h-[240px] w-full text-[9px] font-mono select-none">
            <ResponsiveContainer width="100%" height={240}>
              <LineChart data={simulationData.dscrData} margin={{ top: 10, right: 10, left: -25, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#EEF2F6" className="dark:stroke-slate-900/60" />
                <XAxis dataKey="quarter" stroke="#94A3B8" tickLine={false} />
                <YAxis stroke="#94A3B8" tickLine={false} axisLine={false} domain={[0, 2.5]} ticks={[0.5, 1.0, 1.5, 2.0, 2.5]} unit="x" />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#0F172A', color: '#F8FAFC', border: 'none', borderRadius: '8px', fontFamily: 'monospace' }}
                  labelClassName="font-bold text-teal-400"
                />
                <Legend iconType="circle" />
                
                {/* Horizontal marker line indicating critical threshold zone */}
                <ReferenceLine y={1.2} stroke="#E11D48" strokeDasharray="3 3" label={{ value: 'Ngưỡng cam kết (1.20x)', fill: '#E11D48', position: 'top', fontSize: 8, fontWeight: 'bold' }} />
                
                <Line type="monotone" dataKey="baseline" name="Baseline" stroke="#64748B" strokeWidth={2.5} dot={{ r: 4 }} activeDot={{ r: 6 }} />
                <Line type="monotone" dataKey="simulation" name="Mô phỏng" stroke="#EF4444" strokeWidth={3} dot={{ r: 5 }} activeDot={{ r: 7 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>

          <p className="text-[10px] text-slate-400 leading-relaxed font-sans mt-3 border-t border-slate-50 dark:border-slate-900 pt-2.5">
            * Chỉ số bao phủ lãi vay lý thuyết tụt nhẹ ở thời điểm các tác nhân lạm phát kết tụ liên tiếp. Phía dưới ngưỡng ranh giới <span className="text-rose-500 font-bold font-mono">1.20x</span> được định danh là vùng rủi ro cực đoan.
          </p>
        </div>

        {/* Net Cash Flow Area Chart Card */}
        <div className="bg-white dark:bg-slate-950 border border-slate-200/85 dark:border-slate-850/80 p-5 rounded-xl shadow-sm flex flex-col justify-between">
          <div className="flex items-center justify-between mb-4 border-b border-slate-50 dark:border-slate-900 pb-3">
            <h3 className="text-xs font-black uppercase text-slate-950 dark:text-slate-100 tracking-wider font-mono flex items-center gap-1.5">
              Dòng tiền thuần (Net Cash Flow)
            </h3>
            <span className="text-[9px] font-mono bg-rose-500/10 text-rose-500 rounded px-1.5 py-0.5 font-bold">
              Y-O-Y DIVERGENCE
            </span>
          </div>

          <div className="h-[210px] w-full text-[9px] font-mono select-none relative">
            {/* Visual banner annotation similar to the image overlay */}
            <div className="absolute left-1/2 top-4 -translate-x-1/2 bg-slate-900/90 dark:bg-slate-950/90 text-white border border-slate-800 text-[8px] sm:text-[9px] px-2.5 py-1.5 rounded-lg shadow-lg pointer-events-none z-10 text-center max-w-[280px]">
              Divergence detected in Month 7: vấp phải mức thâm hụt tài khóa dự toán sụt giảm dòng tiền biên.
            </div>

            <ResponsiveContainer width="100%" height={210}>
              <AreaChart data={simulationData.cashFlowTrend} margin={{ top: 10, right: 10, left: -25, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorBaseline" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#0D9488" stopOpacity={0.15}/>
                    <stop offset="95%" stopColor="#0D9488" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#EEF2F6" className="dark:stroke-slate-900/60" />
                <XAxis dataKey="month" stroke="#94A3B8" tickLine={false} />
                <YAxis stroke="#94A3B8" tickLine={false} axisLine={false} unit="M" />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#0F172A', color: '#F8FAFC', border: 'none', borderRadius: '8px', fontFamily: 'monospace' }} 
                  labelClassName="font-bold text-teal-400"
                />
                <Legend iconType="circle" />
                <Area type="monotone" dataKey="baseline" name="Baseline Avg" stroke="#0D9488" fillOpacity={1} fill="url(#colorBaseline)" strokeWidth={2} />
                <Line type="monotone" dataKey="simulation" name="Sim. Avg" stroke="#EF4444" strokeDasharray="5 5" strokeWidth={2.5} dot={false} />
              </AreaChart>
            </ResponsiveContainer>
          </div>

          {/* Underneath stats comparing average baselines */}
          <div className="grid grid-cols-2 gap-4 border-t border-slate-50 dark:border-slate-900 pt-4 mt-1 bg-slate-50/20 dark:bg-slate-900/20 rounded-lg p-2.5 text-center">
            <div>
              <span className="text-[9px] font-bold text-slate-400 block font-mono">Baseline Avg.</span>
              <span className="text-sm font-sans font-black text-slate-800 dark:text-slate-200 mt-0.5">
                ${simulationData.baselineAvg.toFixed(1)}M
              </span>
            </div>
            <div>
              <span className="text-[9px] font-bold text-slate-400 block font-mono">Sim. Avg.</span>
              <span className="text-sm font-sans font-black text-rose-500 mt-0.5">
                ${simulationData.simulatedAvg.toFixed(1)}M
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Safeguard: Breach points status display board */}
      <div className="bg-white dark:bg-slate-950 border border-slate-200/85 dark:border-slate-850/80 rounded-xl overflow-hidden shadow-sm">
        <div className="p-4 border-b border-slate-100 dark:border-slate-900 bg-slate-50/50 dark:bg-slate-900/20 flex items-center justify-between">
          <span className="text-[10px] font-black text-slate-900 dark:text-white uppercase tracking-wider font-mono">
            ĐIỂM VI PHẠM CAM KẾT (STRESS TEST BREACH POINTS)
          </span>

          <span className="px-2 py-0.5 bg-rose-500 text-white text-[9px] font-black tracking-widest uppercase rounded">
            {simulationData.breachPoints.filter(b => b.severity === 'Crit').length} CRITICAL BREACHES
          </span>
        </div>

        <div className="divide-y divide-slate-100 dark:divide-slate-900">
          {simulationData.breachPoints.map((breach, index) => (
            <div key={index} className="p-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 text-xs font-mono">
              <div className="flex items-start gap-3">
                <div className={`p-2.5 rounded-lg shrink-0 mt-0.5 ${
                  breach.severity === 'Crit' 
                    ? 'bg-rose-500/10 text-rose-500' 
                    : breach.severity === 'Warn' 
                      ? 'bg-amber-500/10 text-amber-500' 
                      : 'bg-emerald-500/10 text-emerald-500'
                }`}>
                  {breach.severity === 'Safe' ? (
                    <CheckCircle size={15} />
                  ) : (
                    <ShieldAlert size={15} />
                  )}
                </div>

                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-slate-900 dark:text-white font-sans text-xs font-bold">
                      {breach.time} - {breach.metric}
                    </span>
                    <span className={`px-2 py-0.5 rounded text-[8px] font-black uppercase tracking-wider ${
                      breach.severity === 'Crit' 
                        ? 'bg-rose-500/10 text-rose-500 border border-rose-500/20 animate-pulse' 
                        : breach.severity === 'Warn' 
                          ? 'bg-amber-500/10 text-amber-500 border border-amber-500/20' 
                          : 'bg-emerald-500/10 text-emerald-500 border border-emerald-500/20'
                    }`}>
                      {breach.severity === 'Crit' ? 'CẢNH BÁO CRIT' : breach.severity === 'Warn' ? 'CẢNH BÁO WARN' : 'AN TOÀN'}
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-450 dark:text-slate-400 font-sans leading-relaxed">
                    {breach.description}
                  </p>
                </div>
              </div>

              <div className="sm:text-right font-bold text-slate-800 dark:text-slate-300 self-end sm:self-center bg-slate-50 dark:bg-slate-900/40 px-3 py-1.5 rounded-lg border border-slate-100 dark:border-slate-850">
                <span className="text-[9px] text-slate-400 uppercase tracking-widest block font-mono leading-none mb-0.5">Giá trị kích hoạt</span>
                <span className="font-mono text-[11px] text-rose-500 font-black">{breach.value}</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Styled action panel to return or run another simulation setup */}
      <div className="flex justify-start pt-2">
        <button
          onClick={onBackToConfig}
          className="flex items-center gap-2 px-5 py-3 text-xs font-black uppercase tracking-wider bg-slate-950 hover:bg-slate-900 text-white dark:bg-teal-700 dark:hover:bg-teal-650 transition-all rounded-xl shadow-lg cursor-pointer font-sans"
        >
          <ArrowLeft size={14} />
          <span>New Stress Test (Mô phỏng mới)</span>
        </button>
      </div>
    </motion.div>
  );
};
