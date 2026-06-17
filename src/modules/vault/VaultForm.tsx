import React, { useState, useRef } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { DataForm } from '../../components/common/DataForm';
import { UploadCloud, FileText, CheckCircle2, AlertCircle, Trash2 } from 'lucide-react';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';

const vaultSchema = z.object({
  name: z.string().min(1, 'Tên tài liệu không được để trống'),
  type: z.enum(['Hợp đồng', 'Chứng từ', 'Báo cáo']),
  relatedTo: z.string().min(1, 'Thực thể liên quan không được để trống'),
  description: z.string().default(''),
  size: z.string().default('1.5 MB'),
});

type VaultFormData = z.infer<typeof vaultSchema>;

interface VaultFormProps {
  onClose: () => void;
  onSuccess: () => void;
  initialData?: any;
}

export function VaultForm({ onClose, onSuccess, initialData }: VaultFormProps) {
  const { user } = useAuth();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [uploadedFile, setUploadedFile] = useState<{ name: string; size: string } | null>(null);

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<any>({
    resolver: zodResolver(vaultSchema),
    defaultValues: initialData ? {
      name: initialData.name,
      type: initialData.type,
      relatedTo: initialData.relatedTo,
      description: initialData.description || '',
      size: initialData.size || '1.5 MB',
    } : {
      type: 'Hợp đồng',
      relatedTo: 'Gia tộc Lê',
      description: '',
      size: '1.5 MB',
      name: '',
    },
  });

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      const file = e.dataTransfer.files[0];
      registerUploadedFile(file);
    }
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      const file = e.target.files[0];
      registerUploadedFile(file);
    }
  };

  const registerUploadedFile = (file: File) => {
    const sizeInMB = (file.size / (1024 * 1024)).toFixed(1) + ' MB';
    setUploadedFile({ name: file.name, size: sizeInMB });
    setValue('name', file.name);
    setValue('size', sizeInMB);
  };

  const removeUploadedFile = () => {
    setUploadedFile(null);
    setValue('name', '');
  };

  const onSubmitForm = async (data: VaultFormData) => {
    try {
      // Simulate/perform file persistence or metadata POST
      await api.post('/vault', {
        ...data,
        requesterId: user?.id,
        status: data.type === 'Hợp đồng' ? 'Còn hiệu lực' : undefined,
      });
      onSuccess();
      onClose();
    } catch (err) {
      console.error('Submit vault record error:', err);
      alert('Đã xảy ra lỗi khi upload tài liệu.');
    }
  };

  return (
    <DataForm
      title="Tài liệu Lưu trữ"
      isEdit={!!initialData}
      isSubmitting={isSubmitting}
      onSubmit={handleSubmit(onSubmitForm)}
      onClose={onClose}
    >
      <div className="space-y-4">
        {/* DRAG AND DROP ZONE */}
        {!initialData && (
          <div className="space-y-1">
            <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300">Tệp tài liệu đính kèm <span className="text-red-500">*</span></label>
            {uploadedFile ? (
              <div className="flex items-center justify-between p-3 bg-teal-500/5 border border-teal-500/20 rounded-xl">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-teal-500/10 text-teal-600 dark:text-teal-400 rounded-lg">
                    <FileText size={16} />
                  </div>
                  <div className="text-left">
                    <p className="text-xs font-semibold text-slate-800 dark:text-slate-200 line-clamp-1">{uploadedFile.name}</p>
                    <p className="text-[10px] text-slate-400 font-mono mt-0.5">{uploadedFile.size}</p>
                  </div>
                </div>
                <button 
                  type="button" 
                  onClick={removeUploadedFile}
                  className="p-1.5 rounded-lg hover:bg-rose-500/10 text-slate-400 hover:text-rose-500 transition-colors"
                >
                  <Trash2 size={14} />
                </button>
              </div>
            ) : (
              <div 
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                onDrop={handleDrop}
                onClick={() => fileInputRef.current?.click()}
                className={`border-2 border-dashed rounded-2xl p-6 text-center cursor-pointer transition-all ${
                  isDragging 
                    ? 'border-teal-500 bg-teal-500/5' 
                    : 'border-slate-200 dark:border-slate-800 hover:border-teal-500/50 hover:bg-slate-50 dark:hover:bg-slate-900/40'
                }`}
              >
                <input 
                  type="file" 
                  ref={fileInputRef}
                  onChange={handleFileSelect}
                  className="hidden" 
                  accept=".pdf,.doc,.docx,.xls,.xlsx,.png,.jpg"
                />
                <UploadCloud size={30} className="mx-auto text-slate-400 mb-2" />
                <p className="text-xs font-semibold text-slate-700 dark:text-slate-300">Kéo thả tệp tin hoặc Click để duyệt tệp</p>
                <p className="text-[10px] text-slate-400 mt-1 font-sans">Hỗ trợ PDF, DOCX, XLSX, PNG dung lượng đến 25MB</p>
              </div>
            )}
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Tên tài liệu */}
          <div className="space-y-1">
            <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300">Tên hiển thị tài liệu <span className="text-red-500">*</span></label>
            <input 
              type="text" 
              {...register('name')} 
              className="w-full px-3 py-2 text-sm bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800/80 rounded-xl focus:outline-none focus:ring-2 focus:ring-teal-500/20" 
              placeholder="VD: Thỏa biên ghi nhớ đầu tư v2"
            />
            {errors.name && <p className="text-xs text-rose-500 mt-1">{errors.name.message}</p>}
          </div>

          {/* Loại tài liệu */}
          <div className="space-y-1">
            <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300">Hạng mục tài liệu <span className="text-red-500">*</span></label>
            <select 
              {...register('type')} 
              className="w-full px-3 py-2 text-sm bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800/80 rounded-xl focus:outline-none focus:ring-2 focus:ring-teal-500/20 cursor-pointer"
            >
              <option value="Hợp đồng">Hợp đồng pháp lý (Agreement)</option>
              <option value="Chứng từ">Chứng từ & Hóa đơn phát sinh</option>
              <option value="Báo cáo">Báo cáo kiểm toán & Thẩm định</option>
            </select>
            {errors.type && <p className="text-xs text-rose-500 mt-1">{errors.type.message}</p>}
          </div>

          {/* Thực thể liên đới */}
          <div className="space-y-1">
            <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300">Thực thể liên quan <span className="text-red-500">*</span></label>
            <input 
              type="text" 
              {...register('relatedTo')} 
              className="w-full px-3 py-2 text-sm bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800/80 rounded-xl focus:outline-none focus:ring-2 focus:ring-teal-500/20" 
              placeholder="VD: Gia tộc Lê, TS Golden River"
            />
            {errors.relatedTo && <p className="text-xs text-rose-500 mt-1">{errors.relatedTo.message}</p>}
          </div>

          {/* Quy mô tệp */}
          <div className="space-y-1">
            <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300">Khối lượng dung lượng</label>
            <input 
              type="text" 
              disabled
              {...register('size')} 
              className="w-full px-3 py-2 text-sm bg-slate-100 dark:bg-slate-900 text-slate-500 border border-slate-200 dark:border-slate-800/80 rounded-xl focus:outline-none cursor-not-allowed" 
            />
          </div>

          {/* Ghi chú tóm lược */}
          <div className="space-y-1 md:col-span-2">
            <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300">Tóm tắt mô tả nội dung tài liệu</label>
            <textarea 
              rows={2} 
              {...register('description')} 
              className="w-full px-3 py-2 text-sm bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800/80 rounded-xl focus:outline-none focus:ring-2 focus:ring-teal-500/20 resize-none" 
              placeholder="Nội dung tóm tắt để tìm kiếm chính xác..."
            />
          </div>
        </div>
      </div>
    </DataForm>
  );
}
