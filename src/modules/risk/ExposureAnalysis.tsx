import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { useParams } from 'react-router-dom';
import { 
  DollarSign, 
  TrendingUp, 
  TrendingDown, 
  Scale, 
  Layers, 
  HelpCircle, 
  Brain,
  ShieldCheck,
  AlertTriangle,
  MapPin,
  Compass,
  ArrowRight,
  RefreshCw,
  Clock,
  Sparkles
} from 'lucide-react';
import { ResponsiveContainer, PieChart, Pie, Cell, Tooltip } from 'recharts';
import api from '../../services/api';
import { 
  mockFXExposures, 
  mockInterestRateSensitivities, 
  mockBottlenecks, 
  mockCrossEntityExposure 
} from './mockData';

const ASSET_CLASSES = [
  { name: 'Bất động sản', value: 38, color: '#0F172A' },
  { name: 'Trái phiếu CP', value: 22, color: '#0097A7' },
  { name: 'Equity rủi ro', value: 15, color: '#64748B' },
  { name: 'Tiền mặt ròng', value: 8, color: '#94A3B8' },
  { name: 'Tài sản khác', value: 17, color: '#CBD5E1' }
];

export const ExposureAnalysis: React.FC = () => {
  const { clientId } = useParams<{ clientId?: string }>();
  const [activeMatrix, setActiveMatrix] = useState<string | null>(null);
  const [matrixData, setMatrixData] = useState<any>(null);
  const [loadingMatrix, setLoadingMatrix] = useState(true);

  useEffect(() => {
    console.log('✅ [ExposureAnalysis] MOUNTED');
    return () => console.log('❌ [ExposureAnalysis] UNMOUNTED');
  }, []);

  useEffect(() => {
    const url = clientId ? `/clients/${clientId}/risk/exposure-matrix` : '/risk/exposure-matrix';
    api.get(url)
      .then(res => {
        const data = res.data;
        if (data.success) {
          setMatrixData(data.matrix);
        }
        setLoadingMatrix(false);
      })
      .catch(err => {
        console.error('Error fetching exposure matrix:', err);
        setLoadingMatrix(false);
      });
  }, [clientId]);

  const nonZeroPairs = React.useMemo(() => {
    if (!matrixData) return [];
    const pairs: { from: string; to: string; amount: number }[] = [];
    Object.keys(matrixData).forEach(from => {
      Object.keys(matrixData[from]).forEach(to => {
        const val = matrixData[from][to];
        if (val > 0) {
          pairs.push({ from, to, amount: val });
        }
      });
    });
    return pairs;
  }, [matrixData]);

  return (
    <motion.div 
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.3 }}
      className="p-6 space-y-6 max-w-[1440px] mx-auto text-slate-800 dark:text-slate-100"
      id="exposure-analysis-container"
    >
      {/* Header */}
      <div className="sticky top-0 z-10 flex flex-col md:flex-row md:items-center md:justify-between pb-4 border-b border-slate-200/80 dark:border-slate-800 backdrop-blur-md bg-slate-50/80 dark:bg-slate-900/80">
        <div>
          <span className="text-[10px] font-black tracking-widest text-[#0097A7] uppercase block mb-1">
            Bình ổn phơi nhiễm
          </span>
          <h1 className="text-2xl font-black tracking-tight text-slate-900 dark:text-white flex items-center gap-2">
            Phân tích Rủi ro & Phơi nhiễm (Exposure)
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 font-mono">
            Báo cáo chi tiết về mức độ phơi nhiễm thị trường và điểm nghẽn thanh khoản ròng.
          </p>
        </div>
        <div className="flex items-center gap-3 mt-4 md:mt-0">
          <button className="px-4 py-2 text-xs font-black bg-[#0F172A] dark:bg-slate-900 hover:bg-slate-800 text-white rounded-md shadow-sm transition-all flex items-center gap-2 cursor-pointer border border-transparent">
            <RefreshCw size={12} className="animate-spin-slow" />
            Định giá lại vị thế
          </button>
        </div>
      </div>

      {/* Grid containing FX positions and Duration Gap Analysis */}
      {loadingMatrix ? (
        <div className="py-24 text-center space-y-4">
          <div className="w-10 h-10 border-4 border-[#0097A7] border-t-transparent rounded-full animate-spin mx-auto" />
          <p className="text-xs text-slate-400 uppercase tracking-widest font-mono animate-pulse">Đang định mức phơi nhiễm thị trường và điểm nghẽn chéo...</p>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 animate-fadeIn">
        
        {/* FX Exposure Breakdown */}
        <div className="bg-white dark:bg-slate-950 border border-slate-200/80 dark:border-slate-850 p-6 rounded-lg shadow-sm flex flex-col justify-between">
          <div>
            <div className="border-b border-slate-100 dark:border-slate-900 pb-3 mb-4">
              <span className="text-[10px] font-black tracking-wider text-[#0097A7] uppercase">Position breakdown</span>
              <h3 className="text-sm font-black uppercase tracking-wide text-slate-900 dark:text-white flex items-center gap-2 mt-1">
                FX Exposure breakdown
              </h3>
            </div>

            <div className="space-y-4">
              {mockFXExposures.map((fx, index) => (
                <div key={index} className="flex items-center justify-between p-3.5 bg-slate-50 dark:bg-slate-900/50 rounded border border-slate-100 dark:border-slate-850 hover:bg-slate-100/50 transition-all font-mono">
                  <div className="flex items-center gap-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-slate-600 dark:bg-teal-400" />
                    <span className="text-xs font-black text-slate-800 dark:text-slate-200">{fx.pair}</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="text-sm font-black text-slate-900 dark:text-white">{fx.value}</span>
                    
                    {fx.riskLevel === 'High' && (
                      <span className="px-2 py-0.5 text-[9px] font-black bg-rose-500/10 text-rose-500 border border-rose-500/20 rounded">
                        High Risk
                      </span>
                    )}
                    {fx.riskLevel === 'Stable' && (
                      <span className="px-2 py-0.5 text-[9px] font-black bg-emerald-500/10 text-emerald-500 border border-emerald-500/20 rounded">
                        Stable
                      </span>
                    )}
                    {fx.riskLevel === 'Monitor' && (
                      <span className="px-2 py-0.5 text-[9px] font-black bg-amber-500/10 text-amber-500 border border-amber-500/20 rounded">
                        Monitor
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <p className="text-[10px] text-slate-400 mt-6 leading-relaxed font-mono">
            * Mức phơi nhiễm ròng dựa trên tỷ giá mở (Spot) cập nhật từ Bloomberg và Reuters lúc 08:00 AM hôm nay.
          </p>
        </div>

        {/* Duration/Gap Analysis */}
        <div className="lg:col-span-2 bg-white dark:bg-slate-950 border border-slate-200/80 dark:border-slate-850 rounded-lg shadow-sm overflow-hidden flex flex-col justify-between">
          <div>
            <div className="px-6 py-4 border-b border-slate-100 dark:border-slate-900 bg-slate-50/20 dark:bg-slate-900/10 flex justify-between items-center">
              <h3 className="text-xs font-black uppercase tracking-wider text-slate-550 font-mono">
                Độ nhạy lãi suất (Duration/Gap Analysis)
              </h3>
              <span className="px-2 py-0.5 border border-slate-200 dark:border-slate-800 rounded bg-white dark:bg-slate-900 font-mono text-[9px] font-bold">
                Duration Matrix
              </span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left font-mono text-[11px] leading-relaxed">
                <thead className="bg-[#0F172A] text-slate-100 uppercase text-[9px] font-black tracking-wider">
                  <tr>
                    <th className="px-6 py-3.5">Kỳ hạn (Buckets)</th>
                    <th className="px-6 py-3.5 text-right">Tài sản (Assets)</th>
                    <th className="px-6 py-3.5 text-right">Nợ (Liabilities)</th>
                    <th className="px-6 py-3.5 text-center">Chênh lệch (Gap)</th>
                    <th className="px-6 py-3.5 text-center">Tỷ lệ nhạy cảm</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-900">
                  {mockInterestRateSensitivities.map((row, idx) => (
                    <tr key={idx} className="hover:bg-slate-50 dark:hover:bg-slate-900/10 transition-all">
                      <td className="px-6 py-4 font-black font-sans text-slate-800 dark:text-slate-100">
                        {row.bucket}
                      </td>
                      <td className="px-6 py-4 text-right font-semibold text-slate-500">
                        {row.assets}
                      </td>
                      <td className="px-6 py-4 text-right font-semibold text-slate-500">
                        {row.liabilities}
                      </td>
                      <td className={`px-6 py-4 text-center font-bold ${
                        row.gap.startsWith('+') ? 'text-emerald-600' : 'text-rose-600'
                      }`}>
                        {row.gap}
                      </td>
                      <td className="px-6 py-4 text-center font-black">
                        {row.sensitivity}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="p-4 bg-slate-50/50 dark:bg-slate-900/10 border-t border-slate-100 dark:border-slate-900 text-[10px] text-slate-400 font-mono">
            Hệ số nhạy cảm lãi suất tổng hợp tích lũy ở kỳ hạn 1-5 năm duy trì ở trạng thái rủi ro phân khúc cao 1.13x.
          </div>
        </div>
      </div>

      {/* Grid: Cross-entity matrix & Concentration Pie */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 animate-fadeIn">
        
        {/* Cross-entity exposure matrix */}
        <div className="lg:col-span-2 bg-white dark:bg-slate-950 border border-slate-200/80 dark:border-slate-850 p-6 rounded-lg shadow-sm flex flex-col justify-between">
          <div>
            <div className="border-b border-slate-100 dark:border-slate-900 pb-3 mb-4 flex justify-between items-center">
              <div>
                <span className="text-[10px] font-black tracking-wider text-[#0097A7] uppercase block">Inter-dependency matrix</span>
                <h3 className="text-sm font-black uppercase tracking-wide text-slate-900 dark:text-white flex items-center gap-1.5 mt-0.5">
                  Phơi nhiễm chéo (Cross-entity exposure)
                </h3>
              </div>
              <span className="text-[10px] text-rose-500 font-bold bg-rose-500/10 px-2 py-0.5 rounded border border-rose-500/10 font-mono">
                Rủi ro hệ thống cao
              </span>
            </div>

            {/* Matrix items grid */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 font-mono text-[10px] my-3">
              {loadingMatrix ? (
                <div className="col-span-full py-6 text-center text-slate-400 font-mono flex items-center justify-center gap-2">
                  <div className="w-4 h-4 border-2 border-[#0097A7]/20 border-t-[#0097A7] rounded-full animate-spin" />
                  <span>Đang tính toán rủi ro liên kết tài sản...</span>
                </div>
              ) : nonZeroPairs.length > 0 ? (
                nonZeroPairs.map((pair) => (
                  <button
                    key={`${pair.from}-${pair.to}`}
                    onClick={() => setActiveMatrix(`Thực thể ${pair.from} ➔ Thực thể ${pair.to}: S${pair.amount}M`)}
                    className="p-3 text-left border rounded transition-all cursor-pointer font-bold bg-rose-500/5 dark:bg-rose-950/10 border-rose-500/20 hover:border-rose-500 text-rose-600 dark:text-rose-400 hover:bg-rose-500/15 flex flex-col justify-between"
                  >
                    <div className="text-[9px] uppercase tracking-wider text-slate-400 font-mono">
                      {pair.from} ➔ {pair.to}
                    </div>
                    <div className="text-sm font-black text-slate-900 dark:text-white mt-1">
                      ${pair.amount}M
                    </div>
                  </button>
                ))
              ) : (
                <div className="col-span-full py-4 text-center text-slate-400">Không có quan hệ phơi nhiễm chéo nào &gt; 0M.</div>
              )}
            </div>
            
            {/* Visual warning indicator description */}
            <div className="p-3 bg-rose-50 dark:bg-rose-950/20 border-l-3 border-rose-500 rounded text-[11px] leading-relaxed text-slate-600 dark:text-slate-400 mt-4 space-y-1">
              <span className="font-black text-rose-600 dark:text-rose-400 block uppercase text-[10px]">Cảnh báo phơi nhiễm chéo:</span>
              <p>Phát hiện mức độ phụ thuộc vốn cao giữa Thực thể B và D (Risk Score: 8.4). Đề xuất giảm hạn mức tín dụng chéo ngay lập tức.</p>
            </div>
          </div>

          {activeMatrix && (
            <div className="p-3 bg-slate-50 dark:bg-slate-900 rounded font-mono text-[10px] text-slate-500 mt-4 flex items-center justify-between">
              <span>Nút chọn đang tra cứu: <span className="font-black text-slate-900 dark:text-white uppercase">{activeMatrix}</span></span>
              <button onClick={() => setActiveMatrix(null)} className="text-rose-500 hover:underline">Hủy</button>
            </div>
          )}
        </div>

        {/* Asset Concentration Map */}
        <div className="bg-white dark:bg-slate-950 border border-slate-200/80 dark:border-slate-850 p-6 rounded-lg shadow-sm flex flex-col justify-between">
          <div>
            <div className="border-b border-slate-100 dark:border-slate-900 pb-3 mb-4">
              <span className="text-[10px] font-black tracking-wider text-[#0097A7] uppercase block">Asset classification map</span>
              <h3 className="text-sm font-black uppercase tracking-wide text-slate-900 dark:text-white flex items-center gap-2 mt-0.5">
                Asset Concentration Map
              </h3>
            </div>

            {/* Donut Chart */}
            <div className="h-[180px] relative flex items-center justify-center font-mono">
              <ResponsiveContainer width="100%" height={180}>
                <PieChart>
                  <Tooltip 
                    contentStyle={{ 
                      backgroundColor: '#1E293B', 
                      border: 'none', 
                      borderRadius: '4px',
                      color: '#F8FAFC',
                      fontSize: '11px'
                    }} 
                  />
                  <Pie
                    data={ASSET_CLASSES}
                    innerRadius={55}
                    outerRadius={75}
                    paddingAngle={3}
                    dataKey="value"
                  >
                    {ASSET_CLASSES.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                </PieChart>
              </ResponsiveContainer>
              <div className="absolute flex flex-col items-center justify-center pointer-events-none">
                <span className="text-sm font-bold text-slate-400">Total Portfolio</span>
                <span className="text-lg font-black text-slate-900 dark:text-white">$1,240M</span>
              </div>
            </div>

            {/* Legend block list */}
            <div className="grid grid-cols-2 gap-2 text-[10px] font-mono mt-4 border-t border-slate-100 dark:border-slate-900 pt-4">
              {ASSET_CLASSES.map((asset, index) => (
                <div key={index} className="flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-xs shrink-0" style={{ backgroundColor: asset.color }} />
                  <span className="text-slate-400 truncate">{asset.name}</span>
                  <span className="font-bold text-slate-950 dark:text-white shrink-0">({asset.value}%)</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Operational Bottleneck panel */}
      <div className="bg-white dark:bg-slate-950 border border-slate-200/80 dark:border-slate-850 p-6 rounded-lg shadow-sm">
        <div className="border-b border-slate-100 dark:border-slate-900 pb-4 mb-6">
          <h3 className="text-sm font-black uppercase tracking-wide text-slate-900 dark:text-white flex items-center gap-2">
            <Compass size={16} className="text-[#0097A7]" />
            Phát hiện điểm nghẽn (Bottleneck Detection)
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Xác định các giới hạn chịu đựng đối với tài sản bảo đảm và hạ tầng dự phòng khẩn cấp.
          </p>
        </div>

        {/* Bottlenecks Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 font-sans">
          {mockBottlenecks.map((bn) => (
            <div 
              key={bn.id}
              className={`p-5 rounded border shadow-xs flex flex-col justify-between ${
                bn.status === 'critical' ? 'bg-rose-50 dark:bg-rose-950/15 border-rose-200/40'
                  : bn.status === 'warning' ? 'bg-amber-50 dark:bg-amber-950/15 border-amber-250/40'
                  : 'bg-emerald-50 dark:bg-emerald-950/15 border-emerald-250/40'
              }`}
            >
              <div>
                <div className="flex items-center justify-between gap-1.5 mb-2">
                  <span className="text-[10px] font-black tracking-widest text-slate-500 dark:text-slate-400 uppercase">
                    {bn.title}
                  </span>
                  {bn.status === 'critical' && <span className="w-2 h-2 rounded-full bg-rose-500 animate-ping" />}
                </div>
                <div className="text-4xl font-black text-slate-900 dark:text-white font-mono leading-none mb-2">
                  {bn.value}
                </div>
                <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed font-mono">
                  {bn.description}
                </p>
              </div>

              {/* Progress visual */}
              <div className="w-full bg-slate-200 dark:bg-slate-800 rounded-full h-1.5 mt-4 overflow-hidden">
                <div 
                  className={`h-full rounded-full ${
                    bn.status === 'critical' ? 'bg-rose-500' : bn.status === 'warning' ? 'bg-amber-500' : 'bg-emerald-500'
                  }`}
                  style={{ width: bn.value.includes('ms') ? '35%' : bn.value }}
                />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Recommended tweaks section (Cảnh báo chi phối & KIẾN NGHỊ ĐIỀU CHỈNH) */}
      <div className="p-6 bg-[#0F172A] text-slate-100 rounded border border-slate-950 shadow-md">
        <div className="flex items-center gap-2 text-amber-500 mb-4 border-b border-slate-800 pb-2.5">
          <Sparkles size={16} className="text-[#0097A7] animate-pulse" />
          <span className="text-xs font-black tracking-widest uppercase text-white">Kiến nghị điều chỉnh tối ưu phơi nhiễm (Risk Recommendation)</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-xs text-slate-300 leading-relaxed">
          <div className="space-y-3">
            <div className="flex gap-2 items-start font-sans">
              <span className="text-[#0097A7] font-bold text-sm">»</span>
              <p>Chuyển đổi <span className="text-white font-black font-mono">$50M</span> tài sản rủi ro thấp sang cấu trúc tiền mặt ròng để đảm bảo giữ LCR tối ưu trên ngưỡng 140% đối phó rủi ro biến số Q3.</p>
            </div>
            <div className="flex gap-2 items-start font-sans">
              <span className="text-[#0097A7] font-bold text-sm">»</span>
              <p>Thành lập liên danh phòng vệ tỷ giá (Hedging) bằng hợp đồng Forward kỳ hạn 3 tháng giảm thiệt hại biên độ tại các dự án chi trả tiền tệ lớn USD/VND.</p>
            </div>
          </div>

          <div className="space-y-3">
            <div className="flex gap-2 items-start font-sans">
              <span className="text-[#0097A7] font-bold text-sm">»</span>
              <p>Giới hạn và tái cấu trúc hạn mức chi dụng chéo giữa Thực thể B và Thực thể D ngay trong hôm nay tránh tác động domino khi một bên chạm ngưỡng mất khả năng bảo lãnh ròng.</p>
            </div>
            <div className="flex gap-2 items-start font-sans">
              <span className="text-[#0097A7] font-bold text-sm">»</span>
              <p>Bổ sung thêm <span className="text-white font-black font-mono">15%</span> trái phiếu chính phủ ngắn hạn vào danh mục tài sản thế chấp nâng cao chỉ số dự phòng thanh khoản khẩn cấp (LTV ổn định).</p>
            </div>
          </div>
        </div>
      </div>
      </>
      )}

    </motion.div>
  );
};
export default ExposureAnalysis;
