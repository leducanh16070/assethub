import React from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { DataForm } from '../../components/common/DataForm';

const obligationSchema = z.object({
  category: z.string().min(1, 'Hạng mục nghĩa vụ không được để trống'),
  entity: z.string().min(1, 'Pháp nhân liên lụy không được để trống'),
  dueDate: z.string().min(1, 'Ngày đáo hạn không được để trống'),
  valueVND: z.coerce.number().positive('Giá trị nghĩa vụ phải lớn hơn 0'),
  status: z.enum(['ACTIVE', 'NEAR_TERM', 'STANDBY']),
  covenantStatus: z.enum(['good', 'warning', 'critical']),
  covenantLabel: z.string().default('Tuân thủ tốt'),
});

type ObligationFormData = z.infer<typeof obligationSchema>;

interface ObligationFormProps {
  onClose: () => void;
  onSuccess: (data: any) => void;
  initialData?: any;
}

export function ObligationForm({ onClose, onSuccess, initialData }: ObligationFormProps) {
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<any>({
    resolver: zodResolver(obligationSchema),
    defaultValues: initialData ? {
      category: initialData.category,
      entity: initialData.entity,
      dueDate: initialData.dueDate,
      valueVND: initialData.valueVND,
      status: initialData.status,
      covenantStatus: initialData.covenantStatus,
      covenantLabel: initialData.covenantLabel,
    } : {
      status: 'ACTIVE',
      covenantStatus: 'good',
      covenantLabel: 'Tuân thủ tốt',
      category: '',
      entity: '',
      dueDate: new Date().toISOString().split('T')[0],
      valueVND: 0,
    },
  });

  const onSubmitForm = (data: ObligationFormData) => {
    // Format date from YYYY-MM-DD back to DD/MM/YYYY for consistent display if needed
    let formattedDate = data.dueDate;
    if (data.dueDate.includes('-')) {
      const parts = data.dueDate.split('-');
      formattedDate = `${parts[2]}/${parts[1]}/${parts[0]}`;
    }

    onSuccess({
      id: initialData?.id || 'OB-' + Math.floor(Math.random() * 9000 + 1000),
      ...data,
      dueDate: formattedDate,
    });
    onClose();
  };

  return (
    <DataForm
      title="Nghĩa vụ Tài chính"
      isEdit={!!initialData}
      isSubmitting={isSubmitting}
      onSubmit={handleSubmit(onSubmitForm)}
      onClose={onClose}
    >
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Category */}
        <div className="space-y-1">
          <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 font-sans">Hạng mục nghĩa vụ tài chế <span className="text-red-500">*</span></label>
          <input 
            type="text" 
            {...register('category')} 
            className="w-full px-3 py-2 text-sm bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800/80 rounded-xl focus:outline-none focus:ring-2 focus:ring-teal-500/20" 
            placeholder="VD: Trái phiếu Corporate, Bảo lãnh dự án"
          />
          {errors.category && <p className="text-xs text-rose-500 mt-1">{errors.category.message}</p>}
        </div>

        {/* Entity */}
        <div className="space-y-1">
          <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300">Pháp nhân liên quan đới <span className="text-red-500">*</span></label>
          <input 
            type="text" 
            {...register('entity')} 
            className="w-full px-3 py-2 text-sm bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800/80 rounded-xl focus:outline-none focus:ring-2 focus:ring-teal-500/20" 
            placeholder="VD: Global Dev Corp, Gia tộc Lê"
          />
          {errors.entity && <p className="text-xs text-rose-500 mt-1">{errors.entity.message}</p>}
        </div>

        {/* Value VND */}
        <div className="space-y-1">
          <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300">Giá trị nghĩa vụ (VND) <span className="text-red-500">*</span></label>
          <input 
            type="number" 
            {...register('valueVND', { valueAsNumber: true })} 
            className="w-full px-3 py-2 text-sm bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800/80 rounded-xl focus:outline-none focus:ring-2 focus:ring-teal-500/20" 
            placeholder="VD: 5000000000"
          />
          {errors.valueVND && <p className="text-xs text-rose-500 mt-1">{errors.valueVND.message}</p>}
        </div>

        {/* Status */}
        <div className="space-y-1">
          <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300">Trạng thái đáo hạn</label>
          <select 
            {...register('status')} 
            className="w-full px-3 py-2 text-sm bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800/80 rounded-xl focus:outline-none focus:ring-2 focus:ring-teal-500/20 cursor-pointer"
          >
            <option value="ACTIVE">Đăng bộ Hoạt động (ACTIVE)</option>
            <option value="NEAR_TERM">Sắp sửa Đáo hạn (NEAR_TERM)</option>
            <option value="STANDBY">Trạng thái Dự phòng (STANDBY)</option>
          </select>
        </div>

        {/* Due Date */}
        <div className="space-y-1">
          <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300">Ngày đáo hạn nghĩa vụ <span className="text-red-500">*</span></label>
          <input 
            type="date" 
            {...register('dueDate')} 
            className="w-full px-3 py-2 text-sm bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800/80 rounded-xl focus:outline-none focus:ring-2 focus:ring-teal-500/20" 
          />
          {errors.dueDate && <p className="text-xs text-rose-500 mt-1">{errors.dueDate.message}</p>}
        </div>

        {/* Covenant Status */}
        <div className="space-y-1">
          <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 font-sans">Đánh giá tuân thủ cam Cam kết</label>
          <select 
            {...register('covenantStatus')} 
            className="w-full px-3 py-2 text-sm bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800/80 rounded-xl focus:outline-none focus:ring-2 focus:ring-teal-500/20 cursor-pointer"
          >
            <option value="good">Tuân thủ Tốt (Good)</option>
            <option value="warning">Nguy cơ Cảnh báo (Warning)</option>
            <option value="critical">Vi phạm Nghiêm Trọng (Critical)</option>
          </select>
        </div>

        {/* Covenant Label */}
        <div className="space-y-1 md:col-span-2">
          <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 font-sans">Nhãn tóm tắt tuân thủ</label>
          <input 
            type="text" 
            {...register('covenantLabel')} 
            className="w-full px-3 py-2 text-sm bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800/80 rounded-xl focus:outline-none focus:ring-2 focus:ring-teal-500/20" 
            placeholder="VD: Tuân thủ tốt, Vi phạm ngưỡng an toàn nợ"
          />
        </div>
      </div>
    </DataForm>
  );
}
