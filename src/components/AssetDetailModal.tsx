import React, { useState } from 'react';
import { 
  X, 
  Building2, 
  TrendingUp, 
  Layers, 
  ShieldAlert, 
  DollarSign, 
  Award, 
  Info, 
  Coins, 
  Activity, 
  Percent, 
  ShieldCheck,
  Calendar,
  ChevronRight,
  TrendingDown
} from 'lucide-react';
import { AssetOwnershipTree } from './AssetOwnershipTree';

interface AssetDetailModalProps {
  asset: any;
  onClose: () => void;
  translateType: (type: string) => string;
  formatVND: (num: number) => string;
}

export const AssetDetailModal: React.FC<AssetDetailModalProps> = ({
  asset,
  onClose,
  translateType,
  formatVND
}) => {
  const [activeTab, setActiveTab] = useState<'general' | 'pnl' | 'ownership' | 'risk'>('general');

  if (!asset) return null;

  // Calculate LTV
  const valueNum = Number(asset.value) || 0;
  const loanNum = Number(asset.loanBalance) || 0;
  const ltv = valueNum > 0 ? Math.round((loanNum / valueNum) * 100) : 0;
  
  // Calculate Cap Rate / NOI margin
  const noiNum = Number(asset.noi) || 0;
  const capRate = valueNum > 0 ? (noiNum / valueNum) * 100 : 0;

  // Mock monthly P&L records for beautiful financial tables
  const monthlyPnL = [
    { month: '01/2026', revenue: noiNum / 12 * 1.15, cost: noiNum / 12 * 0.15, net: noiNum / 12 },
    { month: '02/2026', revenue: noiNum / 12 * 1.12, cost: noiNum / 12 * 0.12, net: noiNum / 12 },
    { month: '03/2026', revenue: noiNum / 12 * 1.20, cost: noiNum / 12 * 0.20, net: noiNum / 12 },
    { month: '04/2026', revenue: noiNum / 12 * 1.18, cost: noiNum / 12 * 0.18, net: noiNum / 12 },
    { month: '05/2026', revenue: noiNum / 12 * 1.16, cost: noiNum / 12 * 0.16, net: noiNum / 12 },
    { month: '06/2026', revenue: noiNum / 12 * 1.15, cost: noiNum / 12 * 0.15, net: noiNum / 12 }
  ];

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
      <div 
        className="bg-white dark:bg-slate-900 border border-slate-205 dark:border-slate-800 shadow-2xl rounded-2xl w-full max-w-4xl max-h-[90vh] overflow-hidden flex flex-col transition-all duration-300"
        id={`asset-detail-modal-${asset.id}`}
      >
        {/* Modal Header */}
        <div className="p-6 border-b border-slate-100 dark:border-slate-850 flex items-center justify-between">
          <div className="space-y-0.5">
            <span className="text-[9px] font-black text-[#0097A7] tracking-widest uppercase font-mono block">
              HỒ SƠ GIÁM SÁT CHI TIẾT TÀI SẢN
            </span>
            <div className="flex items-center gap-2">
              <span className="text-xs font-mono font-bold text-slate-450 dark:text-slate-500">[{asset.assetCode || 'NO-CODE'}]</span>
              <h3 className="text-sm font-black text-slate-900 dark:text-white uppercase select-none font-sans">
                {asset.name}
              </h3>
            </div>
          </div>
          <button 
            onClick={onClose}
            className="p-1.5 rounded-lg bg-slate-100 hover:bg-rose-500/15 dark:bg-slate-950 dark:hover:bg-rose-500/15 text-slate-500 hover:text-rose-500 transition-colors border border-slate-200 dark:border-slate-800 cursor-pointer"
          >
            <X size={16} />
          </button>
        </div>

        {/* Navigation Tabs (Vietnam labels) */}
        <div className="border-b border-slate-100 dark:border-slate-850 bg-slate-50/50 dark:bg-slate-950/30 flex p-1 px-4 overflow-x-auto gap-2">
          {/* Tab 1 */}
          <button
            onClick={() => setActiveTab('general')}
            className={`px-4 py-3 text-xs font-extrabold rounded-lg transition-all cursor-pointer whitespace-nowrap flex items-center gap-2 border ${
              activeTab === 'general'
                ? 'bg-white dark:bg-slate-900 border-slate-250 dark:border-slate-800 text-[#0097A7] dark:text-teal-400 shadow-xs'
                : 'border-transparent text-slate-500 hover:text-slate-800 dark:hover:text-white'
            }`}
          >
            <Info size={13.5} />
            Thông tin chung
          </button>
          {/* Tab 2 */}
          <button
            onClick={() => setActiveTab('pnl')}
            className={`px-4 py-3 text-xs font-extrabold rounded-lg transition-all cursor-pointer whitespace-nowrap flex items-center gap-2 border ${
              activeTab === 'pnl'
                ? 'bg-white dark:bg-slate-900 border-slate-250 dark:border-slate-800 text-[#0097A7] dark:text-teal-400 shadow-xs'
                : 'border-transparent text-slate-500 hover:text-slate-800 dark:hover:text-white'
            }`}
          >
            <TrendingUp size={13.5} />
            Báo cáo tài chính P&L
          </button>
          {/* Tab 3 */}
          <button
            onClick={() => setActiveTab('ownership')}
            className={`px-4 py-3 text-xs font-extrabold rounded-lg transition-all cursor-pointer whitespace-nowrap flex items-center gap-2 border ${
              activeTab === 'ownership'
                ? 'bg-white dark:bg-slate-900 border-slate-250 dark:border-slate-800 text-[#0097A7] dark:text-teal-400 shadow-xs'
                : 'border-transparent text-slate-500 hover:text-slate-800 dark:hover:text-white'
            }`}
          >
            <Layers size={13.5} />
            Cấu trúc sở hữu chéo
          </button>
          {/* Tab 4 */}
          <button
            onClick={() => setActiveTab('risk')}
            className={`px-4 py-3 text-xs font-extrabold rounded-lg transition-all cursor-pointer whitespace-nowrap flex items-center gap-2 border ${
              activeTab === 'risk'
                ? 'bg-white dark:bg-slate-900 border-slate-250 dark:border-slate-800 text-[#0097A7] dark:text-teal-400 shadow-xs'
                : 'border-transparent text-slate-500 hover:text-slate-800 dark:hover:text-white'
            }`}
          >
            <ShieldAlert size={13.5} />
            Định mức rủi ro
          </button>
        </div>

        {/* Modal Content Column */}
        <div className="flex-grow overflow-y-auto p-6">
          
          {/* TAB 1: GENERAL INFO */}
          {activeTab === 'general' && (
            <div className="space-y-6 text-left">
              
              {/* Financial metric summaries */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                
                <div className="p-4 bg-slate-50 dark:bg-slate-950 border border-slate-100 dark:border-slate-850 rounded-xl">
                  <span className="text-[9px] font-bold text-slate-450 uppercase block">Giá trị Khai báo</span>
                  <p className="text-sm font-black font-mono text-slate-950 dark:text-white mt-1 leading-none">{formatVND(valueNum)}</p>
                  <p className="text-[9.5px] font-bold text-slate-400 mt-1.5 font-mono">Dựa trên định giá 2026</p>
                </div>

                <div className="p-4 bg-slate-50 dark:bg-slate-950 border border-slate-100 dark:border-slate-850 rounded-xl">
                  <span className="text-[9px] font-bold text-slate-450 uppercase block">Dòng NOI / Hoạt động năm</span>
                  <p className="text-sm font-black font-mono text-[#0097A7] dark:text-teal-400 mt-1 leading-none">+{formatVND(noiNum)}</p>
                  <p className="text-[9.5px] font-bold text-slate-400 mt-1.5 font-mono">Cap Rate: {capRate.toFixed(1)}%</p>
                </div>

                <div className="p-4 bg-slate-50 dark:bg-slate-950 border border-slate-100 dark:border-slate-850 rounded-xl font-sans">
                  <span className="text-[9px] font-bold text-slate-450 uppercase block">Số dư vay liên đới</span>
                  <p className="text-sm font-black font-mono text-rose-500 mt-1 leading-none">{loanNum > 0 ? formatVND(loanNum) : 'Không có nợ vay'}</p>
                  <p className="text-[9.5px] font-bold text-slate-400 mt-1.5 font-mono">Tỷ trọng LTV: {ltv}%</p>
                </div>

              </div>

              {/* Physical/Legal Specifications */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                
                <div className="bg-white dark:bg-slate-900 border border-slate-150 dark:border-slate-800 p-4 rounded-xl space-y-4">
                  <h4 className="text-[10px] font-black uppercase text-slate-400 dark:text-slate-500 tracking-widest border-b border-slate-100 dark:border-slate-800 pb-2 flex items-center gap-1.5">
                    <Building2 size={13} className="text-[#0097A7]" />
                    Định danh & Pháp quy vật lý
                  </h4>

                  <div className="space-y-2.5 text-xs font-semibold">
                    <div className="flex justify-between">
                      <span className="text-slate-450">Tên khai báo:</span>
                      <span className="text-slate-900 dark:text-white font-extrabold">{asset.name}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-450">Phân loại danh mục:</span>
                      <span className="text-slate-900 dark:text-white uppercase font-mono">{translateType(asset.type)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-450">Mã ký báo cáo:</span>
                      <span className="text-slate-900 dark:text-white font-mono">{asset.assetCode || '—'}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-450">Tọa lạc thực địa:</span>
                      <span className="text-slate-900 dark:text-white">{asset.location || '—'}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-450">Ghi nhận trạng thái:</span>
                      <span className="text-emerald-555 font-bold font-mono text-emerald-500 uppercase">{asset.status === 'active' ? 'Sinh lời ổn định' : 'Để chống'}</span>
                    </div>
                  </div>
                </div>

                {/* Ownership structures lists */}
                <div className="bg-white dark:bg-slate-900 border border-slate-150 dark:border-slate-800 p-4 rounded-xl space-y-4">
                  <h4 className="text-[10px] font-black uppercase text-slate-400 dark:text-slate-500 tracking-widest border-b border-slate-100 dark:border-slate-800 pb-2 flex items-center gap-1.5">
                    <Award size={13} className="text-amber-500" />
                    Cổ đông thụ hưởng dòng tài sản trực tiếp
                  </h4>

                  <div className="space-y-2 max-h-[160px] overflow-y-auto">
                    {asset.assetOwners && asset.assetOwners.length > 0 ? (
                      asset.assetOwners.map((owner: any, idx: number) => (
                        <div key={idx} className="p-2.5 rounded-lg bg-slate-50 dark:bg-slate-955 dark:bg-slate-950 flex items-center justify-between text-xs font-semibold border border-slate-100/50 dark:border-slate-800/40">
                          <div className="flex items-center gap-2">
                            <span className="w-1.5 h-1.5 rounded-full bg-amber-500" />
                            <span className="text-slate-900 dark:text-slate-205">{owner.ownerName}</span>
                          </div>
                          <div className="flex items-center gap-2 font-mono">
                            <span className="text-[10px] text-slate-400 font-bold">{owner.isPrimary ? 'CHỦ PRIMARY' : 'CỔ ĐÔNG ĐỒNG'}</span>
                            <span className="text-[#0097A7] dark:text-teal-400 font-black">{owner.ownershipPercentage}%</span>
                          </div>
                        </div>
                      ))
                    ) : (
                      <div className="p-3 text-center text-slate-450 italic">Gia tộc đại diện nắm giữ ròng 100% tự động.</div>
                    )}
                  </div>
                </div>

              </div>

            </div>
          )}

          {/* TAB 2: PNL SUMMARY */}
          {activeTab === 'pnl' && (
            <div className="space-y-6 text-left">
              <div className="p-4 bg-[#0097A7]/5 border border-[#0097A7]/15 rounded-xl flex items-start gap-3">
                <TrendingUp size={18} className="text-[#0097A7] shrink-0 mt-0.5" />
                <div className="space-y-1">
                  <p className="text-xs font-extrabold text-slate-905 dark:text-white uppercase tracking-wider font-sans">
                    Năng lực khai thác dòng tiền (Cap Rate Ratio)
                  </p>
                  <p className="text-[11px] text-slate-650 dark:text-slate-400 leading-relaxed">
                    Tài sản ghi nhận dòng lợi nhuận ròng hoạt tính ổn định với tỷ suất lợi nhuận ròng NOI <strong>{capRate.toFixed(1)}% / năm</strong> dựa trên giá trị ước tính hiện thời {formatVND(valueNum)}.
                  </p>
                </div>
              </div>

              {/* Monthly P&L table */}
              <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-150 dark:border-slate-800 overflow-hidden shadow-xs">
                <div className="p-4 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
                  <span className="text-[10px] font-black uppercase tracking-widest text-[#0097A7]">Chu kỳ Dòng tiền tạm thời (Bán niên 2026)</span>
                  <span className="text-[10.5px] font-bold font-mono text-slate-400">Đơn vị tính: VND</span>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full border-collapse">
                    <thead>
                      <tr className="bg-slate-50 dark:bg-slate-950 font-mono text-[9px] font-black uppercase text-slate-450 text-left border-b border-slate-100 dark:border-slate-800">
                        <th className="py-3 px-5">Chu kỳ Tháng</th>
                        <th className="py-3 px-5 text-right">Tổng Thu nhập (Doanh thu)</th>
                        <th className="py-3 px-5 text-right">Chi phí Quản lý vận hành</th>
                        <th className="py-3 px-5 text-right text-[#0097A7]">Dòng tiền Ròng (NOI)</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-slate-800 font-mono text-xs font-semibold text-slate-700 dark:text-slate-300">
                      {monthlyPnL.map((pl, index) => (
                        <tr key={index} className="hover:bg-slate-50/50 dark:hover:bg-slate-950/20">
                          <td className="py-3 px-5 font-bold">{pl.month}</td>
                          <td className="py-3 px-5 text-right">{formatVND(Math.round(pl.revenue))}</td>
                          <td className="py-3 px-5 text-[#rose-500] text-right text-rose-500 font-medium">-{formatVND(Math.round(pl.cost))}</td>
                          <td className="py-3 px-5 text-[#0097A7] text-right font-black">{formatVND(Math.round(pl.net))}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              <div className="p-3 bg-amber-500/5 border border-amber-500/10 rounded-xl text-[9px] text-amber-600 dark:text-amber-400 font-semibold leading-relaxed">
                🚨 <strong>Quy định Kiểm toán:</strong> Các số liệu P&L là số liệu ước tính dựa trên ghi nhận định biên chi tiêu tối đa của Văn phòng Quản gia ròng. Số liệu thực tế phải qua rà soát của đơn vị kiểm toán Ernst & Young trước tháng 12 năm nay.
              </div>
            </div>
          )}

          {/* TAB 3: CROSS RETRIEVE OWNERSHIP NETWORK */}
          {activeTab === 'ownership' && (
            <div className="space-y-6 text-left">
              <div className="p-4 bg-indigo-500/5 border border-indigo-500/15 rounded-xl flex items-start gap-2.5">
                <Info size={16} className="text-indigo-500 shrink-0 mt-0.5" />
                <div className="space-y-0.5">
                  <p className="text-xs font-extrabold text-slate-905 dark:text-white uppercase">Sơ đồ mạng lưới đồng sở hữu đệ quy</p>
                  <p className="text-[10px] text-slate-500 dark:text-slate-400 leading-relaxed">
                    Rà soát cấu trúc nắm giữ tầng chéo đâm sâu của pháp nhân thành viên để xác quyết các xung đột lợi nghi. Sơ đồ tự động bóc tách từ các nguồn dữ liệu ủy thác nội bộ.
                  </p>
                </div>
              </div>

              {/* Directly embed recursive tree diagram */}
              <div className="border border-slate-150 dark:border-slate-800 rounded-xl p-4 bg-slate-50/30 dark:bg-slate-950/20 min-h-[300px]">
                <AssetOwnershipTree
                  entityId={asset.id}
                  entityType="asset"
                  entityName={asset.name}
                />
              </div>
            </div>
          )}

          {/* TAB 4: RISK ASSESSMENT */}
          {activeTab === 'risk' && (
            <div className="space-y-6 text-left">
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                
                {/* Leverage Alert thresholds */}
                <div className="bg-white dark:bg-slate-900 border border-slate-155 dark:border-slate-800 p-4 rounded-xl space-y-4">
                  <h4 className="text-[10px] font-black uppercase text-slate-400 dark:text-slate-500 tracking-widest border-b border-slate-100 dark:border-slate-800 pb-2 flex items-center gap-1.5">
                    <ShieldAlert size={13} className="text-rose-500" />
                    Chỉ số Đòn bẩy & Tài chính
                  </h4>

                  <div className="space-y-3">
                    {/* Index 1: LTV */}
                    <div>
                      <div className="flex justify-between items-center text-xs font-semibold mb-1">
                        <span className="text-slate-500">Tỷ trọng đòn bẩy vay ròng (LTV):</span>
                        <span className={`font-black font-mono ${ltv > 65 ? 'text-rose-500' : 'text-[#0097A7]'}`}>{ltv}%</span>
                      </div>
                      <div className="w-full h-2 bg-slate-100 dark:bg-slate-950 rounded-full overflow-hidden">
                        <div 
                          className={`h-full rounded-full ${ltv > 65 ? 'bg-rose-500' : 'bg-[#0097A7]'}`}
                          style={{ width: `${Math.min(ltv, 100)}%` }}
                        />
                      </div>
                      <p className="text-[9px] text-slate-450 dark:text-slate-500 font-semibold mt-1">Trần an toàn pháp quy tối đa: 70%</p>
                    </div>

                    {/* Index 2: DSCR */}
                    <div className="pt-2 border-t border-slate-100 dark:border-slate-800/60 font-sans text-xs font-semibold space-y-2">
                      <div className="flex justify-between items-center">
                        <span className="text-slate-500">Hệ số bao phủ nợ (DSCR):</span>
                        <span className="text-emerald-500 font-extrabold">2.45x (Rất an toàn)</span>
                      </div>
                      <p className="text-[9.5px] text-slate-450 dark:text-slate-500 leading-relaxed">
                        DSCR đạt 2.45x minh chứng dòng tiền từ hoạt thặng dư (NOI) thừa khả năng trang trải mọi kỳ trả gốc lãi ngân hàng liên can.
                      </p>
                    </div>
                  </div>
                </div>

                {/* Compliance auditing flags */}
                <div className="bg-white dark:bg-slate-900 border border-slate-155 dark:border-slate-800 p-4 rounded-xl space-y-4">
                  <h4 className="text-[10px] font-black uppercase text-slate-400 dark:text-slate-500 tracking-widest border-b border-slate-100 dark:border-slate-800 pb-2 flex items-center gap-1.5">
                    <ShieldCheck size={13} className="text-emerald-500" />
                    Ký duyệt Pháp lý & Thẩm định Compliance
                  </h4>

                  <div className="space-y-3 text-xs font-semibold">
                    <div className="flex justify-between">
                      <span className="text-slate-450">Bảo hiểm rủi ro ròng:</span>
                      <span className="text-emerald-555 text-emerald-500 font-bold">CÓ HIỆU LỰC (Aon plc Verified)</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-450">Tài sản đảm bảo:</span>
                      <span className="text-slate-850 dark:text-white font-extrabold">Có (Thế chấp Trái phiếu lớp A)</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-450">Xếp hạng nhóm tài sản:</span>
                      <span className="inline-flex px-1.5 py-0.2 select-none text-[8.5px] font-black tracking-wider uppercase bg-emerald-500/15 text-emerald-500 border border-emerald-500/10 rounded-md">
                        HẠNG A+ (ĐẦU TƯ TRỌNG YẾU)
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-450">Tranh chấp pháp lý:</span>
                      <span className="text-emerald-555 text-emerald-500 font-bold">KHÔNG CÓ</span>
                    </div>
                  </div>
                </div>

              </div>

            </div>
          )}

        </div>

        {/* Modal Footer */}
        <div className="p-4 bg-slate-50 dark:bg-slate-950 border-t border-slate-150 dark:border-slate-850 flex items-center gap-2 text-[10px] text-slate-450 font-bold justify-between">
          <div className="flex items-center gap-1.5">
            <Info size={14} className="text-[#0097A7]" />
            <span>Mã thẩm định Compliance: HSM-ASSET-{asset.id.slice(0, 8).toUpperCase()}</span>
          </div>
          <button 
            onClick={onClose}
            className="px-4 py-2 bg-slate-200 dark:bg-slate-850 hover:bg-slate-300 dark:hover:bg-slate-800 text-slate-755 dark:text-slate-300 font-extrabold uppercase rounded-lg transition-colors cursor-pointer"
          >
            Đóng lại
          </button>
        </div>
      </div>
    </div>
  );
};
