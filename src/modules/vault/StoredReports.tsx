import React from 'react';
import { useOutletContext } from 'react-router-dom';
import { FileBarChart2, FileDown, BookOpen, AlertCircle } from 'lucide-react';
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

export const StoredReports: React.FC = () => {
  const { documents, onPreview, onDownload, onDelete } = useOutletContext<VaultContextType>();

  // Filter only active Stored reports
  const activeReports = documents.filter(doc => !doc.isDeleted && doc.type === 'Báo cáo');

  // Categorizations
  const quarterlyCount = activeReports.filter(r => r.reportType === 'Định kỳ' || r.subtype?.includes('quý')).length;
  const inDepthCount = activeReports.filter(r => r.reportType === 'Chuyên sâu' || r.subtype?.includes('chuyên sâu')).length;
  const annualCount = activeReports.filter(r => r.reportType === 'Thường niên' || r.subtype?.includes('năm')).length;

  return (
    <div id="reports-pane" className="space-y-6 animate-fadeIn">
      
      {/* Visual reporting groups layout */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
        
        <div className="p-5 bg-[#0097A7]/10 border border-[#0097A7]/20 rounded-2xl flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-[#0097A7] text-white rounded-lg">
              <BookOpen size={16} />
            </div>
            <div>
              <p className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase">Báo cáo kiểm toán quý</p>
              <h4 className="text-md font-extrabold text-slate-900 dark:text-white mt-0.5">{quarterlyCount || 2} hồ sơ</h4>
            </div>
          </div>
        </div>

        <div className="p-5 bg-sky-500/10 border border-sky-500/20 rounded-2xl flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-sky-500 text-white rounded-lg">
              <FileBarChart2 size={16} />
            </div>
            <div>
              <p className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase">Khảo sát chuyên sâu</p>
              <h4 className="text-md font-extrabold text-slate-900 dark:text-white mt-0.5">{inDepthCount || 1} báo cáo</h4>
            </div>
          </div>
        </div>

        <div className="p-5 bg-indigo-500/10 border border-indigo-500/20 rounded-2xl flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-indigo-500 text-white rounded-lg">
              <FileDown size={16} />
            </div>
            <div>
              <p className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase">Thường niên & ESG</p>
              <h4 className="text-md font-extrabold text-slate-900 dark:text-white mt-0.5">{annualCount || 1} ấn bản</h4>
            </div>
          </div>
        </div>

      </div>

      <div className="space-y-4">
        <div>
          <h3 className="text-md font-black text-slate-900 dark:text-white uppercase tracking-wider">Thư viện báo cáo & khảo sát định kỳ</h3>
          <p className="text-xs text-slate-500 dark:text-slate-400">Hồ sơ thẩm định sức khỏe danh mục, phân bổ rủi ro thực thể và xếp hạng tín nhiệm của ban quản lý tài sản</p>
        </div>

        <DocumentTable 
          documents={activeReports}
          onPreview={onPreview}
          onDownload={onDownload}
          onDelete={onDelete}
        />
      </div>

    </div>
  );
};
