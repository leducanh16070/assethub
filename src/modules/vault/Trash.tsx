import React from 'react';
import { useOutletContext } from 'react-router-dom';
import { Trash2, AlertOctagon, RotateCcw } from 'lucide-react';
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

export const Trash: React.FC = () => {
  const { 
    documents, 
    onPreview, 
    onDownload, 
    onDelete, 
    onRestore, 
    onPermanentDelete 
  } = useOutletContext<VaultContextType>();

  // Filter only soft-deleted documents
  const deletedDocs = documents.filter(doc => doc.isDeleted);

  return (
    <div id="trash-pane" className="space-y-6 animate-fadeIn">
      
      {/* Alert Banner */}
      <div className="p-4 bg-rose-500/10 border border-rose-500/20 rounded-2xl flex items-start gap-3.5 text-rose-500">
        <AlertOctagon size={20} className="shrink-0 mt-0.5" />
        <div className="space-y-1">
          <h4 className="text-xs font-black uppercase tracking-wider">Thời hạn lưu ký Thùng rác</h4>
          <p className="text-[11px] leading-relaxed text-rose-600/90 dark:text-rose-400">
            Các tệp tin bị xóa sẽ được đưa vào Thùng rác lưu giữ tạm thời. Thao tác khôi phục sẽ phục hồi quyền hạn và vị trí ban đầu của tệp. Thao tác xóa vĩnh viễn sẽ phá hủy khóa mật mã của tệp và không thể phục hồi dữ liệu trong bất kỳ trường hợp nào.
          </p>
        </div>
      </div>

      <div className="space-y-4">
        <div>
          <h3 className="text-md font-black text-slate-900 dark:text-white uppercase tracking-wider">Tài liệu đã tạm xóa</h3>
          <p className="text-xs text-slate-500 dark:text-slate-400">Dưới đây là danh sách {deletedDocs.length} tệp tin kỹ thuật số đã chuyển sang trạng thái chờ hủy bảo mật</p>
        </div>

        <DocumentTable 
          documents={deletedDocs}
          isTrashMode={true}
          onPreview={onPreview}
          onDownload={onDownload}
          onDelete={onDelete}
          onRestore={onRestore}
          onPermanentDelete={onPermanentDelete}
        />
      </div>

    </div>
  );
};
