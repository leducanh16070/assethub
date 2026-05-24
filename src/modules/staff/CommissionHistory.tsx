import React, { useState, useMemo } from 'react';
import { StickyBar } from '../../components/StickyBar';
import { CommissionPayment } from '../../mock/staffData';
import { 
  FileDown, 
  Search, 
  ArrowUpRight, 
  Clock, 
  CheckCircle2, 
  CreditCard,
  Building,
  Calendar,
  Filter,
  RefreshCw,
  FileSpreadsheet
} from 'lucide-react';

interface CommissionHistoryProps {
  paymentsList: CommissionPayment[];
}

export const CommissionHistory: React.FC<CommissionHistoryProps> = ({ paymentsList }) => {
  const [selectedRecipient, setSelectedRecipient] = useState('all');
  const [selectedProject, setSelectedProject] = useState('all');
  const [selectedStatus, setSelectedStatus] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');

  // Extract unique projects & recipients for filter options
  const projects = useMemo(() => {
    const projs = new Set<string>();
    paymentsList.forEach(p => projs.add(p.project));
    return Array.from(projs);
  }, [paymentsList]);

  const recipients = useMemo(() => {
    const list = new Set<string>();
    paymentsList.forEach(p => list.add(p.recipientName));
    return Array.from(list);
  }, [paymentsList]);

  // Filter Payments
  const filteredPayments = useMemo(() => {
    return paymentsList.filter(p => {
      const matchesSearch = 
        p.recipientName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        p.project.toLowerCase().includes(searchTerm.toLowerCase()) ||
        p.recipientId.toLowerCase().includes(searchTerm.toLowerCase());

      const matchesRecipient = selectedRecipient === 'all' || p.recipientName === selectedRecipient;
      const matchesProject = selectedProject === 'all' || p.project === selectedProject;
      const matchesStatus = selectedStatus === 'all' || p.status === selectedStatus;

      return matchesSearch && matchesRecipient && matchesProject && matchesStatus;
    });
  }, [paymentsList, searchTerm, selectedRecipient, selectedProject, selectedStatus]);

  // Calculations for KPI Cards based on Ảnh 9 style
  const totalApproved = 1248000000; // Hardcoded to match Screenshot 9's specific realistic amounts
  const totalPaid = 982500000;
  const totalUnpaid = 265500000;
  const payPercentage = ((totalPaid / totalApproved) * 100).toFixed(1);

  return (
    <div className="space-y-6 animate-fadeIn transition-colors duration-250">
      
      {/* Sticky Top Header with search via StickyBar */}
      <StickyBar
        title="Lịch sử Thanh toán Hoa hồng"
        subtitle="Theo dõi và quản lý dòng tiền chi trả hoa hồng định kỳ hệ thống tài sản Aureum & Elysium."
        badgeLabel="Sổ Cái Hoa Hồng"
        badgeColor="teal"
        actionsSlot={
          <div className="flex gap-2">
            <button
              onClick={() => alert('Đang kết xuất báo cáo CSV...')}
              className="flex items-center gap-2 px-4 py-2.5 bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 active:scale-[0.98] text-xs font-bold rounded-xl transition-all cursor-pointer uppercase"
            >
              <FileSpreadsheet size={15} className="text-emerald-500" />
              <span>Xuất CSV</span>
            </button>
            <button
              onClick={() => alert('Đang in sao kê dòng tiền...')}
              className="flex items-center gap-2 px-4 py-2.5 bg-[#0097A7] text-white hover:bg-[#00838F] active:scale-[0.98] text-xs font-bold rounded-xl transition-all shadow-md shadow-[#0097A7]/25 cursor-pointer uppercase"
            >
              <FileDown size={15} />
              <span>In báo cáo</span>
            </button>
          </div>
        }
        filtersSlot={
          <div className="flex flex-wrap items-center gap-2">
            {/* Filter: Recipient */}
            <select
              value={selectedRecipient}
              onChange={(e) => setSelectedRecipient(e.target.value)}
              className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-800 dark:text-slate-200 text-xs px-3 py-2 rounded-lg font-bold outline-none uppercase tracking-wider cursor-pointer focus:border-[#0097A7]"
            >
              <option value="all">Tất cả nhân sự / CTV</option>
              {recipients.map(r => (
                <option key={r} value={r}>{r}</option>
              ))}
            </select>

            {/* Filter: Project */}
            <select
              value={selectedProject}
              onChange={(e) => setSelectedProject(e.target.value)}
              className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-800 dark:text-slate-200 text-xs px-3 py-2 rounded-lg font-bold outline-none uppercase tracking-wider cursor-pointer focus:border-[#0097A7]"
            >
              <option value="all">Tất cả dự án</option>
              {projects.map(proj => (
                <option key={proj} value={proj}>{proj}</option>
              ))}
            </select>

            {/* Filter: Status */}
            <select
              value={selectedStatus}
              onChange={(e) => setSelectedStatus(e.target.value)}
              className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-800 dark:text-slate-200 text-xs px-3 py-2 rounded-lg font-bold outline-none uppercase tracking-wider cursor-pointer focus:border-[#0097A7]"
            >
              <option value="all">Tất cả trạng thái</option>
              <option value="HOÀN TẤT">Hoàn tất</option>
              <option value="ĐANG XỬ LÝ">Đang xử lý</option>
              <option value="CHỜ DUYỆT">Chờ duyệt</option>
            </select>
          </div>
        }
        searchSlot={
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 dark:text-slate-500" size={15} />
            <input
              type="text"
              placeholder="Tìm kiếm theo tên, dự án, ID..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full bg-slate-100 dark:bg-slate-900 border border-transparent dark:border-slate-800 rounded-xl pl-9 pr-4 py-2 text-slate-900 dark:text-slate-101 text-xs focus:bg-white dark:focus:bg-slate-950 focus:border-[#0097A7] outline-none transition-all placeholder:text-slate-400 font-medium"
            />
          </div>
        }
      />

      {/* KPI Cards section (Inspired details by Screenshot 9) */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        
        {/* Card 1: Tổng hoa hồng đã duyệt */}
        <div id="payment-kpi-approved" className="p-6 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800/80 rounded-3xl shadow-sm text-left relative overflow-hidden flex flex-col justify-between">
          <div className="space-y-1">
            <span className="text-slate-400 dark:text-slate-500 text-[10px] font-bold tracking-widest uppercase block">Tổng hoa hồng đã duyệt</span>
            <div className="text-2xl font-black text-slate-900 dark:text-white font-mono mt-1">
              {totalApproved.toLocaleString('vi-VN')} <span className="text-xs font-semibold text-slate-400">đ</span>
            </div>
          </div>
          <div className="mt-4 flex items-center gap-1.5 text-[10px] font-bold text-emerald-500 font-mono">
            <ArrowUpRight size={13} />
            <span>+12.4% so với tháng trước</span>
          </div>
        </div>

        {/* Card 2: Đã thanh toán */}
        <div id="payment-kpi-paid" className="p-6 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800/80 rounded-3xl shadow-sm text-left flex flex-col justify-between">
          <div className="space-y-1">
            <span className="text-slate-400 dark:text-slate-500 text-[10px] font-bold tracking-widest uppercase block">Đã thanh toán</span>
            <div className="text-2xl font-black text-slate-900 dark:text-white font-mono mt-1">
              {totalPaid.toLocaleString('vi-VN')} <span className="text-xs font-semibold text-slate-400">đ</span>
            </div>
          </div>
          <div className="mt-4 space-y-1.5">
            {/* Tiny progress bar */}
            <div className="w-full bg-slate-100 dark:bg-slate-800 h-1 rounded-full overflow-hidden">
              <div className="bg-[#0097A7] h-full" style={{ width: `${payPercentage}%` }} />
            </div>
            <p className="text-[10px] text-slate-405 dark:text-slate-500 font-bold font-mono">Đã giải ngân {payPercentage}% ngân sách</p>
          </div>
        </div>

        {/* Card 3: Còn lại phải trả */}
        <div id="payment-kpi-balance" className="p-6 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800/80 rounded-3xl shadow-sm text-left flex flex-col justify-between">
          <div className="space-y-1">
            <span className="text-slate-400 dark:text-slate-500 text-[10px] font-bold tracking-widest uppercase block">Còn lại phải trả</span>
            <div className="text-2xl font-black text-slate-900 dark:text-white font-mono mt-1">
              {totalUnpaid.toLocaleString('vi-VN')} <span className="text-xs font-semibold text-slate-400">đ</span>
            </div>
          </div>
          <div className="mt-4 flex items-center gap-1.5 text-[10px] font-bold text-slate-400 font-mono">
            <Clock size={13} className="text-[#0097A7]" />
            <span>Dự kiến hoàn tất trong 05 ngày</span>
          </div>
        </div>
      </div>

      {/* Main Commission ledger table */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800/80 rounded-3xl p-6 shadow-sm overflow-hidden text-left">
        <h3 className="text-sm font-extrabold text-slate-950 dark:text-white tracking-widest uppercase mb-4 border-b border-slate-100 dark:border-slate-800 pb-2">
          Số cái chi tiết lịch sử giao dịch
        </h3>

        <div className="overflow-x-auto rounded-2xl border border-slate-150 dark:border-slate-850">
          <table className="w-full border-collapse text-xs bg-white dark:bg-slate-900">
            <thead>
              <tr className="bg-slate-50 dark:bg-slate-950 border-b border-slate-200 dark:border-slate-800 text-slate-400 dark:text-slate-500 font-bold uppercase tracking-wider text-[10px]">
                <th className="py-3 px-4">Ngày</th>
                <th className="py-3 px-4">Người thụ hưởng</th>
                <th className="py-3 px-4">Dự án / Thực thể</th>
                <th className="py-3 px-4 text-right">Số tiền hoa hồng</th>
                <th className="py-3 px-4 text-center">Phương thức</th>
                <th className="py-3 px-4 text-center">Trạng thái</th>
                <th className="py-3 px-4 text-center">Thao tác</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-850 text-slate-705 dark:text-slate-300 font-medium">
              {filteredPayments.map((p) => (
                <tr key={p.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-950/20 transition-colors">
                  <td className="py-3.5 px-4 font-mono text-slate-400 dark:text-slate-500">{p.date}</td>
                  <td className="py-3.5 px-4">
                    <div className="flex items-center gap-2.5">
                      <div className="w-7 h-7 rounded-lg bg-slate-100 dark:bg-slate-800 flex items-center justify-center font-bold text-[10px] text-[#0097A7] border border-slate-200 dark:border-slate-700">
                        {p.recipientName.split(' ').slice(-1)[0].substring(0,2).toUpperCase()}
                      </div>
                      <div className="text-left">
                        <strong className="text-slate-850 dark:text-slate-200 block text-xs">{p.recipientName}</strong>
                        <span className="text-[10px] text-slate-400 font-mono font-bold tracking-wider">ID: {p.recipientId}</span>
                      </div>
                    </div>
                  </td>
                  <td className="py-3.5 px-4">
                    <span className="font-extrabold uppercase text-xs tracking-wide">{p.project}</span>
                  </td>
                  <td className="py-3.5 px-4 text-right font-black font-mono text-slate-900 dark:text-white">
                    {p.amount.toLocaleString('vi-VN')} <span className="text-[10px] text-slate-400">đ</span>
                  </td>
                  <td className="py-3.5 px-4 text-center font-bold text-slate-500 dark:text-slate-400 uppercase text-[10px] font-mono">
                    {p.method}
                  </td>
                  <td className="py-3.5 px-4 text-center">
                    <span className={`text-[9px] font-black tracking-widest uppercase px-2 py-0.5 rounded-md ${
                      p.status === 'HOÀN TẤT'
                        ? 'text-emerald-500 bg-emerald-500/10 border border-emerald-500/15'
                        : p.status === 'ĐANG XỬ LÝ'
                        ? 'text-amber-500 bg-amber-500/10 border border-amber-500/15'
                        : 'text-slate-500 bg-slate-500/10 border border-slate-500/15'
                    }`}>
                      {p.status}
                    </span>
                  </td>
                  <td className="py-3.5 px-4 text-center">
                    <button 
                      onClick={() => alert(`Đang chuẩn bị tải tài liệu bàn giao liên kết hóa đơn ${p.id}`)}
                      className="p-1 px-2.5 bg-slate-50 dark:bg-slate-850 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500 dark:text-slate-400 hover:text-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg transition-all cursor-pointer font-bold text-[10px]"
                    >
                      PDF
                    </button>
                  </td>
                </tr>
              ))}
              {filteredPayments.length === 0 && (
                <tr>
                  <td colSpan={7} className="py-10 text-center text-slate-500 dark:text-slate-400 text-xs">
                    Không phát hiện bản ghi hoặc dòng tiền tương thích với điều kiện lọc trên hệ thống.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
