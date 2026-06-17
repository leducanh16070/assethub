import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { DataForm } from '../../components/common/DataForm';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { Upload, Image as ImageIcon, CheckCircle } from 'lucide-react';

const staffSchema = z.object({
  name: z.string().min(1, 'Họ và tên không được để trống'),
  email: z.string().email('Email liên hệ không hợp lệ').min(1, 'Email không được để trống'),
  phone: z.string().min(10, 'Số điện thoại tối thiểu 10 số'),
  role: z.string().min(1, 'Nhiệm vụ cụ thể không được để trống'),
  department: z.string().min(1, 'Phòng ban không được để trống'),
  roleType: z.enum(['specialist', 'manager', 'collaborator']),
  revenueTarget: z.string().min(1, 'Mục tiêu doanh thu không được để trống'),
  revenueCurrent: z.string().min(1, 'Doanh thu hiện tại không được để trống'),
});

type StaffFormData = z.infer<typeof staffSchema>;

interface StaffFormProps {
  onClose: () => void;
  onSuccess: () => void;
  initialData?: any;
}

export function StaffForm({ onClose, onSuccess, initialData }: StaffFormProps) {
  const { user } = useAuth();
  const [avatarData, setAvatarData] = useState<string | null>(initialData?.avatarUrl || null);
  const [dragging, setDragging] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<StaffFormData>({
    resolver: zodResolver(staffSchema),
    defaultValues: initialData ? {
      name: initialData.name,
      email: initialData.email,
      phone: initialData.phone,
      role: initialData.role,
      department: initialData.department,
      roleType: initialData.roleType,
      revenueTarget: initialData.revenueTarget,
      revenueCurrent: initialData.revenueCurrent,
    } : {
      roleType: 'specialist',
      revenueTarget: '50 tỷ VND',
      revenueCurrent: '0 tỷ VND',
      name: '',
      email: '',
      phone: '',
      role: '',
      department: '',
    },
  });

  const handleFile = (file: File) => {
    if (!file.type.startsWith('image/')) {
      alert('Vui lòng chỉ tải lên định dạng hình ảnh.');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      setAvatarData(reader.result as string);
    };
    reader.readAsDataURL(file);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragging(false);
    if (e.dataTransfer.files?.length > 0) {
      handleFile(e.dataTransfer.files[0]);
    }
  };

  const onSubmitForm = async (data: StaffFormData) => {
    if (!user) return;
    try {
      const payload = {
        ...data,
        avatarUrl: avatarData || undefined,
        requesterId: user.id,
      };

      if (initialData) {
        await api.put(`/staff/${initialData.id}`, payload);
      } else {
        await api.post(`/staff`, payload);
      }
      onSuccess();
      onClose();
    } catch (err) {
      console.error('Submit staff error:', err);
      alert('Đã xảy ra lỗi khi lưu thông tin nhân sự.');
    }
  };

  return (
    <DataForm
      title="Nhân sự"
      isEdit={!!initialData}
      isSubmitting={isSubmitting}
      onSubmit={handleSubmit(onSubmitForm)}
      onClose={onClose}
    >
      <div className="space-y-4">
        {/* Basic fields grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Họ tên */}
          <div className="space-y-1">
            <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300">Họ và tên <span className="text-red-500">*</span></label>
            <input 
              type="text" 
              {...register('name')} 
              className="w-full px-3 py-2 text-sm bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800/80 rounded-xl focus:outline-none focus:ring-2 focus:ring-teal-500/20" 
              placeholder="VD: Nguyễn Văn Anh"
            />
            {errors.name && <p className="text-xs text-rose-500 mt-1">{errors.name.message}</p>}
          </div>

          {/* Email */}
          <div className="space-y-1">
            <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300">Email liên hệ <span className="text-red-500">*</span></label>
            <input 
              type="email" 
              {...register('email')} 
              className="w-full px-3 py-2 text-sm bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800/80 rounded-xl focus:outline-none focus:ring-2 focus:ring-teal-500/20" 
              placeholder="VD: vananh.nguyen@assethub.vn"
            />
            {errors.email && <p className="text-xs text-rose-500 mt-1">{errors.email.message}</p>}
          </div>

          {/* Số điện thoại */}
          <div className="space-y-1">
            <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300">Số điện thoại <span className="text-red-500">*</span></label>
            <input 
              type="text" 
              {...register('phone')} 
              className="w-full px-3 py-2 text-sm bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800/80 rounded-xl focus:outline-none focus:ring-2 focus:ring-teal-500/20" 
              placeholder="VD: 0912345678"
            />
            {errors.phone && <p className="text-xs text-rose-500 mt-1">{errors.phone.message}</p>}
          </div>

          {/* Chức vụ */}
          <div className="space-y-1">
            <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300">Chức vụ cụ thể <span className="text-red-500">*</span></label>
            <input 
              type="text" 
              {...register('role')} 
              className="w-full px-3 py-2 text-sm bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800/80 rounded-xl focus:outline-none focus:ring-2 focus:ring-teal-500/20" 
              placeholder="VD: Chuyên Viên Quản Lý"
            />
            {errors.role && <p className="text-xs text-rose-500 mt-1">{errors.role.message}</p>}
          </div>

          {/* Phòng ban */}
          <div className="space-y-1">
            <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300">Phòng ban <span className="text-red-500">*</span></label>
            <input 
              type="text" 
              {...register('department')} 
              className="w-full px-3 py-2 text-sm bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800/80 rounded-xl focus:outline-none focus:ring-2 focus:ring-teal-500/20" 
              placeholder="VD: Ban Phát Triển Tài Sản"
            />
            {errors.department && <p className="text-xs text-rose-500 mt-1">{errors.department.message}</p>}
          </div>

          {/* Phân hạng chức vụ */}
          <div className="space-y-1">
            <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300">Hạng chức danh <span className="text-red-500">*</span></label>
            <select 
              {...register('roleType')} 
              className="w-full px-3 py-2 text-sm bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800/80 rounded-xl focus:outline-none focus:ring-2 focus:ring-teal-500/20 cursor-pointer"
            >
              <option value="specialist">Chuyên Viên (Specialist)</option>
              <option value="manager">Quản Lý (Manager)</option>
              <option value="collaborator">Cộng Tác Viên (Collaborator)</option>
            </select>
            {errors.roleType && <p className="text-xs text-rose-500 mt-1">{errors.roleType.message}</p>}
          </div>

          {/* Mục tiêu doanh thu */}
          <div className="space-y-1">
            <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300">Mục tiêu doanh thu <span className="text-red-500">*</span></label>
            <input 
              type="text" 
              {...register('revenueTarget')} 
              className="w-full px-3 py-2 text-sm bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800/80 rounded-xl focus:outline-none focus:ring-2 focus:ring-teal-500/20" 
              placeholder="VD: 50 tỷ VND"
            />
            {errors.revenueTarget && <p className="text-xs text-rose-500 mt-1">{errors.revenueTarget.message}</p>}
          </div>

          {/* Doanh thu hiện tại */}
          <div className="space-y-1">
            <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300">Doanh thu đạt được hiện tại <span className="text-red-500">*</span></label>
            <input 
              type="text" 
              {...register('revenueCurrent')} 
              className="w-full px-3 py-2 text-sm bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800/80 rounded-xl focus:outline-none focus:ring-2 focus:ring-teal-500/20" 
              placeholder="VD: 15 tỷ VND"
            />
            {errors.revenueCurrent && <p className="text-xs text-rose-500 mt-1">{errors.revenueCurrent.message}</p>}
          </div>
        </div>

        {/* Optional Portrait / Avatar Drag-Drop Upload Area */}
        <div className="space-y-1.5 pt-3">
          <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300">
            Ảnh đại diện nhân sự (Tùy chọn)
          </label>
          
          <div className="flex flex-col sm:flex-row items-center gap-4">
            {/* Visual Preview Frame */}
            <div className="w-20 h-20 rounded-2xl bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex items-center justify-center shrink-0 overflow-hidden relative">
              {avatarData ? (
                <img src={avatarData} alt="Avatar profile preview" referrerPolicy="no-referrer" className="w-full h-full object-cover" />
              ) : (
                <ImageIcon className="w-7 h-7 text-slate-350 dark:text-slate-700" />
              )}
            </div>

            {/* Interactive Upload Card Area */}
            <div
              onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
              onDragLeave={() => setDragging(false)}
              onDrop={handleDrop}
              className={`flex-1 w-full border-2 border-dashed rounded-2xl p-4 text-center transition-all flex flex-col justify-center items-center gap-1.5 cursor-pointer min-h-[90px] ${
                dragging
                  ? 'border-[#0097A7] bg-[#0097A7]/5'
                  : 'border-slate-200 dark:border-slate-800 hover:border-[#0097A7] dark:hover:border-teal-500'
              }`}
              onClick={() => document.getElementById('avatar-input')?.click()}
            >
              <Upload className="w-5 h-5 text-slate-400" />
              <p className="text-[11px] font-bold text-slate-500 dark:text-slate-400">
                Thả ảnh chân dung vào đây hoặc <span className="text-[#0097A7] underline">chọn tệp</span>
              </p>
              <p className="text-[9px] text-slate-400">SVG, PNG, JPG hoặc GIF (Tối đa 2MB)</p>
              
              <input
                id="avatar-input"
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => {
                  if (e.target.files && e.target.files.length > 0) {
                    handleFile(e.target.files[0]);
                  }
                }}
              />
            </div>
          </div>
        </div>
      </div>
    </DataForm>
  );
}
