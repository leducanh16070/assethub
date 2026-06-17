import React from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { DataForm } from '../../components/common/DataForm';

const covenantSchema = z.object({
  metric: z.string().min(1, 'Chỉ số / Điều khoản không được để trống'),
  requirement: z.string().min(1, 'Ngưỡng yêu cầu không được để trống'),
  status: z.enum(['compliant', 'warning', 'critical']),
  lastChecked: z.string().min(1, 'Ngày kiểm tra cuối không được để trống'),
});

type CovenantFormData = z.infer<typeof covenantSchema>;

interface CovenantFormProps {
  onClose: () => void;
  onSuccess: (data: any) => void;
  initialData?: any;
}

export function CovenantForm({ onClose, onSuccess, initialData }: CovenantFormProps) {
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<CovenantFormData>({
    resolver: zodResolver(covenantSchema),
    defaultValues: initialData ? {
      metric: initialData.metric,
      requirement: initialData.requirement,
      status: initialData.status,
      lastChecked: initialData.lastChecked,
    } : {
      status: 'compliant',
      lastChecked: new Date().toISOString().split('T')[0],
      metric: '',
      requirement: '',
    },
  });

  const onSubmitForm = (data: CovenantFormData) => {
    // Return the new covenant object to the parent to append to local state
    onSuccess({
      id: initialData?.id || 'COV-' + Math.floor(Math.random() * 9000 + 1000),
      ...data,
    });
    onClose();
  };

  return (
    <DataForm
      title="Điều khoản cam kết (Covenant)"
      isEdit={!!initialData}
      isSubmitting={isSubmitting}
      onSubmit={handleSubmit(onSubmitForm)}
      onClose={onClose}
    >
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Metric */}
        <div className="space-y-1">
          <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300">Tên Chỉ số / Thỏa ước cam kết <span className="text-red-500">*</span></label>
          <input 
            type="text" 
            {...register('metric')} 
            className="w-full px-3 py-2 text-sm bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800/80 rounded-xl focus:outline-none focus:ring-2 focus:ring-teal-500/20" 
            placeholder="VD: Tổng Nợ / Vốn tự sở hữu (D/E)"
          />
          {errors.metric && <p className="text-xs text-rose-500 mt-1">{errors.metric.message}</p>}
        </div>

        {/* Ngưỡng yêu cầu */}
        <div className="space-y-1">
          <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300">Ngưỡng yêu cầu cam kết <span className="text-red-500">*</span></label>
          <input 
            type="text" 
            {...register('requirement')} 
            className="w-full px-3 py-2 text-sm bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800/80 rounded-xl focus:outline-none focus:ring-2 focus:ring-teal-500/20" 
            placeholder="VD: < 1.5x hoặc > 2.0x"
          />
          {errors.requirement && <p className="text-xs text-rose-500 mt-1">{errors.requirement.message}</p>}
        </div>

        {/* Trạng thái tuân thủ */}
        <div className="space-y-1">
          <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300">Trạng thái tuân thủ</label>
          <select 
            {...register('status')} 
            className="w-full px-3 py-2 text-sm bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800/80 rounded-xl focus:outline-none focus:ring-2 focus:ring-teal-500/20 cursor-pointer"
          >
            <option value="compliant">Tuân thủ Đầy Đủ (Compliant)</option>
            <option value="warning">Cần Lưu Ý / Cận Biên (Warning)</option>
            <option value="critical">Vi Phạm Nghiêm Trọng (Critical - Vi phạm)</option>
          </select>
        </div>

        {/* Ngày kiểm tra cuối */}
        <div className="space-y-1">
          <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300">Ngày kiểm tra cuối <span className="text-red-500">*</span></label>
          <input 
            type="date" 
            {...register('lastChecked')} 
            className="w-full px-3 py-2 text-sm bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800/80 rounded-xl focus:outline-none focus:ring-2 focus:ring-teal-500/20" 
          />
          {errors.lastChecked && <p className="text-xs text-rose-500 mt-1">{errors.lastChecked.message}</p>}
        </div>
      </div>
    </DataForm>
  );
}
