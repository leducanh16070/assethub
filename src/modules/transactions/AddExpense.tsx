import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTransactions } from './TransactionsContext';
import { ExpenseTransaction } from './types';
import { StickyBar } from '../../components/StickyBar';
import { 
  FolderIcon, 
  UploadCloud, 
  Trash2, 
  Info, 
  CheckCircle, 
  X, 
  AlertTriangle, 
  ExternalLink 
} from 'lucide-react';

export const AddExpense: React.FC = () => {
  const navigate = useNavigate();
  const { projects, approvers, addTransaction } = useTransactions();

  // State fields
  const [projectId, setProjectId] = useState('');
  const [category, setCategory] = useState<'Vận hành' | 'Hoa hồng' | 'Marketing' | 'Khác' | ''>('');
  const [amountInput, setAmountInput] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<'Chuyển khoản' | 'Tiền mặt' | 'Thẻ tín dụng'>('Chuyển khoản');
  const [expectedApproverId, setExpectedApproverId] = useState('');
  const [notes, setNotes] = useState('');
  
  // Simulated file attachment
  const [attachment, setAttachment] = useState<{ name: string; size: string } | null>({
    name: 'HOA_DON_VAT_001.PDF',
    size: '1.2 MB'
  });

  // Validation errors
  const [errors, setErrors] = useState<{ [key: string]: string }>({});
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  // Form math
  const amount = parseFloat(amountInput) || 0;
  const vatAmount = Math.round(amount * 0.1);
  const totalAmount = amount + vatAmount;

  const handleSimulateUpload = () => {
    setAttachment({
      name: `CHUNG_TU_CHI_PHI_${Math.floor(100 + Math.random() * 900)}.PDF`,
      size: `${(Math.random() * 3 + 0.5).toFixed(1)} MB`
    });
  };

  const handleRemoveAttachment = () => {
    setAttachment(null);
  };

  const validateForm = () => {
    const errs: { [key: string]: string } = {};
    if (!projectId) errs.project = 'Vui lòng chọn dự án liên quan';
    if (!category) errs.category = 'Vui lòng phân loại hạng mục chi phí';
    if (!amountInput || amount <= 0) errs.amount = 'Số tiền chi phí phải lớn hơn 0 VND';
    if (!expectedApproverId) errs.approver = 'Vui lòng chọn người phê duyệt dự kiến';
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = (status: 'Chờ duyệt' | 'Nháp') => {
    if (status === 'Chờ duyệt' && !validateForm()) {
      return;
    }

    // Prepare mock data insert
    const selectedProj = projects.find(p => p.id === projectId)?.name || 'Dự án khác';
    const selectedApprover = approvers.find(a => a.id === expectedApproverId)?.name || 'Bộ phận Kế toán';

    const newExpense: Omit<ExpenseTransaction, 'id'> = {
      date: new Date().toISOString().split('T')[0],
      type: 'expense',
      projectOrAsset: selectedProj,
      amount: amount,
      status: status,
      executor: 'Nguyễn Văn A',
      notes: notes || undefined,
      attachment: attachment,
      category: category as any || 'Khác',
      paymentMethod: paymentMethod,
      expectedApprover: selectedApprover,
      vatAmount: vatAmount,
      totalAmount: totalAmount
    };

    addTransaction(newExpense);

    setSuccessMsg(`Ghi nhận và ${status === 'Chờ duyệt' ? 'gửi phê duyệt' : 'lưu nháp'} giao dịch thành công!`);
    
    setTimeout(() => {
      setSuccessMsg(null);
      navigate('/transactions/history');
    }, 1500);
  };

  const formatVND = (value: number) => {
    return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(value);
  };

  return (
    <div className="space-y-6">
      {/* Dynamic StickyBar breadcrumb */}
      <StickyBar 
        title="Ghi nhận Chi phí" 
        subtitle="ORDINEX  >  CHI PHÍ  >  GHI NHẬN MỚI" 
        badgeLabel="Chi phí mới"
        badgeColor="amber"
      />

      {successMsg && (
        <div className="bg-emerald-500/10 border border-emerald-500/20 text-emerald-600 dark:text-emerald-400 p-4 rounded-xl flex items-center gap-3 animate-pulse">
          <CheckCircle size={18} />
          <span className="text-xs font-bold uppercase tracking-wider">{successMsg}</span>
        </div>
      )}

      {/* Hero Form Header block */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h2 className="text-3xl font-extrabold text-slate-900 dark:text-white uppercase tracking-tight">Phiếu Chi Mới</h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 max-w-2xl">
            Cung cấp thông tin chi tiết về khoản chi để hệ thống tự động phân loại và chuyển đến bộ phận phê duyệt liên quan.
          </p>
        </div>
        <div className="flex gap-2 w-full md:w-auto shrink-0">
          <button 
            type="button"
            onClick={() => navigate('/transactions/history')}
            className="flex-1 md:flex-none px-5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 font-bold text-[11px] uppercase tracking-wider hover:bg-slate-50 dark:hover:bg-slate-900/60 transition-all cursor-pointer"
          >
            Hủy bỏ
          </button>
          <button 
            type="button"
            onClick={() => handleSubmit('Nháp')}
            className="flex-1 md:flex-none px-5 py-2.5 rounded-xl bg-slate-900 dark:bg-slate-800 hover:bg-slate-800 text-white font-bold text-[11px] uppercase tracking-wider flex items-center justify-center gap-2 transition-all cursor-pointer shadow-md"
          >
            <FolderIcon size={13} />
            Lưu bản nháp
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left main grids */}
        <div className="lg:col-span-2 space-y-6">
          
          {/* Card 1: THÔNG TIN CƠ BẢN */}
          <div className="bg-white dark:bg-slate-950 rounded-2xl border border-slate-200/80 dark:border-slate-800/80 p-6 space-y-6 shadow-sm">
            <h3 className="text-xs font-black text-[#0097A7] uppercase tracking-widest border-b border-slate-100 dark:border-slate-900 pb-3">
              Thông tin cơ bản
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Dự án liên quan */}
              <div className="flex flex-col gap-1.5">
                <label className="text-[10px] font-black uppercase text-slate-400 tracking-wider">
                  Dự án liên quan *
                </label>
                <div className="relative">
                  <select
                    value={projectId}
                    onChange={(e) => {
                      setProjectId(e.target.value);
                      if (errors.project) setErrors(prev => ({ ...prev, project: '' }));
                    }}
                    className={`w-full px-4 py-3 rounded-xl border ${
                      errors.project ? 'border-rose-500' : 'border-slate-200 dark:border-slate-800'
                    } bg-slate-50/50 dark:bg-slate-900/50 text-slate-900 dark:text-white font-medium text-xs focus:ring-1 focus:ring-[#0097A7] focus:outline-none transition-all appearance-none cursor-pointer`}
                  >
                    <option value="">Chọn dự án...</option>
                    {projects.map((proj) => (
                      <option key={proj.id} value={proj.id}>
                        {proj.name}
                      </option>
                    ))}
                  </select>
                </div>
                {errors.project && (
                  <span className="text-[10px] font-bold text-rose-500">{errors.project}</span>
                )}
              </div>

              {/* Hạng mục chi phí */}
              <div className="flex flex-col gap-1.5">
                <label className="text-[10px] font-black uppercase text-slate-400 tracking-wider">
                  Hạng mục chi phí *
                </label>
                <div className="relative">
                  <select
                    value={category}
                    onChange={(e) => {
                      setCategory(e.target.value as any);
                      if (errors.category) setErrors(prev => ({ ...prev, category: '' }));
                    }}
                    className={`w-full px-4 py-3 rounded-xl border ${
                      errors.category ? 'border-rose-500' : 'border-slate-200 dark:border-slate-800'
                    } bg-slate-50/50 dark:bg-slate-900/50 text-slate-900 dark:text-white font-medium text-xs focus:ring-1 focus:ring-[#0097A7] focus:outline-none transition-all appearance-none cursor-pointer`}
                  >
                    <option value="">Phân loại chi phí...</option>
                    <option value="Vận hành">Vận hành</option>
                    <option value="Hoa hồng">Hoa hồng</option>
                    <option value="Marketing">Marketing</option>
                    <option value="Khác">Khác</option>
                  </select>
                </div>
                {errors.category && (
                  <span className="text-[10px] font-bold text-rose-500">{errors.category}</span>
                )}
              </div>
            </div>

            {/* Số tiền chi trả */}
            <div className="flex flex-col gap-2 pt-2 border-t border-slate-100 dark:border-slate-900">
              <label className="text-[10px] font-black uppercase text-slate-400 tracking-wider flex items-center justify-between">
                <span>Số tiền (VND) *</span>
                {amount > 0 && <span className="text-slate-500 font-mono text-xs">{formatVND(amount)}</span>}
              </label>
              <div className="relative flex items-center md:max-w-md">
                <input
                  type="number"
                  placeholder="0.00"
                  value={amountInput}
                  onChange={(e) => {
                    setAmountInput(e.target.value);
                    if (errors.amount) setErrors(prev => ({ ...prev, amount: '' }));
                  }}
                  className={`w-full px-4 py-3 bg-slate-50/50 dark:bg-slate-900/50 text-slate-900 dark:text-white font-mono text-2xl font-extrabold rounded-xl border ${
                    errors.amount ? 'border-rose-500' : 'border-slate-200 dark:border-slate-800'
                  } focus:outline-none focus:ring-1 focus:ring-[#0097A7] transition-all`}
                />
                <span className="absolute right-4 font-black font-mono text-slate-400 text-xs">VND</span>
              </div>
              {errors.amount && (
                <span className="text-[10px] font-bold text-rose-500">{errors.amount}</span>
              )}
            </div>
          </div>

          {/* Card 2: CHI TIẾT GIAO DỊCH */}
          <div className="bg-white dark:bg-slate-950 rounded-2xl border border-slate-200/80 dark:border-slate-800/80 p-6 space-y-6 shadow-sm">
            <h3 className="text-xs font-black text-[#0097A7] uppercase tracking-widest border-b border-slate-100 dark:border-slate-900 pb-3">
              Chi tiết giao dịch
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Phương thức thanh toán */}
              <div className="flex flex-col gap-2">
                <label className="text-[10px] font-black uppercase text-slate-400 tracking-wider">
                  Phương thức thanh toán *
                </label>
                <div id="payment-methods-group" className="grid grid-cols-3 gap-2 bg-slate-50/50 dark:bg-slate-900/50 p-1.5 rounded-xl border border-slate-150 dark:border-slate-850">
                  {(['Chuyển khoản', 'Tiền mặt', 'Thẻ tín dụng'] as const).map((method) => {
                    const isActive = paymentMethod === method;
                    return (
                      <button
                        key={method}
                        type="button"
                        onClick={() => setPaymentMethod(method)}
                        className={`text-[10px] font-bold py-2 px-1 rounded-lg uppercase tracking-wider transition-all text-center cursor-pointer ${
                          isActive
                            ? 'bg-slate-900 dark:bg-slate-800 text-white shadow-sm'
                            : 'text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                        }`}
                      >
                        {method}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Người phê duyệt dự kiến */}
              <div className="flex flex-col gap-1.5">
                <label className="text-[10px] font-black uppercase text-slate-400 tracking-wider">
                  Người phê duyệt dự kiến *
                </label>
                <div className="relative">
                  <select
                    value={expectedApproverId}
                    onChange={(e) => {
                      setExpectedApproverId(e.target.value);
                      if (errors.approver) setErrors(prev => ({ ...prev, approver: '' }));
                    }}
                    className={`w-full px-4 py-3 rounded-xl border ${
                      errors.approver ? 'border-rose-500' : 'border-slate-200 dark:border-slate-800'
                    } bg-slate-50/50 dark:bg-slate-900/50 text-slate-900 dark:text-white font-medium text-xs focus:ring-1 focus:ring-[#0097A7] focus:outline-none transition-all appearance-none cursor-pointer`}
                  >
                    <option value="">Chọn quản lý phê duyệt...</option>
                    {approvers.map((appr) => (
                      <option key={appr.id} value={appr.id}>
                        {appr.name} ({appr.role})
                      </option>
                    ))}
                  </select>
                </div>
                {errors.approver && (
                  <span className="text-[10px] font-bold text-rose-500">{errors.approver}</span>
                )}
              </div>
            </div>

            {/* Ghi chú chi tiết */}
            <div className="flex flex-col gap-1.5">
              <label className="text-[10px] font-black uppercase text-slate-400 tracking-wider">
                Ghi chú chi tiết
              </label>
              <textarea
                placeholder="Mô tả mục đích chi phí hoặc nội dung đặc biệt..."
                rows={4}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/50 text-slate-900 dark:text-white font-medium text-xs focus:ring-1 focus:ring-[#0097A7] focus:outline-none transition-all"
              />
            </div>
          </div>
          
          {/* Big custom record button on layout bottom-left as requested */}
          <div className="pt-2">
            <button
              type="button"
              onClick={() => handleSubmit('Chờ duyệt')}
              className="px-6 py-3.5 rounded-xl bg-[#0097A7] hover:bg-[#00838F] text-white font-black text-xs uppercase tracking-wider transition-all shadow-md flex items-center gap-2 cursor-pointer"
            >
              RECORD TRANSACTION
            </button>
          </div>

        </div>

        {/* Right sidebars */}
        <div className="space-y-6">
          
          {/* Block: CHỨNG TỪ LIÊN QUAN */}
          <div className="bg-white dark:bg-slate-950 rounded-2xl border border-slate-200/80 dark:border-slate-800/80 p-6 space-y-4 shadow-sm">
            <h3 className="text-xs font-black text-slate-800 dark:text-slate-200 uppercase tracking-widest">
              Chứng từ liên quan
            </h3>

            {/* Simulating Dropzone */}
            <div 
              onClick={handleSimulateUpload}
              className="border-2 border-dashed border-slate-200 dark:border-slate-800 rounded-xl p-6 text-center cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-900/40 transition-colors flex flex-col items-center justify-center gap-2 group"
            >
              <UploadCloud size={32} className="text-slate-300 group-hover:text-[#0097A7] transition-colors" />
              <div className="text-[10px] font-bold uppercase tracking-wider text-slate-600 dark:text-slate-400">
                Tải lên chứng từ
              </div>
              <p className="text-[9px] text-slate-400">
                PDF, JPG, PNG (Max 10MB)
              </p>
              <p className="text-[8px] text-[#0097A7] italic mt-1">
                Kích chuột để giả lập tải tệp
              </p>
            </div>

            {/* Displaying active attachment */}
            {attachment && (
              <div className="flex items-center justify-between border border-slate-100 dark:border-slate-900 bg-slate-55/60 dark:bg-slate-900/60 p-3 rounded-xl text-xs">
                <div className="flex items-center gap-2 overflow-hidden">
                  <span className="p-1.5 rounded-md bg-slate-100 dark:bg-slate-850 text-slate-500 shrink-0 font-mono text-[9px] font-black uppercase">
                    PDF
                  </span>
                  <div className="overflow-hidden">
                    <p className="font-bold text-slate-700 dark:text-slate-300 truncate text-[10px]">
                      {attachment.name}
                    </p>
                    <p className="text-[9px] text-slate-400 font-mono leading-none">
                      {attachment.size}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={handleRemoveAttachment}
                  className="p-1 hover:bg-rose-50 dark:hover:bg-rose-950/20 text-slate-400 hover:text-rose-500 rounded-lg transition-colors cursor-pointer"
                >
                  <X size={14} />
                </button>
              </div>
            )}
          </div>

          {/* Block: TỔNG KẾT DỰ KIẾN (Dark slate colored card) */}
          <div className="bg-slate-950 dark:bg-[#080d19] rounded-2xl p-6 space-y-6 shadow-xl text-white border border-slate-900">
            <div>
              <span className="text-[9px] font-black tracking-widest text-[#0097A7] uppercase block">Phân tích chi tiêu</span>
              <h3 className="text-xs font-black uppercase tracking-wider text-slate-300 mt-0.5">
                Tổng kết dự kiến
              </h3>
            </div>

            <div className="space-y-1">
              <div className="text-3xl font-black tracking-tight text-white font-mono leading-none">
                {formatVND(totalAmount)}
              </div>
              <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">
                ĐÃ GỒM VAT
              </p>
            </div>

            <div className="border-t border-slate-850 pt-4 space-y-3.5 text-xs font-bold uppercase tracking-wider">
              <div className="flex items-center justify-between">
                <span className="text-[10px] text-slate-450">Thuế VAT (10%)</span>
                <span className="text-slate-200 font-mono">{amount > 0 ? formatVND(vatAmount) : '--'}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-[10px] text-slate-455">Trạng thái</span>
                <span className="text-teal-400 tracking-widest font-extrabold text-[10px]">
                  SẴN SÀNG GỬI
                </span>
              </div>
            </div>

            <button
              type="button"
              onClick={() => handleSubmit('Chờ duyệt')}
              className="w-full py-4 text-center text-xs font-black uppercase tracking-widest bg-white hover:bg-slate-100 text-slate-950 rounded-xl transition-all font-sans cursor-pointer shadow-md"
            >
              Gửi phê duyệt
            </button>
          </div>

          {/* Info rule alert */}
          <div className="bg-slate-100 dark:bg-slate-900/50 p-4 rounded-xl border border-slate-200/50 dark:border-slate-850 text-xs text-slate-500 dark:text-slate-400 flex gap-3 leading-relaxed">
            <Info size={16} className="text-[#0097A7] shrink-0 mt-0.5" />
            <p className="text-[11px]">
              Các khoản chi trên <strong className="text-slate-900 dark:text-slate-200 font-extrabold">50.000.000 VND</strong> sẽ cần thêm sự phê duyệt từ <strong className="text-[#0097A7]">Giám đốc Tài chính</strong> theo quy định của Elysium Ledger.
            </p>
          </div>

          {/* Alert high limit check warning */}
          {amount > 50000000 && (
            <div className="bg-amber-500/10 border border-amber-500/20 text-amber-600 dark:text-amber-400 p-4 rounded-xl text-xs flex gap-3 animate-fadeIn">
              <AlertTriangle size={16} className="shrink-0 mt-0.5" />
              <div>
                <strong className="block font-black uppercase tracking-wider text-[10px]">Yêu cầu phê duyệt đặc biệt</strong>
                <p className="text-[11px] mt-0.5 leading-relaxed">
                  Giao dịch này trị giá {formatVND(amount)}, vượt quá hạn mức thông thường. Bản phân bổ này sẽ được gửi trực tiếp đến CFO Trần Minh Hoàng để giám sát.
                </p>
              </div>
            </div>
          )}

        </div>
      </div>
    </div>
  );
};
