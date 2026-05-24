import React, { useState } from 'react';
import { StickyBar } from './StickyBar';
import { 
  mockPLRecords, 
  PLRecord,
  mockDetailedAssets
} from './assetData';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  Legend
} from 'recharts';
import { 
  Calculator, 
  TrendingUp, 
  Plus, 
  Check, 
  AlertCircle,
  Clock, 
  UserSquare2, 
  FileText,
  Building,
  DollarSign,
  ArrowRightLeft,
  ChevronRight,
  Sparkles,
  UploadCloud,
  ArrowUpRight
} from 'lucide-react';

interface AssetPLProps {
  darkMode: boolean;
}

export const AssetPL: React.FC<AssetPLProps> = ({ 
  darkMode 
}) => {
  const [activeTab, setActiveTab] = useState<'list' | 'add'>('list');
  const [plRecords, setPlRecords] = useState<PLRecord[]>(mockPLRecords);

  // Form states matching Screenshot 6
  const [selectedAssetId, setSelectedAssetId] = useState(mockDetailedAssets[0].id);
  const [date, setDate] = useState('');
  const [trType, setTrType] = useState<'Doanh thu' | 'Chi phí' | 'Hoa hồng'>('Doanh thu');
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState('Thuê mặt bằng');
  const [agent, setAgent] = useState('Trần Nhật Minh (Lead Advisor)');
  const [note, setNote] = useState('');
  
  // Validation status
  const [errorWord, setErrorWord] = useState('');
  const [msgWord, setMsgWord] = useState('');

  // Submit handler
  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorWord('');
    setMsgWord('');

    if (!date || !amount || !note) {
      setErrorWord('Vui lòng hoàn thành đầy đủ tất cả các trường dữ liệu bắt buộc.');
      return;
    }

    const numericAmount = parseFloat(amount);
    if (isNaN(numericAmount) || numericAmount <= 0) {
      setErrorWord('Số tiền giao dịch nhập vào yêu cầu giá trị dương (> 0).');
      return;
    }

    // Signed value depending on transaction type
    const signedAmount = trType === 'Chi phí' || trType === 'Hoa hồng' ? -numericAmount : numericAmount;
    const targetAsset = mockDetailedAssets.find(a => a.id === selectedAssetId);

    const newRecord: PLRecord = {
      id: `PL-${Math.floor(Math.random() * 9000) + 3000}`,
      assetId: selectedAssetId,
      assetName: targetAsset ? targetAsset.name : 'Tài sản quỹ',
      type: trType,
      category,
      amount: signedAmount,
      date,
      explanation: note,
      status: 'Đang xử lý'
    };

    setPlRecords([newRecord, ...plRecords]);
    setMsgWord('Khai báo giao dịch P&L đã hoàn tất và phục vụ thẩm định xét duyệt!');
    
    // Clear inputs and head to list tab
    setDate('');
    setAmount('');
    setNote('');
    setTimeout(() => {
      setActiveTab('list');
      setMsgWord('');
    }, 1200);
  };

  const formatCurrency = (val: number) => {
    if (Math.abs(val) > 1000000) {
      return (val >= 0 ? '$' : '-$') + Math.abs(val).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    }
    // Small values standard format
    return (val >= 0 ? '$' : '-$') + Math.abs(val).toLocaleString('en-US', { minimumFractionDigits: 2 });
  };

  // double columns stats
  const doubleChartData = [
    { name: 'Jan', Inflow: 145000, Outflow: 45000 },
    { name: 'Feb', Inflow: 180000, Outflow: 55000 },
    { name: 'Mar', Inflow: 195000, Outflow: 72000 },
    { name: 'Apr', Inflow: 210000, Outflow: 65000 },
    { name: 'May', Inflow: 240000, Outflow: 85000 },
    { name: 'Jun', Inflow: 285000, Outflow: 92000 }
  ];

  const gridColor = darkMode ? '#1e293b' : '#e2e8f0';
  const labelColor = darkMode ? '#94a3b8' : '#64748b';

  return (
    <div className="space-y-6 animate-fadeIn transition-colors duration-250">
      
      {/* Title block with 2 sub-route tabs - converted to StickyBar */}
      <StickyBar
        title="Quản lý Tài chính P&L"
        subtitle="Ghi nhận doanh thu, chi phí, hoa hồng định kỳ để hiển thị chính xác kết quả kinh doanh."
        actionsSlot={
          <div className="flex border border-slate-200 dark:border-slate-800 p-1 bg-slate-100/50 dark:bg-slate-950/50 rounded-xl">
            <button
              onClick={() => setActiveTab('list')}
              className={`px-4 py-2 text-xs font-bold rounded-lg uppercase tracking-wider transition-all cursor-pointer ${
                activeTab === 'list'
                  ? 'bg-[#0097A7] text-white shadow'
                  : 'text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
              }`}
            >
              Sổ cái P&L
            </button>
            
            <button
              onClick={() => setActiveTab('add')}
              className={`px-4 py-2 text-xs font-bold rounded-lg uppercase tracking-wider transition-all cursor-pointer ${
                activeTab === 'add'
                  ? 'bg-[#0097A7] text-white shadow'
                  : 'text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
              }`}
            >
              Biên soạn P&L mới
            </button>
          </div>
        }
      />

      {msgWord && (
        <div className="p-4 bg-emerald-500/10 border border-emerald-500/35 text-emerald-500 text-xs font-bold rounded-xl flex items-center gap-2">
          <Check size={16} />
          <span>{msgWord}</span>
        </div>
      )}

      {/* RENDER VIEW 1: Listing block */}
      {activeTab === 'list' && (
        <div className="space-y-6">
          
          {/* Top 4 corporate target cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            
            <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-850 shadow-sm relative overflow-hidden flex flex-col justify-between">
              <span className="text-[9px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest block">
                Tổng doanh thu
              </span>
              <div className="text-2xl font-black text-slate-950 dark:text-white font-mono mt-3">
                $452,900.00
              </div>
              <span className="text-[10px] text-emerald-500 font-bold block mt-3">
                ▲ +12.4% so với tháng trước
              </span>
            </div>

            <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-850 shadow-sm relative overflow-hidden flex flex-col justify-between">
              <span className="text-[9px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest block">
                Tổng chi phí
              </span>
              <div className="text-2xl font-black text-slate-955 dark:text-white font-mono mt-3">
                $128,450.00
              </div>
              <span className="text-[10px] text-rose-500 font-bold block mt-3">
                ▲ +2.1% bảo trì thiết bị
              </span>
            </div>

            <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-850 shadow-sm relative overflow-hidden flex flex-col justify-between">
              <span className="text-[9px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest block">
                Lợi nhuận ròng
              </span>
              <div className="text-2xl font-black text-emerald-500 font-mono mt-3">
                $324,450.00
              </div>
              <span className="text-[10px] text-teal-400 font-bold block mt-3">
                ▲ +18.7% tối ưu dòng thuế
              </span>
            </div>

            <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-850 shadow-sm relative overflow-hidden flex flex-col justify-between">
              <span className="text-[9px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest block font-mono">
                Tỷ suất ROI
              </span>
              <div className="text-2xl font-black text-slate-950 dark:text-white mt-3 font-mono">
                8.42%
              </div>
              <div className="w-full bg-slate-100 dark:bg-slate-950 h-1 rounded-full mt-3 overflow-hidden">
                <div className="bg-[#0097A7] h-1 rounded-full w-[84%]" />
              </div>
            </div>

          </div>

          {/* Core double-bar layout plus Right operating status */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            
            {/* Left Graph (Spans 2/3) */}
            <div className="lg:col-span-2 bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
              <h3 className="text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider mb-6">
                Xu hướng doanh thu vs chi phí
              </h3>

              <div className="h-[250px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={doubleChartData} margin={{ top: 0, right: 0, left: -20, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke={gridColor} vertical={false} />
                    <XAxis dataKey="name" stroke={labelColor} fontSize={10} tickLine={false} axisLine={false} />
                    <YAxis stroke={labelColor} fontSize={10} tickLine={false} axisLine={false} tickFormatter={v => '$' + v} />
                    <Tooltip contentStyle={{ backgroundColor: darkMode ? '#0f172a' : '#fff', borderColor: '#0097A7', borderRadius: '8px', fontSize: '11px' }} />
                    <Legend wrapperStyle={{ fontSize: '10px', paddingTop: '10px' }} />
                    <Bar name="DOANH THU" dataKey="Inflow" fill="#000000" dark:fill="#111827" stroke="#0097A7" strokeWidth={1} radius={[2, 2, 0, 0]} barSize={14} />
                    <Bar name="CHI PHÍ" dataKey="Outflow" fill="#94a3b8" radius={[2, 2, 0, 0]} barSize={14} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Right block: Trạng thái vận hành */}
            <div className="bg-[#090f1d] text-white p-6 rounded-2xl border border-slate-800 shadow-xl flex flex-col justify-between relative overflow-hidden">
              <div className="space-y-4">
                <div className="text-[8px] font-black text-slate-500 tracking-widest uppercase font-mono">
                  HERITAGE TOWER PORTFOLIO
                </div>
                <h4 className="text-lg font-extrabold tracking-tight">
                  Trạng thái vận hành
                </h4>

                <div className="space-y-4 pt-2">
                  <div className="flex justify-between items-center text-xs">
                    <span className="text-slate-400">Tỷ lệ lấp đầy</span>
                    <span className="font-extrabold font-mono">94%</span>
                  </div>
                  <div className="flex justify-between items-center text-xs">
                    <span className="text-slate-400">Bảo trì định kỳ</span>
                    <span className="text-emerald-400 font-bold uppercase tracking-widest">Hoàn tất</span>
                  </div>
                </div>
              </div>

              <div className="space-y-3 pt-6">
                {/* Button mimicking the Chi tiết tài sản click */}
                <button
                  onClick={() => setActiveTab('add')}
                  className="w-full py-3 bg-white hover:bg-slate-100 text-slate-900 text-xs font-black rounded-xl uppercase transition-colors tracking-wide cursor-pointer text-center"
                >
                  Ghi biên soạn giao dịch
                </button>
              </div>
            </div>

          </div>

          {/* Ledger detail transactions table */}
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-850 shadow-sm dark:shadow-xl overflow-hidden">
            <div className="p-6 border-b border-secondary/10 flex items-center justify-between">
              <h3 className="text-sm font-bold text-slate-900 dark:text-white uppercase tracking-wider">
                Danh sách giao dịch chi tiết
              </h3>

              <button 
                onClick={() => setActiveTab('add')}
                className="px-3 py-1.5 bg-[#0097A7] text-white text-[10px] font-bold rounded-lg uppercase tracking-wider shadow flex items-center gap-1 cursor-pointer"
              >
                <Plus size={12} />
                Thêm P&L mới
              </button>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-50 dark:bg-slate-950 text-[10px] font-black tracking-widest text-slate-400 dark:text-slate-500 uppercase border-b border-slate-200 dark:border-slate-800">
                    <th className="py-4 px-6">Ngày</th>
                    <th className="py-4 px-6">Pháp nhân loại</th>
                    <th className="py-4 px-6">Hạng mục chính</th>
                    <th className="py-4 px-6">Diễn giải / Ghi chú</th>
                    <th className="py-4 px-6">Số tiền</th>
                    <th className="py-4 px-6 text-right">Trạng thái</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {plRecords.map(item => (
                    <tr key={item.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-900/40 transition-colors">
                      <td className="py-4 px-6 text-xs text-slate-500 dark:text-slate-400 font-bold font-mono">{item.date}</td>
                      <td className="py-4 px-6 text-xs font-extrabold">
                        <span className={`px-2 py-0.5 rounded text-[9px] uppercase tracking-wider ${
                          item.type === 'Doanh thu'
                            ? 'bg-emerald-500/10 text-emerald-500 dark:text-emerald-400'
                            : 'bg-rose-500/10 text-rose-500 dark:text-rose-400'
                        }`}>
                          {item.type}
                        </span>
                      </td>
                      <td className="py-4 px-6 text-xs text-slate-850 dark:text-slate-200 font-extrabold">{item.category}</td>
                      <td className="py-4 px-6 text-xs text-slate-500 dark:text-slate-405 font-medium max-w-xs truncate">{item.explanation}</td>
                      <td className={`py-4 px-6 text-xs font-black font-mono ${
                        item.amount >= 0 ? 'text-emerald-500' : 'text-rose-500'
                      }`}>
                        {formatCurrency(item.amount)}
                      </td>
                      <td className="py-4 px-6 text-right">
                        <span className={`inline-flex items-center gap-1 text-[9px] font-extrabold px-2.0 py-0.5 rounded border uppercase ${
                          item.status === 'Đã thực hiện'
                            ? 'bg-emerald-500/10 border-emerald-500/25 text-emerald-500'
                            : 'bg-orange-500/10 border-orange-500/25 text-orange-500'
                        }`}>
                          {item.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

        </div>
      )}

      {/* RENDER VIEW 2: Form thêm mới matching Screenshot 6 layout exactly */}
      {activeTab === 'add' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 animate-scaleUp">
          
          {/* Main Form (Spans 2/3) */}
          <form 
            onSubmit={handleFormSubmit}
            className="lg:col-span-2 bg-white dark:bg-slate-900 p-6 md:p-8 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm dark:shadow-xl space-y-6"
          >
            <div className="border-b border-slate-100 dark:border-slate-800 pb-4">
              <h2 className="text-lg font-black text-slate-950 dark:text-white uppercase tracking-wider">
                Thêm Giao dịch P&L Mới
              </h2>
              <p className="text-[11px] text-slate-400 dark:text-slate-500 mt-1">
                Ghi nhận doanh thu, chi phí hoặc hoa hồng định kỳ vào hệ sinh thái quản lý tài sản.
              </p>
            </div>

            {errorWord && (
              <div className="p-3.5 bg-rose-500/10 border border-rose-500/35 text-rose-500 text-xs font-bold rounded-lg flex items-center gap-2">
                <AlertCircle size={15} />
                <span>{errorWord}</span>
              </div>
            )}

            {/* SECTION 01: THÔNG TIN CHUNG */}
            <div className="space-y-4">
              <div className="text-[10px] font-black text-[#0097A7] dark:text-teal-400 tracking-widest uppercase font-mono">
                01. Thông tin chung
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs font-semibold">
                <div>
                  <label className="text-[9px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-widest block mb-1">
                    Tài sản / Dự án *
                  </label>
                  <select
                    value={selectedAssetId}
                    onChange={e => setSelectedAssetId(e.target.value)}
                    className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg p-2.5 text-slate-805 dark:text-white font-bold"
                  >
                    {mockDetailedAssets.map(a => (
                      <option key={a.id} value={a.id}>
                        {a.name} ({a.id})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="text-[9px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-widest block mb-1">
                    Ngày giao dịch *
                  </label>
                  <input
                    type="date"
                    required
                    value={date}
                    onChange={e => setDate(e.target.value)}
                    className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg p-2.5 text-slate-805 dark:text-white font-bold"
                  />
                </div>
              </div>

              {/* Transaction Type Selection Toggle mimicking Image 6 checkbox groups */}
              <div>
                <label className="text-[9px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-widest block mb-1.5">
                  Loại giao dịch *
                </label>
                <div className="grid grid-cols-3 gap-3">
                  {(['Doanh thu', 'Chi phí', 'Hoa hồng'] as const).map(type => (
                    <button
                      key={type}
                      type="button"
                      onClick={() => setTrType(type)}
                      className={`py-3 rounded-lg text-xs font-bold uppercase tracking-wide border transition-all cursor-pointer ${
                        trType === type
                          ? 'bg-black text-white dark:bg-white dark:text-slate-950 border-black dark:border-white shadow'
                          : 'bg-slate-50 hover:bg-slate-100 dark:bg-slate-950 dark:hover:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-450'
                      }`}
                    >
                      {type}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* SECTION 02: THÔNG TIN TÀI CHÍNH */}
            <div className="space-y-4 pt-2">
              <div className="text-[10px] font-black text-[#0097A7] dark:text-teal-400 tracking-widest uppercase font-mono">
                02. Thông tin tài chính
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs font-semibold">
                <div>
                  <label className="text-[9px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-widest block mb-1">
                    Số tiền (VND) *
                  </label>
                  <input
                    type="number"
                    required
                    placeholder="0.00"
                    value={amount}
                    onChange={e => setAmount(e.target.value)}
                    className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg p-2.5 text-slate-850 dark:text-white font-mono font-bold focus:outline-none focus:border-[#0097A7]"
                  />
                </div>

                <div>
                  <label className="text-[9px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-widest block mb-1">
                    Hạng mục chi tiết *
                  </label>
                  <select
                    value={category}
                    onChange={e => setCategory(e.target.value)}
                    className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg p-2.5 text-slate-850 dark:text-white font-bold"
                  >
                    <option value="Thuê mặt bằng">Thuê mặt bằng</option>
                    <option value="Phí dịch vụ">Phí dịch vụ quản lý</option>
                    <option value="Điện & Nước">Điện & nước tiện ích</option>
                    <option value="Bảo trì hệ thống">Bảo trì hệ thống HVAC</option>
                    <option value="Marketing">Marketing quảng cáo</option>
                    <option value="Lãi suất tiết kiệm">Lãi gửi ngân hàng</option>
                  </select>
                </div>
              </div>
            </div>

            {/* SECTION 03: QUẢN LÝ HOA HỒNG (TÙY CHỌN) */}
            <div className="space-y-4 pt-2">
              <div className="flex items-center gap-2">
                <span className="text-[10px] font-black text-[#0097A7] dark:text-teal-400 tracking-widest uppercase font-mono">
                  03. Quản lý hoa hồng
                </span>
                <span className="px-1.5 py-0.5 bg-slate-100 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-[8px] rounded font-bold uppercase text-slate-400">
                  Tùy chọn
                </span>
              </div>

              <div className="text-xs font-semibold">
                <label className="text-[9px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-widest block mb-1">
                  Nhân sự / CTV thụ hưởng
                </label>
                <select
                  value={agent}
                  onChange={e => setAgent(e.target.value)}
                  className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg p-2.5 text-slate-850 dark:text-white font-bold"
                >
                  <option value="Trần Nhật Minh (Lead Advisor)">Trần Nhật Minh (Lead Advisor)</option>
                  <option value="Lê Minh Hoàng (Asset Director)">Lê Minh Hoàng (Asset Director)</option>
                  <option value="Nguyễn Phương (Legal Consultant)">Nguyễn Phương (Legal Consultant)</option>
                </select>
              </div>
            </div>

            {/* SECTION 04: GHI CHÚ & DIỄN GIẢI */}
            <div className="space-y-4 pt-2">
              <div className="text-[10px] font-black text-[#0097A7] dark:text-teal-400 tracking-widest uppercase font-mono">
                04. Ghi chú & Diễn giải
              </div>

              <div className="text-xs font-semibold">
                <textarea
                  required
                  rows={4}
                  placeholder="Nhập chi tiết nội dung giao dịch..."
                  value={note}
                  onChange={e => setNote(e.target.value)}
                  className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg p-2.5 text-slate-805 dark:text-white focus:outline-none focus:border-[#0097A7] font-bold"
                />
              </div>
            </div>

            {/* Form actions row */}
            <div className="flex justify-between items-center pt-4 border-t border-slate-100 dark:border-slate-800">
              <button
                type="button"
                onClick={() => setActiveTab('list')}
                className="px-4 py-2.5 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-705 text-slate-700 dark:text-slate-200 rounded-xl font-bold uppercase cursor-pointer"
              >
                Hủy bỏ
              </button>

              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => {
                    setMsgWord('Đã lưu bản nháp giao dịch P&L!');
                    setTimeout(() => setMsgWord(''), 1500);
                  }}
                  className="px-4 py-2.5 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 rounded-xl font-semibold uppercase cursor-pointer"
                >
                  Lưu nháp
                </button>
                <button
                  type="submit"
                  className="px-6 py-2.5 bg-[#0097A7] hover:bg-[#00838F] text-white rounded-xl shadow-md font-bold uppercase flex items-center gap-2 cursor-pointer"
                >
                  Gửi phê duyệt
                  <ArrowUpRight size={14} />
                </button>
              </div>
            </div>

          </form>

          {/* Right Guidance Sidebar (Spans 1/3) */}
          <div className="space-y-6">
            
            {/* Guide Upload box matching upper right block in Image 6 */}
            <div className="bg-white dark:bg-slate-900 border border-dashed border-slate-250 dark:border-slate-800 p-8 rounded-2xl shadow-sm text-center flex flex-col items-center justify-center space-y-4">
              <UploadCloud size={32} className="text-slate-400 dark:text-slate-500 animate-pulse" />
              <div className="space-y-1">
                <h5 className="text-xs font-bold text-slate-805 dark:text-white uppercase tracking-wider">
                  Tải lên chứng từ
                </h5>
                <p className="text-[10px] text-slate-400 dark:text-slate-500 leading-relaxed">
                  Kéo thả hóa đơn, hợp đồng (PDF, JPG, PNG)
                </p>
              </div>
              <button 
                type="button"
                className="px-3.5 py-1.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg text-[9px] font-bold uppercase text-slate-600 dark:text-slate-300 hover:border-[#0097A7] transition-all cursor-pointer"
              >
                CHỌN TỆP TIN
              </button>
            </div>

            {/* Instruction Guidelines */}
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 rounded-2xl shadow-sm space-y-4 text-xs">
              <h5 className="font-bold text-slate-900 dark:text-white uppercase tracking-wider border-b border-slate-100 dark:border-slate-800 pb-2">
                Hướng dẫn nhập liệu
              </h5>

              <ul className="space-y-3 font-semibold text-slate-600 dark:text-slate-350">
                <li className="flex gap-2.5 items-start">
                  <span className="w-4 h-4 rounded-full bg-emerald-500/15 text-emerald-500 flex items-center justify-center text-[10px] font-black shrink-0 mt-0.5">✓</span>
                  <span className="text-[11px]">Đảm bảo số tiền khớp với hóa đơn đính kèm của thực thể sở hữu.</span>
                </li>
                <li className="flex gap-2.5 items-start">
                  <span className="w-4 h-4 rounded-full bg-emerald-500/15 text-emerald-500 flex items-center justify-center text-[10px] font-black shrink-0 mt-0.5">✓</span>
                  <span className="text-[11px]">Chọn đúng dự án phân bổ dòng tiền để đảm bảo chính xác chỉ số ROI.</span>
                </li>
                <li className="flex gap-2.5 items-start">
                  <span className="w-4 h-4 rounded-full bg-orange-500/15 text-orange-500 flex items-center justify-center text-[10px] font-black shrink-0 mt-0.5">!</span>
                  <span className="text-[11px]">Các giao dịch trên 20tr VND cần đính kèm ủy nhiệm chi bổ sung.</span>
                </li>
              </ul>

              <div className="pt-2 border-t border-slate-100 dark:border-slate-800 flex justify-between text-[10px]">
                <span className="text-slate-400 font-bold uppercase tracking-wider">Trạng thái rủi ro</span>
                <span className="text-emerald-500 font-bold uppercase tracking-wider">THẤP</span>
              </div>
            </div>

          </div>

        </div>
      )}

    </div>
  );
};
