import React, { useEffect, useState } from 'react';
import { useForm, useFieldArray } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { 
  Building2, 
  User, 
  Trash2, 
  Plus, 
  Check, 
  AlertCircle, 
  Loader2, 
  Layers, 
  Network, 
  Settings, 
  Globe, 
  DollarSign,
  Briefcase,
  TrendingUp,
  Link2
} from 'lucide-react';
import { assetSchema, AssetFormData, assetOwnerSchema, ownershipLinkSchema } from './assetSchema';
import { AssetOwnershipTree } from './AssetOwnershipTree';
import api from '../services/api';

interface AssetFormProps {
  onClose: () => void;
  onSuccess: () => void;
  initialData?: any; // Selected asset for edits
}

export function AssetForm({ onClose, onSuccess, initialData }: AssetFormProps) {
  const [activeTab, setActiveTab] = useState<'info' | 'owners' | 'network' | 'tree'>('info');
  const [clients, setClients] = useState<any[]>([]);
  const [assets, setAssets] = useState<any[]>([]);
  const [loadingLists, setLoadingLists] = useState<boolean>(true);
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);
  
  // Cross ownership link state
  const [parentType, setParentType] = useState<'client' | 'asset'>('client');
  const [selectedParentId, setSelectedParentId] = useState<string>('');
  const [childType, setChildType] = useState<'client' | 'asset'>('client');
  const [selectedChildId, setSelectedChildId] = useState<string>('');
  const [linkPercentage, setLinkPercentage] = useState<number>(100);
  const [linkRelationship, setLinkRelationship] = useState<string>('owns');
  const [linkNotes, setLinkNotes] = useState<string>('');
  const [submittingLink, setSubmittingLink] = useState<boolean>(false);

  // Load clients and assets for selection lookup options
  const loadDataOptions = async () => {
    setLoadingLists(true);
    try {
      const [clientsRes, assetsRes] = await Promise.all([
        api.get('/clients').catch(() => ({ data: [] })),
        api.get('/assets').catch(() => ({ data: [] }))
      ]);

      setClients(Array.isArray(clientsRes.data) ? clientsRes.data : (clientsRes.data?.data || []));
      setAssets(Array.isArray(assetsRes.data) ? assetsRes.data : (assetsRes.data?.data || []));
    } catch (err) {
      console.error('Error loading lookup options:', err);
      setToast({ message: 'Không thể tải được danh sách khách hàng hoặc tài sản từ hệ thống.', type: 'error' });
    } finally {
      setLoadingLists(false);
    }
  };

  useEffect(() => {
    loadDataOptions();
  }, []);

  // Form setup using React Hook Form & Zod Schema
  const {
    register,
    handleSubmit,
    control,
    setValue,
    watch,
    formState: { errors, isSubmitting }
  } = useForm<any>({
    resolver: zodResolver(assetSchema),
    defaultValues: {
      assetCode: initialData?.assetCode || '',
      name: initialData?.name || '',
      type: initialData?.type || 'real_estate',
      value: initialData?.value || 0,
      noi: initialData?.noi || 0,
      loanBalance: initialData?.loanBalance || 0,
      collateralValue: initialData?.collateralValue || 0,
      acquisitionDate: initialData?.acquisitionDate ? new Date(initialData.acquisitionDate).toISOString().slice(0, 10) : '',
      location: initialData?.location || '',
      description: initialData?.description || '',
      status: initialData?.status || 'active',
      assetOwners: initialData?.assetOwners?.map((o: any) => ({
        ownerType: o.ownerType || 'client',
        ownerId: o.ownerId || '',
        ownerName: o.ownerName || '',
        ownershipPercentage: o.ownershipPercentage || 100,
        isPrimary: o.isPrimary || false,
        notes: o.notes || ''
      })) || [],
    }
  });

  // Track dynamically nested owners in a list
  const { fields, append, remove } = useFieldArray({
    control,
    name: 'assetOwners'
  });

  // Handle saving the core asset metadata
  const handleSaveAsset = async (data: AssetFormData) => {
    try {
      let savedAssetId = initialData?.id;
      
      const payload = {
        assetCode: data.assetCode,
        name: data.name,
        type: data.type,
        value: Number(data.value),
        noi: Number(data.noi),
        loanBalance: Number(data.loanBalance),
        collateralValue: Number(data.collateralValue),
        acquisitionDate: data.acquisitionDate,
        location: data.location,
        description: data.description,
        status: data.status,
      };

      if (initialData) {
        // Edit Mode
        const res = await api.put(`/assets/${savedAssetId}`, payload);
      } else {
        // Create Mode
        const res = await api.post('/assets', payload);
        savedAssetId = res.data?.id;
      }

      // If there are specific asset owners declared, sync them sequentially
      if (savedAssetId && data.assetOwners && data.assetOwners.length > 0) {
        // If editing, clear existing owners to avoid UUID collisions and recreate
        if (initialData && initialData.assetOwners) {
          for (const owner of initialData.assetOwners) {
            await api.delete(`/assets/${savedAssetId}/owners/${owner.id}`).catch(() => {});
          }
        }

        // Add each assigned owner
        for (const owner of data.assetOwners) {
          const ownerPayload = {
            ownerType: owner.ownerType,
            ownerId: owner.ownerId,
            ownerName: owner.ownerName,
            ownershipPercentage: Number(owner.ownershipPercentage),
            isPrimary: owner.isPrimary,
            notes: owner.notes
          };
          await api.post(`/assets/${savedAssetId}/owners`, ownerPayload);
        }
      }

      setToast({ message: 'Lưu thông tin tài sản & chủ sở hữu thành công.', type: 'success' });
      
      setTimeout(() => {
        onSuccess();
        onClose();
      }, 1000);
    } catch (err: any) {
      console.error('Error submitting asset form:', err);
      const exMsg = err.response?.data?.message || 'Có lỗi xảy ra khi lưu vào hệ thống cơ sở dữ liệu PostgreSQL.';
      setToast({ message: exMsg, type: 'error' });
    }
  };

  // Submit relationship links
  const handleCreateOwnershipLink = async () => {
    if (!selectedParentId || !selectedChildId) {
      setToast({ message: 'Vui lòng lựa chọn cả thực thể mẹ (parent) và thực thể con (child).', type: 'error' });
      return;
    }
    if (selectedParentId === selectedChildId) {
      setToast({ message: 'Thực thể nguồn và thực thể nhận không được trùng nhau.', type: 'error' });
      return;
    }

    setSubmittingLink(true);
    try {
      const payload = {
        parentEntityId: selectedParentId,
        parentEntityType: parentType,
        childEntityId: selectedChildId,
        childEntityType: childType,
        ownershipPercentage: Number(linkPercentage),
        relationshipType: linkRelationship,
        notes: linkNotes
      };

      await api.post('/assets/ownership-links', payload);
      setToast({ message: 'Thiết lập mối liên kết sở hữu chéo thành công!', type: 'success' });
      
      // Reset linkage state fields
      setLinkPercentage(100);
      setLinkNotes('');
      
      // Reload asset options to update tree views
      loadDataOptions();
    } catch (err: any) {
      console.error('Failed to save network link:', err);
      const msg = err.response?.data?.message || 'Không thể tạo mối liên kết kiểm soát.';
      setToast({ message: msg, type: 'error' });
    } finally {
      setSubmittingLink(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 dark:bg-slate-950/80 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white dark:bg-slate-900 w-full max-w-4xl rounded-2xl border border-slate-250/80 dark:border-slate-800 shadow-xl overflow-hidden flex flex-col max-h-[90vh]">
        
        {/* Modal Main Header */}
        <div className="px-6 py-4 border-b border-slate-100 dark:border-slate-800/80 flex items-center justify-between bg-slate-50 dark:bg-slate-900/40 shrink-0 text-left">
          <div className="space-y-0.5">
            <h2 className="text-sm font-black text-slate-800 dark:text-white uppercase tracking-wider">
              {initialData ? 'Cập Nhật Hồ Sơ Tài Sản' : 'Khai Báo Tài Sản & Mạng Lưới Sở Hữu'}
            </h2>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 font-medium">Bảo vệ quyền lợi, hoạch định các lớp sở hữu thụ hưởng và dòng tiền quốc gia.</p>
          </div>
          <button 
            type="button"
            onClick={onClose}
            className="text-slate-400 dark:text-slate-500 hover:text-slate-900 dark:hover:text-white transition-colors cursor-pointer text-xs font-bold bg-slate-100 dark:bg-slate-950 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-800"
          >
            ĐÓNG
          </button>
        </div>

        {/* Tab Navigation Controls */}
        <div className="flex border-b border-slate-100 dark:border-slate-800/60 bg-white dark:bg-slate-900 shrink-0">
          <button
            type="button"
            onClick={() => setActiveTab('info')}
            className={`px-6 py-3 text-xs font-bold tracking-wider uppercase border-b-2 transition-all cursor-pointer ${
              activeTab === 'info'
                ? 'border-[#0097A7] text-[#0097A7]'
                : 'border-transparent text-slate-400 hover:text-slate-700 dark:hover:text-slate-200'
            }`}
          >
            1. Thông Tin Tài Sản
          </button>
          
          <button
            type="button"
            onClick={() => setActiveTab('owners')}
            className={`px-6 py-3 text-xs font-bold tracking-wider uppercase border-b-2 transition-all cursor-pointer ${
              activeTab === 'owners'
                ? 'border-[#0097A7] text-[#0097A7]'
                : 'border-transparent text-slate-400 hover:text-slate-700 dark:hover:text-slate-200'
            }`}
          >
            2. Đại Diện & Chủ Sở Hữu Thụ Hưởng
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('network')}
            className={`px-6 py-3 text-xs font-bold tracking-wider uppercase border-b-2 transition-all cursor-pointer ${
              activeTab === 'network'
                ? 'border-[#0097A7] text-[#0097A7]'
                : 'border-transparent text-slate-400 hover:text-slate-700 dark:hover:text-slate-200'
            }`}
          >
            3. Thiết Lập Sở Hữu Chéo
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('tree')}
            className={`px-6 py-3 text-xs font-bold tracking-wider uppercase border-b-2 transition-all cursor-pointer ${
              activeTab === 'tree'
                ? 'border-[#0097A7] text-[#0097A7]'
                : 'border-transparent text-slate-400 hover:text-slate-700 dark:hover:text-slate-200'
            }`}
          >
            4. Sơ Đồ Cây Mạng Lưới
          </button>
        </div>

        {/* Toast Nested Section */}
        {toast && (
          <div className={`p-4 mx-6 mt-4 rounded-xl flex items-start gap-3 border shrink-0 text-left ${
            toast.type === 'success' 
              ? 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20' 
              : 'bg-rose-500/10 text-rose-500 border-rose-500/20'
          }`}>
            {toast.type === 'success' ? <Check size={18} className="shrink-0 mt-0.5" /> : <AlertCircle size={18} className="shrink-0 mt-0.5" />}
            <div>
              <p className="text-xs font-bold">{toast.message}</p>
            </div>
          </div>
        )}

        {/* Scrollable Container Content Body */}
        <div className="flex-1 p-6 overflow-y-auto">
          {activeTab === 'info' && (
            <form id="asset-core-form" onSubmit={handleSubmit(handleSaveAsset)} className="space-y-4 text-left">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                
                {/* Asset code identifier */}
                <div className="space-y-1">
                  <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wide">Mã Tài Sản <span className="text-rose-500">*</span></label>
                  <input 
                    type="text"
                    {...register('assetCode')}
                    placeholder="VD: AST-RE-GRAND"
                    className="w-full text-xs bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl px-3 py-2.5 focus:outline-none focus:border-[#0097A7] dark:focus:border-teal-400 font-mono font-bold"
                  />
                  {errors.assetCode && <p className="text-[10px] text-rose-500 font-bold">{errors.assetCode.message}</p>}
                </div>

                {/* Name */}
                <div className="space-y-1">
                  <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wide">Tên Tài Sản <span className="text-rose-500">*</span></label>
                  <input 
                    type="text"
                    {...register('name')}
                    placeholder="VD: Tòa nhà văn phòng Sông Sóng Sài Gòn"
                    className="w-full text-xs bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl px-3 py-2.5 focus:outline-none focus:border-[#0097A7] dark:focus:border-teal-400 font-semibold"
                  />
                  {errors.name && <p className="text-[10px] text-rose-500 font-bold">{errors.name.message}</p>}
                </div>

                {/* Asset Types matching backend database representation */}
                <div className="space-y-1">
                  <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wide">Loại Hình Tài Sản <span className="text-rose-500">*</span></label>
                  <select
                    {...register('type')}
                    className="w-full text-xs bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl px-3 py-2.5 focus:outline-none focus:border-[#0097A7] dark:focus:border-teal-400 font-bold cursor-pointer uppercase font-mono tracking-wider"
                  >
                    <option value="real_estate">Bất Động Sản (Real Estate)</option>
                    <option value="equity">Cổ Phần Doanh Nghiệp (Equity)</option>
                    <option value="bond">Trái Phiếu / Cổ Phiếu Lớp A (Bonds & Shares)</option>
                    <option value="cash">Tiền Mặt & Thanh Khoản Cao (Cash)</option>
                    <option value="infrastructure">Hạ Tầng / Dự Án Đầu Tư (Infrastructure)</option>
                    <option value="other">Tài Sản Khác (Other)</option>
                  </select>
                  {errors.type && <p className="text-[10px] text-rose-500 font-bold">{errors.type.message}</p>}
                </div>

                {/* Present Value estimation */}
                <div className="space-y-1">
                  <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wide">Định Giá Hiện Tại (VND) <span className="text-rose-500">*</span></label>
                  <input 
                    type="number"
                    {...register('value', { valueAsNumber: true })}
                    placeholder="VD: 54000000000"
                    className="w-full text-xs bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl px-3 py-2.5 focus:outline-none focus:border-[#0097A7] dark:focus:border-teal-400 font-mono font-bold"
                  />
                  {errors.value && <p className="text-[10px] text-rose-500 font-bold">{errors.value.message}</p>}
                </div>

                {/* Date of acquisition */}
                <div className="space-y-1">
                  <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wide">Ngày Mua/Tiếp Quản <span className="text-rose-500">*</span></label>
                  <input 
                    type="date"
                    {...register('acquisitionDate')}
                    className="w-full text-xs bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl px-3 py-2.5 focus:outline-none focus:border-[#0097A7] dark:focus:border-teal-400 font-medium cursor-pointer"
                  />
                  {errors.acquisitionDate && <p className="text-[10px] text-rose-500 font-bold">{errors.acquisitionDate.message}</p>}
                </div>

                {/* Location / HQ */}
                <div className="space-y-1">
                  <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wide">Vị Trí / Địa Chỉ Pháp Lý <span className="text-rose-500">*</span></label>
                  <input 
                    type="text"
                    {...register('location')}
                    placeholder="VD: Quận 1, TP. Hồ Chí Minh"
                    className="w-full text-xs bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl px-3 py-2.5 focus:outline-none focus:border-[#0097A7] dark:focus:border-teal-400 font-semibold"
                  />
                  {errors.location && <p className="text-[10px] text-rose-500 font-bold">{errors.location.message}</p>}
                </div>

                {/* Financial Operating Income (NOI) */}
                <div className="space-y-1">
                  <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wide">Doanh Thu Ròng Hoạt Động (NOI) / Năm (VND)</label>
                  <input 
                    type="number"
                    {...register('noi', { valueAsNumber: true })}
                    placeholder="VD: 150000000"
                    className="w-full text-xs bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl px-3 py-2.5 focus:outline-none focus:border-[#0097A7] dark:focus:border-teal-400 font-mono font-bold"
                  />
                </div>

                {/* Financial Liabilities */}
                <div className="space-y-1">
                  <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wide">Dư Nợ Vay Ngân Hàng (VND)</label>
                  <input 
                    type="number"
                    {...register('loanBalance', { valueAsNumber: true })}
                    placeholder="VD: 12000000000"
                    className="w-full text-xs bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl px-3 py-2.5 focus:outline-none focus:border-[#0097A7] dark:focus:border-teal-400 font-mono font-bold"
                  />
                </div>

                {/* Collateral valuation */}
                <div className="space-y-1">
                  <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wide">Giá Trị Tài Sản Bảo Đảm (TSĐB) Đánh Giá (VND)</label>
                  <input 
                    type="number"
                    {...register('collateralValue', { valueAsNumber: true })}
                    placeholder="Mặc định lấy bằng định giá tài sản"
                    className="w-full text-xs bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl px-3 py-2.5 focus:outline-none focus:border-[#0097A7] dark:focus:border-teal-400 font-mono font-bold"
                  />
                </div>

                <div className="space-y-1">
                  <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wide">Trạng Thái Vận Hành</label>
                  <select
                    {...register('status')}
                    className="w-full text-xs bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl px-3 py-2.5 focus:outline-none focus:border-[#0097A7] dark:focus:border-teal-400 font-bold cursor-pointer font-mono text-slate-600 dark:text-slate-300"
                  >
                    <option value="active">Đang Khai Thác (Active)</option>
                    <option value="inactive">Ngừng Khai Thác (Inactive)</option>
                    <option value="pending">Chờ Thanh Lý (Pending Sale)</option>
                  </select>
                </div>
              </div>

              {/* Description */}
              <div className="space-y-1 pt-1">
                <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wide">Mô Tả Chi Tiết / Hồ Sơ Thẩm Định</label>
                <textarea
                  rows={3}
                  {...register('description')}
                  placeholder="Ghi chú các chi tiết bổ sung như giấy tờ pháp lý mảnh đất, giấy phép kinh doanh, tỷ lệ chi trả cổ tức..."
                  className="w-full text-xs bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl px-3 py-2.5 focus:outline-none focus:border-[#0097A7] dark:focus:border-teal-400 font-medium"
                />
              </div>

              {/* Form trigger bottom row */}
              <div className="flex justify-end pt-4 border-t border-slate-100 dark:border-slate-800/85">
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="bg-[#0097A7] hover:bg-[#00838F] disabled:bg-slate-650 text-white px-6 py-2.5 rounded-xl text-xs font-bold uppercase tracking-wider flex items-center gap-1.5 transition-colors cursor-pointer"
                >
                  {isSubmitting ? <Loader2 size={14} className="animate-spin" /> : <Plus size={14} />}
                  {initialData ? 'Lưu cập nhật cơ bản' : 'Tiếp tục & Lưu Tài sản'}
                </button>
              </div>
            </form>
          )}

          {activeTab === 'owners' && (
            <div className="space-y-6 text-left">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-xs font-bold text-slate-400 dark:text-slate-400 uppercase tracking-widest flex items-center gap-1">
                    <User size={13} className="text-[#0097A7]" /> Phân bổ cổ đông và chủ sở hữu thụ hưởng trực tiếp
                  </h3>
                  <p className="text-[11px] text-slate-500 dark:text-slate-500 mt-1">Gắn danh tính cổ đông lớn có quyền lợi biểu quyết chính trên tài sản này.</p>
                </div>
                <button
                  type="button"
                  onClick={() => append({ ownerType: 'client', ownerId: '', ownerName: '', ownershipPercentage: 100, isPrimary: false, notes: '' })}
                  className="flex items-center gap-1 bg-[#0097A7]/10 text-[#0097A7] hover:bg-[#0097A7] hover:text-white px-3 py-2 rounded-xl text-xs font-bold tracking-wide transition-all cursor-pointer border border-[#0097A7]/20"
                >
                  <Plus size={14} /> Thêm Cổ Đông
                </button>
              </div>

              {fields.length === 0 ? (
                <div className="p-8 text-center bg-slate-50 dark:bg-slate-950/40 rounded-xl border border-dashed border-slate-200 dark:border-slate-800 text-slate-500">
                  <Layers size={32} className="mx-auto text-slate-300 dark:text-slate-800 mb-2" />
                  <p className="text-xs font-semibold">Hiện chưa lập danh tính cổ đông liên đới sở hữu trực tiếp tài sản.</p>
                  <p className="text-[10px] text-slate-450 mt-1">Nhấn biểu tượng Thêm Cổ Đông phía trên để gắn liên kết.</p>
                </div>
              ) : (
                <form id="asset-owners-form" onSubmit={handleSubmit(handleSaveAsset)} className="space-y-4">
                  <div className="space-y-3">
                    {fields.map((field, idx) => {
                      const ownerType = watch(`assetOwners.${idx}.ownerType`);
                      return (
                        <div key={field.id} className="p-4 bg-slate-50 dark:bg-slate-950/30 rounded-2xl border border-slate-200 dark:border-slate-800 flex flex-col md:flex-row items-start md:items-center gap-4">
                          
                          {/* Owner Selection Type Toggle */}
                          <div className="space-y-1 shrink-0 w-full md:w-32">
                            <label className="block text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider">Phân Loại</label>
                            <select
                              {...register(`assetOwners.${idx}.ownerType`)}
                              className="w-full text-xs bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg px-2 py-1.5 focus:outline-none focus:border-[#0097A7] font-semibold text-slate-705 dark:text-slate-350 cursor-pointer"
                              onChange={(e) => {
                                const val = e.target.value;
                                if (val === 'external') {
                                  setValue(`assetOwners.${idx}.ownerId`, 'external-uuid-holder');
                                } else {
                                  setValue(`assetOwners.${idx}.ownerId`, '');
                                  setValue(`assetOwners.${idx}.ownerName`, '');
                                }
                              }}
                            >
                              <option value="client">Khách Hàng</option>
                              <option value="external">Bên Ngoài</option>
                            </select>
                          </div>

                          {/* Dynamic Input/Select box */}
                          <div className="space-y-1 flex-1 w-full">
                            <label className="block text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider">Chủ Sở Hữu / Pháp Nhân</label>
                            {ownerType === 'client' ? (
                              <select
                                {...register(`assetOwners.${idx}.ownerId`)}
                                className="w-full text-xs bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg px-2.5 py-1.5 focus:outline-none focus:border-[#0097A7] font-extrabold text-slate-850 dark:text-white cursor-pointer"
                                onChange={(e) => {
                                  const cId = e.target.value;
                                  const matchingClient = clients.find(c => c.id === cId);
                                  if (matchingClient) {
                                    setValue(`assetOwners.${idx}.ownerName`, matchingClient.fullName || matchingClient.name);
                                  }
                                }}
                              >
                                <option value="">Chọn khách hàng trong database</option>
                                {clients.map(c => (
                                  <option key={c.id} value={c.id}>{c.fullName || c.name} ({c.clientCode})</option>
                                ))}
                              </select>
                            ) : (
                              <input
                                type="text"
                                {...register(`assetOwners.${idx}.ownerName`)}
                                placeholder="Nhập tên tổ chức / cá nhân bên ngoài"
                                className="w-full text-xs bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg px-3 py-1.5 focus:outline-none focus:border-[#0097A7] font-semibold text-slate-900 dark:text-white"
                              />
                            )}
                            {errors.assetOwners?.[idx]?.ownerId && (
                              <p className="text-[10px] text-rose-500 font-bold">{errors.assetOwners[idx]?.ownerId?.message}</p>
                            )}
                          </div>

                          {/* Ownership percentage */}
                          <div className="space-y-1 w-full md:w-28 shrink-0">
                            <label className="block text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider">% Sở Hữu</label>
                            <input
                              type="number"
                              {...register(`assetOwners.${idx}.ownershipPercentage`, { valueAsNumber: true })}
                              placeholder="100"
                              className="w-full text-xs bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg px-3 py-1.5 focus:outline-none focus:border-[#0097A7] font-mono font-bold"
                            />
                            {errors.assetOwners?.[idx]?.ownershipPercentage && (
                              <p className="text-[10px] text-rose-500 font-bold">{errors.assetOwners[idx]?.ownershipPercentage?.message}</p>
                            )}
                          </div>

                          {/* Primary owner toggle flag checkbox */}
                          <div className="flex items-center gap-1.5 self-center mt-4 shrink-0">
                            <input
                              type="checkbox"
                              id={`primary-check-${idx}`}
                              {...register(`assetOwners.${idx}.isPrimary`)}
                              className="w-4 h-4 text-[#0097A7] border-slate-320 dark:border-slate-800 focus:ring-0 rounded-md cursor-pointer"
                            />
                            <label htmlFor={`primary-check-${idx}`} className="text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider cursor-pointer">Chủ chính</label>
                          </div>

                          {/* Delete Owner icon btn */}
                          <button
                            type="button"
                            onClick={() => remove(idx)}
                            className="p-2 text-slate-400 hover:text-rose-500 rounded-lg hover:bg-rose-500/10 transition-all self-center mt-3 cursor-pointer shrink-0"
                          >
                            <Trash2 size={15} />
                          </button>

                        </div>
                      );
                    })}
                  </div>
                  
                  {/* Submit Button */}
                  <div className="flex justify-end pt-4 border-t border-slate-100 dark:border-slate-800">
                    <button
                      type="submit"
                      disabled={isSubmitting}
                      className="bg-[#0097A7] hover:bg-[#00838F] text-white px-6 py-2.5 rounded-xl text-xs font-bold uppercase tracking-wider flex items-center gap-1.5 transition-colors cursor-pointer"
                    >
                      {isSubmitting ? <Loader2 size={13} className="animate-spin" /> : <Check size={14} />}
                      Lưu Toàn bộ Thiết lập Cổ Đông
                    </button>
                  </div>
                </form>
              )}
            </div>
          )}

          {activeTab === 'network' && (
            <div className="space-y-6 text-left">
              <div>
                <h3 className="text-xs font-bold text-slate-400 dark:text-slate-400 uppercase tracking-widest flex items-center gap-1.5">
                  <Network size={14} className="text-[#0097A7]" /> Thiết lập quan hệ/Mạng lưới sở hữu chéo (Parent-Child)
                </h3>
                <p className="text-[11px] text-slate-550 dark:text-slate-400 mt-1">
                  Định nghĩa quan hệ sở hữu gián tiếp: Thực thể cha (Parent) nắm giữ/chi phối Thực thể con (Child) với tỷ lệ phần trăm cụ thể.
                </p>
              </div>

              <div className="p-5 bg-slate-50 dark:bg-slate-950/30 rounded-2xl border border-slate-200 dark:border-slate-800 grid grid-cols-1 md:grid-cols-2 gap-6">
                
                {/* Left side: Parent Selector */}
                <div className="space-y-3">
                  <h4 className="text-[11px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-blue-500" /> Thực Thể Mẹ (Parent Entity)
                  </h4>
                  
                  <div className="space-y-1">
                    <label className="block text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wide">Phân Loại Mẹ</label>
                    <div className="flex p-0.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg">
                      {['client', 'asset'].map((typeOption) => (
                        <button
                          key={typeOption}
                          type="button"
                          onClick={() => {
                            setParentType(typeOption as any);
                            setSelectedParentId('');
                          }}
                          className={`flex-1 py-1 text-[10px] font-bold tracking-wider uppercase rounded-md transition-all cursor-pointer ${
                            parentType === typeOption
                              ? 'bg-slate-950 text-white dark:bg-slate-800 dark:text-teal-400 font-black'
                              : 'text-slate-400 hover:text-slate-700 dark:hover:text-slate-350'
                          }`}
                        >
                          {typeOption === 'client' ? 'Khách Hàng (SFO)' : 'Tài Sản (Asset)'}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-1">
                    <label className="block text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wide">Lựa Chọn Thực Thể Mẹ</label>
                    <select
                      value={selectedParentId}
                      onChange={(e) => setSelectedParentId(e.target.value)}
                      className="w-full text-xs bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg px-3 py-2 focus:outline-none focus:border-[#0097A7] font-extrabold cursor-pointer text-slate-800 dark:text-white"
                    >
                      <option value="">-- Chọn thực thể nguồn --</option>
                      {parentType === 'client' ? (
                        clients.map(c => <option key={c.id} value={c.id}>{c.fullName || c.name} ({c.clientCode})</option>)
                      ) : (
                        assets.map(a => <option key={a.id} value={a.id}>{a.name} ({a.assetCode})</option>)
                      )}
                    </select>
                  </div>
                </div>

                {/* Right side: Child Selector */}
                <div className="space-y-3">
                  <h4 className="text-[11px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-[#0097A7]" /> Thực Thể Con (Child Entity)
                  </h4>
                  
                  <div className="space-y-1">
                    <label className="block text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wide">Phân Loại Con</label>
                    <div className="flex p-0.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg">
                      {['client', 'asset'].map((typeOption) => (
                        <button
                          key={typeOption}
                          type="button"
                          onClick={() => {
                            setChildType(typeOption as any);
                            setSelectedChildId('');
                          }}
                          className={`flex-1 py-1 text-[10px] font-bold tracking-wider uppercase rounded-md transition-all cursor-pointer ${
                            childType === typeOption
                              ? 'bg-slate-950 text-white dark:bg-slate-800 dark:text-teal-400 font-black'
                              : 'text-slate-400 hover:text-slate-700 dark:hover:text-slate-350'
                          }`}
                        >
                          {typeOption === 'client' ? 'Khách Hàng (SFO)' : 'Tài Sản (Asset)'}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-1">
                    <label className="block text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wide">Lựa Chọn Thực Thể Con</label>
                    <select
                      value={selectedChildId}
                      onChange={(e) => setSelectedChildId(e.target.value)}
                      className="w-full text-xs bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg px-3 py-2 focus:outline-none focus:border-[#0097A7] font-extrabold cursor-pointer text-slate-800 dark:text-white"
                    >
                      <option value="">-- Chọn thực thể đích dắt theo --</option>
                      {childType === 'client' ? (
                        clients.map(c => <option key={c.id} value={c.id}>{c.fullName || c.name} ({c.clientCode})</option>)
                      ) : (
                        assets.map(a => <option key={a.id} value={a.id}>{a.name} ({a.assetCode})</option>)
                      )}
                    </select>
                  </div>
                </div>

              </div>

              {/* Central values panel */}
              <div className="bg-slate-50 dark:bg-slate-950/20 p-5 rounded-2xl border border-slate-200/80 dark:border-slate-800/80 grid grid-cols-1 md:grid-cols-3 gap-6">
                
                {/* Percentage rate */}
                <div className="space-y-1">
                  <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wide">Tỷ Lệ Kiểm Soát Trực Tiếp (%)</label>
                  <input 
                    type="number"
                    value={linkPercentage}
                    onChange={(e) => setLinkPercentage(Number(e.target.value))}
                    min="1"
                    max="100"
                    className="w-full text-xs bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl px-3 py-2.5 focus:outline-none focus:border-[#0097A7] font-mono font-bold"
                  />
                </div>

                {/* Relationship type dropdown */}
                <div className="space-y-1">
                  <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wide">Phương Thức Ảnh Hưởng</label>
                  <select
                    value={linkRelationship}
                    onChange={(e) => setLinkRelationship(e.target.value)}
                    className="w-full text-xs bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl px-3 py-2.5 focus:outline-none focus:border-[#0097A7] font-bold cursor-pointer text-slate-600 dark:text-slate-350"
                  >
                    <option value="owns">Sở hữu cổ phần chi phối (owns)</option>
                    <option value="controls">Quyền biểu quyết tối cao (controls)</option>
                    <option value="invests">Quỹ ủy thác đầu tư (invests)</option>
                    <option value="influences">Đại diện chỉ định hội đồng (influences)</option>
                  </select>
                </div>

                {/* Notes */}
                <div className="space-y-1">
                  <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wide">Ghi Chú Luật</label>
                  <input 
                    type="text"
                    value={linkNotes}
                    onChange={(e) => setLinkNotes(e.target.value)}
                    placeholder="VD: Sở hữu thông qua cổ đông trung gian."
                    className="w-full text-xs bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl px-3 py-2.5 focus:outline-none focus:border-[#0097A7] font-medium"
                  />
                </div>

              </div>

              {/* Submit button */}
              <div className="flex justify-end pt-2">
                <button
                  type="button"
                  onClick={handleCreateOwnershipLink}
                  disabled={submittingLink}
                  className="bg-[#0097A7] hover:bg-[#00838F] text-white px-6 py-2.5 rounded-xl text-xs font-bold uppercase tracking-wider flex items-center gap-1.5 transition-colors cursor-pointer"
                >
                  {submittingLink ? <Loader2 size={13} className="animate-spin" /> : <Link2 size={14} />}
                  Tạo Mối Liên Kết Mạng Lưới
                </button>
              </div>
            </div>
          )}

          {activeTab === 'tree' && (
            <div className="space-y-6 text-left">
              <div>
                <h3 className="text-xs font-bold text-slate-400 dark:text-slate-400 uppercase tracking-widest flex items-center gap-2">
                  <Network size={14} className="text-[#0097A7]" /> Cấu trúc phân mảnh sở hữu thụ hưởng đệ quy
                </h3>
                <p className="text-[11px] text-slate-500 dark:text-slate-500 mt-1">Truy vết trực quan và tính toán ảnh hưởng % cổ hữu tích lũy cộng dồn.</p>
              </div>

              {initialData?.id ? (
                <AssetOwnershipTree 
                  entityId={initialData.id} 
                  entityType="asset" 
                  entityName={initialData.name} 
                />
              ) : (
                <div className="p-12 text-center bg-slate-50 dark:bg-slate-950 rounded-2xl border border-dashed border-slate-200 dark:border-slate-800 text-slate-400 space-y-2">
                  <Settings size={36} className="mx-auto text-slate-350 dark:text-slate-800 animate-spin" />
                  <p className="text-xs font-bold">Hãy lưu tài sản mới trước khi phân tích cấu trúc cây.</p>
                  <p className="text-[10px] text-slate-450">Tính năng này yêu cầu ID tài sản hợp quy chuẩn trong hệ thống PostgreSQL.</p>
                </div>
              )}
            </div>
          )}
        </div>

      </div>
    </div>
  );
}
