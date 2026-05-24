import React from 'react';
import { useOutletContext } from 'react-router-dom';
import { FileText, Shield, Key, FileCheck } from 'lucide-react';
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

export const Contracts: React.FC = () => {
  const { documents, onPreview, onDownload, onDelete } = useOutletContext<VaultContextType>();

  // Filter only active Contracts
  const activeContracts = documents.filter(doc => !doc.isDeleted && doc.type === 'Hợp đồng');

  // Contract specific metrics
  const activeCount = activeContracts.filter(c => c.status === 'Còn hiệu lực' || c.status === 'Đã ký').length;
  const signaturePendings = activeContracts.filter(c => c.status === 'Chờ ký' || !c.status).length;
  const expiredCount = activeContracts.filter(c => c.status === 'Hết hạn').length;

  return (
    <div id="contracts-pane" className="space-y-6 animate-fadeIn">
      
      {/* Sub header card or statistics metrics row */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
        
        <div className="p-5 bg-emerald-500/10 border border-emerald-500/20 rounded-2xl flex items-center gap-4">
          <div className="p-3 bg-emerald-500 text-white rounded-xl">
            <FileCheck size={20} />
          </div>
          <div>
            <span className="text-[9px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest block">Đã hoàn tất / Có hiệu lực</span>
            <span className="text-xl font-extrabold text-slate-900 dark:text-white mt-0.5 block">{activeCount} hợp đồng</span>
          </div>
        </div>

        <div className="p-5 bg-amber-500/10 border border-amber-500/20 rounded-2xl flex items-center gap-4">
          <div className="p-3 bg-amber-500 text-white rounded-xl">
            <Shield size={20} className="animate-pulse" />
          </div>
          <div>
            <span className="text-[9px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest block">Đang thương thảo / chờ ký</span>
            <span className="text-xl font-extrabold text-slate-900 dark:text-white mt-0.5 block">{signaturePendings} yêu cầu</span>
          </div>
        </div>

        <div className="p-5 bg-rose-500/10 border border-rose-500/20 rounded-2xl flex items-center gap-4">
          <div className="p-3 bg-rose-500 text-white rounded-xl">
            <Key size={20} />
          </div>
          <div>
            <span className="text-[9px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest block">Hết hiệu lực pháp lý</span>
            <span className="text-xl font-extrabold text-slate-900 dark:text-white mt-0.5 block">{expiredCount} lưu trữ</span>
          </div>
        </div>

      </div>

      <div className="space-y-4">
        <div>
          <h3 className="text-md font-black text-slate-900 dark:text-white uppercase tracking-wider">Danh mục hợp đồng pháp lý</h3>
          <p className="text-xs text-slate-500 dark:text-slate-400">Xem, phê duyệt hoặc tải tệp gốc của hợp đồng đầu tư, ủy thác ròng, hoạt động chuyển nhượng</p>
        </div>

        <DocumentTable 
          documents={activeContracts}
          onPreview={onPreview}
          onDownload={onDownload}
          onDelete={onDelete}
        />
      </div>

    </div>
  );
};
