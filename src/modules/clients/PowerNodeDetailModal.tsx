import React from 'react';
import { 
  X, 
  User, 
  Percent, 
  Award, 
  ShieldCheck, 
  History, 
  TrendingUp, 
  Building2, 
  Link2, 
  Calendar,
  Layers,
  ChevronRight,
  Info
} from 'lucide-react';

interface AuthorityHistory {
  date: string;
  event: string;
  change: string;
}

export interface PowerNodeDetail {
  id: string;
  name: string;
  type: 'individual' | 'corporate' | 'committee';
  position: string;
  ownershipPercentage: number;
  votingRights?: string;
  approvalLimit?: string | number;
  dependentsCount?: number;
  proxiesCount?: number;
  authorizedBy?: string;
  lastUpdated?: string;
  kycStatus?: 'completed' | 'pending' | 'review_required';
  reasons?: string[];
  relationships?: Array<{ name: string; relation: string; share?: number }>;
  history?: AuthorityHistory[];
}

interface PowerNodeDetailModalProps {
  node: PowerNodeDetail | null;
  onClose: () => void;
}

export const PowerNodeDetailModal: React.FC<PowerNodeDetailModalProps> = ({ node, onClose }) => {
  if (!node) return null;

  const formatVND = (num: any) => {
    if (!num) return '—';
    if (typeof num === 'string') return num;
    return new Intl.NumberFormat('vi-VN').format(num) + ' VND';
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
      <div 
        className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xl rounded-2xl w-full max-w-2xl max-h-[90vh] overflow-hidden flex flex-col transition-all duration-300"
        id={`power-node-modal-${node.id}`}
      >
        {/* Modal Header */}
        <div className="p-6 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
          <div className="space-y-0.5">
            <span className="text-[9px] font-black text-[#0097A7] tracking-widest uppercase font-mono block">
              HỒ SƠ ĐỊNH VỊ KIỂM SOÁT TỐI CAO
            </span>
            <h3 className="text-base font-black text-slate-900 dark:text-white uppercase select-none font-sans">
              Chi tiết thực thể quyền lực
            </h3>
          </div>
          <button 
            onClick={onClose}
            className="p-1.5 rounded-lg bg-slate-100 hover:bg-rose-500/15 dark:bg-slate-950 dark:hover:bg-rose-500/15 text-slate-500 hover:text-rose-500 transition-colors border border-slate-200 dark:border-slate-800 cursor-pointer"
          >
            <X size={16} />
          </button>
        </div>

        {/* Modal Body */}
        <div className="flex-grow overflow-y-auto p-6 space-y-6">
          {/* Main overview block */}
          <div className="p-5 rounded-2xl bg-slate-50 dark:bg-slate-950/40 border border-slate-100 dark:border-slate-850/80 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <div className={`w-14 h-14 rounded-xl flex items-center justify-center shrink-0 ${
                node.type === 'committee' 
                  ? 'bg-[#0097A7]/10 text-[#0097A7]' 
                  : node.type === 'corporate' 
                    ? 'bg-indigo-500/10 text-indigo-500' 
                    : 'bg-emerald-500/10 text-emerald-500'
              }`}>
                {node.type === 'committee' ? (
                  <Layers size={26} />
                ) : node.type === 'corporate' ? (
                  <Building2 size={26} />
                ) : (
                  <User size={26} />
                )}
              </div>
              <div className="text-left">
                <span className={`inline-block mb-1 px-2 py-0.5 text-[8px] font-bold uppercase tracking-wider rounded-md ${
                  node.type === 'committee' 
                    ? 'bg-[#0097A7]/10 text-[#0097A7]' 
                    : node.type === 'corporate' 
                      ? 'bg-indigo-500/10 text-indigo-500' 
                      : 'bg-emerald-500/10 text-emerald-500'
                }`}>
                  {node.type === 'committee' ? 'Cơ quan Quyết định' : node.type === 'corporate' ? 'Pháp nhân Thành viên' : 'Hồ sơ Thể nhân'}
                </span>
                <p className="text-lg font-black text-slate-900 dark:text-white leading-tight">{node.name}</p>
                <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 mt-0.5">{node.position}</p>
              </div>
            </div>

            <div className="text-left sm:text-right">
              <span className="text-[10px] font-bold text-slate-400 dark:text-slate-500 block">SỞ HỮU / CỔ PHẦN CHỦ ĐẠO</span>
              <div className="flex items-center sm:justify-end gap-1.5 mt-0.5">
                <Percent size={16} className="text-[#0097A7]" />
                <span className="text-2xl font-black text-[#0097A7] font-mono leading-none">{node.ownershipPercentage} %</span>
              </div>
            </div>
          </div>

          {/* Details sections */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            
            {/* Group 1: General Parameters */}
            <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-150 dark:border-slate-800 p-4 space-y-3.5 text-left">
              <h4 className="text-[10px] font-black uppercase text-slate-400 dark:text-slate-500 tracking-widest border-b border-slate-100 dark:border-slate-800 pb-2 flex items-center gap-1.5">
                <Award size={13} className="text-indigo-500" />
                Thông số Thẩm quyền & Tuân thủ
              </h4>

              <div className="space-y-3 font-sans">
                {/* 1 */}
                <div>
                  <span className="text-[10px] font-bold text-slate-450 dark:text-slate-500 block">Quyền Quyết định / Biểu quyết</span>
                  <span className="text-xs font-bold text-slate-800 dark:text-slate-200 mt-0.5 block">
                    {node.votingRights || 'Có hiệu lực độc lập'}
                  </span>
                </div>
                {/* 2 */}
                <div>
                  <span className="text-[10px] font-bold text-slate-450 dark:text-slate-500 block">Hạn mức phê duyệt độc lập</span>
                  <span className="text-xs font-extrabold text-slate-900 dark:text-white mt-0.5 block font-mono">
                    {formatVND(node.approvalLimit || 5000000000)}
                  </span>
                </div>
                {/* 3 */}
                <div>
                  <span className="text-[10px] font-bold text-slate-450 dark:text-slate-500 block">Ủy quyền pháp lý</span>
                  <span className="text-xs font-semibold text-slate-700 dark:text-slate-350 mt-0.5 block">
                    {node.authorizedBy || 'Không có người đại diện gián tiếp'}
                  </span>
                </div>
                {/* 4 */}
                <div>
                  <span className="text-[10px] font-bold text-slate-450 dark:text-slate-500 block">Thời gian cập nhật chỉ mục</span>
                  <span className="text-xs text-slate-600 dark:text-slate-400 mt-0.5 block flex items-center gap-1">
                    <Calendar size={13} />
                    {node.lastUpdated || '07/06/2026 12:00'}
                  </span>
                </div>
              </div>
            </div>

            {/* Group 2: Hierarchy Analysis & Compliance status */}
            <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-150 dark:border-slate-800 p-4 space-y-3.5 text-left">
              <h4 className="text-[10px] font-black uppercase text-slate-400 dark:text-slate-500 tracking-widest border-b border-slate-100 dark:border-slate-800 pb-2 flex items-center gap-1.5">
                <ShieldCheck size={13} className="text-emerald-500" />
                Trạng thái Tuân thủ & Trọng số
              </h4>

              <div className="space-y-3">
                {/* 1 */}
                <div>
                  <span className="text-[10px] font-bold text-slate-450 dark:text-slate-500 block">Trạng thái KYC / Thụ hưởng</span>
                  <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md text-[9px] font-black mt-1 uppercase border ${
                    node.kycStatus === 'completed' || !node.kycStatus
                      ? 'bg-emerald-500/10 text-emerald-500 border-emerald-500/15'
                      : node.kycStatus === 'pending'
                        ? 'bg-amber-500/10 text-amber-500 border-amber-500/15'
                        : 'bg-rose-500/10 text-rose-500 border-rose-500/15'
                  }`}>
                    <span className={`w-1 h-1 rounded-full ${
                      node.kycStatus === 'completed' || !node.kycStatus ? 'bg-emerald-500' : node.kycStatus === 'pending' ? 'bg-amber-500' : 'bg-rose-500'
                    }`} />
                    {node.kycStatus === 'completed' || !node.kycStatus ? 'Hồ sơ Hoàn chỉnh (Verified)' : node.kycStatus === 'pending' ? 'Đang cập nhật' : 'Yêu cầu Thẩm định'}
                  </span>
                </div>

                {/* 2 */}
                <div>
                  <span className="text-[10px] font-bold text-slate-450 block">Các nhân số hoặc lý do trọng số</span>
                  <div className="space-y-1 mt-1.5">
                    {node.reasons && node.reasons.length > 0 ? (
                      node.reasons.map((re, index) => (
                        <div key={index} className="flex items-start gap-1.5 text-[10px] text-slate-600 dark:text-slate-400 leading-tight font-medium">
                          <span className="w-1.5 h-1.5 rounded-full bg-[#0097A7] shrink-0 mt-1"></span>
                          <span>{re}</span>
                        </div>
                      ))
                    ) : (
                      <p className="text-[10px] text-slate-400 italic">Xếp hạng quyền lực tính toán tự động dựa trên cổ phần sở hữu ròng và thâm niên quản trị hành chính.</p>
                    )}
                  </div>
                </div>
              </div>
            </div>

          </div>

          {/* Tabular/Lists Section: Relationships */}
          <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-150 dark:border-slate-800 p-4 space-y-3 text-left">
            <h4 className="text-[10px] font-black uppercase text-slate-400 dark:text-slate-500 tracking-widest border-b border-slate-100 dark:border-slate-800 pb-2 flex items-center gap-1.5">
              <Link2 size={13} className="text-[#0097A7]" />
              Mối quan hệ thụ hưởng & Ủy quyền liên đới
            </h4>

            {node.relationships && node.relationships.length > 0 ? (
              <div className="divide-y divide-slate-100 dark:divide-slate-800/60">
                {node.relationships.map((rel, idx) => (
                  <div key={idx} className="py-2.5 flex items-center justify-between text-xs font-semibold">
                    <div className="flex items-center gap-2">
                      <div className="w-5 h-5 rounded bg-slate-100 dark:bg-slate-800 text-slate-500 flex items-center justify-center text-[10px]">
                        {rel.relation.includes('Cổ đông') || rel.relation.includes('Sở hữu') ? <Building2 size={10} /> : <User size={10} />}
                      </div>
                      <span className="text-slate-800 dark:text-slate-200">{rel.name}</span>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="text-slate-450 dark:text-slate-500 text-[10px] uppercase tracking-wider">{rel.relation}</span>
                      {rel.share !== undefined && (
                        <span className="text-emerald-555 font-mono text-emerald-500 text-[11px] font-bold">+{rel.share}% cổ phần</span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-[10px] font-semibold text-slate-450 italic py-1 text-center">Không ghi nhận bên liên quan hoặc ủy thác công khai trực tiếp.</p>
            )}
          </div>

          {/* Section 4: History of changes */}
          <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-150 dark:border-slate-800 p-4 space-y-3.5 text-left">
            <h4 className="text-[10px] font-black uppercase text-slate-400 dark:text-slate-500 tracking-widest border-b border-slate-100 dark:border-slate-800 pb-2 flex items-center gap-1.5">
              <History size={13} className="text-amber-500" />
              Lịch sử biến động & Ủy thác quyền lực
            </h4>

            {node.history && node.history.length > 0 ? (
              <div className="space-y-3.5">
                {node.history.map((hist, idx) => (
                  <div key={idx} className="flex items-start gap-3 text-xs leading-relaxed group">
                    <div className="flex flex-col items-center shrink-0 mt-0.5">
                      <div className="w-2.5 h-2.5 rounded-full bg-amber-500 border-2 border-white dark:border-slate-900 z-10" />
                      {idx !== node.history.length - 1 && (
                        <div className="w-0.5 h-10 bg-slate-100 dark:bg-slate-800 -mb-4 mt-0.5" />
                      )}
                    </div>
                    <div className="flex-1 space-y-0.5">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="text-[10px] font-mono font-bold text-slate-450 dark:text-slate-500">{hist.date}</span>
                        <span className="text-[9px] font-bold text-emerald-500 uppercase bg-emerald-500/10 px-1.5 py-0.2 rounded font-mono">
                          {hist.change}
                        </span>
                      </div>
                      <p className="text-slate-700 dark:text-slate-300 font-semibold">{hist.event}</p>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="space-y-2.5">
                <div className="flex items-start gap-3 text-xs leading-relaxed">
                  <div className="flex flex-col items-center shrink-0 mt-0.5">
                    <div className="w-2.5 h-2.5 rounded-full bg-slate-300 dark:bg-slate-700 border border-white dark:border-slate-900 z-10" />
                    <div className="w-0.5 h-10 bg-slate-100 dark:bg-slate-800 -mb-4 mt-0.5" />
                  </div>
                  <div className="flex-1 text-left">
                    <span className="text-[9px] font-mono font-bold text-slate-400 block">01/01/2026</span>
                    <p className="text-slate-700 dark:text-slate-305 font-bold">Xác lập danh tính pháp quy tuân thủ ban đầu</p>
                    <p className="text-[10px] text-slate-500 mt-0.5">Sáp nhập hồ sơ ủy thác gia tộc ròng toàn diện.</p>
                  </div>
                </div>
                <div className="flex items-start gap-3 text-xs leading-relaxed">
                  <div className="flex flex-col items-center shrink-0 mt-0.5">
                    <div className="w-2.5 h-2.5 rounded-full bg-slate-300 dark:bg-slate-700 border border-white dark:border-slate-900 z-10" />
                  </div>
                  <div className="flex-1 text-left">
                    <span className="text-[10px] font-mono font-bold text-slate-400 block">15/03/2026</span>
                    <p className="text-slate-700 dark:text-slate-305 font-bold">Chuẩn hóa biểu quyết & Tỷ lệ ủy nhiệm</p>
                    <p className="text-[10px] text-slate-500 mt-0.5">Nghị quyết đại hội cổ đông thông qua phân vạch hạn mức độc lập.</p>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Modal Footer */}
        <div className="p-4 bg-slate-50 dark:bg-slate-950 border-t border-slate-150 dark:border-slate-800/80 flex items-center gap-2 text-[10px] text-slate-450 font-bold justify-between">
          <div className="flex items-center gap-1.5">
            <Info size={14} className="text-[#0097A7]" />
            <span>Mã bảo mật: HSM-RE-{node.id.slice(0, 8).toUpperCase()}</span>
          </div>
          <button 
            onClick={onClose}
            className="px-4 py-2 bg-slate-200 dark:bg-slate-850 hover:bg-slate-300 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300 font-extrabold uppercase rounded-lg transition-colors cursor-pointer"
          >
            Đóng lại
          </button>
        </div>
      </div>
    </div>
  );
};
