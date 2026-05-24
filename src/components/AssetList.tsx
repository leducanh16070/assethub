import React, { useState } from 'react';
import { 
  mockDetailedAssets, 
  DetailedAsset 
} from './assetData';
import { 
  Building2, 
  TrendingUp, 
  DollarSign, 
  Search, 
  SlidersHorizontal,
  Plus, 
  ChevronRight,
  ShieldCheck,
  Coins,
  ArrowUpRight,
  Sparkles,
  FileSpreadsheet
} from 'lucide-react';

interface AssetListProps {
  darkMode: boolean;
  onSelectSubView: (viewId: string, assetId?: string) => void;
  assetsState: DetailedAsset[];
  onAddAsset: (newAsset: DetailedAsset) => void;
}

export const AssetList: React.FC<AssetListProps> = ({ 
  darkMode, 
  onSelectSubView,
  assetsState,
  onAddAsset
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [typeFilter, setTypeFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [ownerFilter, setOwnerFilter] = useState('all');
  
  // Quick asset addition modal or panel toggle
  const [showAddModal, setShowAddModal] = useState(false);
  const [newAssetName, setNewAssetName] = useState('');
  const [newAssetType, setNewAssetType] = useState('Bất động sản');
  const [newAssetValue, setNewAssetValue] = useState('');
  const [newAssetYield, setNewAssetYield] = useState('');

  // Count total calculations
  const totalValue = assetsState.reduce((sum, item) => sum + item.value, 0);
  const totalYtdProfit = assetsState.reduce((sum, item) => sum + (item.financials?.netProfit || 0), 0);

  // Filtered Assets list
  const filteredAssets = assetsState.filter(item => {
    const matchesSearch = item.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          item.location.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesType = typeFilter === 'all' || item.type === typeFilter;
    const matchesStatus = statusFilter === 'all' || item.status === statusFilter;
    const matchesOwner = ownerFilter === 'all' || item.owner.includes(ownerFilter);
    return matchesSearch && matchesType && matchesStatus && matchesOwner;
  });

  const formatVND = (num: number) => {
    return new Intl.NumberFormat('vi-VN').format(num) + ' VND';
  };

  const handleCreateAsset = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newAssetName || !newAssetValue) return;

    const val = parseFloat(newAssetValue) || 1000000000;
    const performance = parseFloat(newAssetYield) || 5.2;

    const added: DetailedAsset = {
      id: `ASSET-${Math.floor(Math.random() * 9000) + 1000}-VN`,
      name: newAssetName,
      type: newAssetType,
      typeLabel: newAssetType.toUpperCase(),
      value: val,
      growth6M: performance,
      status: 'Sinh lời',
      statusColor: 'emerald',
      owner: 'Gia tộc Lê',
      ownerTaxId: '0101XXXXXX',
      location: 'Việt Nam',
      riskRating: 25,
      riskLevel: 'Thấp',
      riskLevelColor: 'emerald',
      riskDetails: 'Tài sản vừa được đấu thầu hoặc phân cấp danh mục chính.',
      legalVerified: true,
      occupancyRate: 100,
      financials: {
        monthlyInflow: Math.floor(val * 0.005),
        monthlyOutflow: Math.floor(val * 0.0005),
        netProfit: Math.floor(val * 0.0045),
        netYield: performance
      },
      team: [
        { role: 'CHUYÊN VIÊN THEO DÕI', name: 'Huy Nguyễn', details: 'Senior Partner', initials: 'HN', avatarBg: 'bg-teal-600' }
      ],
      vaultFiles: [
        { id: 'v-new-1', name: 'Hồ sơ pháp lý ban đầu', updatedAt: 'Vừa cập nhật', size: '2.4 MB', type: 'pdf' }
      ],
      fluctuationHistory: [
        { date: 'Bổ sung', value: val, changePct: 0, auditor: 'Internal Team', status: 'Hoàn tất' }
      ],
      chartHistory: [
        { year: '2023', value: val * 0.95 },
        { year: '2024', value: val }
      ]
    };

    onAddAsset(added);
    // Reset
    setNewAssetName('');
    setNewAssetValue('');
    setNewAssetYield('');
    setShowAddModal(false);
  };

  return (
    <div className="space-y-6 animate-fadeIn transition-colors duration-250">
      
      {/* Page Title Header Block matching screenshot layout */}
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl md:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight flex items-center gap-2.5">
            Danh mục Tài sản
          </h1>
          <p className="text-slate-500 dark:text-slate-400 text-xs md:text-sm mt-1">
            Quản lý và theo dõi hiệu suất danh mục đầu tư đa kênh của gia tộc.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button className="px-4 py-2 bg-slate-200/60 hover:bg-slate-200 dark:bg-slate-900 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 text-xs font-bold rounded-xl border border-slate-300/30 dark:border-slate-800 transition-colors uppercase cursor-pointer">
            Xuất báo cáo
          </button>
          
          <button 
            onClick={() => setShowAddModal(true)}
            className="px-4 py-2 bg-[#0097A7] hover:bg-[#00838F] text-white text-xs font-bold rounded-xl shadow-md shadow-[#0097A7]/20 flex items-center gap-1.5 transition-all duration-200 uppercase cursor-pointer"
          >
            <Plus size={14} strokeWidth={2.5} />
            Thêm tài sản mới
          </button>
        </div>
      </div>

      {/* Top row metric cards */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Total Assets & Growth Stats Card */}
        <div className="lg:col-span-2 bg-white dark:bg-slate-900 p-6 md:p-8 rounded-2xl border border-slate-200 dark:border-slate-800/85 shadow-sm dark:shadow-xl relative overflow-hidden flex flex-col justify-between">
          <div className="space-y-4">
            <span className="text-[10px] font-bold text-slate-400 dark:text-slate-500 tracking-widest uppercase">
              Tổng giá trị hiện tại
            </span>
            <div className="text-3xl md:text-4xl lg:text-5xl font-extrabold text-slate-900 dark:text-white tracking-tight font-mono">
              {formatVND(totalValue)}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4 border-t border-slate-100 dark:border-slate-800/80 pt-6 mt-6">
            <div>
              <span className="text-[9px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest">
                Tỷ lệ tăng trưởng
              </span>
              <div className="flex items-center gap-1.5 mt-1">
                <div className="text-emerald-500 dark:text-emerald-400 font-extrabold text-lg md:text-xl font-mono flex items-center">
                  +12.4%
                  <TrendingUp size={16} className="ml-1" />
                </div>
              </div>
            </div>

            <div>
              <span className="text-[9px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest">
                Lợi nhuận năm (YTD)
              </span>
              <div className="text-[#0097A7] dark:text-teal-400 font-extrabold text-lg md:text-xl font-mono mt-1">
                +{formatVND(totalYtdProfit)}
              </div>
            </div>
          </div>
        </div>

        {/* PHÂN BỔ RỦI RO - Image 1 right Widget */}
        <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800/85 shadow-sm dark:shadow-xl flex flex-col justify-between relative">
          <span className="text-[10px] font-bold text-slate-400 dark:text-slate-500 tracking-widest uppercase">
            Phân bổ rủi ro
          </span>

          <div className="my-5 flex flex-col items-center justify-center">
            {/* Elegant visual display mimicking the black risk visual box */}
            <div className="bg-slate-950 text-white rounded-2xl p-6 w-full max-w-xs aspect-video flex flex-col justify-center items-center border border-slate-800 shadow-xl relative overflow-hidden">
              <div className="absolute top-0 right-0 w-16 h-16 bg-[#0097A7]/10 rounded-full blur-xl pointer-events-none" />
              <div className="text-xs uppercase tracking-wider text-slate-400 font-mono mb-1">
                Risk Factor
              </div>
              <div className="text-2xl md:text-3xl font-black text-emerald-400 tracking-wider">
                Ổn định
              </div>
              <div className="w-full bg-slate-800 h-1.5 rounded-full mt-4 overflow-hidden">
                <div className="bg-emerald-500 h-1.5 rounded-full w-[65%]" />
              </div>
              <div className="flex justify-between w-full text-[10px] text-slate-400 font-mono mt-1.5">
                <span>An toàn</span>
                <span>65%</span>
              </div>
            </div>
          </div>

          <div className="text-[10px] text-slate-400 dark:text-slate-500 flex items-center gap-1.5 font-bold uppercase tracking-wide">
            <ShieldCheck size={14} className="text-emerald-500" />
            Giám sát rủi ro tự động hoạt động
          </div>
        </div>
      </div>

      {/* Filter Options Bar */}
      <div className="bg-white/80 dark:bg-slate-900/80 backdrop-blur-md p-4 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col md:flex-row gap-3 items-center justify-between sticky top-[92px] z-20 transition-all duration-300">
        <div className="flex flex-wrap items-center gap-2.5 w-full md:w-auto">
          {/* Category Filter Selector */}
          <div className="relative">
            <select
              value={typeFilter}
              onChange={e => setTypeFilter(e.target.value)}
              className="appearance-none bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 text-xs font-bold rounded-lg pl-3 pr-8 py-2 focus:outline-none focus:border-[#0097A7] transition-all cursor-pointer uppercase font-mono tracking-wider"
            >
              <option value="all">Loại tài sản: Tất cả</option>
              <option value="Bất động sản">Bất động sản</option>
              <option value="Cổ phần">Cổ phần</option>
              <option value="Tiền mặt & Tương đương">Tiền mặt</option>
              <option value="Tiền mã hóa">Tiền mã hóa</option>
            </select>
          </div>

          {/* Status Selector */}
          <div className="relative">
            <select
              value={statusFilter}
              onChange={e => setStatusFilter(e.target.value)}
              className="appearance-none bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 text-xs font-bold rounded-lg pl-3 pr-8 py-2 focus:outline-none focus:border-[#0097A7] transition-all cursor-pointer uppercase font-mono tracking-wider"
            >
              <option value="all">Trạng thái: Đang hoạt động</option>
              <option value="Sinh lời">Sinh lời</option>
              <option value="Nắm giữ">Nắm giữ</option>
              <option value="Ổn định">Ổn định</option>
              <option value="Biến động cao">Biến động cao</option>
            </select>
          </div>

          {/* Owner Selector */}
          <div className="relative">
            <select
              value={ownerFilter}
              onChange={e => setOwnerFilter(e.target.value)}
              className="appearance-none bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 text-xs font-bold rounded-lg pl-3 pr-8 py-2 focus:outline-none focus:border-[#0097A7] transition-all cursor-pointer uppercase font-mono tracking-wider"
            >
              <option value="all">Người sở hữu: Gia tộc Lê</option>
              <option value="Elysium">Elysium Corp</option>
              <option value="Gia tộc Lê">Gia tộc Lê</option>
            </select>
          </div>
        </div>

        {/* Quick text matching search input */}
        <div className="relative w-full md:w-64">
          <Search size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 dark:text-slate-500" />
          <input
            type="text"
            placeholder="Tìm kiếm tài sản..."
            value={searchTerm}
            onChange={e => setSearchTerm(e.target.value)}
            className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg pl-9 pr-4 py-1.5 text-xs text-slate-700 dark:text-slate-300 placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:border-[#0097A7] font-semibold transition-all"
          />
        </div>
      </div>

      {/* Asset row items container */}
      <div className="space-y-4">
        {filteredAssets.length === 0 ? (
          <div className="bg-white dark:bg-slate-900 p-12 text-center rounded-2xl border border-dashed border-slate-200 dark:border-slate-800">
            <span className="text-slate-400 dark:text-slate-500 text-sm font-semibold">
              Không tìm thấy tài sản phù hợp với bộ lọc hiện tại.
            </span>
          </div>
        ) : (
          filteredAssets.map(asset => (
            <div 
              key={asset.id}
              onClick={() => onSelectSubView('assets-detail', asset.id)}
              className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800/80 shadow-xs hover:border-[#0097A7] dark:hover:border-[#0097A7] transition-all duration-300 relative flex flex-col md:flex-row items-start md:items-center justify-between gap-6 group cursor-pointer"
            >
              {/* Left detail area */}
              <div className="flex items-center gap-4 w-full md:w-1/3">
                <div className="w-12 h-12 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800/80 flex items-center justify-center text-slate-500 dark:text-slate-400 group-hover:bg-[#0097A7]/10 group-hover:border-[#0097A7]/30 group-hover:text-[#0097A7] transition-colors duration-300 shrink-0">
                  {asset.type === 'Bất động sản' ? (
                    <Building2 size={20} />
                  ) : asset.type === 'Cổ phần' ? (
                    <TrendingUp size={20} />
                  ) : (
                    <Coins size={20} />
                  )}
                </div>

                <div className="flex flex-col min-w-0">
                  <span className="text-[9px] font-black text-slate-400 dark:text-slate-500 tracking-wider font-mono uppercase">
                    {asset.typeLabel}
                  </span>
                  <span className="text-sm font-bold text-slate-800 dark:text-white mt-0.5 truncate group-hover:text-[#0097A7] transition-colors">
                    {asset.name}
                  </span>
                </div>
              </div>

              {/* Value details */}
              <div className="grid grid-cols-3 gap-6 flex-grow w-full md:w-auto">
                <div>
                  <span className="text-[9px] font-black text-slate-400 dark:text-slate-500 tracking-wider font-mono uppercase block">
                    GIÁ TRỊ HIỆN TẠI
                  </span>
                  <span className="text-xs font-bold text-slate-700 dark:text-slate-300 mt-1 block font-mono">
                    {formatVND(asset.value)}
                  </span>
                </div>

                <div>
                  <span className="text-[9px] font-black text-slate-400 dark:text-slate-500 tracking-wider font-mono uppercase block">
                    TĂNG TRƯỞNG (6T)
                  </span>
                  <span className={`text-xs font-bold mt-1 block font-mono ${
                    asset.growth6M >= 0 ? 'text-emerald-500' : 'text-rose-500'
                  }`}>
                    {asset.growth6M > 0 ? `+${asset.growth6M}%` : `${asset.growth6M}%`}
                  </span>
                </div>

                <div>
                  <span className="text-[9px] font-black text-slate-400 dark:text-slate-500 tracking-wider font-mono uppercase block">
                    TRẠNG THÁI
                  </span>
                  <span className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md text-[9px] font-bold tracking-wider uppercase mt-1 border ${
                    asset.statusColor === 'emerald'
                      ? 'bg-emerald-500/10 border-emerald-500/25 text-emerald-500 dark:text-emerald-400'
                      : 'bg-amber-500/10 border-amber-500/25 text-amber-500 dark:text-amber-400'
                  }`}>
                    <span className="w-1 h-1 rounded-full bg-current" />
                    {asset.status}
                  </span>
                </div>
              </div>

              {/* Redirect pointer button */}
              <div className="hidden md:block">
                <div className="w-8 h-8 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 flex items-center justify-center text-slate-400 dark:text-slate-500 group-hover:text-slate-800 dark:group-hover:text-white group-hover:border-slate-300 dark:group-hover:border-slate-700 transition-colors">
                  <ChevronRight size={15} />
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {/* CHỈ SỐ RỦI RO HỆ THỐNG - Image 1 bottom slider card */}
      <div className="bg-white dark:bg-slate-900 p-6 md:p-8 rounded-2xl border border-slate-200 dark:border-slate-800/85 shadow-sm dark:shadow-xl space-y-4">
        <h3 className="text-sm font-bold text-slate-900 dark:text-white uppercase tracking-wider">
          Chỉ số rủi ro hệ thống
        </h3>
        <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed max-w-2xl">
          Dựa trên các biến động kinh tế vĩ mô và tính thanh khoản của danh mục, mức độ rủi ro hiện tại được đánh giá ở ngưỡng <strong className="text-slate-850 dark:text-[#0097A7] font-semibold">&ldquo;An toàn tích cực&rdquo;</strong>.
        </p>

        {/* Premium multi-stop range tracker gauge */}
        <div className="space-y-2 pt-2">
          <div className="h-2 rounded-full w-full bg-gradient-to-r from-emerald-500 via-amber-400 to-rose-500 relative">
            {/* Visual Indicator pin located at roughly 35% */}
            <div className="absolute left-[35%] top-1/2 -translate-y-1/2 w-4 h-4 rounded-full bg-slate-950 border-2 border-white dark:border-slate-900 shadow-lg flex items-center justify-center">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
            </div>
          </div>
          <div className="flex justify-between text-[9px] font-extrabold text-slate-400 dark:text-slate-500 uppercase tracking-widest pt-1.5 font-mono">
            <span>BẢO THỦ</span>
            <span>MẠO HIỂM</span>
          </div>
        </div>
      </div>

      {/* POPUP MODAL to gracefully add new Asset items */}
      {showAddModal && (
        <div className="fixed inset-0 bg-slate-950/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 max-w-md w-full rounded-2xl p-6 shadow-2xl relative animate-scaleUp">
            <h3 className="text-base font-bold text-slate-900 dark:text-white uppercase tracking-wider mb-4">
              Thêm tài sản mới vào danh mục
            </h3>
            
            <form onSubmit={handleCreateAsset} className="space-y-4 text-xs font-semibold">
              <div>
                <label className="text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-widest block mb-1">
                  Tên tài sản
                </label>
                <input
                  type="text"
                  required
                  placeholder="Ví dụ: Dream Tower Capital"
                  value={newAssetName}
                  onChange={e => setNewAssetName(e.target.value)}
                  className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg p-2.5 text-slate-800 dark:text-white focus:outline-none focus:border-[#0097A7] font-bold"
                />
              </div>

              <div>
                <label className="text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-widest block mb-1">
                  Loại hình tài sản
                </label>
                <select
                  value={newAssetType}
                  onChange={e => setNewAssetType(e.target.value)}
                  className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg p-2.5 text-slate-800 dark:text-white focus:outline-none focus:border-[#0097A7] font-bold"
                >
                  <option value="Bất động sản">Bất động sản</option>
                  <option value="Cổ phần">Cổ phần</option>
                  <option value="Tiền mặt & Tương đương">Tiền mặt</option>
                  <option value="Tiền mã hóa">Tiền mã hóa</option>
                </select>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-widest block mb-1">
                    Giá trị (VND)
                  </label>
                  <input
                    type="number"
                    required
                    placeholder="2500000000"
                    value={newAssetValue}
                    onChange={e => setNewAssetValue(e.target.value)}
                    className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg p-2.5 text-slate-800 dark:text-white font-mono focus:outline-none focus:border-[#0097A7] font-bold"
                  />
                </div>

                <div>
                  <label className="text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-widest block mb-1">
                    Kỳ vọng Yield (% / Năm)
                  </label>
                  <input
                    type="number"
                    step="0.1"
                    placeholder="8.5"
                    value={newAssetYield}
                    onChange={e => setNewAssetYield(e.target.value)}
                    className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg p-2.5 text-slate-800 dark:text-white font-mono focus:outline-none focus:border-[#0097A7] font-bold"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t border-slate-100 dark:border-slate-800/80">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-4 py-2 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 rounded-xl font-bold uppercase cursor-pointer"
                >
                  Hủy bỏ
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-[#0097A7] hover:bg-[#00838F] text-white rounded-xl shadow-md font-bold uppercase cursor-pointer"
                >
                  Lưu & bổ sung
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};
