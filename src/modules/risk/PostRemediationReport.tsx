import React, { useState } from 'react';
import { 
  FileCheck2, 
  ChevronRight, 
  HelpCircle, 
  ArrowRight, 
  TrendingDown, 
  ShieldAlert, 
  Check, 
  Lock, 
  Signature,
  Download
} from 'lucide-react';
import { StickyBar } from '../../components/StickyBar';

export const PostRemediationReport: React.FC = () => {
  const [isSigned, setIsSigned] = useState(false);
  const [selectedResidual, setSelectedResidual] = useState<string | null>(null);

  const handleSign = () => {
    setIsSigned(true);
    alert('Báo cáo đã được ký số tự động bằng thuật toán mật mã khóa công khai SHA-256. Trạng thái hồ sơ chuyển sang: ĐÃ PHÁT HÀNH.');
  };

  const handleExportPDF = () => {
    alert('Tải xuống tài liệu phân tích rủi ro có chữ ký số thành công.');
  };

  // Matrix mini 5x5 cells renderers
  const getMiniCellBg = (r: number, c: number, type: 'before' | 'after') => {
    const level = (4 - r) + c;
    if (type === 'before') {
      if (level >= 6) return 'bg-red-650/80';
      if (level >= 4) return 'bg-amber-400/80';
      return 'bg-emerald-400/30';
    } else {
      // After remediation, risk cell background values shift to low profile/faded emerald
      if (level >= 6) return 'bg-red-500/10 border-red-500/5';
      if (level >= 4) return 'bg-amber-400/20 border-amber-400/5';
      return 'bg-emerald-500/40 border-emerald-500/10';
    }
  };

  return (
    <div id="post-remediation-report-root" className="space-y-6">

      {/* Dynamic task header toolbars */}
      <StickyBar 
        title={
          <div className="flex items-center gap-2">
            <span className="text-[10px] font-bold tracking-widest text-[#0097A7] uppercase font-sans">Phòng quản lý rủi ro</span>
            <span className="text-slate-350 dark:text-slate-650 font-mono">/</span>
            <span className="text-xs uppercase font-extrabold text-slate-550 dark:text-slate-400 tracking-tight">Báo cáo hiệu quả khắc phục</span>
          </div>
        }
        subtitle="Mã hồ sơ: RH-9921-2024 • Ngày phát hành: 24/05/2026"
        actionsSlot={
          <button
            onClick={handleExportPDF}
            className="flex items-center gap-2 bg-[#0097A7] hover:bg-[#0097A7]/90 text-white px-5 py-2.5 rounded-xl text-xs font-black uppercase transition-all duration-300 shadow shadow-[#0097A7]/20 cursor-pointer"
          >
            <Download size={14} />
            TẢI PDF CHỮ KÝ SỐ
          </button>
        }
      />

      {/* Title & Entity Intro section */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 rounded-3xl">
        <span className="text-[10px] font-black uppercase tracking-widest text-[#0097A7] block mb-1">
          Efficiency Evaluation
        </span>
        <h2 className="text-2xl md:text-3xl font-black text-slate-900 dark:text-white tracking-tight">
          Phân tích Hiệu quả sau khắc phục
        </h2>
        <span className="text-xs font-bold text-slate-550 dark:text-slate-400 mt-1 block">
          Đối tượng đánh dấu: <strong className="text-slate-850 dark:text-slate-200">Grand Horizon Capital</strong>
        </span>
      </div>

      {/* Metrics Row: Effective percentage vs Before vs After */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        
        {/* Effectiveness score gauge */}
        <div className="bg-white dark:bg-slate-900 border border-slate-205 dark:border-slate-800/85 p-6 rounded-3xl flex flex-col justify-between">
          <span className="text-[10px] font-black uppercase text-slate-400 dark:text-slate-500 tracking-widest">
            Chỉ số hiệu quả sau xử lý
          </span>
          <div className="py-4 flex items-baseline gap-4">
            <span className="text-5-4-xl font-black text-slate-900 dark:text-white leading-none">
              85%
            </span>
            <span className="text-xs font-extrabold text-emerald-500 bg-emerald-500/10 px-2 py-0.5 rounded uppercase tracking-wide">
              Hiệu quả cao
            </span>
          </div>
          <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-normal border-t border-slate-100 dark:border-slate-850 pt-3">
            Chiến dịch khắc phục đã giải quyết thành công các lỗ hổng thanh khoản chính và tái cấu trúc các nghĩa vụ nợ ngắn hạn.
          </p>
        </div>

        {/* Before risk rating */}
        <div className="bg-white dark:bg-slate-900 border border-slate-205 dark:border-slate-800/85 p-6 rounded-3xl flex flex-col justify-between">
          <span className="text-[10px] font-black uppercase text-slate-400 dark:text-slate-500 tracking-widest">
            Trước khắc phục (Before)
          </span>
          <div className="py-4">
            <span className="text-5-4-xl font-black text-red-500 leading-none block">
              7.4
            </span>
            <span className="text-[10px] font-bold text-red-500 mt-1 uppercase tracking-wider block">
              HIGH RISK • Nguy hiểm cao
            </span>
          </div>
          <div className="w-full h-1.5 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
            <div className="h-full bg-red-500" style={{ width: '74%' }} />
          </div>
        </div>

        {/* After risk rating */}
        <div className="bg-white dark:bg-slate-900 border border-slate-205 dark:border-slate-800/85 p-6 rounded-3xl flex flex-col justify-between">
          <span className="text-[10px] font-black uppercase text-slate-400 dark:text-slate-500 tracking-widest">
            Sau khắc phục (After)
          </span>
          <div className="py-4">
            <span className="text-5-4-xl font-black text-emerald-500 leading-none block">
              2.1
            </span>
            <span className="text-[10px] font-bold text-emerald-500 mt-1 uppercase tracking-wider block">
              LOW RISK • An toàn tối ưu
            </span>
          </div>
          <div className="w-full h-1.5 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
            <div className="h-full bg-emerald-500" style={{ width: '21%' }} />
          </div>
        </div>

      </div>

      {/* Net Risk Reduction banner */}
      <div className="bg-slate-950 text-white rounded-3xl p-6 border border-slate-850 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <span className="text-[10px] font-black uppercase tracking-widest text-[#0097A7]">Risk Mitigation Gap</span>
          <h4 className="text-base font-black text-white mt-0.5">Giảm thiểu rủi ro ròng (Exposure Delta)</h4>
          <p className="text-xs text-slate-400 mt-1">Dựa trên chỉ số phân tích tích hợp quy đổi tài sản nợ trôi nổi</p>
        </div>
        <div className="text-left sm:text-right shrink-0">
          <span className="text-4xl font-black text-teal-400 block">-71.6%</span>
          <span className="text-[10px] font-extrabold text-slate-450 block uppercase tracking-wider mt-1">TOTAL EXPENDABLE DEB DECREASE</span>
        </div>
      </div>

      {/* Two heatmap matrices side-by-side */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6">
        <h3 className="text-sm font-extrabold text-slate-900 dark:text-white uppercase tracking-wider mb-6 text-center">
          So sánh ma trận rủi ro trước và sau xử lý (5x5)
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 my-4">
          
          {/* Left: Before heatmap */}
          <div className="space-y-4">
            <span className="text-xs font-black text-red-500 block text-center uppercase tracking-wider">
              Hiện trạng ban đầu (Initial Stage)
            </span>

            <div className="grid grid-cols-5 gap-1.5 h-48 max-w-xs mx-auto">
              {Array.from({ length: 5 }).map((_, r) => {
                return Array.from({ length: 5 }).map((_, c) => {
                  const hasDot = (r === 1 && c === 4) || (r === 2 && c === 3);
                  return (
                    <div 
                      key={`before-${r}-${c}`}
                      className={`rounded-lg border border-white/5 flex items-center justify-center relative ${getMiniCellBg(r, c, 'before')}`}
                    >
                      {hasDot && (
                        <span className="w-3.5 h-3.5 rounded-full bg-white border-2 border-slate-950 animate-bounce shadow-lg" />
                      )}
                    </div>
                  );
                });
              })}
            </div>
          </div>

          {/* Right: After heatmap */}
          <div className="space-y-4">
            <span className="text-xs font-black text-emerald-500 block text-center uppercase tracking-wider">
              Kết quả sau khắc phục (Remediated Result)
            </span>

            <div className="grid grid-cols-5 gap-1.5 h-48 max-w-xs mx-auto">
              {Array.from({ length: 5 }).map((_, r) => {
                return Array.from({ length: 5 }).map((_, c) => {
                  const hasDot = (r === 4 && c === 1) || (r === 4 && c === 0);
                  return (
                    <div 
                      key={`after-${r}-${c}`}
                      className={`rounded-lg border border-white/5 flex items-center justify-center relative ${getMiniCellBg(r, c, 'after')}`}
                    >
                      {hasDot && (
                        <span className="w-3.5 h-3.5 rounded-full bg-white border-2 border-[#0097A7] shadow" />
                      )}
                    </div>
                  );
                });
              })}
            </div>
          </div>

        </div>
        <p className="text-[10px] text-center text-slate-450 dark:text-slate-500 mt-4 leading-normal italic">
          * Các chấm tròn màu trắng biểu thị vị trí phân phối các chỉ số mục tiêu phòng chống rủi ro đã dịch chuyển về vùng an toàn màu xanh.
        </p>
      </div>

      {/* Remediation Timeline block */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6">
        <h3 className="text-sm font-extrabold text-slate-900 dark:text-white uppercase tracking-wider mb-6">
          Lộ trình khắc phục (Remediation Timeline)
        </h3>

        <div className="relative border-l border-slate-200 dark:border-slate-800 pl-6 ml-3 space-y-6">
          
          {/* Card 1 */}
          <div className="relative">
            <span className="absolute -left-9 top-1 w-3.5 h-3.5 bg-emerald-500 rounded-full border-2 border-white dark:border-slate-900 shadow" />
            <div className="space-y-2">
              <span className="text-[10px] font-mono font-bold text-[#0097A7]">05/01/2024</span>
              <h4 className="text-xs font-black text-slate-850 dark:text-white">Thiết lập Hợp đồng Kỳ hạn (Forward Contract)</h4>
              <p className="text-xs text-slate-500 dark:text-slate-400 max-w-3xl leading-relaxed">
                Bảo hiểm rủi rợ tỷ giá ngoại tệ cho các khoản đầu tư thị trường EU. Giảm thiểu biến động dòng tiền dự kiến đạt hiệu quả 15% so với mô hình ban đầu.
              </p>
              <span className="text-[8px] font-black text-emerald-500 bg-emerald-500/10 px-2 py-0.5 rounded tracking-wide uppercase inline-block">
                HOÀN TẤT
              </span>
            </div>
          </div>

          {/* Card 2 */}
          <div className="relative">
            <span className="absolute -left-9 top-1 w-3.5 h-3.5 bg-emerald-500 rounded-full border-2 border-white dark:border-slate-900" />
            <div className="space-y-2">
              <span className="text-[10px] font-mono font-bold text-[#0097A7]">12/02/2024</span>
              <h4 className="text-xs font-black text-slate-850 dark:text-white">Tái cấu trúc nghĩa vụ nợ ngắn hạn</h4>
              <p className="text-xs text-slate-500 dark:text-slate-400 max-w-3xl leading-relaxed">
                Chuyển đổi 250 triệu USD vay nợ ngắn hạn sang trái phiếu dài hạn kỳ hạn 5 năm. Cải thiện triệt để chỉ số thanh toán hiện hành từ mức báo động 0.8 lên vùng ổn định đạt 1.4.
              </p>
              <span className="text-[8px] font-black text-emerald-500 bg-emerald-500/10 px-2 py-0.5 rounded tracking-wide uppercase inline-block">
                HOÀN TẤT
              </span>
            </div>
          </div>

          {/* Card 3 */}
          <div className="relative">
            <span className="absolute -left-9 top-1 w-3.5 h-3.5 bg-emerald-500 rounded-full border-2 border-white dark:border-slate-900" />
            <div className="space-y-2">
              <span className="text-[10px] font-mono font-bold text-[#0097A7]">20/04/2024</span>
              <h4 className="text-xs font-black text-slate-850 dark:text-white">Thanh lý tài sản phi cốt lõi</h4>
              <p className="text-xs text-slate-500 dark:text-slate-400 max-w-3xl leading-relaxed">
                Thoái vốn thành công tại các dự án mô hình rủi ro cao không nằm trong danh mục cốt lõi, thặng dư thu hồi đạt 120 USD tiền mặt bổ sung trực tiếp thanh khoản.
              </p>
              <span className="text-[8px] font-black text-emerald-500 bg-emerald-500/10 px-2 py-0.5 rounded tracking-wide uppercase inline-block">
                HOÀN TẤT
              </span>
            </div>
          </div>

        </div>
      </div>

      {/* Residual risk vs recommendations column */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Left Col: Residual risk list (Rủi ro còn lại) */}
        <div className="bg-white dark:bg-slate-900 border border-slate-205 dark:border-slate-800 rounded-3xl p-6">
          <h3 className="text-sm font-extrabold text-slate-900 dark:text-white uppercase tracking-wider mb-5">
            Rủi ro còn lại (Residual Risk)
          </h3>

          <div className="space-y-3">
            <div 
              onClick={() => setSelectedResidual('politics')}
              className={`p-4 rounded-2xl border transition-all duration-300 cursor-pointer ${
                selectedResidual === 'politics'
                  ? 'border-[#0097A7] bg-[#0097A7]/5'
                  : 'border-slate-200/60 dark:border-slate-850 hover:bg-slate-50/50 dark:hover:bg-slate-950/20'
              }`}
            >
              <div className="flex items-start gap-3">
                <ShieldAlert className="text-amber-500 mt-0.5 shrink-0" size={16} />
                <div>
                  <span className="text-xs font-bold text-slate-850 dark:text-white block">
                    Rủi ro chính trị địa phương
                  </span>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 leading-relaxed">
                    Khả năng biến động chính sách chính phủ tại khu vực Đông Nam Á vẫn chưa thể kiểm soát hoàn toàn vào mô hình phòng hộ của quỹ.
                  </p>
                </div>
              </div>
            </div>

            <div 
              onClick={() => setSelectedResidual('materials')}
              className={`p-4 rounded-2xl border transition-all duration-300 cursor-pointer ${
                selectedResidual === 'materials'
                  ? 'border-[#0097A7] bg-[#0097A7]/5'
                  : 'border-slate-200/60 dark:border-slate-850 hover:bg-slate-50/50 dark:hover:bg-slate-950/20'
              }`}
            >
              <div className="flex items-start gap-3">
                <ShieldAlert className="text-amber-500 mt-0.5 shrink-0" size={16} />
                <div>
                  <span className="text-xs font-bold text-slate-850 dark:text-white block">
                    Biến động giá nguyên liệu thô
                  </span>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 leading-relaxed">
                    Dự báo giá thép và vật liệu chu kỳ thế giới vẫn nằm trong biên độ bất ổn định cao (+/- 12%) làm nấc thang chi phí gián tiếp mở rộng.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Right Col: Lessons and recommendations */}
        <div className="bg-white dark:bg-slate-900 border border-slate-205 dark:border-slate-800 rounded-3xl p-6">
          <h3 className="text-sm font-extrabold text-slate-900 dark:text-white uppercase tracking-wider mb-5">
            Bài học & Khuyến nghị
          </h3>

          <ul className="space-y-3 text-xs text-slate-650 dark:text-slate-350 list-disc pl-5 leading-relaxed">
            <li>
              Cài đặt bộ cảm biến đo lường tự động (Early Warning System) cảnh báo dòng tiền theo thời gian thực.
            </li>
            <li>
              Đa dạng hóa đầu tư sang danh mục phi tương quan cao như trái phiếu xanh bảo hiểm lợi tức.
            </li>
            <li>
              Tổ chức định kỳ diễn tập stress-test phòng hộ kịch bản suy thoái mỗi quý một lần.
            </li>
            <li>
              Xây dựng quỹ dự phòng dự trữ thanh khoản tối thiểu đạt 10% tổng AUM tại tài khoản đối tác trọng điểm.
            </li>
          </ul>
        </div>

      </div>

      {/* Signature & Approval Block (Phê duyệt Báo cáo) */}
      <div className="bg-slate-50 dark:bg-slate-900/40 p-6 rounded-3xl border border-slate-150 dark:border-slate-850 flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
        
        {/* Texts */}
        <div className="space-y-2 max-w-xl">
          <h3 className="text-sm font-extrabold uppercase text-slate-950 dark:text-white tracking-wider">
            Phê duyệt Báo cáo
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
            Tôi xác nhận rằng quá trình phân tích hiệu quả rủi ro sau khắc phục đã được thẩm định trung thực, phản ánh chuẩn mực pháp lý về trạng thái quỹ đầu tư Grand Horizon Capital.
          </p>
          
          <div className="pt-4 flex flex-col">
            {/* Elegant styling for name block */}
            <span className="text-xl italic font-serif text-slate-900 dark:text-[#0097A7] font-semibold">
              Julian Sterling
            </span>
            <span className="text-[10px] font-mono uppercase font-black text-slate-450 dark:text-slate-550 tracking-widest mt-1">
              Julian Sterling • Giám đốc quản trị rủi ro (CRO)
            </span>
          </div>
        </div>

        {/* Right Clickable Sign Button */}
        <div className="shrink-0">
          {isSigned ? (
            <div className="p-4 bg-emerald-500/10 border border-emerald-500/20 rounded-2xl flex flex-col items-center text-center">
              <Check className="text-emerald-500 shrink-0 mb-1" size={24} />
              <span className="text-xs font-black text-emerald-500 uppercase tracking-widest">
                ĐÃ PHÊ DUYỆT & KÝ SỐ SHA-256
              </span>
              <span className="text-[9px] font-mono text-slate-400 mt-1">
                HASH ID: f38b99c0da27...
              </span>
            </div>
          ) : (
            <button
              onClick={handleSign}
              className="flex items-center gap-2 bg-slate-950 hover:bg-slate-850 text-white dark:bg-teal-650 dark:hover:bg-[#0097A7] px-6 py-4 rounded-xl text-xs font-black uppercase tracking-widest transition-all shadow cursor-pointer border border-slate-800"
            >
              <Signature size={15} />
              KÝ SỐ & PHÁT HÀNH
            </button>
          )}
        </div>

      </div>

    </div>
  );
};
