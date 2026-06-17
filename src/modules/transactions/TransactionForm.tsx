import React, { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { DataForm } from '../../components/common/DataForm';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';

const transactionSchema = z.object({
  type: z.enum(['expense', 'revenue']),
  projectOrAsset: z.string().min(1, 'Dự án hoặc tài sản liên quan không được để trống'),
  amount: z.coerce.number().positive('Số tiền phải lớn hơn 0'),
  executor: z.string().min(1, 'Người thực hiện không được để trống'),
  notes: z.string().default(''),
  category: z.string().default('Vận hành'),
  paymentMethod: z.string().default('Chuyển khoản'),
  date: z.string().default(new Date().toISOString().split('T')[0]),
});

type TransactionFormData = z.infer<typeof transactionSchema>;

interface TransactionFormProps {
  onClose: () => void;
  onSuccess: () => void;
  type?: 'expense' | 'revenue';
  initialData?: any;
}

export function TransactionForm({ onClose, onSuccess, type = 'expense', initialData }: TransactionFormProps) {
  const { user } = useAuth();
  const [projectsList, setProjectsList] = useState<any[]>([]);

  useEffect(() => {
    // Attempt to load list of assets to populate Project / Asset options
    api.get('/assets')
      .then(res => {
        if (Array.isArray(res.data)) {
          setProjectsList(res.data);
        } else if (res.data && Array.isArray(res.data.data)) {
          setProjectsList(res.data.data);
        }
      })
      .catch(err => {
        console.error('Error fetching assets for project dropdown:', err);
      });
  }, []);

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<any>({
    resolver: zodResolver(transactionSchema),
    defaultValues: initialData ? {
      type: initialData.type,
      projectOrAsset: initialData.projectOrAsset,
      amount: initialData.amount,
      executor: initialData.executor || user?.name || 'Hệ thống',
      notes: initialData.notes || '',
      category: initialData.category || 'Vận hành',
      paymentMethod: initialData.paymentMethod || 'Chuyển khoản',
      date: initialData.date || new Date().toISOString().split('T')[0],
    } : {
      type,
      projectOrAsset: '',
      amount: 0,
      executor: user?.name || 'Nguyễn Văn A',
      notes: '',
      category: type === 'expense' ? 'Vận hành' : 'Cho thuê',
      paymentMethod: 'Chuyển khoản',
      date: new Date().toISOString().split('T')[0],
    },
  });

  const selectedType = watch('type');

  const onSubmitForm = async (data: TransactionFormData) => {
    try {
      if (initialData) {
        await api.put(`/transactions/${initialData.id}`, { ...data, requesterId: user?.id });
      } else {
        await api.post('/transactions', { ...data, requesterId: user?.id });
      }
      onSuccess();
      onClose();
    } catch (err) {
      console.error('Submit transaction error:', err);
      alert('Đã xảy ra lỗi khi lưu thông tin giao dịch.');
    }
  };

  return (
    <DataForm
      title={selectedType === 'expense' ? 'Biểu Chi phí' : 'Biểu Doanh thu'}
      isEdit={!!initialData}
      isSubmitting={isSubmitting}
      onSubmit={handleSubmit(onSubmitForm)}
      onClose={onClose}
    >
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Loại Giao Dịch */}
        <div className="space-y-1">
          <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300">Phân Phân loại giao dịch <span className="text-red-500">*</span></label>
          <select 
            {...register('type')} 
            className="w-full px-3 py-2 text-sm bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800/80 rounded-xl focus:outline-none focus:ring-2 focus:ring-teal-500/20 cursor-pointer"
          >
            <option value="expense">Khoản Chi phí (Expense)</option>
            <option value="revenue">Khoản Doanh thu (Revenue)</option>
          </select>
          {errors.type && <p className="text-xs text-rose-500 mt-1">{errors.type.message}</p>}
        </div>

        {/* Người thực hiện / Ủy viên */}
        <div className="space-y-1">
          <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300">Người thực hiện / Ủy viên ký <span className="text-red-500">*</span></label>
          <input 
            type="text" 
            {...register('executor')} 
            className="w-full px-3 py-2 text-sm bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800/80 rounded-xl focus:outline-none focus:ring-2 focus:ring-teal-500/20" 
            placeholder="VD: Nguyễn Văn A"
          />
          {errors.executor && <p className="text-xs text-rose-500 mt-1">{errors.executor.message}</p>}
        </div>

        {/* Dự án / Tài sản liên quan */}
        <div className="space-y-1">
          <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 font-sans">Dự án hoặc Tài sản liên đới <span className="text-red-500">*</span></label>
          <select 
            {...register('projectOrAsset')} 
            className="w-full px-3 py-2 text-sm bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800/80 rounded-xl focus:outline-none focus:ring-2 focus:ring-teal-500/20 cursor-pointer"
          >
            <option value="">-- Chọn dự án / tài sản --</option>
            {projectsList.map((pr: any) => (
              <option key={pr.id} value={pr.name}>{pr.name}</option>
            ))}
            <option value="Dự án Ngoại biên General">Danh mục đầu tư ngoại biên (Chung)</option>
            <option value="Vận hành Tổng bộ">Ban quản trị dòng tiền gia tộc</option>
          </select>
          {errors.projectOrAsset && <p className="text-xs text-rose-500 mt-1">{errors.projectOrAsset.message}</p>}
        </div>

        {/* Số tiền định lượng */}
        <div className="space-y-1">
          <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 font-sans">Giá trị giao dịch (VND) <span className="text-red-500">*</span></label>
          <input 
            type="number" 
            {...register('amount', { valueAsNumber: true })} 
            className="w-full px-3 py-2 text-sm bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800/80 rounded-xl focus:outline-none focus:ring-2 focus:ring-teal-500/20" 
            placeholder="VD: 50000000"
          />
          {errors.amount && <p className="text-xs text-rose-500 mt-1">{errors.amount.message}</p>}
        </div>

        {/* Hạng mục con */}
        <div className="space-y-1">
          <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300">Phân Phân loại chi tiết</label>
          <select 
            {...register('category')} 
            className="w-full px-3 py-2 text-sm bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800/80 rounded-xl focus:outline-none focus:ring-2 focus:ring-teal-500/20 cursor-pointer"
          >
            {selectedType === 'expense' ? (
              <>
                <option value="Vận hành">Chi phí Vận hành</option>
                <option value="Hoa hồng">Chi trả Hoa hồng</option>
                <option value="Marketing">Chi Marketing & PR</option>
                <option value="Thuế khóa">Nghĩa vụ Thuế</option>
                <option value="Khác">Phát sinh Khác</option>
              </>
            ) : (
              <>
                <option value="Cho thuê">Lợi tức Cho thuê</option>
                <option value="Cổ tức">Cổ tức / Lợi nhuận gộp</option>
                <option value="Phí dịch vụ">Phí dịch vụ quản lý</option>
                <option value="Thanh lý">Thanh khoản tài sản</option>
                <option value="Khác">Doanh thu Khác</option>
              </>
            )}
          </select>
        </div>

        {/* Phương thức thanh toán */}
        <div className="space-y-1">
          <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300">Phương thức chuyển khoản</label>
          <select 
            {...register('paymentMethod')} 
            className="w-full px-3 py-2 text-sm bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800/80 rounded-xl focus:outline-none focus:ring-2 focus:ring-teal-500/20 cursor-pointer"
          >
            <option value="Chuyển khoản">Chuyển khoản Ngân hàng (Bank-Transfer)</option>
            <option value="Tiền mặt">Tiền mặt (Cash-to-Cash)</option>
            <option value="Thẻ tín dụng">Thẻ tín dụng Gia tộc (Corporate Card)</option>
          </select>
        </div>

        {/* Ghi chú */}
        <div className="space-y-1 md:col-span-2">
          <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300">Ghi chú chi tiết & Hành trình chứng từ</label>
          <textarea 
            rows={2}
            {...register('notes')} 
            className="w-full px-3 py-2 text-sm bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800/80 rounded-xl focus:outline-none focus:ring-2 focus:ring-teal-500/20 resize-none" 
            placeholder="Mô tả tóm tắt sự kiện phát sinh chứng từ..."
          />
        </div>
      </div>
    </DataForm>
  );
}
