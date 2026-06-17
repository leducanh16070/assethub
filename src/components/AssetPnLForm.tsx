import React, { useState, useEffect } from 'react';
import { AssetMonthlyPNL } from '../types';
import { AlertCircle, Check, X, Calendar, DollarSign, Wallet, FileText } from 'lucide-react';

interface AssetPnLFormProps {
  initialData?: AssetMonthlyPNL;
  onSubmit: (data: Omit<AssetMonthlyPNL, 'id' | 'assetId'> & { id?: string }) => void;
  onCancel: () => void;
  assetName: string;
}

export const AssetPnLForm: React.FC<AssetPnLFormProps> = ({
  initialData,
  onSubmit,
  onCancel,
  assetName
}) => {
  const [month, setMonth] = useState('');
  const [revenue, setRevenue] = useState('');
  const [expense, setExpense] = useState('');
  const [cashflow, setCashflow] = useState('');
  const [notes, setNotes] = useState('');
  
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    if (initialData) {
      const parts = initialData.month.split('-');
      setMonth(`${parts[0]}-${parts[1]}`);
      setRevenue(String(initialData.revenue));
      setExpense(String(initialData.expense));
      setCashflow(String(initialData.cashflow));
      setNotes(initialData.notes || '');
    } else {
      const d = new Date();
      const yr = d.getFullYear();
      const mth = String(d.getMonth() + 1).padStart(2, '0');
      setMonth(`${yr}-${mth}`);
      setRevenue('');
      setExpense('');
      setCashflow('');
      setNotes('');
    }
    setErrorMsg('');
  }, [initialData]);

  const revNum = parseFloat(revenue) || 0;
  const expNum = parseFloat(expense) || 0;
  const computedProfit = revNum - expNum;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    if (!month) {
      setErrorMsg('Vui lòng chọn tháng báo cáo.');
      return;
    }
    if (revenue === '' || isNaN(revNum) || revNum < 0) {
      setErrorMsg('Doanh thu yêu cầu là số hợp lệ không âm (>= 0).');
      return;
    }
    if (expense === '' || isNaN(expNum) || expNum < 0) {
      setErrorMsg('Chi phí yêu cầu là số hợp lệ không âm (>= 0).');
      return;
    }
    const cashNum = parseFloat(cashflow);
    if (cashflow === '' || isNaN(cashNum)) {
      setErrorMsg('Dòng tiền yêu cầu nhập giá trị hợp lệ.');
      return;
    }

    const payload: Omit<AssetMonthlyPNL, 'id' | 'assetId'> & { id?: string } = {
      month: `${month}-01`,
      revenue: revNum,
      expense: expNum,
      profit: computedProfit,
      cashflow: cashNum,
      notes
    };

    if (initialData?.id) {
      payload.id = initialData.id;
    }

    onSubmit(payload);
  };

  const formatVNDLive = (num: number) => {
    return new Intl.NumberFormat('vi-VN').format(num) + ' VND';
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/40 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl shadow-2xl w-full max-w-lg overflow-hidden animate-scaleIn flex flex-col max-h-[90vh]">
        
        {/* Header */}
        <div className="bg-slate-50 dark:bg-slate-950 px-6 py-5 border-b border-slate-150 dark:border-slate-850 flex items-center justify-between shrink-0">
          <div className="text-left">
            <span className="text-[10px] bg-[#0097A7] text-white font-black px-2 py-0.5 rounded-sm tracking-wider uppercase font-mono block w-fit mb-0.5">
              P&L KẾ TOÁN HÀNG THÁNG
            </span>
            <h3 className="text-sm font-extrabold text-slate-900 dark:text-white">
              {initialData ? 'Cập nhật báo cáo P&L' : 'Thêm mới báo cáo P&L'}
            </h3>
            <span className="text-[10px] text-slate-450 dark:text-slate-500 font-bold block truncate max-w-xs uppercase">
              Tài sản: {assetName}
            </span>
          </div>
          <button 
            type="button"
            onClick={onCancel}
            className="w-8 h-8 rounded-full hover:bg-slate-200 dark:hover:bg-slate-800 text-slate-450 hover:text-slate-900 dark:hover:text-white/80 transition-all flex items-center justify-center cursor-pointer"
          >
            <X size={15} />
          </button>
        </div>

        {/* Form body */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4 overflow-y-auto flex-1 text-left">
          
          {errorMsg && (
            <div className="flex items-start gap-2.5 p-3.5 bg-rose-50 dark:bg-rose-950/20 border border-rose-150 dark:border-rose-900/30 rounded-xl text-[11px] text-[#EF4444] dark:text-rose-450 font-bold">
              <AlertCircle size={15} className="shrink-0 mt-0.5" />
              <span>{errorMsg}</span>
            </div>
          )}

          {/* Month selective field */}
          <div className="space-y-1 text-left">
            <label className="text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest block font-mono">
              Khoảng thời gian (Tháng) *
            </label>
            <div className="relative">
              <input 
                type="month"
                required
                value={month}
                onChange={e => setMonth(e.target.value)}
                className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl font-mono text-xs font-bold text-slate-800 dark:text-white px-3.5 py-2.5 focus:outline-none focus:border-[#0097A7] transition-all"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Revenue */}
            <div className="space-y-1 text-left">
              <label className="text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest block font-mono">
                Doanh thu (Revenue) *
              </label>
              <div className="relative font-mono">
                <input 
                  type="number"
                  placeholder="0"
                  required
                  min="0"
                  value={revenue}
                  onChange={e => setRevenue(e.target.value)}
                  className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl font-mono text-xs font-bold text-slate-800 dark:text-white pl-8 pr-3.5 py-2.5 focus:outline-none focus:border-[#0097A7] transition-all"
                />
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 font-bold text-xs">đ</span>
              </div>
            </div>

            {/* Expense */}
            <div className="space-y-1 text-left">
              <label className="text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest block font-mono">
                Chi phí (Expense) *
              </label>
              <div className="relative font-mono">
                <input 
                  type="number"
                  placeholder="0"
                  required
                  min="0"
                  value={expense}
                  onChange={e => setExpense(e.target.value)}
                  className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl font-mono text-xs font-bold text-slate-800 dark:text-white pl-8 pr-3.5 py-2.5 focus:outline-none focus:border-[#0097A7] transition-all"
                />
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 font-bold text-xs">đ</span>
              </div>
            </div>
          </div>

          {/* Computed Profit Live preview */}
          <div className="bg-slate-50 dark:bg-slate-950 p-4 rounded-xl border border-slate-150 dark:border-slate-850/60 flex items-center justify-between">
            <div className="text-left">
              <span className="text-[9px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider">
                Lợi nhuận dự tính (Profit)
              </span>
              <p className="text-[9px] text-slate-400 block font-medium">Auto: Doanh thu - Chi phí</p>
            </div>
            <div className={`text-xs font-mono font-black ${computedProfit >= 0 ? 'text-emerald-500' : 'text-rose-500'}`}>
              {computedProfit >= 0 ? '+' : ''}{formatVNDLive(computedProfit)}
            </div>
          </div>

          {/* Cashflow */}
          <div className="space-y-1 text-left">
            <label className="text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest block font-mono">
              Dòng tiền thực tế (Cashflow) *
            </label>
            <div className="relative font-mono">
              <input 
                type="number"
                placeholder="0"
                required
                value={cashflow}
                onChange={e => setCashflow(e.target.value)}
                className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl font-mono text-xs font-bold text-slate-800 dark:text-white pl-8 pr-3.5 py-2.5 focus:outline-none focus:border-[#0097A7] transition-all"
              />
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 font-bold text-xs">đ</span>
            </div>
          </div>

          {/* Notes */}
          <div className="space-y-1 text-left">
            <label className="text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest block font-mono">
              Ghi chú & Minh chứng chứng từ
            </label>
            <textarea 
              rows={2}
              placeholder="Ví dụ: Đã nhận doanh thu thuê mặt bằng, trừ phí bảo trì và nộp hoàn tất thuế giá trị gia tăng..."
              value={notes}
              onChange={e => setNotes(e.target.value)}
              className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-xs font-extrabold text-slate-800 dark:text-white px-3.5 py-2.5 focus:outline-none focus:border-[#0097A7] transition-all placeholder:text-slate-400 placeholder:font-normal"
            />
          </div>

          {/* Footer buttons */}
          <div className="flex items-center justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={onCancel}
              className="px-4 py-2.5 bg-slate-50 dark:bg-slate-950 hover:bg-slate-100 dark:hover:bg-slate-800 border border-slate-250 dark:border-slate-850 rounded-xl text-xs font-black uppercase tracking-wide text-slate-800 dark:text-slate-200 cursor-pointer transition-colors"
            >
              Hủy bỏ
            </button>
            <button
              type="submit"
              className="px-5 py-2.5 bg-[#0097A7] hover:bg-[#00838F] text-white rounded-xl text-xs font-black uppercase tracking-wide cursor-pointer transition-colors shadow-md"
            >
              {initialData ? 'Cập nhật' : 'Thêm báo cáo'}
            </button>
          </div>

        </form>
      </div>
    </div>
  );
};
