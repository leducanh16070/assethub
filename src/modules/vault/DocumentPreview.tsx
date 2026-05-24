import React from 'react';
import { X, Download, ShieldCheck, Calendar, FileText, UserCheck, HardDrive } from 'lucide-react';
import { Document } from './types';

interface DocumentPreviewProps {
  document: Document | null;
  onClose: () => void;
  onDownload: (doc: Document) => void;
}

export const DocumentPreview: React.FC<DocumentPreviewProps> = ({ document, onClose, onDownload }) => {
  if (!document) return null;

  return (
    <div id="document-preview-overlay" className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/65 backdrop-blur-sm transition-opacity">
      <div id="document-preview-container" className="bg-white dark:bg-slate-910 border border-slate-200 dark:border-slate-800 rounded-3xl shadow-2xl w-full max-w-3xl overflow-hidden transition-all duration-300">
        
        {/* Header bar */}
        <div className="flex items-center justify-between px-6 py-4 bg-slate-50 dark:bg-slate-900/50 border-b border-slate-200/60 dark:border-slate-800/60">
          <div className="flex items-center gap-3">
            <div className="p-1.5 bg-[#0097A7]/10 text-[#0097A7] rounded-lg">
              <ShieldCheck size={18} />
            </div>
            <div>
              <span className="text-[10px] font-bold text-[#0097A7] uppercase tracking-widest">Trình xem an toàn</span>
              <h3 className="text-sm font-extrabold text-slate-900 dark:text-white uppercase tracking-wider mt-px">{document.name}</h3>
            </div>
          </div>
          <button 
            onClick={onClose}
            className="p-1.5 rounded-full hover:bg-slate-200 dark:hover:bg-slate-800 text-slate-400 dark:text-slate-550 transition-colors"
          >
            <X size={18} />
          </button>
        </div>

        {/* Content body partitioned into view panel & metadata sidebar */}
        <div className="grid grid-cols-1 md:grid-cols-5 h-[480px]">
          
          {/* Document Content Viewport (Mock styling) */}
          <div className="md:col-span-3 bg-slate-100 dark:bg-slate-950/80 p-6 flex flex-col justify-between overflow-y-auto border-r border-slate-100 dark:border-slate-900">
            {/* Encrypted preview visual */}
            <div className="border border-slate-200/50 dark:border-slate-800 bg-white dark:bg-slate-900/60 rounded-2xl p-6 h-full flex flex-col justify-between shadow-sm relative overflow-hidden">
              
              {/* Background faint branding watermarks */}
              <div className="absolute inset-0 flex items-center justify-center opacity-[0.02] dark:opacity-[0.04] pointer-events-none select-none">
                <span className="text-5xl font-black rotate-45 transform uppercase tracking-widest text-slate-900">ASSETHUB CONFIDENTIAL</span>
              </div>

              {/* Top heading */}
              <div className="flex items-start justify-between border-b border-slate-100 dark:border-slate-800/80 pb-4">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-lg bg-red-100 dark:bg-red-950/30 flex items-center justify-center text-red-500 font-black text-xs">
                    PDF
                  </div>
                  <div>
                    <span className="text-[10px] font-medium text-slate-400 uppercase">Mã số hồ sơ</span>
                    <p className="text-[11px] font-black font-mono text-slate-700 dark:text-slate-300">{document.id}</p>
                  </div>
                </div>
                <div className="text-right">
                  <span className="text-[9px] px-2 py-0.5 bg-emerald-50 dark:bg-emerald-950 text-emerald-600 dark:text-emerald-400 rounded font-bold uppercase tracking-wide">
                    {document.status || "ĐANG BẢO MẬT"}
                  </span>
                </div>
              </div>

              {/* Core content body (Simulated agreement texts) */}
              <div className="my-5 flex-grow space-y-4 text-xs text-slate-500 dark:text-slate-400 overflow-y-auto pr-1">
                <p className="font-extrabold text-slate-800 dark:text-slate-200 underline uppercase tracking-wide text-center">
                  {document.subtype || "BẢN PHÁP LÝ CHỦ QUYỀN"}
                </p>
                
                <div className="space-y-2 border-l-2 border-[#0097A7] pl-3 py-1 bg-slate-50 dark:bg-slate-900/20 rounded-r-lg">
                  <p className="font-bold text-slate-705 dark:text-slate-300">Đối tượng liên kết chính:</p>
                  <p className="text-slate-600 dark:text-slate-400">{document.relatedTo}</p>
                </div>

                <div className="space-y-1.5">
                  <p className="font-bold text-slate-700 dark:text-slate-300">Nội dung tóm lược điều khoản:</p>
                  <p className="leading-relaxed italic">
                    &ldquo;{document.description || "Tài liệu lưu giữ điều khoản quy chuẩn, đảm bảo tính lưu vết và chống tác động trái phép từ bên thứ ba."}&rdquo;
                  </p>
                </div>

                {document.amount && (
                  <div className="font-semibold p-2.5 rounded-xl bg-[#0097A7]/5 border border-[#0097A7]/10 flex justify-between items-center text-slate-800 dark:text-slate-200">
                    <span className="text-[10px] uppercase font-bold text-slate-500">Giá trị chứng từ:</span>
                    <span className="text-sm font-black text-[#0097A7] font-mono">
                      {document.amount.toLocaleString('vi-VN')} {document.currency || 'VND'}
                    </span>
                  </div>
                )}

                <div className="pt-2 text-[10px] text-zinc-400 italic">
                  * Trích lục số hóa tự động. Để phê duyệt giao dịch pháp lý, hãy tải tệp chuẩn gốc kèm chữ ký số bảo mật của cố vấn phụ trách.
                </div>
              </div>

              {/* Footer signature */}
              <div className="border-t border-slate-100 dark:border-slate-800/80 pt-3 flex items-center justify-between text-[11px]">
                <div className="flex items-center gap-1.5 text-slate-500">
                  <UserCheck size={14} className="text-emerald-500" />
                  <span>Ký bởi: <b className="text-slate-700 dark:text-slate-300">Thẩm định viên AssetHub</b></span>
                </div>
                <span className="text-[10px] font-mono text-slate-400">SHA-256 Verified</span>
              </div>

            </div>
          </div>

          {/* Metadata Sidebar (2/5 Grid) */}
          <div className="md:col-span-2 p-6 flex flex-col justify-between bg-white dark:bg-slate-900">
            <div className="space-y-5">
              <h4 className="text-xs font-black text-slate-800 dark:text-white uppercase tracking-wider pb-2 border-b border-slate-100 dark:border-slate-800">
                Thuộc tính tài liệu
              </h4>

              {/* Attributes list */}
              <div className="space-y-3.5 text-xs">
                
                <div className="flex items-start gap-3">
                  <HardDrive size={16} className="text-slate-400 mt-0.5 shrink-0" />
                  <div>
                    <p className="text-slate-450 dark:text-slate-500 font-bold uppercase text-[9px]">Dung lượng lưu trữ</p>
                    <p className="font-semibold text-slate-800 dark:text-slate-200 mt-0.5">{document.size}</p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Calendar size={16} className="text-slate-400 mt-0.5 shrink-0" />
                  <div>
                    <p className="text-slate-450 dark:text-slate-500 font-bold uppercase text-[9px]">Thời gian tải lên</p>
                    <p className="font-semibold text-slate-800 dark:text-slate-200 mt-0.5">{document.uploadDate}</p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <FileText size={16} className="text-slate-400 mt-0.5 shrink-0" />
                  <div>
                    <p className="text-slate-450 dark:text-slate-500 font-bold uppercase text-[9px]">Chủ quản danh mục</p>
                    <p className="font-semibold text-slate-800 dark:text-slate-200 mt-0.5">{document.type}</p>
                    <p className="text-[10px] text-slate-400 mt-0.5">Phân lớp: {document.subtype}</p>
                  </div>
                </div>

                {document.reportType && (
                  <div className="flex items-start gap-3">
                    <ShieldCheck size={16} className="text-slate-400 mt-0.5 shrink-0" />
                    <div>
                      <p className="text-slate-450 dark:text-slate-500 font-bold uppercase text-[9px]">Tính chất phân tích</p>
                      <p className="font-semibold text-[#0097A7] mt-0.5">{document.reportType}</p>
                    </div>
                  </div>
                )}

              </div>
            </div>

            {/* Bottom Download actions */}
            <div className="pt-4 border-t border-slate-100 dark:border-slate-800 space-y-2.5">
              <button
                onClick={() => onDownload(document)}
                className="w-full flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-[#0097A7] hover:bg-[#00838F] text-white text-xs font-bold uppercase tracking-wider transition-all duration-200 shadow-sm cursor-pointer"
              >
                <Download size={14} />
                Tải xuống chứng file gốc
              </button>
              <p className="text-[9px] text-slate-400 text-center leading-relaxed">
                Mọi hành động tải xuống đều được hệ thống Audit Trail ghi nhận mốc thời gian và IP để đảm bảo tính an toàn tối đa.
              </p>
            </div>

          </div>

        </div>

      </div>
    </div>
  );
};
