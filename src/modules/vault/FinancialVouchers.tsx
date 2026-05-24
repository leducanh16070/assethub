import React from 'react';
import { useOutletContext } from 'react-router-dom';
import { DollarSign, Tag, Landmark, FileSpreadsheet } from 'lucide-react';
import { DocumentTable } from './DocumentTable';
import { Document } from './types';

interface VaultContextType {
  documents: Document[];
  onPreview: (doc: Document) => void;
  onDownload: (doc: Document) => void;
  onDelete: (id: string) => void;
  onRestore: (id: string) => void;
  onPermanentDelete: (id: string) => void;
}

export const FinancialVouchers: React.FC = () => {
  const { documents, onPreview, onDownload, onDelete } = useOutletContext<VaultContextType>();

  // Filter only active financial vouchers
  const activeVouchers = documents.filter(doc => !doc.isDeleted && doc.type === 'Chứng từ');

  // Sum total value of numeric vouchers
  const totalAmount = activeVouchers.reduce((acc, curr) => acc + (curr.amount || 0), 0);

  return (
    <div id="vouchers-pane" className="space-y-6 animate-fadeIn">
      
      {/* Visual stats layout banner */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
        
        <div className="p-5 bg-[#0097A7]/10 border border-[#0097A7]/20 rounded-2xl flex items-center gap-4 sm:col-span-2">
          <div className="p-3.5 bg-[#0097A7] text-white rounded-xl">
            <Landmark size={22} />
          </div>
          <div>
            <span className="text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest block">Tổng giá trị lưu trữ quyết toán</span>
            <span className="text-2xl font-black text-[#0097A7] font-mono mt-1 block">
              {totalAmount.toLocaleString('vi-VN')} <span className="text-xs font-sans font-bold text-slate-500">VND</span>
            </span>
          </div>
        </div>

        <div className="p-5 bg-purple-500/10 border border-purple-500/20 rounded-2xl flex items-center gap-4">
          <div className="p-3 bg-purple-500 text-white rounded-xl">
            <FileSpreadsheet size={20} />
          </div>
          <div>
            <span className="text-[9px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest block">Số lượng chứng từ</span>
            <span className="text-xl font-extrabold text-slate-900 dark:text-white mt-0.5 block">{activeVouchers.length} văn bản</span>
          </div>
        </div>

      </div>

      <div className="space-y-4">
        <div>
          <h3 className="text-md font-black text-slate-900 dark:text-white uppercase tracking-wider">Chứng từ thuế & biên lai tài chính</h3>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Tổng hợp hóa đơn đỏ, sao kê ngân quỹ ủy thác, phiếu ký quỹ bảo đảm và tờ khai thuế thu nhập của dự án tài sản
          </p>
        </div>

        <DocumentTable 
          documents={activeVouchers}
          onPreview={onPreview}
          onDownload={onDownload}
          onDelete={onDelete}
        />
      </div>

    </div>
  );
};
