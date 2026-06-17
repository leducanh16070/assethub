import React, { useState, useRef } from 'react';
import { Upload, X, File, AlertCircle } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { Document } from './types';

interface UploadModalProps {
  isOpen: boolean;
  onClose: () => void;
  onUpload: (newDoc: Omit<Document, 'id' | 'uploadDate' | 'isDeleted'>) => void;
}

export const UploadModal: React.FC<UploadModalProps> = ({ isOpen, onClose, onUpload }) => {
  const [name, setName] = useState('');
  const [type, setType] = useState<'Hợp đồng' | 'Chứng từ' | 'Báo cáo'>('Hợp đồng');
  const [subtype, setSubtype] = useState('');
  const [relatedTo, setRelatedTo] = useState('');
  const [description, setDescription] = useState('');
  const [fileSizeStr, setFileSizeStr] = useState('1.5 MB');
  const [status, setStatus] = useState<any>('Còn hiệu lực');
  const [amount, setAmount] = useState<number | undefined>(undefined);
  const [reportType, setReportType] = useState<any>('Định kỳ');
  
  // Drag and drop state
  const [isDragging, setIsDragging] = useState(false);
  const [uploadedFile, setUploadedFile] = useState<{ name: string; size: string } | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const simulateFileUploaded = (fileName: string, bytesSize: number) => {
    const sizeInMB = (bytesSize / (1024 * 1024)).toFixed(1) + ' MB';
    setUploadedFile({ name: fileName, size: sizeInMB });
    setName(fileName);
    setFileSizeStr(sizeInMB);
    
    // Automatically guess type based on extension or keyword
    const lowerName = fileName.toLowerCase();
    if (lowerName.includes('contract') || lowerName.includes('hợp đồng') || lowerName.includes('spa') || lowerName.includes('agreement')) {
      setType('Hợp đồng');
      setSubtype('Thỏa thuận ủy quyền');
    } else if (lowerName.includes('invoice') || lowerName.includes('hóa đơn') || lowerName.includes('receipt') || lowerName.includes('chứng từ') || lowerName.includes('tax')) {
      setType('Chứng từ');
      setSubtype('Hóa đơn thuế');
    } else if (lowerName.includes('report') || lowerName.includes('báo cáo') || lowerName.includes('annual')) {
      setType('Báo cáo');
      setSubtype('Báo cáo định kỳ');
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      const file = e.dataTransfer.files[0];
      simulateFileUploaded(file.name, file.size || 2400000);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      const file = e.target.files[0];
      simulateFileUploaded(file.name, file.size || 1850000);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    onUpload({
      name: name.endsWith('.pdf') || name.endsWith('.docx') || name.endsWith('.xlsx') || name.endsWith('.png') || name.includes('.') 
        ? name 
        : `${name}.pdf`,
      type,
      subtype: subtype || (type === 'Hợp đồng' ? 'Hợp đồng Ủy thác' : type === 'Chứng từ' ? 'Biên lai giao dịch' : 'Báo cáo rà soát'),
      relatedTo: relatedTo || 'Chưa phân cấp đối tượng',
      size: fileSizeStr,
      description,
      status: type === 'Hợp đồng' ? status : undefined,
      amount: type === 'Chứng từ' ? amount : undefined,
      currency: type === 'Chứng từ' ? 'VND' : undefined,
      reportType: type === 'Báo cáo' ? reportType : undefined
    });

    // Reset state & close
    setName('');
    setSubtype('');
    setRelatedTo('');
    setDescription('');
    setUploadedFile(null);
    onClose();
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div 
          id="upload-modal-overlay" 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm overflow-y-auto"
        >
          <motion.div 
            id="upload-modal-container" 
            initial={{ opacity: 0, scale: 0.95, y: 15 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 15 }}
            transition={{ type: "spring", stiffness: 350, damping: 25 }}
            className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl shadow-2xl w-full max-w-2xl overflow-hidden flex flex-col max-h-[90vh]"
          >
        
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-5 bg-slate-50 dark:bg-slate-900/50 border-b border-slate-200/60 dark:border-slate-800/60 shrink-0">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-[#0097A7]/10 text-[#0097A7] rounded-xl">
              <Upload size={20} />
            </div>
            <div>
              <h3 className="text-md font-extrabold text-slate-900 dark:text-white uppercase tracking-wider">Tải lên tài liệu mới</h3>
              <p className="text-xs text-slate-500">Mã hóa tự động chuẩn AES-256 trước khi lưu vào Thư viện</p>
            </div>
          </div>
          <button 
            onClick={onClose}
            className="p-1.5 rounded-full hover:bg-slate-200 dark:hover:bg-slate-800 text-slate-400 dark:text-slate-550 transition-colors"
          >
            <X size={18} />
          </button>
        </div>

        {/* Content Form */}
        <form onSubmit={handleSubmit} className="p-6 space-y-5 overflow-y-auto flex-1 text-left">
          
          {/* Drag & Drop Zone */}
          <div 
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
            onClick={() => fileInputRef.current?.click()}
            className={`cursor-pointer border-2 border-dashed rounded-2xl p-6 text-center transition-all ${
              isDragging 
                ? 'border-[#0097A7] bg-[#0097A7]/5' 
                : 'border-slate-200 dark:border-slate-800 hover:border-[#0097A7]/50 hover:bg-slate-50 dark:hover:bg-slate-900/30'
            }`}
          >
            <input 
              type="file" 
              ref={fileInputRef}
              onChange={handleFileChange}
              className="hidden"
              accept=".pdf,.docx,.doc,.xlsx,.xls,.png,.jpg,.jpeg"
            />
            {uploadedFile ? (
              <div className="flex flex-col items-center justify-center space-y-2">
                <div className="p-3 bg-emerald-100 dark:bg-emerald-900/20 text-emerald-600 dark:text-emerald-400 rounded-2xl">
                  <File size={32} />
                </div>
                <p className="text-sm font-bold text-slate-800 dark:text-slate-200">{uploadedFile.name}</p>
                <p className="text-xs text-slate-500">Kích thước phát hiện: <strong className="text-emerald-500">{uploadedFile.size}</strong></p>
                <div className="pt-2">
                  <span className="text-[10px] px-2.5 py-1 bg-emerald-50 dark:bg-emerald-950 text-emerald-600 dark:text-emerald-400 rounded-full font-bold uppercase tracking-wider">
                    Đã chọn để lưu trữ
                  </span>
                </div>
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center space-y-3">
                <div className="p-4 bg-slate-100 dark:bg-slate-900 text-slate-400 dark:text-slate-500 rounded-full">
                  <Upload size={28} className="animate-bounce" />
                </div>
                <div>
                  <p className="text-sm font-bold text-slate-800 dark:text-slate-300">
                    Kéo thả tệp tin vào đây hoặc <span className="text-[#0097A7] hover:underline">Hãy chọn từ máy tính</span>
                  </p>
                  <p className="text-xs text-slate-400 dark:text-slate-500 mt-1 max-w-sm mx-auto">
                    Hỗ trợ các định dạng PDF, Excel, Word, hoặc file Ảnh kỹ thuật số tối đa lên tới 500MB
                  </p>
                </div>
              </div>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            
            {/* Tên tài liệu */}
            <div className="md:col-span-2">
              <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-2">Tên tài liệu *</label>
              <input 
                type="text" 
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Ví dụ: Hop_Dong_Ủy_Thác_Marcus_V3"
                className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-transparent text-slate-800 dark:text-white focus:outline-none focus:border-[#0097A7] text-sm"
              />
            </div>

            {/* Loại tài liệu */}
            <div>
              <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-2">Loại phân nhóm *</label>
              <select 
                value={type}
                onChange={(e) => setType(e.target.value as any)}
                className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-800 dark:text-white focus:outline-none focus:border-[#0097A7] text-sm"
              >
                <option value="Hợp đồng">Hợp đồng (Contract)</option>
                <option value="Chứng từ">Chứng từ tài chính (Voucher)</option>
                <option value="Báo cáo">Báo cáo định kỳ / Lưu trữ</option>
              </select>
            </div>

            {/* Loại tài liệu chi tiết */}
            <div>
              <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-2">Phân loại chi tiết</label>
              <input 
                type="text" 
                value={subtype}
                onChange={(e) => setSubtype(e.target.value)}
                placeholder={type === 'Hợp đồng' ? 'Ví dụ: Ủy thác, Lao động' : type === 'Chứng từ' ? 'Ví dụ: Hóa đơn đỏ, Sao kê' : 'Ví dụ: Báo cáo quý'}
                className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-transparent text-slate-800 dark:text-white focus:outline-none focus:border-[#0097A7] text-sm"
              />
            </div>

            {/* Form conditionally rendered segments based on Type */}
            {type === 'Hợp đồng' && (
              <div>
                <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-2">Trạng thái pháp lý</label>
                <select 
                  value={status}
                  onChange={(e) => setStatus(e.target.value as any)}
                  className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-800 dark:text-white focus:outline-none focus:border-[#0097A7] text-sm"
                >
                  <option value="Còn hiệu lực">Còn hiệu lực</option>
                  <option value="Hết hạn">Hết hạn</option>
                  <option value="Đã ký">Đã ký</option>
                  <option value="Chờ ký">Chờ ký</option>
                </select>
              </div>
            )}

            {type === 'Chứng từ' && (
              <div>
                <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-2">Số tiền giao dịch (nếu có)</label>
                <input 
                  type="number" 
                  value={amount || ''}
                  onChange={(e) => setAmount(e.target.value ? Number(e.target.value) : undefined)}
                  placeholder="Ví dụ: 15000000"
                  className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-transparent text-slate-800 dark:text-white focus:outline-none focus:border-[#0097A7] text-sm"
                />
              </div>
            )}

            {type === 'Báo cáo' && (
              <div>
                <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-2">Tính chất báo cáo</label>
                <select 
                  value={reportType}
                  onChange={(e) => setReportType(e.target.value as any)}
                  className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-800 dark:text-white focus:outline-none focus:border-[#0097A7] text-sm"
                >
                  <option value="Định kỳ">Định kỳ</option>
                  <option value="Chuyên sâu">Chuyên sâu</option>
                  <option value="Đối soát">Đối soát</option>
                  <option value="Thường niên">Thường niên</option>
                </select>
              </div>
            )}

            {/* Đối tượng liên quan */}
            <div>
              <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-2">Liên thuộc đối tượng (Tài sản/Khách hàng) *</label>
              <input 
                type="text" 
                required
                value={relatedTo}
                onChange={(e) => setRelatedTo(e.target.value)}
                placeholder="Ví dụ: Bất động sản Châu Âu, Khách hàng Nguyễn Văn A"
                className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-transparent text-slate-800 dark:text-white focus:outline-none focus:border-[#0097A7] text-sm"
              />
            </div>

            {/* Mô tả */}
            <div className="md:col-span-2">
              <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-2">Mô tả tóm tắt nội dung</label>
              <textarea 
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Ghi chú nhanh mục đích, phòng ban liên quan hoặc điều khoản đặc biệt..."
                rows={2}
                className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-transparent text-slate-800 dark:text-white focus:outline-none focus:border-[#0097A7] text-sm pointer-events-auto"
              />
            </div>

          </div>

          <div className="p-3 bg-[#0097A7]/5 border border-[#0097A7]/20 rounded-xl flex items-start gap-3 text-[#0097A7]">
            <AlertCircle size={16} className="shrink-0 mt-0.5" />
            <span className="text-[11px] font-medium leading-relaxed">
              Bạn đang lưu trữ trên hệ thống điện toán cô lập. Tài liệu sẽ được số hóa, mã hóa đầu-cuối và chỉ những Chuyên viên được phân quyền KYC mới có thể truy cập nội dung.
            </span>
          </div>

          {/* Action buttons */}
          <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-200 dark:border-slate-800">
            <button
              type="button"
              onClick={onClose}
              className="px-5 py-2.5 rounded-lg border border-slate-200 dark:border-slate-800 text-slate-500 hover:bg-slate-50 dark:hover:bg-slate-900 text-xs font-bold uppercase tracking-wider transition-colors"
            >
              Hủy bỏ
            </button>
            <button
              type="submit"
              className="px-6 py-2.5 rounded-lg bg-[#0097A7] hover:bg-[#00838F] text-white text-xs font-bold uppercase tracking-wider transition-colors flex items-center gap-2 shadow-md cursor-pointer"
            >
              <Upload size={14} />
              Bắt đầu mã hóa & lưu trữ
            </button>
          </div>

        </form>
      </motion.div>
    </motion.div>
    )}
  </AnimatePresence>
  );
};
