import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTransactions } from './TransactionsContext';
import { RevenueTransaction } from './types';
import { StickyBar } from '../../components/StickyBar';
import { 
  FileText, 
  Upload, 
  CheckCircle, 
  X, 
  HelpCircle, 
  ArrowRight,
  ShieldCheck
} from 'lucide-react';

export const AddRevenue: React.FC = () => {
  const navigate = useNavigate();
  const { addTransaction, transactions } = useTransactions();

  // Next transaction sequence estimation
  const nextIdValue = `TXN-ORD-2026-${String(transactions.length + 1).padStart(3, '0')}`;

  // Form states
  const [projectOrAsset, setProjectOrAsset] = useState('');
  const [revenueType, setRevenueType] = useState<RevenueTransaction['revenueType']>('Cho thuê tài sản');
  const [amountInput, setAmountInput] = useState('');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [executor, setExecutor] = useState('Nguyễn Văn A');
  const [riskLevel, setRiskLevel] = useState<RevenueTransaction['riskLevel']>('Thấp');
  const [transparencyLevel, setTransparencyLevel] = useState<RevenueTransaction['transparencyLevel']>('Rất Cao');
  const [notes, setNotes] = useState('');

  // Simulated file attachment
  const [attachment, setAttachment] = useState<{ name: string; size: string } | null>(null);

  // Validation / Message alerts
  const [errors, setErrors] = useState<{ [key: string]: string }>({});
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const amount = parseFloat(amountInput) || 0;

  const handleSimulateUpload = () => {
    setAttachment({
      name: `CHUNG_TU_DOANH_THU_${Math.floor(200 + Math.random() * 800)}.PNG`,
      size: `${(Math.random() * 2 + 0.2).toFixed(1)} MB`
    });
  };

  const handleRemoveAttachment = () => {
    setAttachment(null);
  };

  const validateForm = () => {
    const errs: { [key: string]: string } = {};
    if (!projectOrAsset.trim()) errs.projectOrAsset = 'Vui lòng cung cấp tên dự án hoặc tài sản';
    if (!amountInput || amount <= 0) errs.amount = 'Doanh thu phát sinh phải lớn hơn 0 VND';
    if (!date) errs.date = 'Vui lòng điền ngày ghi nhận doanh thu';
    if (!executor.trim()) errs.executor = 'Vui lòng nhập người thực hiện giao dịch';
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = (status: 'Chờ duyệt' | 'Nháp') => {
    if (status === 'Chờ duyệt' && !validateForm()) {
      return;
    }

    const newRevenue: Omit<RevenueTransaction, 'id'> = {
      date: date,
      type: 'revenue',
      projectOrAsset: projectOrAsset,
      amount: amount,
      status: status,
      executor: executor,
      notes: notes || undefined,
      attachment: attachment,
      revenueType: revenueType,
      riskLevel: riskLevel,
      transparencyLevel: transparencyLevel
    };

    addTransaction({
      ...newRevenue,
      id: nextIdValue
    });

    setSuccessMsg(`Ghi nhận và ${status === 'Chờ duyệt' ? 'gửi phê duyệt' : 'lưu nháp'} doanh thu mới thành công!`);

    setTimeout(() => {
      setSuccessMsg(null);
      navigate('/transactions/history');
    }, 1500);
  };

  const formatVND = (value: number) => {
    return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(value);
  };

  // Safe color mapper for risk levels slider
  const getRiskColor = (level: string) => {
    switch (level) {
      case 'Rất Cao': return 'bg-rose-600 text-rose-600';
      case 'Cao': return 'bg-amber-600 text-amber-600';
      case 'Trung bình': return 'bg-blue-600 text-blue-600';
      default: return 'bg-emerald-600 text-emerald-600';
    }
  };

  return (
    <div className="space-y-6">
      {/* Dynamic StickyBar */}
      <StickyBar 
        title="Ghi nhận doanh thu" 
        subtitle="ORDINEX  >  DOANH THU  >  KÊ KHAI THU NHẬP" 
        badgeLabel="Doanh thu mới"
        badgeColor="emerald"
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
          <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest block">Thủ tục tài chính</span>
          <h2 className="text-3xl font-extrabold text-slate-900 dark:text-white uppercase tracking-tight mt-0.5">
            Chi tiết luồng doanh thu mới
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 max-w-2xl leading-relaxed">
            Vui lòng nhập chính xác thông tin doanh thu phát sinh từ tài sản hoặc dự án. Mọi dữ liệu sẽ được chuyển đến bộ phận kiểm toán sau khi gửi phê duyệt.
          </p>
        </div>
        <div className="text-right shrink-0">
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block">ID GIAO DỊCH</span>
          <span className="text-sm font-mono font-extrabold text-slate-700 dark:text-slate-300">
            #{nextIdValue}
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Left Column Fields details block */}
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white dark:bg-slate-950 rounded-2xl border border-slate-200/85 dark:border-slate-800/85 p-6 md:p-8 space-y-6 shadow-sm">
            
            {/* Tên dự án hoặc tài sản */}
            <div className="flex flex-col gap-1.5 focus-within:text-[#0097A7] transition-all">
              <label className="text-[10px] font-black uppercase text-slate-400 tracking-wider">
                Tên dự án hoặc tài sản *
              </label>
              <input
                type="text"
                value={projectOrAsset}
                onChange={(e) => {
                  setProjectOrAsset(e.target.value);
                  if (errors.projectOrAsset) setErrors(prev => ({ ...prev, projectOrAsset: '' }));
                }}
                placeholder="Nhập tên dự án đầu tư hoặc tài sản thụ hưởng..."
                className={`w-full px-0 py-3 border-b ${
                  errors.projectOrAsset ? 'border-rose-500' : 'border-slate-200 dark:border-slate-800/80'
                } bg-transparent text-slate-900 dark:text-white font-semibold text-sm placeholder:text-slate-350 dark:placeholder:text-slate-600 focus:outline-none focus:border-[#0097A7] transition-colors`}
              />
              {errors.projectOrAsset && (
                <span className="text-[10px] font-bold text-rose-500">{errors.projectOrAsset}</span>
              )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2">
              {/* Loại doanh thu */}
              <div className="flex flex-col gap-1.5">
                <label className="text-[10px] font-black uppercase text-slate-400 tracking-wider">
                  Loại doanh thu *
                </label>
                <select
                  value={revenueType}
                  onChange={(e) => setRevenueType(e.target.value as any)}
                  className="w-full px-0 py-3 border-b border-slate-200 dark:border-slate-800/80 bg-transparent text-slate-950 dark:text-white font-semibold text-xs focus:outline-none focus:border-[#0097A7] cursor-pointer"
                >
                  <option value="Cho thuê tài sản">Cho thuê tài sản</option>
                  <option value="Cổ tức">Cổ tức</option>
                  <option value="Lài đầu tư">Lãi đầu tư</option>
                  <option value="Phí dịch vụ">Phí dịch vụ</option>
                  <option value="Khác">Khác</option>
                </select>
              </div>

              {/* Số tiền thu */}
              <div className="flex flex-col gap-1.5">
                <label className="text-[10px] font-black uppercase text-slate-400 tracking-wider flex items-center justify-between">
                  <span>Số tiền (VND) *</span>
                  {amount > 0 && <span className="text-[10px] text-slate-450 font-mono italic">{formatVND(amount)}</span>}
                </label>
                <input
                  type="number"
                  placeholder="0.00"
                  value={amountInput}
                  onChange={(e) => {
                    setAmountInput(e.target.value);
                    if (errors.amount) setErrors(prev => ({ ...prev, amount: '' }));
                  }}
                  className={`w-full px-0 py-3 border-b ${
                    errors.amount ? 'border-rose-500' : 'border-slate-200 dark:border-slate-800/80'
                  } bg-transparent text-slate-900 dark:text-white font-mono font-semibold text-sm placeholder:text-slate-350 focus:outline-none focus:border-[#0097A7] transition-colors`}
                />
                {errors.amount && (
                  <span className="text-[10px] font-bold text-rose-500">{errors.amount}</span>
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2">
              {/* Ngày ghi nhận */}
              <div className="flex flex-col gap-1.5">
                <label className="text-[10px] font-black uppercase text-slate-400 tracking-wider">
                  Ngày ghi nhận *
                </label>
                <input
                  type="date"
                  value={date}
                  onChange={(e) => {
                    setDate(e.target.value);
                    if (errors.date) setErrors(prev => ({ ...prev, date: '' }));
                  }}
                  className="w-full px-0 py-3 border-b border-slate-200 dark:border-slate-800/80 bg-transparent text-slate-950 dark:text-white font-semibold text-xs focus:outline-none focus:border-[#0097A7] cursor-pointer"
                />
                {errors.date && (
                  <span className="text-[10px] font-bold text-rose-500">{errors.date}</span>
                )}
              </div>

              {/* Người thực hiện */}
              <div className="flex flex-col gap-1.5">
                <label className="text-[10px] font-black uppercase text-slate-400 tracking-wider">
                  Người thực hiện *
                </label>
                <input
                  type="text"
                  value={executor}
                  onChange={(e) => {
                    setExecutor(e.target.value);
                    if (errors.executor) setErrors(prev => ({ ...prev, executor: '' }));
                  }}
                  placeholder="Người phụ trách kĩ thuật..."
                  className="w-full px-0 py-3 border-b border-slate-200 dark:border-slate-800/80 bg-transparent text-slate-950 dark:text-white font-semibold text-xs focus:outline-none focus:border-[#0097A7]"
                />
                {errors.executor && (
                  <span className="text-[10px] font-bold text-rose-500">{errors.executor}</span>
                )}
              </div>
            </div>

            {/* Ghi chú chi tiết */}
            <div className="flex flex-col gap-1.5 pt-2">
              <label className="text-[10px] font-black uppercase text-slate-400 tracking-wider">
                Mô tả chi tiết luồng doanh thu
              </label>
              <textarea
                placeholder="Nêu rõ thêm các điều khoản kỳ hạn quy đổi hoặc hợp đồng bảo trợ..."
                rows={3}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-800/80 bg-slate-50/50 dark:bg-slate-900/50 text-slate-900 dark:text-white font-medium text-xs focus:ring-1 focus:ring-[#0097A7] focus:outline-none transition-all"
              />
            </div>
          </div>
          
          {/* Bottom Record Button As Requested */}
          <div className="pt-2">
            <button
              type="button"
              onClick={() => handleSubmit('Chờ duyệt')}
              className="px-6 py-3.5 rounded-xl bg-[#0097A7] hover:bg-[#00838F] text-white font-black text-xs uppercase tracking-wider transition-all shadow-md flex items-center gap-2 cursor-pointer animate-pulse"
            >
              RECORD TRANSACTION
            </button>
          </div>
        </div>

        {/* Right Column sidebar block */}
        <div className="space-y-6">
          
          {/* Block: TỆP ĐÍNH KÈM CHỨNG TỪ */}
          <div className="bg-white dark:bg-slate-950 rounded-2xl border border-slate-200/85 dark:border-slate-800/85 p-6 space-y-4 shadow-sm">
            <h3 className="text-xs font-black text-slate-850 dark:text-slate-150 uppercase tracking-widest">
              Tệp đính kèm chứng từ
            </h3>

            {/* Simulated file drop with icon */}
            <div 
              onClick={handleSimulateUpload}
              className="border-2 border-dashed border-slate-200 dark:border-slate-800 rounded-xl p-6 text-center cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-900/40 transition-colors flex flex-col items-center justify-center gap-2 group"
            >
              <Upload size={28} className="text-slate-400 group-hover:text-[#0097A7] transition-all" />
              <div className="text-[10px] font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300">
                Tệp đính kèm chứng từ
              </div>
              <p className="text-[9px] text-slate-400">
                Kéo thả tệp PDF hoặc hình ảnh (Max 10MB)
              </p>
              <p className="text-[8px] text-[#0097A7] italic mt-1 leading-none">
                Nhấp chuột để giả lập tệp đính kèm
              </p>
            </div>

            {/* Display attached file if uploaded */}
            {attachment && (
              <div className="flex items-center justify-between border border-slate-100 dark:border-slate-950 bg-slate-55/60 dark:bg-slate-900/60 p-3 rounded-xl text-xs">
                <div className="flex items-center gap-2 overflow-hidden">
                  <FileText className="text-slate-400 shrink-0" size={16} />
                  <div className="overflow-hidden">
                    <p className="font-bold text-slate-800 dark:text-slate-200 truncate text-[10px]">
                      {attachment.name}
                    </p>
                    <p className="text-[9px] text-slate-550 font-mono">
                      {attachment.size}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={handleRemoveAttachment}
                  className="p-1 hover:bg-rose-50 dark:hover:bg-rose-950/20 text-slate-450 hover:text-rose-500 rounded-md transition-colors cursor-pointer"
                >
                  <X size={14} />
                </button>
              </div>
            )}
          </div>

          {/* Block: TÓM TẮT PHÂN LOẠI RỦI RO */}
          <div className="bg-white dark:bg-slate-950 rounded-2xl border border-slate-200/85 dark:border-slate-800/85 p-6 space-y-5 shadow-sm">
            <h3 className="text-xs font-black text-slate-850 dark:text-slate-150 uppercase tracking-widest border-b border-slate-100 dark:border-slate-900 pb-2">
              Tóm tắt phân loại rủi ro
            </h3>

            {/* Selection for Risk Level */}
            <div className="flex flex-col gap-2">
              <label className="text-[9px] font-black uppercase text-slate-400 tracking-wider">
                Mức độ rủi ro: <strong className="font-mono text-xs text-slate-700 dark:text-slate-300 ml-1">{riskLevel}</strong>
              </label>
              
              <div className="grid grid-cols-4 gap-1.5 p-1 bg-slate-50 dark:bg-slate-900 rounded-xl">
                {(['Thấp', 'Trung bình', 'Cao', 'Rất Cao'] as const).map((r) => {
                  const isSel = riskLevel === r;
                  return (
                    <button
                      key={r}
                      type="button"
                      onClick={() => setRiskLevel(r)}
                      className={`text-[9px] font-bold py-1.5 rounded-lg text-center cursor-pointer uppercase transition-all ${
                        isSel 
                          ? 'bg-slate-900 dark:bg-slate-850 text-white shadow-sm font-extrabold' 
                          : 'text-slate-400 hover:text-slate-750 dark:hover:text-slate-200'
                      }`}
                    >
                      {r}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Transparency level progress bar as shown in Image 27 */}
            <div className="space-y-2 pt-2 border-t border-slate-100 dark:border-slate-900">
              <div className="flex items-center justify-between text-xs">
                <span className="text-[9px] font-black uppercase text-slate-400 tracking-wider">Mức độ minh bạch</span>
                <span className="text-emerald-500 font-extrabold text-[10px] tracking-wide uppercase px-2 py-0.5 rounded-md bg-emerald-500/10 dark:bg-emerald-500/5">
                  📁 {transparencyLevel}
                </span>
              </div>
              
              <div className="flex gap-1.5">
                {(['Thấp', 'Trung bình', 'Cao', 'Rất Cao'] as const).map((t) => {
                  const levels = { 'Thấp': 1, 'Trung bình': 2, 'Cao': 3, 'Rất Cao': 4 };
                  const activeIndex = levels[transparencyLevel];
                  const currentIdx = levels[t];
                  const isPassed = currentIdx <= activeIndex;
                  return (
                    <button
                      key={t}
                      type="button"
                      onClick={() => setTransparencyLevel(t)}
                      className={`h-2 flex-grow rounded-full transition-all cursor-pointer ${
                        isPassed 
                          ? 'bg-emerald-500 dark:bg-emerald-450' 
                          : 'bg-slate-200 dark:bg-slate-850'
                      }`}
                      title={`Bấm để chuyển mức độ: ${t}`}
                    />
                  );
                })}
              </div>
            </div>
          </div>

          {/* Core Submit Approvals Block inside sidebar */}
          <div className="space-y-2 pt-2">
            <button
              type="button"
              onClick={() => handleSubmit('Chờ duyệt')}
              className="w-full py-4 bg-slate-950 hover:bg-slate-900 border border-slate-800 hover:border-slate-700 text-white font-black text-xs uppercase tracking-widest rounded-xl transition-all flex items-center justify-center gap-2 shadow-lg cursor-pointer"
            >
              <span>Gửi phê duyệt</span>
              <ArrowRight size={14} className="animate-pulse" />
            </button>
            <button
              type="button"
              onClick={() => handleSubmit('Nháp')}
              className="w-full py-3 bg-slate-100 hover:bg-slate-200 dark:bg-slate-900 dark:hover:bg-slate-850 text-slate-700 dark:text-slate-300 font-bold text-xs uppercase tracking-wider rounded-xl transition-all text-center cursor-pointer"
            >
              Lưu bản nháp
            </button>
          </div>

        </div>
      </div>

      {/* Styled inline mock footer shown in image 27 */}
      <div className="pt-8 border-t border-slate-200/50 dark:border-slate-800/40 flex flex-col md:flex-row items-center justify-between text-[10px] text-slate-400 dark:text-slate-500 font-mono tracking-wider uppercase">
        <p>© 2026 ORDINEX ECOSYSTEM. ALL RIGHTS RESERVED.</p>
        <div className="flex gap-4 mt-2 md:mt-0">
          <span>BẢO MẬT 256-BIT AES SHARED LOGGING</span>
          <span className="text-emerald-500 flex items-center gap-1">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-ping" />
            HỆ THỐNG TRỰC TUYẾN
          </span>
        </div>
      </div>

    </div>
  );
};
