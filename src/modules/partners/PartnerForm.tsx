import React from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { DataForm } from '../../components/common/DataForm';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';

const partnerSchema = z.object({
  name: z.string().min(1, 'Tên đối tác không được để trống'),
  type: z.enum(['Tài chính', 'Công nghệ', 'Pháp lý']),
  taxCode: z.string()
    .refine((val) => !val || /^\d{10}$|^\d{13}$|^\d{10}-\d{3}$/.test(val), {
      message: 'Mã số thuế không hợp lệ (phải gồm 10 hoặc 13 chữ số, hoặc định dạng 10số-3số)',
    })
    .optional()
    .nullable()
    .or(z.literal('')),
  email: z.string().email('Email không hợp lệ').min(1, 'Email không được để trống'),
  phone: z.string().optional().or(z.literal('')),
  website: z.string().url('Website không hợp lệ (cần điền đầy đủ http/https)').optional().or(z.literal('')),
  description: z.string().optional().default(''),
  project: z.string().optional().default(''),
  status: z.enum(['Đang hoạt động', 'Đang đánh giá', 'Đang tạm dừng']).default('Đang hoạt động'),
});

type PartnerFormData = z.infer<typeof partnerSchema>;

interface PartnerFormProps {
  onClose: () => void;
  onSuccess: () => void;
  initialData?: any;
}

export function PartnerForm({ onClose, onSuccess, initialData }: PartnerFormProps) {
  const { user } = useAuth();

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<any>({
    resolver: zodResolver(partnerSchema),
    defaultValues: initialData ? {
      name: initialData.name,
      type: initialData.type,
      taxCode: initialData.taxCode || initialData.tax_code || '',
      email: initialData.email,
      phone: initialData.phone || '',
      website: initialData.website || '',
      description: initialData.description || '',
      project: initialData.project || '',
      status: initialData.status,
    } : {
      type: 'Tài chính',
      status: 'Đang hoạt động',
      description: '',
      project: '',
      phone: '',
      website: '',
      name: '',
      email: '',
      taxCode: '',
    },
  });

  const onSubmitForm = async (data: PartnerFormData) => {
    if (!user) return;
    try {
      if (initialData) {
        await api.put(`/partners/${initialData.id}`, {
          ...data,
          requesterId: user.id,
        });
      } else {
        await api.post('/partners', {
          ...data,
          requesterId: user.id,
        });
      }
      onSuccess();
      onClose();
    } catch (err) {
      console.error('Submit partner error:', err);
      alert('Đã xảy ra lỗi khi lưu thông tin đối tác.');
    }
  };

  return (
    <DataForm
      title="Khối đối tác liên minh"
      isEdit={!!initialData}
      isSubmitting={isSubmitting}
      onSubmit={handleSubmit(onSubmitForm)}
      onClose={onClose}
    >
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Tên đối tác */}
        <div className="space-y-1">
          <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300">Tên tổ chức / Đối tác <span className="text-red-500">*</span></label>
          <input 
            type="text" 
            {...register('name')} 
            className="w-full px-3 py-2 text-sm bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800/80 rounded-xl focus:outline-none focus:ring-2 focus:ring-teal-500/20" 
            placeholder="VD: Swiss Investment Fund"
          />
          {errors.name && <p className="text-xs text-rose-500 mt-1">{errors.name.message}</p>}
        </div>

        {/* Mã số thuế */}
        <div className="space-y-1">
          <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300">Mã số thuế (Tax Code)</label>
          <input 
            type="text" 
            {...register('taxCode')} 
            className="w-full px-3 py-2 text-sm bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800/80 rounded-xl focus:outline-none focus:ring-2 focus:ring-teal-500/20" 
            placeholder="VD: 0100123456"
          />
          {errors.taxCode && <p className="text-xs text-rose-500 mt-1">{errors.taxCode.message as string}</p>}
        </div>

        {/* Lĩnh vực hoạt động */}
        <div className="space-y-1">
          <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300">Lĩnh vực hợp tác <span className="text-red-500">*</span></label>
          <select 
            {...register('type')} 
            className="w-full px-3 py-2 text-sm bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800/80 rounded-xl focus:outline-none focus:ring-2 focus:ring-teal-500/20 cursor-pointer"
          >
            <option value="Tài chính">Tài chính Quốc tế</option>
            <option value="Công nghệ">Công nghệ Blockchain</option>
            <option value="Pháp lý">Tư vấn Pháp lý & Tuân thủ</option>
          </select>
          {errors.type && <p className="text-xs text-rose-500 mt-1">{errors.type.message}</p>}
        </div>

        {/* Email */}
        <div className="space-y-1">
          <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300">Email liên lạc <span className="text-red-500">*</span></label>
          <input 
            type="email" 
            {...register('email')} 
            className="w-full px-3 py-2 text-sm bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800/80 rounded-xl focus:outline-none focus:ring-2 focus:ring-teal-500/20" 
            placeholder="VD: contact@swissinvestment.com"
          />
          {errors.email && <p className="text-xs text-rose-500 mt-1">{errors.email.message}</p>}
        </div>

        {/* Số điện thoại */}
        <div className="space-y-1">
          <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300">Số điện thoại</label>
          <input 
            type="text" 
            {...register('phone')} 
            className="w-full px-3 py-2 text-sm bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800/80 rounded-xl focus:outline-none focus:ring-2 focus:ring-teal-500/20" 
            placeholder="VD: +41 22 123 4567"
          />
        </div>

        {/* Website */}
        <div className="space-y-1">
          <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300">Website</label>
          <input 
            type="text" 
            {...register('website')} 
            className="w-full px-3 py-2 text-sm bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800/80 rounded-xl focus:outline-none focus:ring-2 focus:ring-teal-500/20" 
            placeholder="VD: https://swissinvestment.com"
          />
          {errors.website && <p className="text-xs text-rose-500 mt-1">{errors.website.message}</p>}
        </div>

        {/* Trạng thái */}
        <div className="space-y-1">
          <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300">Trạng thái quan hệ</label>
          <select 
            {...register('status')} 
            className="w-full px-3 py-2 text-sm bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800/80 rounded-xl focus:outline-none focus:ring-2 focus:ring-teal-500/20 cursor-pointer"
          >
            <option value="Đang hoạt động">Đang hoạt động (Active)</option>
            <option value="Đang đánh giá">Đang đánh giá (Evaluating)</option>
            <option value="Đang tạm dừng">Đang tạm dừng (Suspended)</option>
          </select>
        </div>

        {/* Dự án liên kết */}
        <div className="space-y-1 md:col-span-2">
          <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300">Giao ước hợp tác / Dự án liên kết</label>
          <input 
            type="text" 
            {...register('project')} 
            className="w-full px-3 py-2 text-sm bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800/80 rounded-xl focus:outline-none focus:ring-2 focus:ring-teal-500/20" 
            placeholder="VD: Quản trị cấu trúc nợ quốc tế"
          />
        </div>

        {/* Mô tả giải pháp */}
        <div className="space-y-1 md:col-span-2">
          <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300">Mô tả định vị / Giới hạn quyền lợi</label>
          <textarea 
            rows={2} 
            {...register('description')} 
            className="w-full px-3 py-2 text-sm bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800/80 rounded-xl focus:outline-none focus:ring-2 focus:ring-teal-500/20 resize-none" 
            placeholder="Giới hạn trao đổi thông tin pháp lý ban đầu..."
          />
        </div>
      </div>
    </DataForm>
  );
}
