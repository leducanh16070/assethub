import React, { useState, useMemo } from 'react';
import { StickyBar } from '../../components/StickyBar';
import { 
  FileText, 
  Clock, 
  Send, 
  Award, 
  Filter, 
  Search, 
  ChevronLeft, 
  ChevronRight, 
  Download, 
  CheckCircle2, 
  Calendar, 
  Info, 
  BookOpen,
  Plus
} from 'lucide-react';

export const ClientReportCenter: React.FC = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'signed' | 'pending' | 'sent'>('all');
  const [currentPage, setCurrentPage] = useState(1);

  // Published reports mock data (Ảnh 22 upper list)
  const publishedReports = [
    { name: 'Lê Minh Hoàng', code: 'EL-PW-29384', type: 'Báo cáo Quý III', description: 'Phân tích danh mục rộng', date: '15/10/2023', time: '14:30 PM', status: 'signed', statusLabel: 'ĐÃ KÝ SỐ' },
    { name: 'CTCP Đầu tư Alpha', code: 'EL-CORP-0122', type: 'Báo cáo Rủi ro Đặc biệt', description: 'Biến động tỷ giá quý III', date: '12/10/2023', time: '09:15 AM', status: 'pending', statusLabel: 'CHỜ PHÊ DUYỆT' },
    { name: 'Nguyễn Bích Ngọc', code: 'EL-PW-11029', type: 'Báo cáo Tháng 09', description: 'Kết quả đầu tư ủy thác', date: '05/10/2023', time: '16:45 PM', status: 'sent', statusLabel: 'ĐÃ GỬI' },
    { name: 'Trần Minh Tiến', code: 'EL-PW-88214', type: 'Báo cáo Quý III', description: 'Tối ưu dòng tiền bất động sản', date: '02/10/2023', time: '11:20 AM', status: 'signed', statusLabel: 'ĐÃ KÝ SỐ' },
    { name: 'Văn phòng Gia đình Vương Tộc', code: 'EL-FO-0092', type: 'Báo cáo Tài chính Năm', description: 'Hợp nhất tài sản phi quốc gia', date: '28/09/2023', time: '10:00 AM', status: 'sent', statusLabel: 'ĐÃ GỬI' }
  ];

  const filteredReports = useMemo(() => {
    return publishedReports.filter(rep => {
      const matchSearch = rep.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          rep.code.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          rep.type.toLowerCase().includes(searchTerm.toLowerCase());
      const matchStatus = statusFilter === 'all' || rep.status === statusFilter;
      return matchSearch && matchStatus;
    });
  }, [searchTerm, statusFilter]);

  return (
    <div className="space-y-6">
      <StickyBar
        title="Báo cáo khách hàng"
        subtitle="Quản lý và xuất bản tài liệu báo cáo định kỳ cho Private Wealth Clients."
        badgeLabel="CLIENT PORTAL ACTIVE"
        badgeColor="blue"
        actionsSlot={
          <button className="flex items-center gap-2 bg-[#0097A7] text-white text-xs font-bold px-4 py-2.5 rounded-xl uppercase hover:bg-[#00838F] cursor-pointer">
            <Plus size={15} /> Xuất bản báo cáo mới
          </button>
        }
        filtersSlot={
          <div className="flex items-center gap-3">
            <span className="text-[10px] font-bold text-slate-400 dark:text-slate-550 uppercase flex items-center gap-1 leading-none">
              <Filter size={11} /> Bộ lọc:
            </span>
            <select
              value={statusFilter}
              onChange={(e: any) => setStatusFilter(e.target.value)}
              className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-200 text-[11px] px-3 py-1.5 rounded-lg font-semibold outline-none focus:border-[#0097A7] cursor-pointer"
            >
              <option value="all">TẤT CẢ TRẠNG THÁI</option>
              <option value="signed">ĐÃ KÝ SỐ</option>
              <option value="pending">CHỜ PHÊ DUYỆT</option>
              <option value="sent">ĐÃ GỬI</option>
            </select>
          </div>
        }
        searchSlot={
          <div className="relative">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 dark:text-slate-550 w-4 h-4" />
            <input
              type="text"
              placeholder="Tìm khách hàng hoặc mã hồ sơ..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs pl-10 pr-4 py-2 rounded-xl w-full outline-none focus:border-[#0097A7] dark:text-white"
            />
          </div>
        }
      />

      {/* 4 Cards indicator group at top */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        
        {/* Metric 1 */}
        <div className="p-6 bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800/80 rounded-3xl text-left flex flex-col justify-between">
          <span className="text-[10px] font-bold tracking-widest text-slate-405 dark:text-slate-500 uppercase block">
            Tổng báo cáo
          </span>
          <div className="my-2">
            <span className="text-3xl font-black text-slate-900 dark:text-white">1,284</span>
          </div>
          <span className="text-emerald-500 text-[10px] font-bold flex items-center gap-1">
            +12% so với tháng trước
          </span>
        </div>

        {/* Metric 2 */}
        <div className="p-6 bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800/80 rounded-3xl text-left flex flex-col justify-between overflow-hidden relative">
          <span className="text-[10px] font-bold tracking-widest text-slate-405 dark:text-slate-500 uppercase block">
            Chờ phê duyệt
          </span>
          <div className="my-2">
            <span className="text-3xl font-black text-slate-900 dark:text-white">18</span>
          </div>
          <span className="text-amber-500 text-[10px] font-bold flex items-center gap-1 animate-pulse">
            ● Cần kiểm duyệt ngay
          </span>
        </div>

        {/* Metric 3 */}
        <div className="p-6 bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800/80 rounded-3xl text-left flex flex-col justify-between">
          <span className="text-[10px] font-bold tracking-widest text-slate-405 dark:text-slate-500 uppercase block">
            Lịch trình kế tiếp
          </span>
          <div className="my-2">
            <span className="text-xl lg:text-2xl font-black text-slate-900 dark:text-white">24/10/2023</span>
          </div>
          <span className="text-slate-400 dark:text-slate-500 text-[10px] font-bold uppercase">
            Báo cáo Quý III - Priority
          </span>
        </div>

        {/* Metric 4 */}
        <div className="p-6 bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800/80 rounded-3xl text-left flex flex-col justify-between">
          <span className="text-[10px] font-bold tracking-widest text-slate-400 dark:text-slate-500 uppercase block">
            Hiệu suất gửi
          </span>
          <div className="my-2">
            <span className="text-3xl font-black text-slate-900 dark:text-white">98.4%</span>
          </div>
          <span className="text-slate-450 dark:text-slate-400 text-[10px] font-bold leading-tight">
            Hoàn thành đúng hạn 12 tháng qua
          </span>
        </div>
      </div>

      {/* Main Section: Left Table + Right Schedules & Publishers instructions */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left Column: Published Reports List (Spans 2 columns) */}
        <div className="lg:col-span-2 p-6 bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800/80 rounded-3xl text-left flex flex-col justify-between shadow-sm min-h-[500px]">
          <div>
            <div className="flex items-center justify-between mb-6 pb-2 border-b border-slate-100 dark:border-slate-800">
              <h3 className="text-xs font-extrabold tracking-widest uppercase text-slate-800 dark:text-white">
                Danh sách báo cáo đã xuất bản
              </h3>
              <span className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase">
                Sắp xếp theo: Gần đây nhất •••
              </span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs uppercase font-bold">
                <thead>
                  <tr className="border-b border-slate-150 dark:border-slate-850 text-[9px] font-bold text-slate-405 dark:text-slate-500 uppercase tracking-wider">
                    <th className="pb-3">Khách hàng / Mã hồ sơ</th>
                    <th className="pb-3">Loại báo cáo</th>
                    <th className="pb-3">Ngày xuất bản</th>
                    <th className="pb-3 text-center">Trạng thái</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800/50">
                  {filteredReports.map((item, index) => (
                    <tr key={index} className="hover:bg-slate-50 dark:hover:bg-slate-800/10 transition-colors text-[11px] tracking-wide">
                      <td className="py-4 space-y-0.5">
                        <span className="text-slate-800 dark:text-slate-200 block">{item.name}</span>
                        <span className="text-[9px] text-slate-400 dark:text-slate-500 block font-mono font-bold">{item.code}</span>
                      </td>
                      <td className="py-4 space-y-0.5 text-slate-650 dark:text-slate-350">
                        <span className="block">{item.type}</span>
                        <span className="block text-[9px] text-slate-400 dark:text-slate-500 font-normal">{item.description}</span>
                      </td>
                      <td className="py-4 space-y-0.5 font-mono text-slate-500 dark:text-slate-400">
                        <span className="block">{item.date}</span>
                        <span className="block text-[9px] font-normal">{item.time}</span>
                      </td>
                      <td className="py-4 text-center">
                        <span className={`inline-block text-[9px] font-mono tracking-wider font-extrabold px-2.5 py-1 rounded-md ${
                          item.status === 'signed' 
                            ? 'bg-emerald-500/10 text-emerald-500 dark:text-emerald-400' 
                            : item.status === 'pending'
                            ? 'bg-amber-500/10 text-amber-500 dark:text-amber-400'
                            : 'bg-slate-100 dark:bg-slate-800 text-slate-400 dark:text-slate-300'
                        }`}>
                          {item.statusLabel}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Simple custom pagination row matching image style */}
          <div className="border-t border-slate-100 dark:border-slate-850 pt-5 mt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-[10px] font-bold text-slate-400 uppercase tracking-widest">
            <span>Hiển thị 1 - 5 trong số 1,284 báo cáo</span>
            <div className="flex items-center gap-1.5">
              <button 
                onClick={() => setCurrentPage(1)} 
                disabled={currentPage === 1}
                className="p-1.5 rounded-lg border border-slate-205 dark:border-slate-800 cursor-pointer disabled:opacity-40"
              >
                <ChevronLeft size={14} />
              </button>
              <button className="px-3 py-1.5 rounded-lg bg-slate-900 dark:bg-white text-white dark:text-slate-950">1</button>
              <button className="px-3 py-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800">2</button>
              <button className="px-3 py-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800">3</button>
              <button 
                onClick={() => setCurrentPage(2)} 
                className="p-1.5 rounded-lg border border-slate-205 dark:border-slate-800 cursor-pointer"
              >
                <ChevronRight size={14} />
              </button>
            </div>
          </div>
        </div>

        {/* Right Column: Upcoming schedules and publisher instructions */}
        <div className="lg:col-span-1 space-y-6 text-left flex flex-col justify-between">
          
          {/* Incoming Schedule Module */}
          <div className="p-6 bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800/80 rounded-3xl shadow-sm">
            <div className="flex justify-between items-baseline mb-6 border-b border-slate-100 dark:border-slate-800 pb-3">
              <h3 className="text-xs font-extrabold tracking-widest text-slate-800 dark:text-white uppercase">
                Lịch trình báo cáo sắp tới
              </h3>
              <button className="text-[#0097A7] text-[10px] font-bold uppercase tracking-wider hover:underline cursor-pointer">
                Xem toàn bộ lịch
              </button>
            </div>

            <div className="space-y-4">
              {/* Event 1 */}
              <div className="flex gap-4 p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/20 border border-slate-100 dark:border-slate-800">
                <div className="flex flex-col items-center justify-center bg-slate-200 dark:bg-slate-800 text-slate-800 dark:text-white w-12 h-12 rounded-xl shrink-0">
                  <span className="text-[10px] font-bold uppercase tracking-wider leading-none text-slate-400 block mb-0.5">OCT</span>
                  <span className="text-base font-black leading-none block">24</span>
                </div>
                <div className="space-y-1">
                  <span className="text-xs font-extrabold text-slate-800 dark:text-slate-100 block">Báo cáo Quý III - Toàn hệ thống</span>
                  <span className="text-[10px] text-rose-500 font-extrabold block">PRIORITY</span>
                  <p className="text-[10px] text-slate-405 leading-relaxed font-semibold">Tự động xuất bản cho 450 khách hàng cấp Diamond.</p>
                </div>
              </div>

              {/* Event 2 */}
              <div className="flex gap-4 p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/20 border border-slate-100 dark:border-slate-800">
                <div className="flex flex-col items-center justify-center bg-slate-200 dark:bg-slate-800 text-slate-800 dark:text-white w-12 h-12 rounded-xl shrink-0">
                  <span className="text-[10px] font-bold uppercase tracking-wider leading-none text-slate-400 block mb-0.5">OCT</span>
                  <span className="text-base font-black leading-none block">30</span>
                </div>
                <div className="space-y-1">
                  <span className="text-xs font-extrabold text-slate-800 dark:text-slate-100 block">Báo cáo Thuế cá nhân thường niên</span>
                  <span className="text-[10px] text-slate-400 dark:text-slate-500 font-extrabold block uppercase">STANDARD</span>
                  <p className="text-[10px] text-slate-405 leading-relaxed font-semibold">Yêu cầu xác nhận từ bộ phận pháp lý.</p>
                </div>
              </div>
            </div>
          </div>

          {/* Publishing instructions */}
          <div className="p-6 bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-805 rounded-3xl shadow-md flex flex-col justify-between min-h-[350px]">
            <div>
              <h3 className="text-xs font-extrabold tracking-widest text-[#0097A7] dark:text-teal-400 uppercase mb-4">
                Hướng dẫn xuất bản
              </h3>

              <div className="space-y-4">
                {/* Step 1 */}
                <div className="flex gap-3">
                  <span className="text-xs font-black font-mono text-slate-400 dark:text-slate-500 mt-0.5">01.</span>
                  <div className="space-y-0.5 text-xs text-left">
                    <span className="font-extrabold text-slate-850 dark:text-slate-105 block">Xác thực dữ liệu</span>
                    <p className="text-[10px] text-slate-405 dark:text-slate-400 leading-relaxed">
                      Đảm bảo tất cả các khoản tài sản đã được cập nhật giá thị trường (Mark-to-Market) trước khi xuất file.
                    </p>
                  </div>
                </div>

                {/* Step 2 */}
                <div className="flex gap-3">
                  <span className="text-xs font-black font-mono text-slate-400 dark:text-slate-500 mt-0.5">02.</span>
                  <div className="space-y-0.5 text-xs text-left">
                    <span className="font-extrabold text-slate-850 dark:text-slate-105 block">Ký số tập thể</span>
                    <p className="text-[10px] text-slate-405 dark:text-slate-400 leading-relaxed">
                      Sử dụng công cụ batch-signing để ký số hàng loạt báo cáo định kỳ giúp tối ưu thời gian phê duyệt.
                    </p>
                  </div>
                </div>

                {/* Step 3 */}
                <div className="flex gap-3">
                  <span className="text-xs font-black font-mono text-slate-400 dark:text-slate-500 mt-0.5">03.</span>
                  <div className="space-y-0.5 text-xs text-left">
                    <span className="font-extrabold text-slate-850 dark:text-slate-105 block">Thông báo đa kênh</span>
                    <p className="text-[10px] text-slate-405 dark:text-slate-400 leading-relaxed">
                      Khách hàng sẽ nhận được thông báo biến động qua Email bảo mật, SMS OTP và cổng thông tin trực tiếp.
                    </p>
                  </div>
                </div>
              </div>
            </div>

            <button className="w-full bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-100 py-3 rounded-xl text-xs font-black uppercase tracking-widest mt-6 transition-all cursor-pointer">
              Tải tài liệu hướng dẫn (PDF)
            </button>
          </div>

        </div>
      </div>
    </div>
  );
};
