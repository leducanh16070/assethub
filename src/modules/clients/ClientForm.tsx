import React, { useState, useEffect, useTransition } from 'react';
import { useForm, useFieldArray } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { 
  Building2, 
  User, 
  ShieldCheck, 
  Percent, 
  Plus, 
  Trash2, 
  Check, 
  AlertCircle, 
  Loader2,
  Phone,
  Mail,
  MapPin,
  Briefcase,
  Layers,
  DollarSign
} from 'lucide-react';
import { DataForm } from '../../components/common/DataForm';
import { 
  clientSchema, 
  ClientFormData, 
  checkClientCodeAvailable 
} from './clientSchema';
import { clientApi } from './clientApi';
import api from '../../services/api';

interface ClientFormProps {
  onClose: () => void;
  onSuccess: () => void;
  initialData?: any;
}

const TABS = [
  { id: 'basic', label: 'Thông tin cơ bản', icon: Building2 },
  { id: 'representatives', label: 'Người đại diện', icon: User },
  { id: 'shareholders', label: 'Cổ đông lớn', icon: Percent },
  { id: 'decision', label: 'Cấu trúc biểu quyết', icon: ShieldCheck },
];

export function ClientForm({ onClose, onSuccess, initialData }: ClientFormProps) {
  const [activeTab, setActiveTab] = useState('basic');
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);
  
  // Code checking state
  const [codeCheckStatus, setCodeCheckStatus] = useState<'idle' | 'checking' | 'available' | 'exists'>('idle');
  const [isPending, startTransition] = useTransition();

  const [staffList, setStaffList] = useState<any[]>([]);
  const [isLoadingStaff, setIsLoadingStaff] = useState(false);

  useEffect(() => {
    const fetchStaff = async () => {
      setIsLoadingStaff(true);
      try {
        const response = await api.get('/staff');
        const list = Array.isArray(response.data) ? response.data : (Array.isArray(response) ? response : []);
        setStaffList(list);
      } catch (err) {
        console.error('Error fetching staff list for ClientForm:', err);
      } finally {
        setIsLoadingStaff(false);
      }
    };
    fetchStaff();
  }, []);

  const leadStaff = staffList.filter((member: any) => {
    if (member.deletedAt) return false;
    const roleType = member.roleType || '';
    const role = member.role || '';
    const position = member.position || '';
    const isTeamLeadField = member.is_team_lead || member.isTeamLead;

    return (
      roleType === 'manager' ||
      roleType === 'teamlead' ||
      roleType === 'project_manager' ||
      role === 'project_manager' ||
      role === 'admin' ||
      isTeamLeadField === true ||
      role.toLowerCase().includes('lead') ||
      role.toLowerCase().includes('manager') ||
      role.toLowerCase().includes('quản lý') ||
      role.toLowerCase().includes('trưởng nhóm') ||
      position.toLowerCase().includes('lead') ||
      position.toLowerCase().includes('manager') ||
      position.toLowerCase().includes('quản lý') ||
      position.toLowerCase().includes('trưởng')
    );
  });

  const {
    register,
    handleSubmit,
    control,
    watch,
    setValue,
    trigger,
    formState: { errors, isSubmitting },
  } = useForm<any>({
    resolver: zodResolver(clientSchema),
    defaultValues: {
      clientCode: initialData?.clientCode || initialData?.code || '',
      fullName: initialData?.fullName || initialData?.name || '',
      taxCode: initialData?.taxCode || initialData?.tax_code || '',
      type: initialData?.type || 'organization',
      email: initialData?.email || '',
      phone: initialData?.phone || '',
      address: initialData?.address || '',
      industry: initialData?.industry || '',
      notes: initialData?.notes || initialData?.description || '',
      status: initialData?.status || 'active',
      relationshipManagerId: initialData?.relationshipManagerId || initialData?.relationship_manager_id || '',
      representatives: initialData?.representatives || [],
      majorShareholders: initialData?.majorShareholders || [],
      decisionMaking: {
        structureType: initialData?.decisionMaking?.structureType || 'board',
        primaryDecisionMakerId: initialData?.decisionMaking?.primaryDecisionMakerId || null,
        secondaryDecisionMakerId: initialData?.decisionMaking?.secondaryDecisionMakerId || null,
        approvalLimit: initialData?.decisionMaking?.approvalLimit || 1000000000,
        requiresBoardApproval: initialData?.decisionMaking?.requiresBoardApproval ?? true,
        requiresShareholderApproval: initialData?.decisionMaking?.requiresShareholderApproval ?? false,
        votingThreshold: initialData?.decisionMaking?.votingThreshold || 65,
        notes: initialData?.decisionMaking?.notes || '',
        effectiveDate: initialData?.decisionMaking?.effectiveDate 
          ? new Date(initialData.decisionMaking.effectiveDate).toISOString().split('T')[0]
          : new Date().toISOString().split('T')[0],
      }
    }
  });

  // Setup arrays using React Hook Form's useFieldArray for validation
  const { 
    fields: repFields, 
    append: appendRep, 
    remove: removeRep 
  } = useFieldArray({
    control,
    name: "representatives"
  });

  const { 
    fields: shareholderFields, 
    append: appendShareholder, 
    remove: removeShareholder 
  } = useFieldArray({
    control,
    name: "majorShareholders"
  });

  // Local helper lists for managing add entry flows
  const [tmpRep, setTmpRep] = useState({
    fullName: '',
    position: 'Giám Đốc',
    idNumber: '',
    idIssueDate: '',
    idIssuePlace: '',
    phone: '',
    email: '',
    isLegalRepresentative: false,
    isPrimaryDecisionMaker: false
  });

  const [tmpSh, setTmpSh] = useState({
    shareholderName: '',
    ownershipPercentage: 10,
    investedAmount: 1000000000,
    relationshipNote: ''
  });

  const watchClientCode = watch('clientCode');

  // Trigger async code checking on blur or manual change
  const handleCheckCode = async (code: string) => {
    if (!code) {
      setCodeCheckStatus('idle');
      return;
    }
    setCodeCheckStatus('checking');
    const isAvailable = await checkClientCodeAvailable(code, initialData?.id);
    setCodeCheckStatus(isAvailable ? 'available' : 'exists');
  };

  useEffect(() => {
    if (watchClientCode && watchClientCode !== (initialData?.clientCode || initialData?.code)) {
      const delayDebounceFn = setTimeout(() => {
        handleCheckCode(watchClientCode);
      }, 500);
      return () => clearTimeout(delayDebounceFn);
    } else {
      setCodeCheckStatus('idle');
    }
  }, [watchClientCode]);

  // Submit Handler
  const onSubmit = async (data: any) => {
    // Assert clientCode uniqueness before submitting
    if (codeCheckStatus === 'exists') {
      setToast({ message: 'Mã khách hàng đã tồn tại, hãy dùng mã khác.', type: 'error' });
      setActiveTab('basic');
      return;
    }

    try {
      if (initialData?.id) {
        await clientApi.updateClient(initialData.id, data);
        setToast({ message: 'Cập nhật thông tin khách hàng thành công.', type: 'success' });
      } else {
        await clientApi.createClient(data);
        setToast({ message: 'Tạo hồ sơ khách hàng mới thành công.', type: 'success' });
      }
      setTimeout(() => {
        onSuccess();
        onClose();
      }, 1200);
    } catch (error: any) {
      console.error(error);
      const errorMsg = error.response?.data?.message || 'Không thể lưu thông tin khách hàng.';
      setToast({ message: errorMsg, type: 'error' });
    }
  };

  const handleCreateTmpRep = () => {
    if (!tmpRep.fullName || !tmpRep.position || !tmpRep.idNumber) {
      alert('Vui lòng điền đầy đủ các trường thông tin cơ bản của người đại diện (Họ tên, chức vụ, số CMND/CCCD).');
      return;
    }
    // Simple validator for phone & email
    if (tmpRep.phone.length < 10) {
      alert('Số điện thoại phải có ít nhất 10 số.');
      return;
    }
    if (!tmpRep.email.includes('@')) {
      alert('Định dạng email của người đại diện không chính xác.');
      return;
    }

    appendRep({ ...tmpRep });
    setTmpRep({
      fullName: '',
      position: 'Giám Đốc',
      idNumber: '',
      idIssueDate: '',
      idIssuePlace: '',
      phone: '',
      email: '',
      isLegalRepresentative: false,
      isPrimaryDecisionMaker: false
    });
  };

  const handleCreateTmpSh = () => {
    if (!tmpSh.shareholderName) {
      alert('Vui lòng điền họ tên cổ đông lớn.');
      return;
    }
    if (tmpSh.ownershipPercentage <= 0 || tmpSh.ownershipPercentage > 100) {
      alert('Tỷ lệ sở hữu hợp lệ nằm trong khoảng từ 0% đến 100%.');
      return;
    }
    if (tmpSh.investedAmount < 0) {
      alert('Số vốn đầu tư phải lớn hơn hoặc bằng 0.');
      return;
    }

    appendShareholder({ ...tmpSh });
    setTmpSh({
      shareholderName: '',
      ownershipPercentage: 10,
      investedAmount: 1000050000,
      relationshipNote: ''
    });
  };

  return (
    <DataForm
      title="Hồ Sơ Khách Hàng Doanh Nghiệp"
      isEdit={!!initialData}
      isSubmitting={isSubmitting}
      onSubmit={handleSubmit(onSubmit)}
      onClose={onClose}
    >
      {/* Toast Alert Inside */}
      {toast && (
        <div className={`p-4 rounded-xl flex items-start gap-3 border ${
          toast.type === 'success' 
            ? 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20' 
            : 'bg-rose-500/10 text-rose-500 border-rose-500/20'
        }`}>
          {toast.type === 'success' ? <Check size={18} className="shrink-0 mt-0.5" /> : <AlertCircle size={18} className="shrink-0 mt-0.5" />}
          <p className="text-xs font-bold leading-relaxed">{toast.message}</p>
        </div>
      )}

      <div className="space-y-5">
        {/* Step Tab Header */}
        <div className="flex border-b border-slate-100 dark:border-slate-800/80 overflow-x-auto">
          {TABS.map(tab => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => {
                  startTransition(() => {
                    setActiveTab(tab.id);
                  });
                }}
                className={`flex items-center gap-2 px-4 py-3 text-xs font-bold whitespace-nowrap border-b-2 uppercase tracking-wider transition-all duration-150 cursor-pointer ${
                  isActive 
                    ? 'border-[#0097A7] text-[#0097A7] dark:text-teal-400 bg-teal-500/5' 
                    : 'border-transparent text-slate-400 hover:text-slate-600 dark:hover:text-slate-350'
                }`}
              >
                <Icon size={14} />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* --- TAB 1: THÔNG TIN CƠ BẢN --- */}
        {activeTab === 'basic' && (
          <div className="space-y-4 animate-fadeIn">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Product Code */}
              <div className="space-y-1">
                <label className="text-[10px] font-black tracking-wider text-slate-400 dark:text-slate-500 uppercase flex items-center gap-1">
                  Mã Khách Hàng <span className="text-rose-500">*</span>
                </label>
                <div className="relative">
                  <input
                    type="text"
                    {...register('clientCode')}
                    placeholder="VD: CLI-ALPHA-VIP"
                    className="w-full text-xs font-mono bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl px-3 py-2.5 focus:outline-none focus:border-[#0097A7] dark:focus:border-teal-400 font-bold"
                  />
                  <div className="absolute right-3 top-1/2 -translate-y-1/2">
                    {codeCheckStatus === 'checking' && <Loader2 size={13} className="animate-spin text-[#0097A7]" />}
                    {codeCheckStatus === 'available' && <span className="text-[9px] font-bold text-emerald-500 bg-emerald-500/10 px-1.5 py-0.5 rounded">✓ Trống</span>}
                    {codeCheckStatus === 'exists' && <span className="text-[9px] font-bold text-rose-500 bg-rose-500/10 px-1.5 py-0.5 rounded">✕ Trùng</span>}
                  </div>
                </div>
                {errors.clientCode && <p className="text-[10px] text-rose-500 font-bold">{errors.clientCode.message}</p>}
              </div>

              {/* Tên khách hàng */}
              <div className="space-y-1">
                <label className="text-[10px] font-black tracking-wider text-slate-400 dark:text-slate-500 uppercase">
                  Tên Khách Hàng / Pháp Nhân <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  {...register('fullName')}
                  placeholder="VD: Công ty Đầu Tư Alpha Capital"
                  className="w-full text-xs bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl px-3 py-2.5 focus:outline-none focus:border-[#0097A7] dark:focus:border-teal-400 font-semibold"
                />
                {errors.fullName && <p className="text-[10px] text-rose-500 font-bold">{errors.fullName.message}</p>}
              </div>

              {/* Mã số thuế */}
              <div className="space-y-1">
                <label className="text-[10px] font-black tracking-wider text-slate-400 dark:text-slate-500 uppercase">
                  Mã số thuế (Tax Code)
                </label>
                <input
                  type="text"
                  {...register('taxCode')}
                  placeholder="VD: 0100123456"
                  className="w-full text-xs bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl px-3 py-2.5 focus:outline-none focus:border-[#0097A7] dark:focus:border-teal-400 font-semibold"
                />
                {errors.taxCode && <p className="text-[10px] text-rose-500 font-bold">{errors.taxCode.message}</p>}
              </div>

              {/* Loại hình */}
              <div className="space-y-1">
                <label className="text-[10px] font-black tracking-wider text-slate-400 dark:text-slate-500 uppercase">
                  Loại Hình Khách Hàng <span className="text-rose-500">*</span>
                </label>
                <select
                  {...register('type')}
                  className="w-full text-xs bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl px-3 py-2.5 focus:outline-none focus:border-[#0097A7] dark:focus:border-teal-400"
                >
                  <option value="organization">Doanh Nghiệp / Tổ chức</option>
                  <option value="family_office">Văn phòng Gia Đình (Family Office)</option>
                  <option value="individual">Cá Nhân (HNW / UHNW)</option>
                  <option value="trust">Công ty Tín Thác (Trust)</option>
                  <option value="fund">Quỹ Đầu Tư (Fund)</option>
                </select>
                {errors.type && <p className="text-[10px] text-rose-500 font-bold">{errors.type.message}</p>}
              </div>

              {/* Ngành nghề kinh doanh */}
              <div className="space-y-1">
                <label className="text-[10px] font-black tracking-wider text-slate-400 dark:text-slate-500 uppercase">
                  Lĩnh Vực / Ngành Nghề Kinh Doanh <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  {...register('industry')}
                  placeholder="VD: Đầu tư Tài chính, Bất động sản"
                  className="w-full text-xs bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl px-3 py-2.5 focus:outline-none focus:border-[#0097A7] dark:focus:border-teal-400"
                />
                {errors.industry && <p className="text-[10px] text-rose-500 font-bold">{errors.industry.message}</p>}
              </div>

              {/* Email liên hệ */}
              <div className="space-y-1">
                <label className="text-[10px] font-black tracking-wider text-slate-400 dark:text-slate-500 uppercase">
                  Email Khách Hàng <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  {...register('email')}
                  placeholder="VD: contact@alphacapital.vn"
                  className="w-full text-xs bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl px-3 py-2.5 focus:outline-none focus:border-[#0097A7] dark:focus:border-teal-400 font-semibold"
                />
                {errors.email && <p className="text-[10px] text-rose-500 font-bold">{errors.email.message}</p>}
              </div>

              {/* Số điện thoại */}
              <div className="space-y-1">
                <label className="text-[10px] font-black tracking-wider text-slate-400 dark:text-slate-500 uppercase">
                  Số Điện Thoại Liên Hệ <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  {...register('phone')}
                  placeholder="VD: 02838210999"
                  className="w-full text-xs bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl px-3 py-2.5 focus:outline-none focus:border-[#0097A7] dark:focus:border-teal-400"
                />
                {errors.phone && <p className="text-[10px] text-rose-500 font-bold">{errors.phone.message}</p>}
              </div>
            </div>

            {/* Trụ sở chính / Địa chỉ */}
            <div className="space-y-1">
              <label className="text-[10px] font-black tracking-wider text-slate-400 dark:text-slate-500 uppercase">
                Trụ Sở Chính / Địa Chỉ Liên Hệ <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                {...register('address')}
                placeholder="VD: Toà nhà Bitexco, số 2 Hải Triều, Bến Nghé, Quận 1, TP. HCM"
                className="w-full text-xs bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl px-3 py-2.5 focus:outline-none focus:border-[#0097A7] dark:focus:border-teal-400"
              />
              {errors.address && <p className="text-[10px] text-rose-500 font-bold">{errors.address.message}</p>}
            </div>

            {/* Phân công quản lý */}
            <div className="p-4 bg-slate-50/50 dark:bg-slate-900/40 rounded-2xl border border-slate-200/50 dark:border-slate-800/60 space-y-3">
              <h4 className="text-[10px] font-black tracking-wider text-[#0097A7] dark:text-teal-400 uppercase flex items-center gap-2">
                <Briefcase size={12} />
                PHÂN CÔNG QUẢN LÝ
              </h4>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-end">
                <div className="space-y-1 md:col-span-2">
                  <label className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase flex items-center gap-1">
                    Nhân sự quản lý (Team Lead / RM)
                  </label>
                  <select
                    {...register('relationshipManagerId')}
                    className="w-full text-xs bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-850 rounded-xl px-3 py-2.5 focus:outline-none focus:border-[#0097A7] dark:focus:border-teal-400 font-semibold"
                  >
                    <option value="">-- Chọn nhân sự quản lý chính (Relationship Manager) --</option>
                    {leadStaff.map((st: any) => (
                      <option key={st.id} value={st.id}>
                        {st.name} ({st.role} - {st.department || 'N/A'})
                      </option>
                    ))}
                  </select>
                  {errors.relationshipManagerId && <p className="text-[10px] text-rose-500 font-bold">{(errors.relationshipManagerId as any).message}</p>}
                </div>
              </div>
              {leadStaff.length === 0 && (
                <div className="p-3 rounded-lg bg-amber-500/10 text-amber-500 text-[10px] font-semibold flex items-center gap-2">
                  <AlertCircle size={13} />
                  <span>Chưa có team lead nào. Vui lòng thêm nhân sự trong mục Nhân sự.</span>
                </div>
              )}
            </div>

            {/* Ghi chú */}
            <div className="space-y-1">
              <label className="text-[10px] font-black tracking-wider text-slate-400 dark:text-slate-500 uppercase">
                Ghi Chú Tổng Quát
              </label>
              <textarea
                {...register('notes')}
                rows={3}
                placeholder="Nêu định hướng phân bổ, yêu cầu đặc thù của khách hàng..."
                className="w-full text-xs bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl px-3 py-2.5 focus:outline-none focus:border-[#0097A7] dark:focus:border-teal-400"
              />
            </div>
          </div>
        )}

        {/* --- TAB 2: NGƯỜI ĐẠI DIỆN --- */}
        {activeTab === 'representatives' && (
          <div className="space-y-5 animate-fadeIn">
            {/* Form Thêm Người đại diện mới tạm thời */}
            <div className="p-4 rounded-xl border border-dashed border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/10 space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest flex items-center gap-1.5">
                  <User size={12} className="text-[#0097A7]" /> Khai báo người đại diện mới
                </span>
                <button
                  type="button"
                  onClick={handleCreateTmpRep}
                  className="flex items-center gap-1 px-3 py-1.5 text-[10px] font-extrabold text-white bg-[#0097A7] hover:bg-[#00838F] rounded-lg transition-colors cursor-pointer uppercase tracking-wider shadow-sm"
                >
                  <Plus size={12} /> Thêm vào danh sách
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                <div className="space-y-1">
                  <label className="text-[9px] font-bold text-slate-400 dark:text-slate-500 uppercase">Họ và Tên</label>
                  <input
                    type="text"
                    value={tmpRep.fullName}
                    onChange={(e) => setTmpRep({ ...tmpRep, fullName: e.target.value })}
                    placeholder="VD: Trần Đại Nghĩa"
                    className="w-full text-xs bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-850 rounded-lg px-2.5 py-2 focus:outline-none focus:border-[#0097A7]"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[9px] font-bold text-slate-400 dark:text-slate-500 uppercase">Chức vụ</label>
                  <input
                    type="text"
                    value={tmpRep.position}
                    onChange={(e) => setTmpRep({ ...tmpRep, position: e.target.value })}
                    placeholder="VD: Tổng Giám Đốc"
                    className="w-full text-xs bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-850 rounded-lg px-2.5 py-2 focus:outline-none focus:border-[#0097A7]"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[9px] font-bold text-slate-400 dark:text-slate-500 uppercase">Số CMND / CCCD</label>
                  <input
                    type="text"
                    value={tmpRep.idNumber}
                    onChange={(e) => setTmpRep({ ...tmpRep, idNumber: e.target.value })}
                    placeholder="VD: 001090234567"
                    className="w-full text-xs bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-850 rounded-lg px-2.5 py-2 focus:outline-none focus:border-[#0097A7]"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[9px] font-bold text-slate-400 dark:text-slate-500 uppercase">Ngày Cấp</label>
                  <input
                    type="date"
                    value={tmpRep.idIssueDate}
                    onChange={(e) => setTmpRep({ ...tmpRep, idIssueDate: e.target.value })}
                    className="w-full text-xs bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-850 rounded-lg px-2.5 py-1.5 focus:outline-none focus:border-[#0097A7]"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[9px] font-bold text-slate-400 dark:text-slate-500 uppercase">Nơi cấp</label>
                  <input
                    type="text"
                    value={tmpRep.idIssuePlace}
                    onChange={(e) => setTmpRep({ ...tmpRep, idIssuePlace: e.target.value })}
                    placeholder="VD: Cục Cảnh sát QLHC"
                    className="w-full text-xs bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-850 rounded-lg px-2.5 py-2 focus:outline-none focus:border-[#0097A7]"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[9px] font-bold text-slate-400 dark:text-slate-500 uppercase">Điện thoại</label>
                  <input
                    type="text"
                    value={tmpRep.phone}
                    onChange={(e) => setTmpRep({ ...tmpRep, phone: e.target.value })}
                    placeholder="VD: 0901234567"
                    className="w-full text-xs bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-850 rounded-lg px-2.5 py-2 focus:outline-none focus:border-[#0097A7]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-3 items-end">
                <div className="space-y-1 md:col-span-2">
                  <label className="text-[9px] font-bold text-slate-400 dark:text-slate-500 uppercase">Email</label>
                  <input
                    type="email"
                    value={tmpRep.email}
                    onChange={(e) => setTmpRep({ ...tmpRep, email: e.target.value })}
                    placeholder="VD: nghia.tran@alphacapital.vn"
                    className="w-full text-xs bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-850 rounded-lg px-2.5 py-2 focus:outline-none focus:border-[#0097A7]"
                  />
                </div>

                <div className="flex flex-col gap-1.5 py-1">
                  <label className="flex items-center gap-2 text-xs font-semibold cursor-pointer">
                    <input
                      type="checkbox"
                      checked={tmpRep.isLegalRepresentative}
                      onChange={(e) => setTmpRep({ ...tmpRep, isLegalRepresentative: e.target.checked })}
                      className="rounded border-slate-300 text-[#0097A7] focus:ring-[#0097A7]"
                    />
                    <span>Đại diện pháp luật</span>
                  </label>
                  <label className="flex items-center gap-2 text-xs font-semibold cursor-pointer">
                    <input
                      type="checkbox"
                      checked={tmpRep.isPrimaryDecisionMaker}
                      onChange={(e) => setTmpRep({ ...tmpRep, isPrimaryDecisionMaker: e.target.checked })}
                      className="rounded border-slate-300 text-[#0097A7] focus:ring-[#0097A7]"
                    />
                    <span>Quyết định chính</span>
                  </label>
                </div>
              </div>
            </div>

            {/* Danh sách người đại diện đã gán */}
            <div className="space-y-2">
              <span className="text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest block">
                Danh sách người đại diện ({repFields.length})
              </span>
              {repFields.length === 0 ? (
                <div className="text-center p-6 bg-slate-50/50 dark:bg-slate-900/10 rounded-xl text-slate-450 text-xs">
                  Chưa khai báo người đại diện chính thức. Hãy thêm ít nhất một người đại diện.
                </div>
              ) : (
                <div className="space-y-2.5 max-h-48 overflow-y-auto">
                  {repFields.map((field, index) => {
                    const r = watch(`representatives.${index}`);
                    return (
                      <div 
                        key={field.id}
                        className="flex items-start justify-between p-3.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-850/75 rounded-xl hover:border-[#0097A7]/40 transition-all font-mono"
                      >
                        <div className="text-left space-y-1.5 font-sans">
                          <div className="flex items-center gap-2">
                            <span className="text-xs font-black text-slate-900 dark:text-white">{r?.fullName}</span>
                            <span className="text-[10px] font-bold text-slate-400 bg-slate-100 dark:bg-slate-800 px-1.5 py-0.5 rounded uppercase">{r?.position}</span>
                            {r?.isLegalRepresentative && <span className="text-[9px] font-black text-emerald-500 bg-emerald-500/10 px-1.5 py-0.5 rounded">ĐD Pháp Luật</span>}
                            {r?.isPrimaryDecisionMaker && <span className="text-[9px] font-black text-teal-500 bg-teal-500/10 px-1.5 py-0.5 rounded">Quyết Định Chính</span>}
                          </div>
                          <div className="grid grid-cols-2 gap-x-5 gap-y-0.5 text-[10px] text-slate-500 leading-normal">
                            <span className="flex items-center gap-1"><MapPin size={10} className="text-slate-400" /> CMND/CCCD: {r?.idNumber} (Ngày cấp: {r?.idIssueDate}, Nơi cấp: {r?.idIssuePlace})</span>
                            <span className="flex items-center gap-1"><Phone size={10} className="text-slate-400" /> SĐT: {r?.phone}</span>
                            <span className="flex items-center gap-1 col-span-2"><Mail size={10} className="text-slate-400" /> Email: {r?.email}</span>
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => removeRep(index)}
                          className="text-rose-450 hover:text-rose-600 bg-rose-500/5 hover:bg-rose-500/10 p-1.5 rounded-lg transition-colors cursor-pointer"
                        >
                          <Trash2 size={13} />
                        </button>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        )}

        {/* --- TAB 3: CỔ ĐÔNG LỚN --- */}
        {activeTab === 'shareholders' && (
          <div className="space-y-5 animate-fadeIn">
            {/* Form Thêm Cổ đông */}
            <div className="p-4 rounded-xl border border-dashed border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/10 space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest flex items-center gap-1.5">
                  <Percent size={12} className="text-[#0097A7]" /> Khai báo cổ đông thụ hưởng vốn chính
                </span>
                <button
                  type="button"
                  onClick={handleCreateTmpSh}
                  className="flex items-center gap-1 px-3 py-1.5 text-[10px] font-extrabold text-white bg-[#0097A7] hover:bg-[#00838F] rounded-lg transition-colors cursor-pointer uppercase tracking-wider shadow-sm"
                >
                  <Plus size={12} /> Thêm vào danh sách
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                <div className="space-y-1">
                  <label className="text-[9px] font-bold text-slate-400 dark:text-slate-500 uppercase">Tên Cổ Đông</label>
                  <input
                    type="text"
                    value={tmpSh.shareholderName}
                    onChange={(e) => setTmpSh({ ...tmpSh, shareholderName: e.target.value })}
                    placeholder="VD: Nguyễn Minh Hoàng"
                    className="w-full text-xs bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-850 rounded-lg px-2.5 py-2"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[9px] font-bold text-slate-400 dark:text-slate-500 uppercase">Tỷ lệ Sở Hữu (%)</label>
                  <input
                    type="number"
                    value={tmpSh.ownershipPercentage}
                    onChange={(e) => setTmpSh({ ...tmpSh, ownershipPercentage: Number(e.target.value) })}
                    className="w-full text-xs bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-850 rounded-lg px-2.5 py-1.5"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[9px] font-bold text-slate-400 dark:text-slate-500 uppercase">Vốn Đầu Tư Lũy Kế (VND)</label>
                  <input
                    type="number"
                    value={tmpSh.investedAmount}
                    onChange={(e) => setTmpSh({ ...tmpSh, investedAmount: Number(e.target.value) })}
                    className="w-full text-xs bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-850 rounded-lg px-2.5 py-1.5 font-bold text-[#0097A7]"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-[9px] font-bold text-slate-400 dark:text-slate-500 uppercase">Ghi chú quan hệ / Vai trò</label>
                <input
                  type="text"
                  value={tmpSh.relationshipNote}
                  onChange={(e) => setTmpSh({ ...tmpSh, relationshipNote: e.target.value })}
                  placeholder="VD: Đồng sáng lập Alpha Group, Đại diện vốn của tập đoàn ngoại"
                  className="w-full text-xs bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-850 rounded-lg px-2.5 py-2"
                />
              </div>
            </div>

            {/* Danh sách cổ đông thụ hưởng đã gán */}
            <div className="space-y-2">
              <span className="text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest block">
                Danh sách cổ đông hiện có ({shareholderFields.length})
              </span>
              {shareholderFields.length === 0 ? (
                <div className="text-center p-6 bg-slate-50/50 dark:bg-slate-900/10 rounded-xl text-slate-450 text-xs">
                  Chưa ghi nhận cổ đông lớn chiếm quyền kiểm soát nào.
                </div>
              ) : (
                <div className="space-y-2 max-h-48 overflow-y-auto">
                  {shareholderFields.map((field, index) => {
                    const s = watch(`majorShareholders.${index}`);
                    return (
                      <div 
                        key={field.id}
                        className="flex items-center justify-between p-3.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-850/75 rounded-xl text-xs font-mono"
                      >
                        <div className="text-left font-sans">
                          <div className="flex items-center gap-2">
                            <span className="font-bold text-slate-800 dark:text-white leading-none">{s?.shareholderName}</span>
                            <span className="text-[10px] font-black text-amber-500 bg-amber-500/10 px-1.5 py-0.5 rounded font-mono">SỞ HỮU {s?.ownershipPercentage}%</span>
                          </div>
                          <div className="text-[10px] text-slate-500 font-bold mt-1 inline-flex items-center gap-1">
                            <DollarSign size={10} className="text-[#0097A7]" />
                            Vốn thực tế: {new Intl.NumberFormat('vi-VN').format(s?.investedAmount || 0)} VND
                            {s?.relationshipNote && <span className="text-slate-400 dark:text-slate-600 font-medium ml-2">({s.relationshipNote})</span>}
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => removeShareholder(index)}
                          className="text-rose-455 hover:text-rose-600 bg-rose-500/5 hover:bg-rose-500/10 p-1.5 rounded-lg transition-colors cursor-pointer"
                        >
                          <Trash2 size={13} />
                        </button>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        )}

        {/* --- TAB 4: CẤU TRÚC RA QUYẾT ĐỊNH --- */}
        {activeTab === 'decision' && (
          <div className="space-y-4 animate-fadeIn">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Loại hình cấu trúc */}
              <div className="space-y-1">
                <label className="text-[10px] font-black tracking-wider text-slate-400 dark:text-slate-500 uppercase flex items-center gap-1">
                  Mô hình cấu trúc biểu quyết <span className="text-rose-500">*</span>
                </label>
                <select
                  {...register('decisionMaking.structureType')}
                  className="w-full text-xs bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl px-3 py-2.5 focus:outline-none focus:border-[#0097A7] dark:focus:border-teal-400"
                >
                  <option value="board">Hội Đồng Quản Trị (Board of Directors)</option>
                  <option value="individual">Cá Nhân Ra Quyết Định Độc Lập</option>
                  <option value="committee">Đại Hội Đồng Cổ Đông / Ban Đặc Nhiệm</option>
                  <option value="family">Gia Tộc / Hội Đồng Người Thừa Kế</option>
                </select>
                {(errors.decisionMaking as any)?.structureType && <p className="text-[10px] text-rose-500 font-bold">{(errors.decisionMaking as any).structureType.message}</p>}
              </div>

              {/* Ngưỡng biểu quyết thông qua tối thiểu */}
              <div className="space-y-1">
                <label className="text-[10px] font-black tracking-wider text-slate-400 dark:text-slate-500 uppercase">
                  Ngưỡng Biểu Quyết Thông Qua tối thiểu (%)
                </label>
                <input
                  type="number"
                  {...register('decisionMaking.votingThreshold')}
                  placeholder="VD: 65"
                  className="w-full text-xs bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl px-3 py-2.5 focus:outline-none focus:border-[#0097A7] dark:focus:border-teal-400 font-mono"
                />
              </div>

              {/* Hạn mức phê duyệt độc lập (VND) */}
              <div className="space-y-1">
                <label className="text-[10px] font-black tracking-wider text-slate-400 dark:text-slate-500 uppercase flex items-center gap-1">
                  Hạn Mức Phê Phán Đột Xuất Độc Lập (VND) <span className="text-rose-500">*</span>
                </label>
                <input
                  type="number"
                  {...register('decisionMaking.approvalLimit')}
                  placeholder="VD: 5000000000"
                  className="w-full text-xs bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl px-3 py-2.5 focus:outline-none focus:border-[#0097A7] dark:focus:border-teal-400 font-mono font-bold"
                />
                {(errors.decisionMaking as any)?.approvalLimit && <p className="text-[10px] text-rose-500 font-bold">{(errors.decisionMaking as any).approvalLimit.message}</p>}
              </div>

              {/* Ngày quy chuẩn có hiệu lực */}
              <div className="space-y-1">
                <label className="text-[10px] font-black tracking-wider text-slate-400 dark:text-slate-500 uppercase">
                  Ngày quy định có hiệu lực
                </label>
                <input
                  type="date"
                  {...register('decisionMaking.effectiveDate')}
                  className="w-full text-xs bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl px-3 py-2.5 focus:outline-none focus:border-[#0097A7] dark:focus:border-teal-400"
                />
              </div>
            </div>

            {/* Checkbox conditional requirements */}
            <div className="flex flex-col gap-2 p-4 bg-slate-50/50 dark:bg-slate-900/10 rounded-xl border border-slate-200/50 dark:border-slate-800/80">
              <span className="text-[9px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest block">Điều kiện phê duyệt tối thượng</span>
              <div className="flex flex-col md:flex-row gap-4 mt-1.5">
                <label className="flex items-center gap-2 text-xs font-semibold cursor-pointer">
                  <input
                    type="checkbox"
                    {...register('decisionMaking.requiresBoardApproval')}
                    className="rounded border-slate-300 text-[#0097A7] focus:ring-[#0097A7]"
                  />
                  <span>Bắt buộc có Nghị Quyết HĐQT đồng thuận</span>
                </label>

                <label className="flex items-center gap-2 text-xs font-semibold cursor-pointer">
                  <input
                    type="checkbox"
                    {...register('decisionMaking.requiresShareholderApproval')}
                    className="rounded border-slate-300 text-[#0097A7] focus:ring-[#0097A7]"
                  />
                  <span>Bắt buộc biểu quyết Đại hội cổ đông</span>
                </label>
              </div>
            </div>

            {/* Chi tiết nguyên tắc biểu quyết */}
            <div className="space-y-1">
              <label className="text-[10px] font-black tracking-wider text-slate-400 dark:text-slate-500 uppercase">
                Nguyên Tắc / Chi tiết quy định biểu quyết đặc thù
              </label>
              <textarea
                {...register('decisionMaking.notes')}
                rows={3}
                placeholder="VD: Các quyết định đầu tư tài sản có giá trị rủi ro trên 10 tỷ bắt buộc đồng thuận tối thiểu 3 thành viên Ban đặc nhiệm..."
                className="w-full text-xs bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl px-3 py-2.5 focus:outline-none focus:border-[#0097A7] dark:focus:border-teal-400"
              />
            </div>
          </div>
        )}
      </div>
    </DataForm>
  );
}
