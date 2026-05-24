import React, { useState } from 'react';
import { useOutletContext } from 'react-router-dom';
import { FolderPlus, Folder, MoreVertical, Plus } from 'lucide-react';
import { DocumentTable } from './DocumentTable';
import { Document } from './types';

interface VaultContextType {
  documents: Document[];
  onUpload: (newDoc: Omit<Document, 'id' | 'uploadDate' | 'isDeleted'>) => void;
  onPreview: (doc: Document) => void;
  onDownload: (doc: Document) => void;
  onDelete: (id: string) => void;
  onRestore: (id: string) => void;
  onPermanentDelete: (id: string) => void;
  openUploadModal: () => void;
}

export const AllDocuments: React.FC = () => {
  const { 
    documents, 
    onPreview, 
    onDownload, 
    onDelete, 
    openUploadModal 
  } = useOutletContext<VaultContextType>();

  // Filter out any soft-deleted items
  const activeDocs = documents.filter(doc => !doc.isDeleted);

  // Folder state to filter table dynamically
  const [selectedFolderFilter, setSelectedFolderFilter] = useState<string | null>(null);

  const folderStats = [
    { name: "Bất động sản Châu Âu", count: "24 tài liệu", size: "1.2 GB", matchKeyword: "Bất động sản Châu Âu" },
    { name: "Hợp đồng Ủy thác Gold", count: "8 tài liệu", size: "45 MB", matchKeyword: "Hợp đồng Ủy thác Gold" },
    { name: "Hồ sơ Pháp lý 2024", count: "156 tài liệu", size: "4.8 GB", matchKeyword: "Hồ sơ Pháp lý 2024" }
  ];

  const handleFolderClick = (keyword: string) => {
    if (selectedFolderFilter === keyword) {
      setSelectedFolderFilter(null); // Toggle off
    } else {
      setSelectedFolderFilter(keyword); // Toggle on
    }
  };

  const displayedDocs = selectedFolderFilter 
    ? activeDocs.filter(d => d.relatedTo.toLowerCase().includes(selectedFolderFilter.toLowerCase()))
    : activeDocs;

  return (
    <div id="all-documents-pane" className="space-y-8 animate-fadeIn">
      
      {/* Folder Mock Grid from image #14 */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-xs font-black text-slate-500 dark:text-slate-400 uppercase tracking-widest">
            Thư mục lưu trữ chính {selectedFolderFilter && <span className="text-[#0097A7]">(Đang lọc: &ldquo;{selectedFolderFilter}&rdquo;)</span>}
          </h3>
          {selectedFolderFilter && (
            <button 
              onClick={() => setSelectedFolderFilter(null)}
              className="text-xs font-bold text-[#0097A7] hover:underline"
            >
              Hiển thị tất cả thư mục
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-5">
          
          {folderStats.map((folder, idx) => {
            const isSelected = selectedFolderFilter === folder.matchKeyword;
            return (
              <div 
                key={idx}
                onClick={() => handleFolderClick(folder.matchKeyword)}
                className={`group p-6 rounded-2xl border transition-all duration-300 hover:-translate-y-1 cursor-pointer relative overflow-hidden select-none ${
                  isSelected 
                    ? 'border-[#0097A7] bg-[#0097A7]/5 ring-1 ring-[#0097A7]' 
                    : 'border-slate-200/60 dark:border-slate-800/60 bg-white/60 dark:bg-slate-900/30 hover:bg-white dark:hover:bg-slate-900/60 hover:border-slate-300'
                }`}
              >
                {/* Visual Accent */}
                <div className={`absolute top-0 right-0 w-16 h-16 rounded-bl-full transition-opacity opacity-20 duration-300 ${
                  isSelected ? 'bg-[#0097A7] opacity-35' : 'bg-slate-400 dark:bg-slate-700'
                }`} />

                {/* Folder icon */}
                <div className={`p-4 rounded-2xl w-fit mb-5 transition-colors ${
                  isSelected 
                    ? 'bg-[#0097A7] text-white shadow-md' 
                    : 'bg-slate-100 dark:bg-slate-900 text-slate-400 dark:text-slate-500 group-hover:bg-[#0097A7]/10 group-hover:text-[#0097A7]'
                }`}>
                  <Folder size={22} />
                </div>

                <div className="space-y-1">
                  <h4 className="text-xs font-black text-slate-900 dark:text-white uppercase tracking-wider group-hover:text-[#0097A7] dark:group-hover:text-teal-400 transition-colors">
                    {folder.name}
                  </h4>
                  <p className="text-[10px] text-slate-400 dark:text-slate-500 font-bold uppercase tracking-wide">
                    {folder.count} • {folder.size}
                  </p>
                </div>
              </div>
            );
          })}

          {/* Add directory placeholder Card */}
          <div 
            onClick={openUploadModal}
            className="border-2 border-dashed border-slate-200/60 dark:border-slate-800/60 rounded-2xl p-6 text-center hover:border-[#0097A7]/50 hover:bg-[#0097A7]/5 dark:hover:bg-[#0097A7]/5 transition-all flex flex-col items-center justify-center space-y-2 cursor-pointer min-h-[160px]"
          >
            <div className="p-2.5 bg-slate-100 dark:bg-slate-900 text-slate-400 dark:text-slate-500 rounded-full group-hover:text-[#0097A7]">
              <Plus size={20} />
            </div>
            <p className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-widest">Thêm thư mục mới</p>
          </div>

        </div>
      </div>

      {/* Title & Document Listing Section */}
      <div className="space-y-4">
        <div className="flex items-center justify-between pb-2 border-b border-slate-150 dark:border-slate-850">
          <div>
            <h3 className="text-md font-black text-slate-900 dark:text-white uppercase tracking-wider">
              Lưu trữ tất cả phân hệ tài liệu
            </h3>
            <p className="text-xs text-slate-450 dark:text-slate-500">
              {displayedDocs.length} tệp tin được quản lý đồng bộ mã hóa
            </p>
          </div>
          <button 
            onClick={openUploadModal}
            className="px-4 py-2.5 rounded-lg bg-[#0097A7] hover:bg-[#00838F] text-white text-[11px] font-black uppercase tracking-wider shadow-sm flex items-center gap-2 transition-all cursor-pointer"
          >
            <Plus size={14} />
            Tải lên tài liệu
          </button>
        </div>

        {/* Dynamic Table with filtering context */}
        <DocumentTable 
          documents={displayedDocs}
          onPreview={onPreview}
          onDownload={onDownload}
          onDelete={onDelete}
        />
      </div>

    </div>
  );
};
