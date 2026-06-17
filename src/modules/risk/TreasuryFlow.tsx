import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { 
  DollarSign, 
  ArrowRight, 
  Layers, 
  Clock, 
  HelpCircle,
  Database,
  ArrowUpRight,
  TrendingDown,
  Building2,
  Lock,
  Download,
  Sliders,
  Sparkles,
  Info
} from 'lucide-react';
import { ResponsiveContainer, PieChart, Pie, Cell, Tooltip } from 'recharts';
import { mockBankAccounts } from './mockData';

const COLORS = ['#0F172A', '#0097A7', '#64748B', '#94A3B8'];

const bankData = [
  { name: 'Vietcombank', value: 1120.5, percentage: '45%', raw: '1,120.5B VND' },
  { name: 'BIDV', value: 680.3, percentage: '28%', raw: '680.3B VND' },
  { name: 'Techcombank', value: 450.0, percentage: '18%', raw: '450.0B VND' },
  { name: 'Khác', value: 200.0, percentage: '9%', raw: '200.0B VND' },
];

export const TreasuryFlow: React.FC = () => {
  const [loading, setLoading] = useState(true);
  const [filterBank, setFilterBank] = useState('All');

  useEffect(() => {
    console.log('✅ [TreasuryFlow] MOUNTED');
    return () => console.log('❌ [TreasuryFlow] UNMOUNTED');
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => setLoading(false), 350);
    return () => clearTimeout(timer);
  }, []);
  
  const filteredAccounts = filterBank === 'All' 
    ? mockBankAccounts 
    : mockBankAccounts.filter(acc => acc.bank === filterBank);

  return (
    <motion.div 
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.3 }}
      className="p-6 space-y-6 max-w-[1440px] mx-auto text-slate-800 dark:text-slate-100"
      id="treasury-flow-container"
    >
      {/* Header */}
      <div className="sticky top-0 z-10 flex flex-col md:flex-row md:items-center md:justify-between pb-4 border-b border-slate-200/80 dark:border-slate-800 backdrop-blur-md bg-slate-50/80 dark:bg-slate-900/80">
        <div>
          <span className="text-[10px] font-black tracking-widest text-[#0097A7] uppercase block mb-1">
            Bộ phận nguồn vốn
          </span>
          <h1 className="text-2xl font-black tracking-tight text-slate-900 dark:text-white flex items-center gap-2">
            Quản lý Vị thế tiền mặt & Thanh khoản
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 font-mono">
            Dữ liệu cập nhật trực tuyến lần cuối: 14:30 Hôm nay
          </p>
        </div>
        <div className="flex items-center gap-3 mt-4 md:mt-0">
          <button className="px-4 py-2 text-xs font-black bg-[#0F172A] dark:bg-slate-900 text-white rounded-md shadow-sm hover:bg-slate-800 dark:hover:bg-slate-800 transition-all flex items-center gap-2 cursor-pointer">
            <Sliders size={14} />
            Điều chuyển nội bộ
          </button>
          <button className="px-4 py-2 text-xs font-bold border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 text-slate-700 dark:text-slate-300 rounded-md hover:bg-slate-50/10 dark:hover:bg-slate-900 transition-all flex items-center gap-2 cursor-pointer">
            <Download size={14} />
            Xuất báo cáo vị thế
          </button>
        </div>
      </div>

      {/* Overview Cards */}
      {loading ? (
        <div className="py-24 text-center space-y-4 col-span-full">
          <div className="w-10 h-10 border-4 border-[#0097A7] border-t-transparent rounded-full animate-spin mx-auto" />
          <p className="text-xs text-slate-400 uppercase tracking-widest font-mono animate-pulse">Đang định chuẩn hóa hệ số thanh khoản các ngân hàng...</p>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          {
            title: 'TỔNG TIỀN & TƯƠNG ĐƯƠNG TIỀN',
            value: '2,450.80B',
            subValue: '▲ +2.4% so với hôm qua',
            subColor: 'text-emerald-500',
            bg: 'bg-white dark:bg-slate-950'
          },
          {
            title: 'DÒNG TIỀN THUẦN TRONG NGÀY',
            value: '+42.15B',
            subValue: '✓ Thặng dư thanh khoản cao',
            subColor: 'text-emerald-500',
            bg: 'bg-white dark:bg-slate-950'
          },
          {
            title: 'TỶ LỆ BAO PHỦ THANH KHOẢN (LCR)',
            value: '142%',
            subValue: 'Ngưỡng an toàn tối thiểu: 100%',
            subColor: 'text-slate-400 dark:text-slate-500',
            bg: 'bg-white dark:bg-slate-950'
          },
          {
            title: 'SỐ DƯ DỰ BÁO CUỐI THÁNG',
            value: '2,380.00B',
            subValue: '▼ -2.8% so với đầu tháng',
            subColor: 'text-rose-500',
            bg: 'bg-white dark:bg-slate-950'
          }
        ].map((item, index) => (
          <div key={index} className={`p-5 rounded-lg border border-slate-200/80 dark:border-slate-850 shadow-sm ${item.bg}`}>
            <span className="text-[10px] font-black tracking-wider text-slate-400 uppercase block">
              {item.title}
            </span>
            <div className="flex items-baseline gap-1 mt-2">
              <span className="text-2xl font-black text-slate-900 dark:text-white font-mono">
                {item.value}
              </span>
              <span className="text-xs text-slate-400 font-bold">VND</span>
            </div>
            <p className={`text-[11px] font-bold mt-1.5 ${item.subColor}`}>
              {item.subValue}
            </p>
          </div>
        ))}
      </div>

      {/* Flow Map & Distribution Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 animate-fadeIn">
        
        {/* Mapping Treasury Flow Diagram */}
        <div className="lg:col-span-2 bg-white dark:bg-slate-950 border border-slate-200/80 dark:border-slate-850 p-6 rounded-lg shadow-sm">
          <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-900 pb-4 mb-6">
            <div>
              <h3 className="text-sm font-black uppercase tracking-wide text-slate-900 dark:text-white flex items-center gap-2">
                <Database size={16} className="text-[#0097A7]" />
                Mapping Treasury Flow (Dòng tiền Dự báo)
              </h3>
              <p className="text-xs text-slate-500 mt-1">
                Sơ đồ hóa hành trình phân bổ vốn lưu động và dòng tiền ròng.
              </p>
            </div>
          </div>

          {/* Capital Routing Diagram */}
          <div className="relative py-12 px-2 bg-slate-50/50 dark:bg-slate-900/10 rounded-lg border border-slate-100 dark:border-slate-900 overflow-hidden min-h-[300px]">
            {/* SVG Connecting Links */}
            <svg className="absolute inset-0 w-full h-full pointer-events-none stroke-slate-200 dark:stroke-slate-800" strokeWidth="4" fill="none">
              {/* Vốn Chủ -> Treasury Hub */}
              <path d="M 125 78 C 210 ... 165 C 210 148, 280 148, 280 148" className="stroke-teal-500/20" strokeWidth="8"/>
              <path d="M 130 80 Q 230 80 280 150" />
              {/* Nợ Vay -> Treasury Hub */}
              <path d="M 130 220 Q 230 220 280 150" />
              
              {/* Treasury Hub -> Vận Hành */}
              <path d="M 440 150 Q 490 150 540 80" />
              {/* Treasury Hub -> Đầu Tư */}
              <path d="M 440 150 Q 490 150 540 220" />
            </svg>

            {/* Layout Grid */}
            <div className="relative z-10 grid grid-cols-3 gap-4 h-full items-center">
              
              {/* Sources left */}
              <div className="flex flex-col gap-10">
                {/* Vốn Chủ */}
                <div className="p-4 bg-teal-50 dark:bg-teal-950/20 border border-teal-200/50 dark:border-teal-900/50 rounded-lg shadow-sm text-center">
                  <span className="text-[10px] font-black text-teal-600 block mb-1">CAPITAL SOURCE</span>
                  <div className="text-sm font-black text-slate-900 dark:text-white font-mono">Vốn Chủ</div>
                  <div className="text-xs text-teal-600 font-black font-mono mt-1">45.0M</div>
                </div>

                {/* Nợ Vay */}
                <div className="p-4 bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-850 rounded-lg shadow-sm text-center">
                  <span className="text-[10px] font-black text-slate-500 block mb-1">DEBT FUNDING</span>
                  <div className="text-sm font-black text-slate-900 dark:text-white font-mono">Nợ Vay</div>
                  <div className="text-xs text-slate-500 font-black font-mono mt-1">120.2M</div>
                </div>
              </div>

              {/* Center Hub */}
              <div className="flex justify-center">
                <div className="p-5 bg-slate-950 text-white rounded-lg border-2 border-[#0097A7] text-center w-full max-w-[170px] shadow-lg">
                  <div className="w-10 h-10 rounded-full bg-[#0097A7]/20 border border-[#0097A7] flex items-center justify-center mx-auto mb-2 text-teal-400">
                    <Layers size={18} className="animate-pulse" />
                  </div>
                  <span className="text-[9px] font-mono tracking-wider font-bold text-teal-400 block mb-0.5">TREASURY HUB</span>
                  <div className="text-md font-black tracking-tight font-mono">165.2M</div>
                </div>
              </div>

              {/* Allocations Right */}
              <div className="flex flex-col gap-10">
                {/* Vận Hành */}
                <div className="p-4 bg-slate-150/70 dark:bg-slate-900 border border-slate-200 dark:border-slate-850 rounded-lg shadow-sm text-center">
                  <span className="text-[10px] font-black text-slate-500 block mb-1">OPERATIONS</span>
                  <div className="text/sm font-black text-slate-900 dark:text-white font-mono">Vận Hành</div>
                  <div className="text-xs text-slate-500 font-bold font-mono mt-1">82.1M</div>
                </div>

                {/* Đầu Tư */}
                <div className="p-4 bg-amber-50 dark:bg-amber-950/20 border border-amber-205/60 dark:border-amber-900/40 rounded-lg shadow-sm text-center">
                  <span className="text-[10px] font-black text-amber-600 block mb-1">INVESTMENTS</span>
                  <div className="text-sm font-black text-slate-900 dark:text-white font-mono">Đầu Tư</div>
                  <div className="text-xs text-amber-600 font-black font-mono mt-1">83.1M</div>
                </div>
              </div>
              
            </div>

            {/* Explaining caption cards on bottom */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-8 pt-4 border-t border-slate-200/40 dark:border-slate-800/60 font-mono text-[10px] text-slate-500">
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-teal-500" />
                <span>Lưu lượng nợ vay chiếm 72% nguồn cung thanh khoản.</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-amber-500" />
                <span>Phân bổ đầu tư tăng 12% so với dữ báo ròng trước.</span>
              </div>
            </div>
          </div>
        </div>

        {/* Bank distribution side chart */}
        <div className="bg-white dark:bg-slate-950 border border-slate-200/80 dark:border-slate-850 p-6 rounded-lg shadow-sm flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-900 pb-4 mb-4">
              <h3 className="text-sm font-black uppercase tracking-wide text-slate-900 dark:text-white flex items-center gap-2">
                <Building2 size={16} className="text-[#0097A7]" />
                Phân bổ theo Ngân hàng
              </h3>
            </div>

            {/* Horizontal progress representation of banks */}
            <div className="space-y-4">
              {bankData.map((bank, index) => (
                <div key={index} className="space-y-1.5 font-mono">
                  <div className="flex justify-between text-xs font-bold text-slate-800 dark:text-slate-200">
                    <span>{bank.name}</span>
                    <span className="text-slate-400 font-medium">
                      {bank.raw} <span className="text-[#0097A7]">({bank.percentage})</span>
                    </span>
                  </div>
                  <div className="w-full bg-slate-100 dark:bg-slate-900 rounded overflow-hidden h-2.5 border border-slate-200/40 dark:border-slate-800/50">
                    <div 
                      className="bg-[#0F172A] dark:bg-teal-500 h-full rounded transition-all duration-500" 
                      style={{ width: bank.percentage }} 
                    />
                  </div>
                </div>
              ))}
            </div>

            {/* Little aesthetic statement panel */}
            <div className="p-4 bg-slate-50 dark:bg-slate-900 rounded border border-slate-100 dark:border-slate-850 mt-6 text-[11px] leading-relaxed text-slate-500 space-y-1">
              <div className="flex items-center gap-1.5 text-slate-900 dark:text-white font-black uppercase text-[10px]">
                <Sparkles size={11} className="text-amber-500" />
                Ý kiến chuyên gia nguồn vốn
              </div>
              <p>
                Dòng tiền ròng được phân tách nhiều nhất tại Vietcombank để hưởng các đặc quyền thanh toán và lãi suất đêm có lợi thế. BIDV đang duy trì dưới ngưỡng an toàn tối thiểu, cần chuyển thêm nguồn thu.
              </p>
            </div>
          </div>
          
          <button 
            onClick={() => setFilterBank(filterBank === 'Vietcombank' ? 'All' : 'Vietcombank')}
            className="w-full py-2.5 text-xs font-black border border-slate-200 dark:border-slate-800 hover:bg-slate-50/20 text-slate-800 dark:text-slate-200 rounded-md transition-all uppercase tracking-widest mt-4 cursor-pointer"
          >
            {filterBank === 'Vietcombank' ? 'Xem tất cả ngân hàng' : 'Xem chi tiết Vietcombank'}
          </button>
        </div>
      </div>

      {/* Cash Accounts Table Grid */}
      <div className="bg-white dark:bg-slate-950 border border-slate-200/80 dark:border-slate-850 rounded-lg shadow-sm overflow-hidden">
        <div className="p-5 border-b border-slate-100 dark:border-slate-900 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h3 className="text-sm font-black uppercase tracking-wide text-slate-900 dark:text-white flex items-center gap-2">
              <Layers size={16} className="text-[#0097A7]" />
              Danh sách chi tiết tài khoản nguồn vốn
            </h3>
            <p className="text-xs text-slate-500 mt-1">
              Danh sách tài khoản ngân hàng hoạt động và quản lý thanh khoản ròng trực thuộc.
            </p>
          </div>

          {/* Bank Select filter buttons */}
          <div className="flex gap-2 flex-wrap font-mono uppercase text-[10px]">
            {['All', 'Vietcombank', 'BIDV', 'Techcombank'].map((bankOption) => (
              <button
                key={bankOption}
                onClick={() => setFilterBank(bankOption)}
                className={`px-3 py-1.5 rounded font-black border cursor-pointer ${
                  filterBank === bankOption 
                    ? 'bg-[#0F172A] border-[#0F172A] text-white dark:bg-teal-500 dark:border-teal-500 dark:text-slate-950' 
                    : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400'
                }`}
              >
                {bankOption === 'All' ? 'TẤT CẢ' : bankOption}
              </button>
            ))}
          </div>
        </div>

        {/* Ledger table */}
        <div className="overflow-x-auto">
          <table className="w-full table-auto text-left font-mono text-xs">
            <thead className="bg-slate-50 dark:bg-slate-900/40 text-slate-440 dark:text-slate-430 text-[10px] font-black uppercase border-b border-slate-100 dark:border-slate-900">
              <tr>
                <th className="px-6 py-4">Ngân hàng & Chi nhánh</th>
                <th className="px-6 py-4">Số tài khoản</th>
                <th className="px-6 py-4 text-center">Ngoại tệ</th>
                <th className="px-6 py-4 text-right">Số dư khả dụng</th>
                <th className="px-6 py-4 text-center">Trạng thái</th>
                <th className="px-6 py-4 text-center">Thao tác</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-900">
              {filteredAccounts.map((account) => (
                <tr key={account.id} className="hover:bg-slate-50/70 dark:hover:bg-slate-900/20 transition-all">
                  <td className="px-6 py-4 font-sans">
                    <div className="font-bold text-slate-900 dark:text-white">
                      {account.bank}
                    </div>
                    <div className="text-[11px] text-slate-400 font-medium">
                      {account.branch}
                    </div>
                  </td>
                  <td className="px-6 py-4 text-slate-600 dark:text-slate-400 font-semibold">
                    {account.accountNumber}
                  </td>
                  <td className="px-6 py-4 text-center font-bold">
                    <span className="px-2 py-0.5 rounded text-[10px] bg-slate-100 dark:bg-slate-900 text-slate-700 dark:text-slate-300">
                      {account.currency}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-right font-black text-slate-900 dark:text-white text-sm">
                    {account.balance}
                  </td>
                  <td className="px-6 py-4 text-center">
                    {account.status === 'active' ? (
                      <span className="px-2 py-0.5 rounded text-[10px] font-black bg-emerald-500/10 text-emerald-500 border border-emerald-500/20">
                        Hoạt động
                      </span>
                    ) : (
                      <span className="px-2 py-0.5 rounded text-[10px] font-black bg-amber-500/10 text-amber-500 border border-amber-500/20">
                        Dưới ngưỡng
                      </span>
                    )}
                  </td>
                  <td className="px-6 py-4 text-center font-sans">
                    <button className="text-[#0097A7] dark:text-teal-400 font-bold hover:underline cursor-pointer">
                      Chi tiết
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        
        <div className="p-4 bg-slate-50/50 dark:bg-slate-900/20 text-[10px] text-slate-400 block text-center border-t border-slate-100 dark:border-slate-900">
          Hiển thị {filteredAccounts.length} trên 4 bản ghi hợp lệ trong nguồn rò rỉ rủi ro hệ thống tài khoản ngoại lai.
        </div>
      </div>
      </>
      )}
    </motion.div>
  );
};
export default TreasuryFlow;
