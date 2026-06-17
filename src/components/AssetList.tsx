import React, { useState, useEffect, useTransition } from 'react';
import { 
  Building2, 
  TrendingUp, 
  DollarSign, 
  Search, 
  Plus, 
  SlidersHorizontal,
  Layers,
  X,
  LayoutGrid,
  List
} from 'lucide-react';
import { AssetForm } from './AssetForm';
import { ExportButton } from './common/ExportButton';
import { AssetCard } from './AssetCard';
import { AssetDetailModal } from './AssetDetailModal';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';

interface AssetListProps {
  darkMode: boolean;
  onSelectSubView: (viewId: string, assetId?: string) => void;
  assetsState: any[];
  onReload?: () => void;
  onAddAsset?: (newAsset: any) => void;
  onUpdateAsset?: (id: string, updatedAsset: any) => void;
  onDeleteAsset?: (id: string) => void;
}

export const AssetList: React.FC<AssetListProps> = ({ 
  darkMode, 
  onSelectSubView,
  assetsState = [],
  onReload,
  onAddAsset,
  onUpdateAsset,
  onDeleteAsset
}) => {
  const { user } = useAuth();
  
  const [assets, setAssets] = useState<any[]>(assetsState);
  const [loading, setLoading] = useState<boolean>(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [typeFilter, setTypeFilter] = useState('all');
  const [ownerFilter, setOwnerFilter] = useState('all');
  const [valueFilter, setValueFilter] = useState('all'); // 'all', 'under10b', '10b50b', 'over50b'
  const [clients, setClients] = useState<any[]>([]);

  // Layout View Switcher (defaults to bento Grid card)
  const [viewMode, setViewMode] = useState<'grid' | 'table'>('grid');

  // Popup Forms/Modal states
  const [showFormModal, setShowFormModal] = useState(false);
  const [editingAsset, setEditingAsset] = useState<any | null>(null);

  // Selected asset for comprehensive detail modal
  const [selectedDetailAsset, setSelectedDetailAsset] = useState<any | null>(null);

  const [isPending, startTransition] = useTransition();

  // Load live assets and client lists from NestJS database
  const loadData = async () => {
    setLoading(true);
    try {
      const [assetsRes, clientsRes] = await Promise.all([
        api.get('/assets').catch(() => ({ data: assetsState })),
        api.get('/clients').catch(() => ({ data: [] }))
      ]);

      setAssets(Array.isArray(assetsRes.data) ? assetsRes.data : assetsState);
      setClients(Array.isArray(clientsRes.data) ? clientsRes.data : (clientsRes.data?.data || []));
    } catch (err) {
      console.error('Error fetching assets via API:', err);
      // Fallback
      setAssets(assetsState);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [assetsState]);

  // Handle Soft-Delete
  const handleDelete = async (id: string, code: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (!window.confirm(`Bạn có chắc chắn muốn xóa tài sản với mã "${code}" khỏi cổng thông tin giám sát?`)) {
      return;
    }

    try {
      if (onDeleteAsset) {
        onDeleteAsset(id);
      } else {
        await api.delete(`/assets/${id}`);
      }
      loadData();
      if (selectedDetailAsset && selectedDetailAsset.id === id) {
        setSelectedDetailAsset(null);
      }
    } catch (err) {
      console.error('Delete asset error:', err);
    }
  };

  // Convert English backend fields to friendly Vietnamese terms
  const translateType = (type: string) => {
    const map: Record<string, string> = {
      real_estate: 'Bất Động Sản',
      equity: 'Cổ phần doanh nghiệp',
      bond: 'Trái phiếu & Cổ phiếu lớp A',
      cash: 'Tiền mặt & Tương đương',
      infrastructure: 'Hạ tầng dự án',
      other: 'Tài sản khác',
      'Bất động sản': 'Bất Động Sản',
      'Cổ phần': 'Cổ phần doanh nghiệp',
      'Tiền mặt & Tương đương': 'Tiền mặt & Tương đương',
      'Tiền kỹ thuật số/mã hóa': 'Tiền kỹ thuật số'
    };
    return map[type] || type;
  };

  // Safe currency VN format
  const formatVND = (num: number) => {
    return new Intl.NumberFormat('vi-VN').format(num) + ' VND';
  };

  // Calculate high-level financial stats
  const totalValue = assets.reduce((sum, item) => sum + (Number(item.value) || 0), 0);
  const totalNoi = assets.reduce((sum, item) => sum + (Number(item.noi) || 0), 0);
  const totalLoan = assets.reduce((sum, item) => sum + (Number(item.loanBalance) || 0), 0);

  // Live filter and search constraints
  const filteredAssets = assets.filter(item => {
    const nameSearch = (item.name || '').toLowerCase().includes(searchTerm.toLowerCase()) || 
                       (item.assetCode || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
                       (item.location || '').toLowerCase().includes(searchTerm.toLowerCase());
    
    // 1. Type
    const typeMatch = typeFilter === 'all' || item.type === typeFilter;
    
    // 2. Client Owner selection
    let ownerMatch = true;
    if (ownerFilter !== 'all') {
      ownerMatch = item.assetOwners?.some((o: any) => o.ownerId === ownerFilter) || false;
    }

    // 3. Value Range filtration
    let valueMatch = true;
    const v = Number(item.value) || 0;
    if (valueFilter === 'under10b') {
      valueMatch = v < 10000000000;
    } else if (valueFilter === '10b50b') {
      valueMatch = v >= 10000000000 && v <= 50000000000;
    } else if (valueFilter === 'over50b') {
      valueMatch = v > 50000000000;
    }

    return nameSearch && typeMatch && ownerMatch && valueMatch;
  });

  // Extract primary direct owner details
  const getPrimaryOwnerLabel = (assetItem: any) => {
    if (!assetItem.assetOwners || assetItem.assetOwners.length === 0) {
      return 'Gia tộc Lê (Nắm giữ chính)';
    }
    const primary = assetItem.assetOwners.find((o: any) => o.isPrimary === true) || assetItem.assetOwners[0];
    return `${primary.ownerName || 'Cổ đông'} (${primary.ownershipPercentage}%)`;
  };

  return (
    <div className="space-y-6 text-left" id="assets-management-dashboard">
      
      {/* Header Panel matching layout standard definitions */}
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl md:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight flex items-center gap-2.5">
            Danh mục Quản lý Tài sản
          </h1>
          <p className="text-slate-500 dark:text-slate-400 text-xs md:text-sm mt-1">
            Giám sát toàn diện danh mục định giá đầu tư, tỷ lệ nợ vay ngân hàng, cấu trúc biểu quyết biểu mẫu chéo của dòng họ Lê.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <ExportButton 
            reportType="assets" 
            filters={{ search: searchTerm, type: typeFilter }} 
          />
          <button 
            onClick={() => {
              setEditingAsset(null);
              setShowFormModal(true);
            }}
            className="px-4 py-2.5 bg-[#0097A7] hover:bg-[#00838F] text-white text-xs font-bold rounded-xl shadow-md shadow-[#0097A7]/20 flex items-center gap-1.5 transition-all duration-200 uppercase cursor-pointer whitespace-nowrap"
          >
            <Plus size={15} />
            Khai báo tài sản mới
          </button>
        </div>
      </div>

      {/* Aggregate metric cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        
        {/* Total Assets Value Card */}
        <div className="p-6 bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 rounded-2xl flex items-center justify-between shadow-xs">
          <div className="space-y-1 text-left">
            <span className="text-slate-400 dark:text-slate-500 text-[10px] font-bold tracking-widest uppercase block mt-1">
              TỔNG ĐỊNH GIÁ DANH MỤC
            </span>
            <div className="text-xl md:text-2xl font-black text-slate-905 dark:text-white block font-mono leading-tight">
              {formatVND(totalValue)}
            </div>
            <p className="text-[10px] text-emerald-500 font-bold flex items-center gap-1 mt-1">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
              Tích lũy từ đa dạng lĩnh vực
            </p>
          </div>
          <div className="w-12 h-12 rounded-xl bg-[#0097A7]/10 flex items-center justify-center text-[#0097A7] shrink-0">
            <DollarSign size={20} />
          </div>
        </div>

        {/* Total NOI Profit */}
        <div className="p-6 bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 rounded-2xl flex items-center justify-between shadow-xs">
          <div className="space-y-1 text-left">
            <span className="text-slate-400 dark:text-slate-500 text-[10px] font-bold tracking-widest uppercase block mt-1">
              DÒNG THUẬN HOẠT ĐỘNG (NOI) / NĂM
            </span>
            <div className="text-xl md:text-2xl font-black text-slate-905 dark:text-white block font-mono leading-tight">
              {formatVND(totalNoi)}
            </div>
            <p className="text-[10px] text-emerald-500 font-bold flex items-center gap-1 mt-1">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
              Hỗ trợ dòng tiền thanh khoản nội dòng
            </p>
          </div>
          <div className="w-12 h-12 rounded-xl bg-emerald-500/10 flex items-center justify-center text-emerald-500 shrink-0">
            <TrendingUp size={20} />
          </div>
        </div>

        {/* Leverage & Debt tracker */}
        <div className="p-6 bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 rounded-2xl flex items-center justify-between shadow-xs md:col-span-2 lg:col-span-1">
          <div className="space-y-1 text-left">
            <span className="text-slate-400 dark:text-slate-500 text-[10px] font-bold tracking-widest uppercase block mt-1">
              DƯ NỢ VAY NGÂN HÀNG LIÊN ĐỚI
            </span>
            <div className="text-xl md:text-2xl font-black text-slate-955 dark:text-white block font-mono leading-tight">
              {formatVND(totalLoan)}
            </div>
            <p className="text-[10px] text-slate-500 dark:text-slate-400 font-bold uppercase tracking-wider font-mono mt-1">
              LTV: {totalValue > 0 ? Math.round((totalLoan / totalValue) * 1000) / 10 : 0}% (An toàn cao)
            </p>
          </div>
          <div className="w-12 h-12 rounded-xl bg-orange-500/10 flex items-center justify-center text-orange-500 shrink-0">
            <Layers size={20} />
          </div>
        </div>
      </div>

      {/* Complex dashboard filter panel */}
      <div className="flex flex-col lg:flex-row items-center justify-between gap-4 bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs">
        <div className="flex flex-wrap items-center gap-3 w-full lg:w-auto">
          
          <div className="flex items-center gap-1 text-[10px] font-black text-slate-400 uppercase tracking-wider dark:text-slate-500 font-sans">
            <SlidersHorizontal size={13} /> Bộ lọc:
          </div>

          {/* Type dropdown */}
          <div className="relative">
            <select
              value={typeFilter}
              onChange={e => setTypeFilter(e.target.value)}
              className="appearance-none bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-slate-750 dark:text-slate-300 text-xs font-bold rounded-lg pl-3 pr-8 py-2 focus:outline-none focus:border-[#0097A7] cursor-pointer uppercase font-mono tracking-wider"
            >
              <option value="all">Loại hình: Tất cả</option>
              <option value="real_estate">Bất Động Sản</option>
              <option value="equity">Cổ Phần</option>
              <option value="bond">Trái Phiếu / Cổ Phiếu Lớp A</option>
              <option value="cash">Tiền Mặt</option>
              <option value="infrastructure">Hạ Tầng Dự Án</option>
              <option value="other">Tài Sản Khác</option>
            </select>
          </div>

          {/* Client Filter Dropdown */}
          <div className="relative">
            <select
              value={ownerFilter}
              onChange={e => setOwnerFilter(e.target.value)}
              className="appearance-none bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-slate-750 dark:text-slate-300 text-xs font-bold rounded-lg pl-3 pr-8 py-2 focus:outline-none focus:border-[#0097A7] cursor-pointer font-mono tracking-wider"
            >
              <option value="all">Chủ sở hữu: Tất cả</option>
              {clients.map(c => (
                <option key={c.id} value={c.id}>{c.fullName || c.name}</option>
              ))}
            </select>
          </div>

          {/* Value Range Filter Dropdown */}
          <div className="relative">
            <select
              value={valueFilter}
              onChange={e => setValueFilter(e.target.value)}
              className="appearance-none bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-slate-750 dark:text-slate-300 text-xs font-bold rounded-lg pl-3 pr-8 py-2 focus:outline-none focus:border-[#0097A7] cursor-pointer font-mono tracking-wider"
            >
              <option value="all">Giá trị: Tất cả</option>
              <option value="under10b">Dưới 10 tỷ</option>
              <option value="10b50b">10 tỷ - 50 tỷ</option>
              <option value="over50b">Trên 50 tỷ</option>
            </select>
          </div>
        </div>

        {/* View Mode & Text matcher */}
        <div className="flex flex-wrap items-center gap-3 w-full lg:w-auto justify-end">
          
          {/* List/Grid view Switcher icons */}
          <div className="flex items-center bg-slate-100 dark:bg-slate-955 dark:bg-slate-950 p-1 rounded-xl border border-slate-200/50 dark:border-slate-800/80">
            <button
              onClick={() => setViewMode('grid')}
              className={`p-1.5 rounded-lg transition-all ${
                viewMode === 'grid'
                  ? 'bg-white dark:bg-slate-850 text-[#0097A7] dark:text-teal-400 shadow-xs'
                  : 'text-slate-450 hover:text-slate-700'
              }`}
              title="Xem dạng thẻ lưới (Grid Card)"
            >
              <LayoutGrid size={14} />
            </button>
            <button
              onClick={() => setViewMode('table')}
              className={`p-1.5 rounded-lg transition-all ${
                viewMode === 'table'
                  ? 'bg-white dark:bg-slate-850 text-[#0097A7] dark:text-teal-400 shadow-xs'
                  : 'text-slate-450 hover:text-slate-700'
              }`}
              title="Xem dạng bảng dòng (Table list)"
            >
              <List size={14} />
            </button>
          </div>

          <div className="relative w-full lg:w-64">
            <Search size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 dark:text-slate-500" />
            <input
              type="text"
              placeholder="Tìm tên tài sản, mã, vị trí..."
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
              className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-250 dark:border-slate-850 rounded-xl pl-9 pr-4 py-2 text-xs text-slate-800 dark:text-slate-200 placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:border-[#0097A7] font-semibold transition-all"
            />
          </div>
        </div>
      </div>

      {/* Main Asset table or Grid layout depending on active state */}
      <div>
        {loading ? (
          <div className="py-24 text-center space-y-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl">
            <div className="w-8 h-8 rounded-full border-t-2 border-[#0097A7] animate-spin mx-auto" />
            <p className="text-xs text-slate-450 font-mono tracking-widest uppercase">Đang kết xuất dữ liệu PostgreSQL...</p>
          </div>
        ) : filteredAssets.length === 0 ? (
          <div className="py-24 text-center text-slate-400 dark:text-slate-500 space-y-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl">
            <Building2 className="mx-auto text-slate-200 dark:text-slate-800" size={48} />
            <p className="text-sm font-bold">Chưa phát hiện tài sản hợp chuẩn nào khớp bộ lọc.</p>
          </div>
        ) : viewMode === 'grid' ? (
          
          /* Bento grid system layout - 3 columns */
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6" id="assets-grid-container">
            {filteredAssets.map(asset => (
              <AssetCard
                key={asset.id}
                asset={asset}
                translateType={translateType}
                formatVND={formatVND}
                getPrimaryOwnerLabel={getPrimaryOwnerLabel}
                onViewDetails={(a) => setSelectedDetailAsset(a)}
                onEdit={(a) => {
                  setEditingAsset(a);
                  setShowFormModal(true);
                }}
                onDelete={(id, code, e) => handleDelete(id, code, e)}
              />
            ))}
          </div>

        ) : (
          
          /* Legacy list view table fallback as requested */
          <div className="bg-white dark:bg-slate-950 rounded-3xl border border-slate-200 dark:border-slate-850 overflow-hidden shadow-xs">
            <div className="p-5 border-b border-slate-105 dark:border-slate-900 flex items-center justify-between">
              <h3 className="text-xs font-black text-slate-900 dark:text-white uppercase tracking-widest">
                Mạng lưới danh mục sở hữu chi tiết (Bảng dòng)
              </h3>
              <span className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase font-mono">
                Kết quả: {filteredAssets.length} đối tượng tài sản
              </span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full border-collapse">
                <thead>
                  <tr className="bg-slate-50/50 dark:bg-slate-900/30 text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest text-left border-b border-slate-100 dark:border-slate-900">
                    <th className="py-4 px-6">Mã Tài Sản</th>
                    <th className="py-4 px-6">Tên Khai Báo</th>
                    <th className="py-4 px-6">Phân Loại</th>
                    <th className="py-4 px-6">Định Giá Hiện Tại</th>
                    <th className="py-4 px-6">Chủ Thụ Hưởng Chính</th>
                    <th className="py-4 px-6 text-center">Vận Hành</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-900">
                  {filteredAssets.map((asset) => {
                    return (
                      <tr 
                        key={asset.id}
                        onClick={() => setSelectedDetailAsset(asset)}
                        className="group hover:bg-slate-50/40 dark:hover:bg-slate-900/20 transition-colors duration-150 text-slate-700 dark:text-slate-300 cursor-pointer"
                      >
                        <td className="py-4 px-6 font-mono text-xs font-bold uppercase text-[#0097A7] dark:text-teal-400">
                          {asset.assetCode || '—'}
                        </td>
                        <td className="py-4 px-6">
                          <div className="text-xs font-extrabold text-slate-900 dark:text-white leading-tight">
                            {asset.name}
                          </div>
                          {asset.location && (
                            <span className="text-[10px] text-slate-400 font-normal mt-0.5 block">
                              {asset.location}
                            </span>
                          )}
                        </td>
                        <td className="py-4 px-6 text-xs text-slate-500 dark:text-slate-400 font-semibold uppercase font-mono">
                          {translateType(asset.type)}
                        </td>
                        <td className="py-4 px-6 text-xs font-black font-mono text-slate-800 dark:text-slate-200">
                          {formatVND(asset.value)}
                        </td>
                        <td className="py-4 px-6 text-xs text-slate-650 dark:text-slate-350 font-bold">
                          {getPrimaryOwnerLabel(asset)}
                        </td>
                        <td className="py-4 px-6 text-center">
                          <span className={`inline-flex px-2 py-0.5 rounded-md text-[9px] font-black tracking-wider uppercase border ${
                            (asset.status || 'active').toLowerCase() === 'active'
                              ? 'bg-emerald-500/10 text-emerald-500 border-emerald-500/15'
                              : 'bg-amber-500/10 text-amber-500 border-amber-500/15'
                          }`}>
                            {asset.status === 'active' ? 'SINH LỜI / MỞ' : 'NGỪNG VẬN HÀNH'}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

        )}
      </div>

      {/* Asset Editing/Addition Form Popup Modal */}
      {showFormModal && (
        <AssetForm
          initialData={editingAsset}
          onSuccess={() => {
            loadData();
          }}
          onClose={() => {
            setShowFormModal(false);
            setEditingAsset(null);
          }}
        />
      )}

      {/* Modern Detailed Insight Modal with tabs & recursive tree embedding */}
      {selectedDetailAsset && (
        <AssetDetailModal
          asset={selectedDetailAsset}
          translateType={translateType}
          formatVND={formatVND}
          onClose={() => setSelectedDetailAsset(null)}
        />
      )}

    </div>
  );
};
