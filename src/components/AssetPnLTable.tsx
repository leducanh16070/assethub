import React from 'react';
import { AssetMonthlyPNL } from '../types';
import { Pencil, Trash2, CalendarRange, DollarSign, Wallet, FileSpreadsheet } from 'lucide-react';

interface AssetPnLTableProps {
  data: AssetMonthlyPNL[];
  onEdit: (record: AssetMonthlyPNL) => void;
  onDelete: (id: string) => void;
}

export const AssetPnLTable: React.FC<AssetPnLTableProps> = ({ data, onEdit, onDelete }) => {
  const formatMonthLabel = (dateStr: string) => {
    try {
      const date = new Date(dateStr);
      return `Tháng ${String(date.getMonth() + 1).padStart(2, '0')}/${date.getFullYear()}`;
    } catch (e) {
      return dateStr;
    }
  };

  const formatVND = (num: number) => {
    return new Intl.NumberFormat('vi-VN').format(num) + ' VND';
  };

  if (data.length === 0) {
    return (
      <div className="py-12 text-center text-slate-400 dark:text-slate-600 border border-dashed border-slate-150 dark:border-slate-850 rounded-2xl bg-white dark:bg-slate-900">
        <FileSpreadsheet size={36} className="mx-auto text-slate-300 dark:text-slate-700 mb-3" />
        <p className="text-xs font-bold uppercase tracking-wider">Không có dữ liệu bảng kế toán</p>
        <p className="text-[10px] mt-1 text-slate-400 dark:text-slate-500 font-medium">Nhấp chuột vào nút "Thêm báo cáo tháng" ở góc trên để bổ sung.</p>
      </div>
    );
  }

  return (
    <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm">
      <table className="w-full text-left border-collapse">
        <thead>
          <tr className="bg-slate-50 dark:bg-slate-950 text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest border-b border-slate-200 dark:border-slate-850">
            <th className="py-4 px-4 font-mono font-bold"><span className="inline-flex items-center gap-1.5"><CalendarRange size={12} /> THÁNG</span></th>
            <th className="py-4 px-4 font-mono font-bold text-right"><span className="inline-flex items-center gap-1.5 justify-end w-full"><DollarSign size={12} /> DOANH THU</span></th>
            <th className="py-4 px-4 font-mono font-bold text-right"><span className="inline-flex items-center gap-1.5 justify-end w-full"><DollarSign size={12} /> CHI PHÍ</span></th>
            <th className="py-4 px-4 font-mono font-bold text-right"><span className="inline-flex items-center gap-1.5 justify-end w-full"><DollarSign size={12} /> LỢI NHUẬN</span></th>
            <th className="py-4 px-4 font-mono font-bold text-right"><span className="inline-flex items-center gap-1.5 justify-end w-full"><Wallet size={12} /> DÒNG TIỀN</span></th>
            <th className="py-4 px-4 font-sans font-bold">GHI CHÚ / MINH CHỨNG</th>
            <th className="py-4 px-4 font-sans font-bold text-center">THAO TÁC</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-[11px] font-medium text-slate-700 dark:text-slate-300">
          {data.map((row) => {
            const profit = row.revenue - row.expense;
            const isProfitPositive = profit >= 0;

            return (
              <tr 
                key={row.id}
                className="hover:bg-slate-50/50 dark:hover:bg-slate-950/40 transition-colors"
              >
                <td className="py-3.5 px-4 font-bold text-slate-900 dark:text-white font-mono">
                  {formatMonthLabel(row.month)}
                </td>
                <td className="py-3.5 px-4 text-right font-mono font-semibold text-slate-800 dark:text-slate-100">
                  {formatVND(row.revenue)}
                </td>
                <td className="py-3.5 px-4 text-right font-mono text-rose-500 font-semibold dark:text-rose-400">
                  {formatVND(row.expense)}
                </td>
                <td className={`py-3.5 px-4 text-right font-mono font-black ${isProfitPositive ? 'text-emerald-500' : 'text-[#EF4444]'}`}>
                  {isProfitPositive ? '+' : ''}{formatVND(profit)}
                </td>
                <td className="py-3.5 px-4 text-right font-mono font-bold text-teal-600 dark:text-teal-400">
                  {formatVND(row.cashflow)}
                </td>
                <td className="py-3.5 px-4 max-w-xs truncate text-[11px] text-slate-500 dark:text-slate-400 italic">
                  {row.notes || '—'}
                </td>
                <td className="py-3.5 px-4 text-center">
                  <div className="flex items-center justify-center gap-2">
                    <button
                      onClick={() => onEdit(row)}
                      className="w-7 h-7 rounded-md bg-slate-50 dark:bg-slate-950 hover:bg-slate-100 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-800 text-slate-550 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white flex items-center justify-center transition-colors cursor-pointer"
                      title="Sửa báo cáo"
                    >
                      <Pencil size={11} />
                    </button>
                    <button
                      onClick={() => onDelete(row.id)}
                      className="w-7 h-7 rounded-md bg-rose-50 dark:bg-rose-950/20 hover:bg-rose-100 dark:hover:bg-rose-950/40 border border-rose-100 dark:border-rose-900/40 text-[#EF4444] dark:text-rose-450 flex items-center justify-center transition-colors cursor-pointer"
                      title="Xóa báo cáo"
                    >
                      <Trash2 size={11} />
                    </button>
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
};
