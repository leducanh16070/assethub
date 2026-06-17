import React, { useState, useMemo } from 'react';
import { useTransactions } from './TransactionsContext';
import { Transaction } from './types';
import { StickyBar } from '../../components/StickyBar';
import { ExportButton } from '../../components/common/ExportButton';
import { TransactionForm } from './TransactionForm';
import { 
  Search, 
  Filter, 
  Check, 
  X, 
  Trash2, 
  Eye, 
  TrendingDown, 
  TrendingUp, 
  AlertCircle, 
  Clock, 
  CheckCircle2, 
  XCircle, 
  Paperclip,
  Download,
  Calendar
} from 'lucide-react';

export const TransactionHistory: React.FC = () => {
  const { transactions, projects, updateStatus, deleteTransaction, addTransaction, loadTransactions } = useTransactions();
  const [showFormModal, setShowFormModal] = useState(false);

  // Filter conditions
  const [searchTerm, setSearchTerm] = useState('');
  const [typeFilter, setTypeFilter] = useState<'all' | 'expense' | 'revenue'>('all');
  const [projectFilter, setProjectFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');

  // Transaction selection for detail viewer modal/drawer
  const [selectedTx, setSelectedTx] = useState<Transaction | null>(null);

  // Success alert
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const triggerToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage(null);
    }, 2500);
  };

  // Filter logic
  const filteredTransactions = useMemo(() => {
    return transactions.filter((tx) => {
      const matchSearch = 
        tx.projectOrAsset.toLowerCase().includes(searchTerm.toLowerCase()) ||
        tx.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (tx.notes && tx.notes.toLowerCase().includes(searchTerm.toLowerCase())) ||
        tx.executor.toLowerCase().includes(searchTerm.toLowerCase());
      
      const matchType = typeFilter === 'all' || tx.type === typeFilter;
      const matchProject = projectFilter === 'all' || tx.projectOrAsset === projectFilter;
      const matchStatus = statusFilter === 'all' || tx.status === statusFilter;

      return matchSearch && matchType && matchProject && matchStatus;
    });
  }, [transactions, searchTerm, typeFilter, projectFilter, statusFilter]);

  // Statistics
  const stats = useMemo(() => {
    let totalExpense = 0;
    let totalRevenue = 0;
    let pendingApproval = 0;

    transactions.forEach((tx) => {
      if (tx.status !== 'Từ chối') {
        if (tx.type === 'expense') {
          totalExpense += tx.amount;
        } else if (tx.type === 'revenue') {
          totalRevenue += tx.amount;
        }
      }
      if (tx.status === 'Chờ duyệt') {
        pendingApproval++;
      }
    });

    return {
      totalExpense,
      totalRevenue,
      netCashflow: totalRevenue - totalExpense,
      pendingApproval
    };
  }, [transactions]);

  const formatVND = (value: number) => {
    return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(value);
  };

  const getStatusBadge = (status: Transaction['status']) => {
    switch (status) {
      case 'Đã duyệt':
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
            <CheckCircle2 size={11} />
            Đã duyệt
          </span>
        );
      case 'Chờ duyệt':
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider bg-amber-500/10 text-amber-600 dark:text-amber-400 animate-pulse">
            <Clock size={11} />
            Chờ duyệt
          </span>
        );
      case 'Từ chối':
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider bg-rose-500/10 text-rose-650 dark:text-rose-400">
            <XCircle size={11} />
            Từ chối
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400">
            <AlertCircle size={11} />
            Lưu nháp
          </span>
        );
    }
  };

  const handleApprove = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    updateStatus(id, 'Đã duyệt');
    triggerToast(`Giao dịch ${id} đã được phê duyệt thành công.`);
    if (selectedTx?.id === id) {
      setSelectedTx(prev => prev ? { ...prev, status: 'Đã duyệt' } : null);
    }
  };

  const handleReject = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    updateStatus(id, 'Từ chối');
    triggerToast(`Giao dịch ${id} đã bị từ chối phê duyệt.`);
    if (selectedTx?.id === id) {
      setSelectedTx(prev => prev ? { ...prev, status: 'Từ chối' } : null);
    }
  };

  const handleDelete = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (confirm(`Bạn có chắc chắn muốn xóa giao dịch ${id}?`)) {
      deleteTransaction(id);
      triggerToast(`Giao dịch ${id} đã được loại bỏ khỏi nhật ký.`);
      if (selectedTx?.id === id) {
        setSelectedTx(null);
      }
    }
  };

  return (
    <div className="space-y-6">
      {/* Search Input elements to go into the StickyBar */}
      <StickyBar 
        title="Nhật ký Giao dịch"
        subtitle="Quản lý đồng kiểm chứng từ và các luồng tiền gửi duyệt."
        badgeLabel="Hệ sinh thái Elysium"
        badgeColor="emerald"
        searchSlot={
          <div className="relative">
            <span className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none text-slate-400">
              <Search size={15} />
            </span>
            <input
              type="text"
              placeholder="Tìm theo ID, dự án, người thực hiện..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-9 pr-4 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-800 bg-white/50 dark:bg-slate-900/50 text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-1 focus:ring-[#0097A7] transition-all"
            />
            {searchTerm && (
              <button 
                onClick={() => setSearchTerm('')} 
                className="absolute inset-y-0 right-0 flex items-center pr-3 text-slate-400 hover:text-slate-600 dark:hover:text-white cursor-pointer"
              >
                <X size={12} />
              </button>
            )}
          </div>
        }
        filtersSlot={
          <div className="flex flex-wrap items-center gap-2">
            <ExportButton 
              reportType="transactions" 
              filters={{ search: searchTerm, type: typeFilter, status: statusFilter }} 
            />
            <button
              onClick={() => setShowFormModal(true)}
              className="px-3 py-1.5 rounded-xl bg-teal-600 hover:bg-teal-500 text-white text-[11px] font-black uppercase tracking-wider flex items-center gap-1 transition-all cursor-pointer shadow-sm shadow-teal-500/10 whitespace-nowrap"
            >
              + Giao dịch mới
            </button>
            {/* Type selector option */}
            <select
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value as any)}
              className="px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 text-[11px] font-bold uppercase transition-all focus:outline-none cursor-pointer"
            >
              <option value="all">TẤT CẢ PHÂN LOẠI</option>
              <option value="expense">📉 CHI PHÍ (OUT)</option>
              <option value="revenue">📈 DOANH THU (IN)</option>
            </select>

            {/* Project dropdown option */}
            <select
              value={projectFilter}
              onChange={(e) => setProjectFilter(e.target.value)}
              className="px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 text-[11px] font-bold uppercase transition-all focus:outline-none cursor-pointer"
            >
              <option value="all">TẤT CẢ DỰ ÁN</option>
              {projects.map((p) => (
                <option key={p.id} value={p.name}>
                  {p.name.toUpperCase()}
                </option>
              ))}
            </select>

            {/* Status dropdown option */}
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 text-[11px] font-bold uppercase transition-all focus:outline-none cursor-pointer"
            >
              <option value="all">TẤT CẢ TRẠNG THÁI</option>
              <option value="Đã duyệt">ĐÃ DUYỆT</option>
              <option value="Chờ duyệt">CHỜ DUYỆT</option>
              <option value="Từ chối">TỪ CHỐI</option>
              <option value="Nháp">BẢN NHÁP</option>
            </select>
          </div>
        }
      />

      {showFormModal && (
        <TransactionForm
          onSuccess={() => {
            loadTransactions();
            triggerToast("Đăng bộ giao dịch mới lên hệ thống thành công. Đang chờ phê duyệt từ phòng Treasury.");
          }}
          onClose={() => setShowFormModal(false)}
        />
      )}

      {toastMessage && (
        <div className="bg-slate-900 dark:bg-slate-900 text-white dark:text-teal-300 border border-[#0097A7]/30 p-4 rounded-xl text-xs flex items-center justify-between shadow-lg animate-fadeIn">
          <span className="font-bold flex items-center gap-2 uppercase tracking-wider">
            <Check size={14} className="text-emerald-500" />
            {toastMessage}
          </span>
          <button onClick={() => setToastMessage(null)} className="text-slate-400 hover:text-white cursor-pointer select-none font-bold text-xs">
            ĐÓNG
          </button>
        </div>
      )}

      {/* Overview Analytics mini scoreboard */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white dark:bg-slate-950 p-5 rounded-2xl border border-slate-200/80 dark:border-slate-800/80 shadow-sm flex items-center justify-between">
          <div className="space-y-1">
            <p className="text-[10px] font-black uppercase text-slate-400 tracking-wider">TỔNG THU NHẬP (Lũy kế)</p>
            <p className="text-lg font-black font-mono text-emerald-600 dark:text-emerald-400">{formatVND(stats.totalRevenue)}</p>
          </div>
          <div className="p-2.5 rounded-xl bg-emerald-500/10 text-emerald-500">
            <TrendingUp size={20} />
          </div>
        </div>

        <div className="bg-white dark:bg-slate-950 p-5 rounded-2xl border border-slate-200/80 dark:border-slate-800/80 shadow-sm flex items-center justify-between">
          <div className="space-y-1">
            <p className="text-[10px] font-black uppercase text-slate-400 tracking-wider">TỔNG CHI TIÊU (Lũy kế)</p>
            <p className="text-lg font-black font-mono text-rose-600 dark:text-rose-450">{formatVND(stats.totalExpense)}</p>
          </div>
          <div className="p-2.5 rounded-xl bg-rose-500/10 text-rose-500">
            <TrendingDown size={20} />
          </div>
        </div>

        <div className="bg-white dark:bg-slate-950 p-5 rounded-2xl border border-slate-200/80 dark:border-slate-800/80 shadow-sm flex items-center justify-between">
          <div className="space-y-1">
            <p className="text-[10px] font-black uppercase text-slate-400 tracking-wider">DÒNG TIỀN THỰC TẾ (Net)</p>
            <p className={`text-lg font-black font-mono ${stats.netCashflow >= 0 ? 'text-teal-600 dark:text-teal-400' : 'text-rose-600'}`}>
              {formatVND(stats.netCashflow)}
            </p>
          </div>
          <div className="p-2.5 rounded-xl bg-teal-500/10 text-[#0097A7]">
            <TrendingUp size={20} className={stats.netCashflow < 0 ? 'rotate-180 transition-transform duration-300' : ''} />
          </div>
        </div>

        <div className="bg-white dark:bg-slate-950 p-5 rounded-2xl border border-slate-200/80 dark:border-slate-800/80 shadow-sm flex items-center justify-between">
          <div className="space-y-1">
            <p className="text-[10px] font-black uppercase text-slate-400 tracking-wider">YÊU CẦU CHỜ DUYỆT</p>
            <div className="flex items-center gap-2">
              <p className="text-lg font-black font-mono text-amber-500">{stats.pendingApproval}</p>
              <span className="text-[9px] text-slate-400 font-bold uppercase tracking-widest font-mono">Phiếu chờ</span>
            </div>
          </div>
          <div className="p-2.5 rounded-xl bg-amber-500/10 text-amber-500">
            <Clock size={20} className="animate-spin-slow" />
          </div>
        </div>
      </div>

      {/* Main logs list block layout */}
      <div className="bg-white dark:bg-slate-950 rounded-2xl border border-slate-200/80 dark:border-slate-800/80 shadow-sm overflow-hidden">
        
        <div className="border-b border-slate-200/60 dark:border-slate-900 px-6 py-4 flex items-center justify-between bg-slate-50/50 dark:bg-slate-900/30">
          <div className="flex items-center gap-2.5">
            <Filter size={14} className="text-[#0097A7]" />
            <span className="text-[11px] font-black uppercase tracking-wider text-slate-700 dark:text-slate-300">
              Nhật ký lọc ({filteredTransactions.length} bản ghi)
            </span>
          </div>

          <div className="text-[10px] font-mono text-slate-450 uppercase">
            Sắp xếp: Mới nhất trước
          </div>
        </div>

        {filteredTransactions.length === 0 ? (
          <div className="p-12 text-center flex flex-col items-center justify-center gap-3">
            <AlertCircle size={36} className="text-slate-300 dark:text-slate-800" />
            <p className="text-xs text-slate-500 dark:text-slate-400 font-bold uppercase tracking-wider">No matching transactions found</p>
            <p className="text-[11px] text-slate-400 max-w-sm">
              Không tìm thấy giao dịch nào phù hợp với các tiêu chí tìm kiếm hoặc bộ lọc hiện hành. Vui lòng thay đổi cấu hình lọc.
            </p>
            <button 
              onClick={() => {
                setSearchTerm('');
                setTypeFilter('all');
                setProjectFilter('all');
                setStatusFilter('all');
              }}
              className="px-4 py-2 mt-2 rounded-xl border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white font-bold text-[10px] uppercase tracking-wider transition-all cursor-pointer"
            >
              Xóa bộ lọc
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-100 dark:border-slate-900 text-[10px] font-black uppercase tracking-wider text-slate-400">
                  <th className="py-4.5 px-6">ID GIAO DỊCH</th>
                  <th className="py-4.5 px-6">NGÀY GIAO DỊCH</th>
                  <th className="py-4.5 px-6">LOẠI KHAI BÁO</th>
                  <th className="py-4.5 px-6">DỰ ÁN / TÀI SẢN APPOINTED</th>
                  <th className="py-4.5 px-6 text-right">SỐ TIỀN PHÁT SINH</th>
                  <th className="py-4.5 px-6 text-center">TRẠNG THÁI</th>
                  <th className="py-4.5 px-6 text-right">HÀNH ĐỘNG PHÊ DUYỆT</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-900 text-slate-700 dark:text-slate-300 font-sans text-xs">
                {filteredTransactions.map((tx) => {
                  const isExpense = tx.type === 'expense';
                  return (
                    <tr 
                      key={tx.id}
                      onClick={() => setSelectedTx(tx)}
                      className="hover:bg-slate-50/50 dark:hover:bg-slate-900/40 transition-colors duration-150 cursor-pointer group"
                    >
                      {/* ID */}
                      <td className="py-4 px-6 font-mono font-bold text-slate-900 dark:text-white">
                        <div className="flex items-center gap-1.5">
                          <span>{tx.id}</span>
                          {tx.attachment && (
                            <Paperclip size={11} className="text-slate-400 shrink-0" title="Đính kèm chứng từ" />
                          )}
                        </div>
                      </td>

                      {/* DATE */}
                      <td className="py-4 px-6 text-slate-500">
                        <div className="flex items-center gap-1.5">
                          <Calendar size={12} className="text-slate-400" />
                          {tx.date}
                        </div>
                      </td>

                      {/* TYPE */}
                      <td className="py-4 px-6">
                        <div className="flex items-center gap-1.5">
                          {isExpense ? (
                            <span className="flex items-center gap-1 text-rose-550 dark:text-rose-400 font-bold uppercase text-[10px] tracking-wide">
                              <span className="w-1.5 h-1.5 rounded-full bg-rose-550 dark:bg-rose-450" />
                              Chi phí
                            </span>
                          ) : (
                            <span className="flex items-center gap-1 text-emerald-555 dark:text-emerald-450 font-bold uppercase text-[10px] tracking-wide">
                              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                              Doanh thu
                            </span>
                          )}
                        </div>
                      </td>

                      {/* PROJECT */}
                      <td className="py-4 px-6 font-semibold text-slate-800 dark:text-slate-200">
                        {tx.projectOrAsset}
                      </td>

                      {/* AMOUNT */}
                      <td className="py-4 px-6 text-right font-mono font-black text-slate-900 dark:text-white">
                        <span className={isExpense ? 'text-rose-550 dark:text-rose-450' : 'text-emerald-600 dark:text-emerald-400'}>
                          {isExpense ? '-' : '+'} {formatVND(tx.amount)}
                        </span>
                      </td>

                      {/* STATUS */}
                      <td className="py-4 px-6 text-center">
                        {getStatusBadge(tx.status)}
                      </td>

                      {/* ACTIONS */}
                      <td className="py-4 px-6 text-right" onClick={(e) => e.stopPropagation()}>
                        <div className="flex items-center justify-end gap-2.5">
                          {tx.status === 'Chờ duyệt' && (
                            <>
                              <button
                                onClick={(e) => handleApprove(tx.id, e)}
                                className="p-1.5 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-600 dark:bg-emerald-950/20 dark:hover:bg-emerald-950/40 dark:text-emerald-400 transition-all cursor-pointer"
                                title="Phê duyệt"
                              >
                                <Check size={13} />
                              </button>
                              <button
                                onClick={(e) => handleReject(tx.id, e)}
                                className="p-1.5 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-600 dark:bg-rose-950/20 dark:hover:bg-rose-950/40 dark:text-rose-400 transition-all cursor-pointer"
                                title="Từ chối"
                              >
                                <X size={13} />
                              </button>
                            </>
                          )}
                          <button
                            onClick={() => setSelectedTx(tx)}
                            className="p-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 dark:bg-slate-900 dark:hover:bg-slate-850 text-slate-600 dark:text-slate-400 transition-all cursor-pointer"
                            title="Chi tiết"
                          >
                            <Eye size={13} />
                          </button>
                          <button
                            onClick={(e) => handleDelete(tx.id, e)}
                            className="p-1.5 rounded-lg hover:bg-rose-50 hover:text-rose-650 text-slate-400 transition-all cursor-pointer"
                            title="Xóa bản ghi"
                          >
                            <Trash2 size={13} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Slide-over custom drawer/modal details layout component */}
      {selectedTx && (
        <div id="tx-details-overlay" className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex justify-end animate-fadeIn">
          <div className="w-full max-w-md bg-white dark:bg-slate-950 h-full p-6 shadow-2xl flex flex-col justify-between overflow-y-auto border-l border-slate-200 dark:border-slate-800 animate-slideLeft">
            <div className="space-y-6">
              {/* Header drawer controls */}
              <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-900 pb-4">
                <div>
                  <span className="text-[9px] font-black text-[#0097A7] uppercase tracking-wider block">Chi tiết nhật ký</span>
                  <h3 className="text-base font-black text-slate-900 dark:text-white font-mono mt-0.5">
                    {selectedTx.id}
                  </h3>
                </div>
                <button
                  onClick={() => setSelectedTx(null)}
                  className="p-2 rounded-xl bg-slate-100 dark:bg-slate-900 text-slate-400 hover:text-slate-950 dark:hover:text-white transition-all cursor-pointer"
                >
                  <X size={16} />
                </button>
              </div>

              {/* Status banner */}
              <div className="bg-slate-50 dark:bg-slate-900 p-4.5 rounded-2xl border border-slate-100 dark:border-slate-850 flex items-center justify-between">
                <span className="text-[10px] font-black uppercase text-slate-400 tracking-wider">Trạng thái phê duyệt</span>
                {getStatusBadge(selectedTx.status)}
              </div>

              {/* core detailed stats listing */}
              <div className="space-y-4">
                {/* ID and date */}
                <div className="grid grid-cols-2 gap-4 text-xs">
                  <div>
                    <span className="text-[9px] font-black uppercase text-slate-400 tracking-widest block">Loại biểu mẫu</span>
                    <span className="text-slate-800 dark:text-slate-200 font-bold mt-1 block">
                      {selectedTx.type === 'expense' ? '📉 PHIẾU CHI PHÍ' : '📈 PHIẾU DOANH THU'}
                    </span>
                  </div>
                  <div>
                    <span className="text-[9px] font-black uppercase text-slate-400 tracking-widest block">Ngày giao dịch</span>
                    <span className="text-slate-800 dark:text-slate-200 font-bold mt-1 block">{selectedTx.date}</span>
                  </div>
                </div>

                {/* Project or Asset */}
                <div>
                  <span className="text-[9px] font-black uppercase text-slate-400 tracking-widest block">Đại diện dự án / tài sản</span>
                  <span className="text-slate-900 dark:text-white font-black text-sm mt-1 block uppercase">
                    {selectedTx.projectOrAsset}
                  </span>
                </div>

                {/* Amount details */}
                <div>
                  <span className="text-[9px] font-black uppercase text-slate-400 tracking-widest block">Số tiền phát sinh</span>
                  <span className={`text-2xl font-black font-mono mt-1 block ${selectedTx.type === 'expense' ? 'text-rose-550 dark:text-rose-450' : 'text-emerald-600 dark:text-emerald-450'}`}>
                    {selectedTx.type === 'expense' ? '-' : '+'} {formatVND(selectedTx.amount)}
                  </span>
                </div>

                {/* Dynamic fields based on Expense vs Revenue */}
                {selectedTx.type === 'expense' ? (
                  <div className="border-t border-slate-100 dark:border-slate-900 pt-4 grid grid-cols-2 gap-4 text-xs">
                    <div>
                      <span className="text-[9px] font-black uppercase text-slate-400 tracking-widest block">Hạng mục chi</span>
                      <span className="font-bold text-slate-800 dark:text-slate-200 mt-1 block">
                        {(selectedTx as any).category || 'Khác'}
                      </span>
                    </div>
                    <div>
                      <span className="text-[9px] font-black uppercase text-slate-400 tracking-widest block">Phương thức</span>
                      <span className="font-bold text-slate-800 dark:text-slate-200 mt-1 block">
                        {(selectedTx as any).paymentMethod || 'Chuyển khoản'}
                      </span>
                    </div>
                    <div>
                      <span className="text-[9px] font-black uppercase text-slate-400 tracking-widest block">Thuế VAT (10%)</span>
                      <span className="font-mono font-bold text-slate-800 dark:text-slate-200 mt-1 block">
                        {formatVND((selectedTx as any).vatAmount || 0)}
                      </span>
                    </div>
                    <div>
                      <span className="text-[9px] font-black uppercase text-slate-400 tracking-widest block">Tổng tiền ước tính</span>
                      <span className="font-mono font-bold text-slate-800 dark:text-slate-200 mt-1 block">
                        {formatVND((selectedTx as any).totalAmount || 0)}
                      </span>
                    </div>
                    <div className="col-span-2">
                      <span className="text-[9px] font-black uppercase text-slate-400 tracking-widest block">Người phê duyệt chỉ định</span>
                      <span className="font-bold text-slate-800 dark:text-slate-200 mt-1 block">
                        {(selectedTx as any).expectedApprover || 'Bộ phận Kế toán'}
                      </span>
                    </div>
                  </div>
                ) : (
                  <div className="border-t border-slate-100 dark:border-slate-900 pt-4 grid grid-cols-2 gap-4 text-xs">
                    <div>
                      <span className="text-[9px] font-black uppercase text-slate-400 tracking-widest block">Loại sản phẩm</span>
                      <span className="font-bold text-slate-800 dark:text-slate-200 mt-1 block">
                        {(selectedTx as any).revenueType || 'Khác'}
                      </span>
                    </div>
                    <div>
                      <span className="text-[9px] font-black uppercase text-slate-400 tracking-widest block">Người thực hiện</span>
                      <span className="font-bold text-slate-800 dark:text-slate-200 mt-1 block">
                        {selectedTx.executor}
                      </span>
                    </div>
                    <div>
                      <span className="text-[9px] font-black uppercase text-slate-400 tracking-widest block">Mức độ rủi ro</span>
                      <span className="font-bold text-rose-550 mt-1 block">
                        {(selectedTx as any).riskLevel || 'Thấp'}
                      </span>
                    </div>
                    <div>
                      <span className="text-[9px] font-black uppercase text-slate-400 tracking-widest block">Độ minh bạch</span>
                      <span className="font-bold text-emerald-600 mt-1 block">
                        {(selectedTx as any).transparencyLevel || 'Rất Cao'}
                      </span>
                    </div>
                  </div>
                )}

                {/* Notes */}
                {selectedTx.notes && (
                  <div className="border-t border-slate-100 dark:border-slate-900 pt-4">
                    <span className="text-[9px] font-black uppercase text-slate-400 tracking-widest block">Ghi chú hành văn</span>
                    <p className="text-xs text-slate-650 dark:text-slate-400 mt-1.5 leading-relaxed bg-slate-50 dark:bg-slate-900 p-3 rounded-xl italic border border-slate-100 dark:border-slate-850">
                      "{selectedTx.notes}"
                    </p>
                  </div>
                )}

                {/* Attachment info */}
                {selectedTx.attachment && (
                  <div className="border-t border-slate-100 dark:border-slate-900 pt-4 space-y-2">
                    <span className="text-[9px] font-black uppercase text-slate-400 tracking-widest block">Đính kèm kiểm kê</span>
                    <div className="flex items-center justify-between border border-slate-150 dark:border-slate-850 p-3 rounded-xl">
                      <div className="flex items-center gap-2 overflow-hidden">
                        <span className="p-1.5 text-[9px] font-sans font-black tracking-wider text-teal-600 bg-teal-500/10 dark:bg-teal-500/5 rounded-md shrink-0 uppercase">
                          PDF
                        </span>
                        <div className="overflow-hidden">
                          <p className="font-bold text-slate-750 dark:text-slate-350 truncate text-[10px]">
                            {selectedTx.attachment.name}
                          </p>
                          <p className="text-[9px] text-slate-400 font-mono leading-none">
                            {selectedTx.attachment.size}
                          </p>
                        </div>
                      </div>
                      <a 
                        href="#download" 
                        onClick={(e) => { e.preventDefault(); alert("Đang tải xuống bộ chứng từ liên doanh giả lập..."); }}
                        className="p-1.5 rounded-lg bg-slate-100 dark:bg-slate-900 hover:bg-[#0097A7] dark:hover:bg-[#0097A7] hover:text-white text-slate-500 dark:text-slate-400 transition-colors cursor-pointer"
                      >
                        <Download size={13} />
                      </a>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Approvals actions at the bottom of panel block */}
            <div className="border-t border-slate-100 dark:border-slate-900 pt-5 space-y-2">
              {selectedTx.status === 'Chờ duyệt' ? (
                <div className="grid grid-cols-2 gap-2.5">
                  <button
                    onClick={(e) => handleApprove(selectedTx.id, e)}
                    className="w-full py-3 bg-emerald-600 hover:bg-emerald-500 text-white font-extrabold text-[10px] uppercase tracking-widest rounded-xl transition-all text-center flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <Check size={14} />
                    CHẤP THUẬN QUYẾT TOÁN
                  </button>
                  <button
                    onClick={(e) => handleReject(selectedTx.id, e)}
                    className="w-full py-3 bg-rose-600 hover:bg-rose-500 text-white font-extrabold text-[10px] uppercase tracking-widest rounded-xl transition-all text-center flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <X size={14} />
                    TỪ CHỐI DUYỆT
                  </button>
                </div>
              ) : (
                <p className="text-[10px] text-slate-400 font-mono uppercase text-center py-2 bg-slate-50 dark:bg-slate-900/40 rounded-xl border border-slate-100 dark:border-slate-900">
                  Giao dịch này ở trạng thái {selectedTx.status} - Không thể sửa đổi trực tiếp.
                </p>
              )}
              <button
                onClick={() => setSelectedTx(null)}
                className="w-full py-3 text-center bg-slate-100 hover:bg-slate-200 dark:bg-slate-900 dark:hover:bg-slate-850 text-slate-600 dark:text-slate-350 font-bold text-[10px] uppercase tracking-wider rounded-xl transition-all cursor-pointer"
              >
                ĐÓNG BIỂU MẪU
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
