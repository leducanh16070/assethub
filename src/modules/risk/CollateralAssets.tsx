import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { 
  ShieldCheck, 
  HelpCircle, 
  Layers, 
  MapPin, 
  Percent, 
  Coins, 
  ArrowUpRight,
  Database,
  Lock,
  Download,
  Sliders,
  AlertCircle
} from 'lucide-react';

import api from '../../services/api';

const mockCollateralList = [
  {
    id: 'col1',
    name: 'Bất động sản cao ốc thương mại (Quận 1, TP.HCM)',
    type: 'Bất động sản',
    valuationVND: 50000000000, // 50.0B
    bank: 'Vietcombank',
    ltv: '70%',
    status: 'Đã thế chấp',
    date: '12/05/2023'
  },
  {
    id: 'col2',
    name: 'Hợp đồng tiền gửi tiết kiệm có kỳ hạn (6 tháng)',
    type: 'Tiền gửi có kỳ hạn',
    valuationVND: 14300000000, // 14.3B
    bank: 'Techcombank',
    ltv: '95%',
    status: 'Đã thế chấp',
    date: '10/05/2023'
  },
  {
    id: 'col3',
    name: 'Giấy tờ có giá G-Bond trung hạn vĩ mô',
    type: 'Trái phiếu CP',
    valuationVND: 25000000000, // 25.0B
    bank: 'BIDV',
    ltv: '85%',
    status: 'Đang thẩm định',
    date: '30/09/2023'
  }
];

export const CollateralAssets: React.FC = () => {
  const [pageLoading, setPageLoading] = useState(true);

  useEffect(() => {
    console.log('✅ [CollateralAssets] MOUNTED');
    return () => console.log('❌ [CollateralAssets] UNMOUNTED');
  }, []);

  const [loanBalance, setLoanBalance] = useState<number>(45); // in billions
  const [collateralVal, setCollateralVal] = useState<number>(64.3); // in billions
  const [assetNoi, setAssetNoi] = useState<number>(5.6); // in billions
  const [ltvValue, setLtvValue] = useState<number>(70);
  const [debtYield, setDebtYield] = useState<number>(12.44);
  const [loadingLtv, setLoadingLtv] = useState<boolean>(false);

  useEffect(() => {
    const timer = setTimeout(() => setPageLoading(false), 300);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    setLoadingLtv(true);
    api.post('/risk/calculate-ltv', {
      loanBalance: loanBalance * 1000000000,
      collateralValue: collateralVal * 1000000000,
      noi: assetNoi * 1000000000
    })
      .then(res => {
        const data = res.data;
        if (data.success) {
          setLtvValue(typeof data.results.ltv === 'number' ? data.results.ltv : 70);
          setDebtYield(typeof data.results.debtYield === 'number' ? data.results.debtYield : 12.44);
        }
        setLoadingLtv(false);
      })
      .catch(err => {
        console.error('Error calculating LTV/Debt Yield:', err);
        setLoadingLtv(false);
      });
  }, [loanBalance, collateralVal, assetNoi]);

  return (
    <motion.div 
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.3 }}
      className="p-6 space-y-6 max-w-[1440px] mx-auto text-slate-800 dark:text-slate-100"
      id="collateral-assets-container"
    >
      {/* Header */}
      <div className="sticky top-0 z-10 flex flex-col md:flex-row md:items-center md:justify-between pb-4 border-b border-slate-200/80 dark:border-slate-800 backdrop-blur-md bg-slate-50/80 dark:bg-slate-900/80">
        <div>
          <span className="text-[10px] font-black tracking-widest text-[#0097A7] uppercase block mb-1">
            Bảo chứng thanh khoản ròng
          </span>
          <h1 className="text-2xl font-black tracking-tight text-slate-900 dark:text-white flex items-center gap-2">
            Quản trị & Thẩm định Tài sản đảm bảo
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Theo dõi phân bổ, định giá định kỳ và hệ số vay nợ LTV an toàn tối đa đối với các khố ước liên doanh tài trợ.
          </p>
        </div>
        <div className="flex items-center gap-3 mt-4 md:mt-0">
          <button className="px-4 py-2 text-xs font-black bg-[#0F172A] dark:bg-slate-900 hover:bg-slate-800 text-white rounded-md shadow-sm transition-all flex items-center gap-2 cursor-pointer border border-transparent">
            <Coins size={14} />
            Đăng ký tài sản ròng
          </button>
        </div>
      </div>

      {/* Main layout grid: LTV circle display on right, List on left */}
      {pageLoading ? (
        <div className="py-24 text-center space-y-4 col-span-full">
          <div className="w-10 h-10 border-4 border-[#0097A7] border-t-transparent rounded-full animate-spin mx-auto" />
          <p className="text-xs text-slate-400 uppercase tracking-widest font-mono animate-pulse">Đang thẩm định vị thế tài sản đảm bảo ròng...</p>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 animate-fadeIn">
        
        {/* Left Columns: Collateral List table */}
        <div className="lg:col-span-2 bg-white dark:bg-slate-950 border border-slate-200/80 dark:border-slate-850 rounded-lg shadow-sm overflow-hidden flex flex-col justify-between">
          <div>
            <div className="px-6 py-4 border-b border-slate-100 dark:border-slate-900 bg-slate-50/20 dark:bg-slate-900/10 flex justify-between items-center">
              <h3 className="text-xs font-black uppercase tracking-wider text-slate-550 font-mono flex items-center gap-1.5">
                <Database size={15} className="text-[#0097A7]" />
                CHI TIẾT DANH MỤC TÀI SẢN THẾ CHẤP
              </h3>
              <span className="text-xs text-slate-450 font-mono font-bold">
                Quy mô: 3 Tài sản lớn
              </span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left font-sans text-xs">
                <thead className="bg-slate-50 dark:bg-slate-900/35 text-[10px] font-black uppercase text-slate-400 border-b border-slate-100 dark:border-slate-900">
                  <tr>
                    <th className="px-6 py-4">Tên tài sản đảm bảo</th>
                    <th className="px-6 py-4">Phân loại</th>
                    <th className="px-6 py-4 text-right font-mono">Giá trị định giá (VND)</th>
                    <th className="px-6 py-4 text-center">Ngân hàng thụ hưởng</th>
                    <th className="px-6 py-4 text-center">Tỷ lệ LTV max</th>
                    <th className="px-6 py-4 text-center">Trạng thái</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-900">
                  {mockCollateralList.map((asset) => (
                    <tr key={asset.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-900/20 transition-all">
                      <td className="px-6 py-4 font-bold text-slate-900 dark:text-white max-w-[220px] truncate">
                        {asset.name}
                      </td>
                      <td className="px-6 py-4 text-slate-500 font-semibold font-mono text-[11px]">
                        {asset.type}
                      </td>
                      <td className="px-6 py-4 text-right font-mono font-black text-slate-900 dark:text-white">
                        {asset.valuationVND.toLocaleString()} VND
                      </td>
                      <td className="px-6 py-4 text-center font-bold text-[#0097A7] font-mono text-[11px]">
                        {asset.bank}
                      </td>
                      <td className="px-6 py-4 text-center font-mono font-black text-emerald-600">
                        {asset.ltv}
                      </td>
                      <td className="px-6 py-4 text-center">
                        {asset.status === 'Đã thế chấp' ? (
                          <span className="px-2 py-0.5 rounded text-[10px] font-black bg-emerald-500/10 text-emerald-500 border border-emerald-500/20">
                            Đã thế chấp
                          </span>
                        ) : (
                          <span className="px-2 py-0.5 rounded text-[10px] font-black bg-amber-500/10 text-amber-500 border border-amber-500/20">
                            Đang thẩm định
                          </span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="p-4 bg-slate-50/50 dark:bg-slate-900/10 border-t border-slate-100 dark:border-slate-900 font-mono text-[10px] text-slate-400">
            * Thời hạn rà soát giá trị bất động sản đảm bảo diễn ra định kỳ 6 tháng một lần theo tiêu chuẩn khắt khe quốc tế, tự động liên đới số hóa hạn mức chi khả dụng.
          </div>
        </div>

        {/* Right Column: LTV Ratio Display & Visual Gauge Circle */}
        <div className="bg-white dark:bg-slate-950 border border-slate-200/80 dark:border-slate-850 p-6 rounded-lg shadow-sm flex flex-col justify-between">
          <div>
            <div className="border-b border-slate-100 dark:border-slate-900 pb-3 mb-6 flex justify-between items-center">
              <div>
                <span className="text-[10px] font-black tracking-wider text-[#0097A7] uppercase block">Loan-to-value status</span>
                <h3 className="text-sm font-black uppercase tracking-wide text-slate-900 dark:text-white flex items-center gap-1.5 mt-0.5">
                  Tài sản đảm bảo
                </h3>
              </div>
              <span className="text-[9px] font-mono px-2 py-0.5 rounded bg-teal-500/10 text-teal-500 font-bold border border-teal-500/15">
                {loadingLtv ? 'RE-CALCULATING...' : 'LIVE SENSITIVITY'}
              </span>
            </div>

            {/* Circular Ratio Gauge Chart inside CSS */}
            <div className="relative flex items-center justify-center my-6 h-[170px]">
              {/* Circular border */}
              <div className="w-36 h-36 rounded-full border-12 border-slate-100 dark:border-slate-900 flex items-center justify-center relative">
                {/* Simulated circle fill overlay mask */}
                <svg className="absolute -inset-3 w-40 h-40 transform -rotate-90">
                  <circle 
                    cx="80" 
                    cy="80" 
                    r="68" 
                    stroke={ltvValue > 85 ? '#EF4444' : '#0097A7'} 
                    strokeWidth="12" 
                    fill="transparent" 
                    strokeDasharray="427"
                    strokeDashoffset={427 - (427 * Math.min(100, Math.max(0, ltvValue)) / 100)}
                    strokeLinecap="round"
                    className="transition-all duration-300"
                  />
                </svg>
                
                {/* Central Labels */}
                <div className="flex flex-col items-center justify-center relative z-10">
                  <span className="text-2xl font-black text-slate-900 dark:text-white font-mono">
                    {ltvValue === Infinity || isNaN(ltvValue) ? 'N/A' : `${ltvValue.toFixed(1)}%`}
                  </span>
                  <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest mt-0.5">LTV RATIO</span>
                </div>
              </div>
            </div>

            {/* Price values summary indices */}
            <div className="space-y-4 pt-4 border-t border-slate-100 dark:border-slate-900 text-xs">
              {/* Loan balance slider control */}
              <div className="space-y-1">
                <div className="flex justify-between font-mono text-[9px] font-bold text-slate-400 uppercase">
                  <span>Dư nợ vay thực tế (Billions):</span>
                  <span className="text-slate-900 dark:text-white font-black">{loanBalance.toFixed(1)}B VND</span>
                </div>
                <input 
                  type="range" 
                  min="0" 
                  max="120" 
                  step="0.5" 
                  value={loanBalance} 
                  onChange={(e) => setLoanBalance(parseFloat(e.target.value))}
                  className="w-full accent-[#0097A7] h-1 bg-slate-100 dark:bg-slate-800 rounded cursor-pointer"
                />
              </div>

              {/* Collateral values slider control */}
              <div className="space-y-1">
                <div className="flex justify-between font-mono text-[9px] font-bold text-slate-400 uppercase">
                  <span>Giá trị định giá tài sản (Billions):</span>
                  <span className="text-[#0097A7] font-black">{collateralVal.toFixed(1)}B VND</span>
                </div>
                <input 
                  type="range" 
                  min="10" 
                  max="150" 
                  step="1" 
                  value={collateralVal} 
                  onChange={(e) => setCollateralVal(parseFloat(e.target.value))}
                  className="w-full accent-[#0097A7] h-1 bg-slate-100 dark:bg-slate-800 rounded cursor-pointer"
                />
              </div>

              {/* Asset NOI input control */}
              <div className="space-y-1">
                <div className="flex justify-between font-mono text-[9px] font-bold text-slate-400 uppercase">
                  <span>Thu nhập hoạt động NOI (Billions):</span>
                  <span className="text-[#0097A7] font-black">{assetNoi.toFixed(1)}B VND</span>
                </div>
                <input 
                  type="range" 
                  min="0" 
                  max="20" 
                  step="0.2" 
                  value={assetNoi} 
                  onChange={(e) => setAssetNoi(parseFloat(e.target.value))}
                  className="w-full accent-[#0097A7] h-1 bg-slate-100 dark:bg-slate-800 rounded cursor-pointer"
                />
              </div>

              {/* Debt Yield value text */}
              <div className="flex justify-between items-baseline font-mono text-[10px] pt-2 border-t border-slate-100 dark:border-slate-900">
                <span className="text-slate-500 font-bold uppercase">LỢI SUẤT NỢ (DEBT YIELD):</span>
                <span className="text-xs font-black text-slate-900 dark:text-white">
                  {debtYield === null ? 'N/A' : (debtYield === Infinity ? 'Infinite' : `${debtYield.toFixed(2)}%`)}
                </span>
              </div>
            </div>
          </div>

          <div className="p-3.5 bg-emerald-500/5 rounded border border-emerald-500/15 text-[10px] text-emerald-600 dark:text-emerald-400 leading-snug mt-6 font-mono flex flex-col gap-1">
            <div className="flex items-start gap-1.5">
              <ShieldCheck size={14} className="shrink-0 mt-0.5" />
              <span className="font-sans">
                Hệ số an toàn tối đa LTV hiện tại đạt {ltvValue.toFixed(1)}% ({ltvValue > 85 ? 'Xấp xỉ/Vượt quá giới hạn cam kết rủi ro 85%' : 'Nằm an toàn trong giới hạn cam kết 85% từ Vietcombank'}).
              </span>
            </div>
            {ltvValue > 85 && (
              <span className="text-rose-500 font-black uppercase text-[8px] tracking-wider block mt-1 animate-pulse">
                ⚠️ CẢNH BÁO: TỶ LỆ LTV ĐÃ VƯỢT QUÁ NGƯỠNG AN TOÀN!
              </span>
            )}
          </div>
        </div>
      </div>
      </>
      )}
    </motion.div>
  );
};
export default CollateralAssets;
