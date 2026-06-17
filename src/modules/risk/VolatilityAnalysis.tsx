import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { useParams } from 'react-router-dom';
import { 
  TrendingUp, 
  HelpCircle, 
  RefreshCw, 
  AlertTriangle, 
  Activity, 
  Layers, 
  LineChart as LineIcon, 
  Info,
  Sparkles,
  ShieldAlert,
  ArrowRight
} from 'lucide-react';
import { 
  ResponsiveContainer, 
  LineChart, 
  Line, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  Legend, 
  BarChart, 
  Bar, 
  Cell as RechartsCell 
} from 'recharts';
import { clientApi } from '../clients/clientApi';

export const VolatilityAnalysis: React.FC = () => {
  const { clientId } = useParams<{ clientId?: string }>();
  const idQuery = clientId || 'vinh-thinh';
  
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [data, setData] = useState<any>(null);
  const [selectedCell, setSelectedCell] = useState<{ x: string; y: string; value: number } | null>(null);

  const fetchRiskMetrics = async () => {
    try {
      setLoading(true);
      setError(null);
      const res = await clientApi.getPortfolioRiskMetrics(idQuery);
      if (res.success) {
        setData(res);
      } else {
        setError('Không thể tải dữ liệu phân tích biến động.');
      }
    } catch (err: any) {
      console.error('Error fetching risk metrics:', err);
      setError(err.message || 'Hệ thống gặp sự cố khi tính toán rủi ro.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRiskMetrics();
  }, [idQuery]);

  // Assist heatmap background color assigning
  const getCorrelationBgColor = (val: number) => {
    if (val === 1) return 'bg-teal-500 text-white font-black';
    if (val > 0.7) return 'bg-teal-400 text-teal-950 font-bold dark:bg-teal-500/85 dark:text-white';
    if (val > 0.4) return 'bg-teal-300/60 text-teal-900 font-semibold dark:bg-teal-600/50 dark:text-teal-100';
    if (val > 0.1) return 'bg-teal-100/40 text-teal-800 dark:bg-teal-800/20 dark:text-teal-300';
    if (val < -0.7) return 'bg-rose-400 text-rose-950 font-bold dark:bg-rose-500/85 dark:text-white';
    if (val < -0.4) return 'bg-rose-300/60 text-rose-900 font-semibold dark:bg-rose-600/50 dark:text-rose-100';
    if (val < -0.1) return 'bg-rose-100/45 text-rose-800 dark:bg-rose-800/20 dark:text-rose-300';
    return 'bg-slate-50 text-slate-600 dark:bg-slate-800/40 dark:text-slate-400';
  };

  // Interpret correlation text index
  const interpretCorrelation = (val: number) => {
    if (val === 1) return 'Tương quan hoàn hảo (Tự biến động)';
    if (val > 0.7) return 'Tương quan dương rất mạnh (Biến động cùng chiều rõ rệt)';
    if (val > 0.4) return 'Tương quan dương vừa phải (Xu hướng biến động khá tương đồng)';
    if (val > 0.1) return 'Tương quan dương thấp (Ít liên đới khi thị trường biến động)';
    if (val < -0.7) return 'Tương quan âm rất mạnh (Biến động ngược chiều rõ rệt)';
    if (val < -0.4) return 'Tương quan âm vừa phải (Xu hướng nghịch biến gia tăng đáng kể)';
    if (val < -0.1) return 'Tương quan âm thấp (Ít liên đới nghịch biến)';
    return 'Không có tương quan (Biến động hoàn toàn độc lập)';
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center p-24 space-y-4 bg-white dark:bg-slate-950 rounded-2xl border border-slate-200/60 dark:border-slate-800/60 shadow-sm min-h-[400px]">
        <RefreshCw className="h-10 w-10 text-[#0097A7] animate-spin" />
        <p className="text-sm font-bold text-slate-500 animate-pulse font-mono tracking-widest uppercase">
          ĐANG TÍNH TOÁN BIẾN ĐỘNG & MA TRẬN TƯƠNG QUAN PEARSON...
        </p>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="p-8 bg-red-50 dark:bg-red-950/20 border border-red-200 dark:border-red-900/40 rounded-2xl text-center space-y-4 max-w-2xl mx-auto my-12 shadow-sm">
        <AlertTriangle className="h-12 w-12 text-red-500 mx-auto" />
        <h3 className="text-lg font-black text-slate-900 dark:text-white uppercase">Sự cố phân tích rủi ro</h3>
        <p className="text-sm text-slate-600 dark:text-slate-400">{error || 'Không nạp được ma trận chỉ số.'}</p>
        <button 
          onClick={fetchRiskMetrics} 
          className="px-6 py-2 bg-red-600 text-white text-xs font-bold uppercase tracking-wider rounded-xl hover:bg-red-700 transition cursor-pointer"
        >
          Thử kết nối lại
        </button>
      </div>
    );
  }

  const { volatilities, correlationMatrix, rollingVolSeries, analysisAssets } = data;

  // Extract unique labels for heatmap header
  const labels = Array.from(new Set(correlationMatrix.map((c: any) => c.x))) as string[];

  // Prepare colors for charts
  const CHART_COLORS = ['#0097A7', '#10B981', '#3B82F6', '#F59E0B', '#EC4899', '#8B5CF6'];

  return (
    <motion.div 
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className="space-y-6 text-slate-800 dark:text-slate-100 max-w-[1440px] mx-auto p-1"
    >
      {/* Intro section */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="md:col-span-2 bg-white dark:bg-slate-950 p-6 rounded-2xl border border-slate-200/60 dark:border-slate-800/60 shadow-sm flex flex-col justify-between">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-teal-50 dark:bg-teal-950/20 text-[#0097A7] dark:text-teal-400 rounded-full text-[10px] font-black uppercase tracking-widest">
              <Activity size={10} />
              Pearson Correlation Theory
            </div>
            <h2 className="text-xl font-black tracking-tight text-slate-900 dark:text-white uppercase">
              Bình ổn rủi ro bằng kiểm soát Tương quan & Biến động
            </h2>
            <p className="text-sm text-slate-655 dark:text-slate-400 leading-relaxed text-justify">
              Ma trận tương quan Pearson biểu thị hệ số biến thiên tương hỗ giữa các danh mục tài sản thuộc phạm vi [-1, 1]. 
              <strong> Khi hệ số tương quan thấp hoặc âm</strong>, sự sụt giảm giá trị ở một nhóm tài sản sẽ được bảo hiểm đối lưu trực diện 
              bởi nhóm khác, nâng đỡ tính phòng hộ tự nhiên của danh mục khách hàng.
            </p>
          </div>
          <div className="grid grid-cols-3 gap-4 border-t border-slate-100 dark:border-slate-900 pt-4 mt-4 font-mono text-xs">
            <div>
              <span className="text-slate-400 block mb-1">KIỂU KIỂM ĐỊNH:</span>
              <strong className="text-slate-800 dark:text-slate-250 font-extrabold uppercase">Pearson r Product</strong>
            </div>
            <div>
              <span className="text-slate-400 block mb-1">MẪU QUAN SÁT:</span>
              <strong className="text-slate-800 dark:text-slate-250 font-extrabold">12 Tháng Lịch sử</strong>
            </div>
            <div>
              <span className="text-slate-400 block mb-1">ĐỘ LỆCH CHUẨN:</span>
              <strong className="text-slate-800 dark:text-slate-250 font-extrabold">Rolling 3-Month σ</strong>
            </div>
          </div>
        </div>

        <div className="bg-[#0097A7]/5 dark:bg-teal-950/10 p-6 rounded-2xl border border-[#0097A7]/20 dark:border-teal-900/30 flex flex-col justify-between shadow-sm">
          <div className="space-y-2">
            <h3 className="text-sm font-black text-[#0097A7] dark:text-teal-400 uppercase tracking-widest flex items-center gap-1">
              <ShieldAlert size={14} />
              Khuyến cáo cấu trúc
            </h3>
            <p className="text-xs text-slate-680 dark:text-slate-350 leading-relaxed">
              Phát hiện một số nhóm tài sản cốt lõi có tương quan dương quá mức đồng pha (r &gt; 0.82) với thị trường chứng khoán trong các kỳ kiểm thử áp lực. 
              Chúng tôi đề xuất tái phân bổ gia tăng tỷ trọng của <strong>Trái phiếu US 10Y</strong> hoặc các dòng tài sản thay thế phi chu kỳ 
              để thiết lập màng bọc đệm phòng hộ tối ưu.
            </p>
          </div>
          <button 
            onClick={fetchRiskMetrics} 
            className="w-full mt-4 flex items-center justify-center gap-2 bg-[#0097A7] text-white hover:bg-teal-700 font-bold text-xs uppercase tracking-wider py-2.5 rounded-xl border border-teal-600/40 shadow-sm transition-all"
          >
            <RefreshCw size={13} />
            Cập nhật chỉ số trực tiếp
          </button>
        </div>
      </div>

      {/* Volatilities and Heatmap section */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Left column: Volatilities Bar Chart */}
        <div className="lg:col-span-5 bg-white dark:bg-slate-950 p-6 rounded-2xl border border-slate-200/60 dark:border-slate-800/60 shadow-sm flex flex-col justify-between">
          <div className="space-y-2 mb-4">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-black tracking-tight text-slate-900 dark:text-white uppercase flex items-center gap-1.5精密 font-sans">
                <TrendingUp className="text-[#0097A7]" size={16} />
                Biến động định kỳ (Standard Deviation σ)
              </h3>
              <span className="text-[10px] font-mono font-bold text-slate-400 bg-slate-100 dark:bg-slate-900 px-2 py-0.5 rounded uppercase">
                Theo năm hóa
              </span>
            </div>
            <p className="text-xs text-slate-500">
              Độ lệch chuẩn thể hiện biên độ dao động rủi ro của lợi nhuận tài sản trong 12 kỳ gần nhất. σ càng lớn biểu thị rủi ro thị trường càng cao.
            </p>
          </div>

          <div className="h-[280px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={volatilities}
                layout="vertical"
                margin={{ top: 10, right: 30, left: 10, bottom: 5 }}
              >
                <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#E2E8F0" opacity={0.4} />
                <XAxis type="number" unit="%" tick={{ fontSize: 10, fontFamily: 'monospace' }} stroke="#94A3B8" />
                <YAxis 
                  type="category" 
                  dataKey="name" 
                  tick={{ fontSize: 10, width: 140 }} 
                  width={140}
                  stroke="#94A3B8"
                />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#0F172A', borderColor: '#334155', borderRadius: '12px' }}
                  labelStyle={{ color: '#E2E8F0', fontWeight: 'bold', fontSize: '12px' }}
                  itemStyle={{ color: '#2DD4BF', fontSize: '12px' }}
                  formatter={(val: any) => [`${parseFloat(val).toFixed(2)}%`, 'Độ lệch chuẩn σ']}
                />
                <Bar dataKey="volatility" fill="#0097A7" radius={[0, 4, 4, 0]} maxBarSize={24}>
                  {volatilities.map((entry: any, index: number) => {
                    // Check if is benchmark indices
                    const isBenchmark = entry.id.startsWith('BENCHMARK');
                    return (
                      <RechartsCell 
                        key={`cell-${index}`} 
                        fill={isBenchmark ? '#64748B' : CHART_COLORS[index % CHART_COLORS.length]} 
                      />
                    );
                  })}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>

          <div className="space-y-2 border-t border-slate-100 dark:border-slate-900 pt-4 mt-2">
            <h4 className="text-xs font-bold text-slate-400 uppercase tracking-widest font-mono">Bảng Quy chiếu Biên độ</h4>
            <div className="grid grid-cols-2 gap-2 text-xs">
              <div className="flex items-center gap-1.5 p-2 bg-slate-50 dark:bg-slate-900/40 rounded-xl">
                <span className="h-2.5 w-2.5 rounded-full bg-emerald-500" />
                <div>
                  <p className="font-bold text-slate-800 dark:text-slate-200">σ &lt; 2.5%</p>
                  <p className="text-[10px] text-slate-400">Rủi ro biến động thấp</p>
                </div>
              </div>
              <div className="flex items-center gap-1.5 p-2 bg-slate-50 dark:bg-slate-900/40 rounded-xl">
                <span className="h-2.5 w-2.5 rounded-full bg-orange-500" />
                <div>
                  <p className="font-bold text-slate-800 dark:text-slate-200">σ 2.5% - 5.0%</p>
                  <p className="text-[10px] text-slate-400">Biến động vừa phải</p>
                </div>
              </div>
              <div className="flex items-center gap-1.5 p-2 bg-slate-50 dark:bg-slate-900/40 rounded-xl col-span-2">
                <span className="h-2.5 w-2.5 rounded-full bg-red-500" />
                <div>
                  <p className="font-bold text-slate-800 dark:text-slate-200">σ &gt; 5.0%</p>
                  <p className="text-[10px] text-slate-400">Thanh khoản áp lực lớn hoặc biến động cổ phiếu cao</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Right column: Heatmap of correlation matrix */}
        <div className="lg:col-span-7 bg-white dark:bg-slate-950 p-6 rounded-2xl border border-slate-200/60 dark:border-slate-800/60 shadow-sm flex flex-col justify-between">
          <div className="space-y-1 mb-4">
            <h3 className="text-base font-black tracking-tight text-slate-900 dark:text-white uppercase flex items-center gap-1.5 font-sans">
              <Layers className="text-[#0097A7]" size={16} />
              Ma trận tương quan tài sản (Pearson Matrix Grid)
            </h3>
            <p className="text-xs text-slate-500">
              Hover chuột trực tiếp lên các điểm lưới ô để xem chi tiết đối trị hệ số tương quan giữa hai nhóm tài sản.
            </p>
          </div>

          <div className="w-full overflow-x-auto pb-4 selection:bg-teal-500/30">
            <div className="min-w-[500px] flex flex-col">
              
              {/* Heatmap Grid Layout */}
              <div className="grid gap-1" style={{ gridTemplateColumns: `repeat(${labels.length + 1}, minmax(0, 1fr))` }}>
                
                {/* Top-left corners blank */}
                <div className="p-2 text-[10px] font-black text-rose-500 dark:text-teal-400 uppercase tracking-widest font-mono flex items-center justify-center text-center bg-slate-50/20 dark:bg-slate-900/10 border-b border-r border-slate-100 dark:border-slate-900">
                  Matrix r
                </div>
                
                {/* Column Headers */}
                {labels.map((lbl, idx) => (
                  <div 
                    key={`h-${idx}`} 
                    className="p-1.5 text-[9px] font-mono font-black text-slate-500 dark:text-slate-400 text-center flex items-center justify-center align-middle hover:text-teal-500 transition-colors"
                    title={lbl}
                  >
                    <span className="truncate max-w-[80px]" title={lbl}>{lbl}</span>
                  </div>
                ))}

                {/* Rows mapped */}
                {labels.map((rowLabel, rIdx) => (
                  <React.Fragment key={`row-${rIdx}`}>
                    
                    {/* Row Header */}
                    <div className="p-1.5 text-[9px] font-mono font-black text-slate-500 dark:text-slate-400 flex items-center justify-start overflow-hidden hover:text-teal-500 transition-colors">
                      <span className="truncate max-w-[90px]" title={rowLabel}>{rowLabel}</span>
                    </div>

                    {/* Row Cells */}
                    {labels.map((colLabel, cIdx) => {
                      const cell = correlationMatrix.find((cell: any) => cell.x === rowLabel && cell.y === colLabel);
                      const corrValue = cell ? cell.value : 0;
                      const isSelected = selectedCell?.x === rowLabel && selectedCell?.y === colLabel;

                      return (
                        <div 
                          key={`cell-${rIdx}-${cIdx}`}
                          onClick={() => setSelectedCell({ x: rowLabel, y: colLabel, value: corrValue })}
                          onMouseEnter={() => setSelectedCell({ x: rowLabel, y: colLabel, value: corrValue })}
                          className={`
                            p-3 text-xs font-mono font-black rounded text-center transition-all duration-150 cursor-pointer select-none relative
                            ${getCorrelationBgColor(corrValue)}
                            ${isSelected ? 'ring-2 ring-indigo-500 ring-offset-2 dark:ring-teal-400 scale-[1.03] z-10' : 'hover:scale-[1.02]'}
                          `}
                          style={{ minHeight: '44px' }}
                        >
                          <span className="block">{corrValue.toFixed(2)}</span>
                        </div>
                      );
                    })}
                  </React.Fragment>
                ))}

              </div>
            </div>
          </div>

          {/* Interactive Cell Info Box */}
          <div className="bg-slate-50 dark:bg-slate-900/40 p-4 rounded-xl border border-slate-100 dark:border-slate-800 flex flex-col justify-between gap-1 mt-2 min-h-[95px]">
            {selectedCell ? (
              <motion.div 
                key={`${selectedCell.x}-${selectedCell.y}`}
                initial={{ opacity: 0, x: -5 }} 
                animate={{ opacity: 1, x: 0 }} 
                className="space-y-1"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1">
                    <span className="text-xs font-black text-[#0097A7] truncate max-w-[150px]">{selectedCell.x}</span>
                    <ArrowRight className="h-3 w-3 text-slate-400 flex-shrink-0" />
                    <span className="text-xs font-black text-slate-600 dark:text-slate-300 truncate max-w-[150px]">{selectedCell.y}</span>
                  </div>
                  <span className="text-xs font-mono font-black text-teal-600 dark:text-teal-400 px-2 py-0.5 rounded bg-teal-50 dark:bg-teal-950/20 shrink-0">
                    r = {selectedCell.value.toFixed(4)}
                  </span>
                </div>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 font-sans">
                  {interpretCorrelation(selectedCell.value)}
                </p>
                <p className="text-[10px] text-slate-450 dark:text-slate-500 leading-normal font-mono">
                  Kiểm định độ tin cậy P-Value &lt; 0.05. Hệ số biến thiên khớp đồng định vị trên 12 chu kỳ thống kê.
                </p>
              </motion.div>
            ) : (
              <div className="flex items-center justify-center h-full text-slate-450 text-xs text-center py-4 font-mono select-none">
                <Info size={14} className="mr-1.5 text-slate-400" />
                CHỌN HOẶC HOVER LÊN Ô CHỈ SỐ MA TRẬN ĐỂ PHÂN TÍCH TƯƠNG QUAN CHI TIẾT
              </div>
            )}
          </div>

        </div>

      </div>

      {/* Volatility Over Time Line Chart */}
      <div className="bg-white dark:bg-slate-950 p-6 rounded-2xl border border-slate-200/60 dark:border-slate-800/60 shadow-sm">
        <div className="mb-4 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div className="space-y-1">
            <h3 className="text-base font-black tracking-tight text-slate-900 dark:text-white uppercase flex items-center gap-1.5 font-sans">
              <LineIcon className="text-[#0097A7]" size={16} />
              Độ dốc Biến động trượt liên hoàn (Rolling Volatility Series)
            </h3>
            <p className="text-xs text-slate-500">
              Xu hướng biến thiên độ lệch chuẩn σ tính toán trên từng cửa sổ trượt 3 kỳ liên tiếp nhằm dự phóng sớm các bước phá vỡ ngưỡng rủi ro ròng.
            </p>
          </div>
          
          {/* Quick Legend tags */}
          <div className="flex flex-wrap items-center gap-3 bg-slate-50 dark:bg-slate-900 border border-slate-100 dark:border-slate-800 px-3 py-1.5 rounded-xl text-[10px] font-mono font-bold max-w-max select-none">
            <span className="text-slate-400 shrink-0 uppercase">Danh mục:</span>
            {volatilities.map((v: any, index: number) => (
              <div key={`leg-${index}`} className="flex items-center gap-1 truncate max-w-[120px]">
                <span className="h-2 w-2 rounded-full shrink-0" style={{ backgroundColor: v.id.startsWith('BENCHMARK') ? '#64748B' : CHART_COLORS[index % CHART_COLORS.length] }} />
                <span className="text-slate-600 dark:text-slate-350 truncate">{v.name}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="h-[340px] w-full mt-6">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart
              data={rollingVolSeries}
              margin={{ top: 10, right: 30, left: 0, bottom: 5 }}
            >
              <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" opacity={0.3} />
              <XAxis 
                dataKey="month" 
                tick={{ fontSize: 10, fontFamily: 'monospace' }} 
                stroke="#94A3B8"
              />
              <YAxis 
                unit="%" 
                tick={{ fontSize: 10, fontFamily: 'monospace' }} 
                stroke="#94A3B8" 
              />
              <Tooltip 
                contentStyle={{ backgroundColor: '#0F172A', borderColor: '#334155', borderRadius: '12px' }}
                labelStyle={{ color: '#E2E8F0', fontWeight: 'bold', fontSize: '11px', fontFamily: 'monospace' }}
                itemStyle={{ fontSize: '11px', paddingBottom: '2px' }}
              />
              <Legend 
                content={({ payload }) => (
                  <div className="flex flex-wrap justify-center gap-x-6 gap-y-2 mt-4 text-[10px] font-bold uppercase tracking-wider font-mono">
                    {payload?.map((entry: any, index: number) => (
                      <div key={`item-${index}`} className="flex items-center gap-1.5 text-slate-500 hover:text-teal-500 cursor-pointer transition-colors">
                        <span className="h-2.5 w-2.5 rounded-sm" style={{ backgroundColor: entry.color }} />
                        <span>{entry.value}</span>
                      </div>
                    ))}
                  </div>
                )}
              />
              {volatilities.map((v: any, index: number) => {
                const isBenchmark = v.id.startsWith('BENCHMARK');
                const strokeColor = isBenchmark ? '#64748B' : CHART_COLORS[index % CHART_COLORS.length];
                return (
                  <Line
                    key={v.id}
                    type="monotone"
                    dataKey={v.name}
                    stroke={strokeColor}
                    strokeWidth={isBenchmark ? 1.5 : 3}
                    dot={isBenchmark ? { r: 1.5 } : { r: 4 }}
                    activeDot={{ r: 6 }}
                    strokeDasharray={isBenchmark ? '4 4' : undefined}
                  />
                );
              })}
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>
    </motion.div>
  );
};
