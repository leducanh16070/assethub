import React, { useState } from 'react';
import { Eye, Download, Trash2, RotateCcw, AlertTriangle, FileText, CheckCircle } from 'lucide-react';
import { Document } from './types';
import { FileIcon } from './FileIcon';

interface DocumentTableProps {
  documents: Document[];
  isTrashMode?: boolean;
  onPreview: (doc: Document) => void;
  onDownload: (doc: Document) => void;
  onDelete: (id: string) => void;
  onRestore?: (id: string) => void;
  onPermanentDelete?: (id: string) => void;
}

export const DocumentTable: React.FC<DocumentTableProps> = ({
  documents,
  isTrashMode = false,
  onPreview,
  onDownload,
  onDelete,
  onRestore,
  onPermanentDelete
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedType, setSelectedType] = useState<string>('all');
  const [dateFilter, setDateFilter] = useState('');

  // Local filtering
  const filteredDocs = documents.filter(doc => {
    const matchesSearch = doc.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          doc.relatedTo.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          (doc.description && doc.description.toLowerCase().includes(searchTerm.toLowerCase())) ||
                          doc.subtype.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesType = selectedType === 'all' || doc.type === selectedType;
    const matchesDate = !dateFilter || doc.uploadDate.startsWith(dateFilter);

    return matchesSearch && matchesType && matchesDate;
  });

  return (
    <div id="document-table-root" className="space-y-4">
      
      {/* Search & Internal Filters Toolbar */}
      <div className="flex flex-col sm:flex-row gap-3.5 items-center justify-between p-4 bg-white/60 dark:bg-slate-900/40 rounded-2xl border border-slate-200/50 dark:border-slate-800/40 backdrop-blur-sm">
        <div className="relative w-full sm:max-w-md">
          <input
            type="text"
            placeholder="Tìm kiếm theo tên tài liệu, đối tượng, phòng ban..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-4 pr-10 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white/50 dark:bg-slate-950/40 text-slate-800 dark:text-slate-100 placeholder-slate-400 focus:outline-none focus:border-[#0097A7] text-xs font-medium"
          />
          <div className="absolute right-3.5 top-3.5 bg-slate-350 dark:bg-slate-600 rounded"></div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 w-full sm:w-auto">
          {/* Custom Type Filter (Only active if not in dedicated categories) */}
          {!isTrashMode && (
            <select
              value={selectedType}
              onChange={(e) => setSelectedType(e.target.value)}
              className="px-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 text-slate-700 dark:text-slate-300 focus:outline-none focus:border-[#0097A7] text-xs font-semibold"
            >
              <option value="all">Tất cả định dạng</option>
              <option value="Hợp đồng">Chỉ Hợp đồng</option>
              <option value="Chứng từ">Chỉ Chứng từ</option>
              <option value="Báo cáo">Chỉ Báo cáo</option>
            </select>
          )}

          <input
            type="date"
            value={dateFilter}
            onChange={(e) => setDateFilter(e.target.value)}
            className="px-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 text-slate-700 dark:text-slate-300 focus:outline-none focus:border-[#0097A7] text-xs font-semibold"
          />

          {(searchTerm || selectedType !== 'all' || dateFilter) && (
            <button
              onClick={() => {
                setSearchTerm('');
                setSelectedType('all');
                setDateFilter('');
              }}
              className="px-3 py-2.5 text-xs font-bold text-[#0097A7] hover:bg-[#0097A7]/10 rounded-xl transition-colors cursor-pointer"
            >
              Xóa bộ lọc
            </button>
          )}
        </div>
      </div>

      {/* Main Table Grid container */}
      <div className="bg-white dark:bg-slate-910/80 border border-slate-200/60 dark:border-slate-800/60 rounded-2xl overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-100 dark:border-slate-800/80 bg-slate-50/50 dark:bg-slate-900/40 text-slate-400 dark:text-slate-500 text-[10px] uppercase font-black tracking-widest">
                <th className="py-4 px-5">Tên tài liệu</th>
                <th className="py-4 px-4">Loại phân lớp</th>
                <th className="py-4 px-4">Đối tượng liên thông</th>
                <th className="py-4 px-4 text-center">Xác minh / Giá trị</th>
                <th className="py-4 px-4 text-center">Ngày lưu</th>
                <th className="py-4 px-4 text-center">Dung lượng</th>
                <th className="py-4 px-5 text-center">Thao tác</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-850/60 text-xs">
              {filteredDocs.length > 0 ? (
                filteredDocs.map((doc) => (
                  <tr 
                    key={doc.id}
                    className="hover:bg-slate-50/80 dark:hover:bg-slate-900/20 transition-all text-slate-700 dark:text-slate-350"
                  >
                    {/* File Name & Icon */}
                    <td className="py-4 px-5">
                      <div className="flex items-center gap-3.5 max-w-[280px]">
                        <div className="p-2 bg-slate-100 dark:bg-slate-900 rounded-xl shrink-0">
                          <FileIcon type={doc.type} name={doc.name} className="w-4 h-4" />
                        </div>
                        <div className="truncate">
                          <button 
                            onClick={() => onPreview(doc)}
                            className="font-bold text-slate-900 dark:text-white hover:text-[#0097A7] dark:hover:text-teal-400 hover:underline transition-all text-left truncate block w-full outline-none"
                          >
                            {doc.name}
                          </button>
                          {doc.description && (
                            <p className="text-[10px] text-slate-450 dark:text-slate-500 truncate mt-0.5">
                              {doc.description}
                            </p>
                          )}
                        </div>
                      </div>
                    </td>

                    {/* Class badge */}
                    <td className="py-4 px-4 whitespace-nowrap">
                      <span className="font-extrabold text-slate-850 dark:text-slate-200">
                        {doc.type}
                      </span>
                      <span className="text-[10pt] block text-slate-400 font-medium">
                        {doc.subtype}
                      </span>
                    </td>

                    {/* Related owner/asset */}
                    <td className="py-4 px-4 font-semibold text-slate-600 dark:text-slate-400">
                      {doc.relatedTo}
                    </td>

                    {/* Dynamic metadata value column */}
                    <td className="py-4 px-4 text-center whitespace-nowrap">
                      {doc.type === 'Hợp đồng' && (
                        <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                          doc.status === 'Còn hiệu lực' || doc.status === 'Đã ký'
                            ? 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600'
                            : 'bg-amber-50 dark:bg-amber-950/40 text-amber-500'
                        }`}>
                          <span className={`w-1 h-1 rounded-full ${
                            doc.status === 'Còn hiệu lực' || doc.status === 'Đã ký' ? 'bg-emerald-600' : 'bg-amber-500'
                          }`} />
                          {doc.status || 'Chờ ký'}
                        </span>
                      )}

                      {doc.type === 'Chứng từ' && (
                        <div className="text-center font-mono font-bold text-slate-800 dark:text-slate-100">
                          {doc.amount ? (
                            <>
                              <span className="text-teal-600 dark:text-teal-400">
                                {doc.amount.toLocaleString('vi-VN')}
                              </span>
                              <span className="text-[10px] text-slate-400 font-sans ml-1">VND</span>
                            </>
                          ) : (
                            <span className="text-slate-400 italic font-sans font-medium">N/A</span>
                          )}
                        </div>
                      )}

                      {doc.type === 'Báo cáo' && (
                        <span className="inline-flex items-center px-2 py-0.5 rounded bg-purple-50 dark:bg-purple-950/30 text-purple-600 dark:text-purple-400 text-[10px] font-bold">
                          {doc.reportType || 'Định kỳ'}
                        </span>
                      )}
                    </td>

                    {/* Upload date */}
                    <td className="py-4 px-4 text-center font-semibold font-mono text-slate-500 dark:text-slate-400 whitespace-nowrap">
                      {doc.uploadDate}
                    </td>

                    {/* Size */}
                    <td className="py-4 px-4 text-center font-bold font-mono text-slate-500 dark:text-slate-400 whitespace-nowrap">
                      {doc.size || '1.1 MB'}
                    </td>

                    {/* Actions column */}
                    <td className="py-4 px-5 text-center">
                      <div className="flex items-center justify-center gap-1.5">
                        
                        {isTrashMode ? (
                          <>
                            {/* Restore Action */}
                            <button
                              onClick={() => onRestore && onRestore(doc.id)}
                              title="Khôi phục tài liệu"
                              className="p-1.5 bg-sky-50 hover:bg-sky-100 dark:bg-sky-950/30 dark:hover:bg-sky-900/30 text-sky-600 rounded-xl transition-all cursor-pointer"
                            >
                              <RotateCcw size={14} />
                            </button>
                            {/* Permanent delete Action */}
                            <button
                              onClick={() => onPermanentDelete && onPermanentDelete(doc.id)}
                              title="Xóa vĩnh viễn"
                              className="p-1.5 bg-rose-50 hover:bg-rose-100 dark:bg-rose-950/30 dark:hover:bg-rose-900/30 text-rose-500 rounded-xl transition-all cursor-pointer"
                            >
                              <Trash2 size={14} />
                            </button>
                          </>
                        ) : (
                          <>
                            {/* Preview Action */}
                            <button
                              onClick={() => onPreview(doc)}
                              title="Xem chi tiết"
                              className="p-1.5 bg-[#0097A7]/5 hover:bg-[#0097A7]/10 text-[#0097A7] rounded-xl transition-all cursor-pointer"
                            >
                              <Eye size={14} />
                            </button>
                            
                            {/* Download Action */}
                            <button
                              onClick={() => onDownload(doc)}
                              title="Tải xuống dữ liệu"
                              className="p-1.5 bg-emerald-50 hover:bg-emerald-100 dark:bg-emerald-950/20 dark:hover:bg-emerald-900/20 text-emerald-600 dark:text-emerald-400 rounded-xl transition-all cursor-pointer"
                            >
                              <Download size={14} />
                            </button>

                            {/* Soft Delete Action */}
                            <button
                              onClick={() => onDelete(doc.id)}
                              title="Đưa vào thùng rác"
                              className="p-1.5 bg-slate-100 hover:bg-rose-50 dark:bg-slate-900 dark:hover:bg-rose-950/30 text-slate-400 hover:text-rose-500 rounded-xl transition-all cursor-pointer"
                            >
                              <Trash2 size={14} />
                            </button>
                          </>
                        )}

                      </div>
                    </td>

                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={7} className="py-20 text-center">
                    <div className="flex flex-col items-center justify-center max-w-sm mx-auto space-y-4">
                      <div className="p-4 bg-slate-100 dark:bg-slate-900 text-slate-400 dark:text-slate-650 rounded-full">
                        <AlertTriangle size={32} />
                      </div>
                      <div>
                        <h4 className="text-sm font-extrabold text-slate-950 dark:text-white uppercase tracking-wider">Không tìm thấy tài liệu</h4>
                        <p className="text-xs text-slate-500 dark:text-slate-400 mt-1.5 leading-relaxed">
                          Hệ thống đã rà soát bộ lọc nhưng không tìm thấy dữ liệu tương ứng. Bản gốc có thể đang lưu giữ ở khóa mã hóa khác hoặc trong Thùng rác.
                        </p>
                      </div>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

    </div>
  );
};
