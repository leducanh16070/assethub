import React, { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  Search, 
  Plus, 
  Users, 
  TrendingUp, 
  Filter, 
  ChevronRight, 
  ShieldAlert, 
  FileText, 
  Network,
  Eye,
  Building,
  DollarSign,
  X
} from 'lucide-react';
import { StickyBar } from '../../components/StickyBar';
import { mockClients, ClientData } from '../../mock/clientData';

export const ClientList: React.FC = () => {
  const navigate = useNavigate();
  const [clients, setClients] = useState<ClientData[]>(mockClients);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedSegment, setSelectedSegment] = useState<string>('all');
  const [showAddForm, setShowAddForm] = useState(false);
  
  // New Client Form State
  const [newName, setNewName] = useState('');
  const [newCode, setNewCode] = useState('');
  const [newSegment, setNewSegment] = useState<'ULTRA HIGH NET WORTH' | 'HIGH NET WORTH' | 'FAMILY OFFICE'>('HIGH NET WORTH');
  const [newAUM, setNewAUM] = useState(15000000);
  const [newDesc, setNewDesc] = useState('');
  const [newManager, setNewManager] = useState('');

  // Filtering Logic
  const filteredClients = useMemo(() => {
    return clients.filter(c => {
      const matchSearch = c.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          c.code.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          c.description.toLowerCase().includes(searchTerm.toLowerCase());
      const matchSegment = selectedSegment === 'all' || c.segment === selectedSegment;
      return matchSearch && matchSegment;
    });
  }, [clients, searchTerm, selectedSegment]);

  // Aggregate Metrics
  const totalClientsAUM = useMemo(() => {
    return clients.reduce((sum, c) => sum + c.aum, 0);
  }, [clients]);

  const handleAddClient = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName || !newCode) return;

    const newClient: ClientData = {
      id: newName.toLowerCase().replace(/[^a-z0-9]/g, '-'),
      name: newName,
      code: newCode,
      segment: newSegment,
      description: newDesc || 'Khách hàng tư nhân cao cấp mới.',
      aum: Number(newAUM),
      aumFormatted: `$${Number(newAUM).toLocaleString()}`,
      aumGrowthPct: 4.5,
      allocation: {
        realEstate: 30,
        equities: 30,
        privateDebt: 20,
        alternatives: 10,
        liquidity: 10
      },
      allocationDetails: [
        { category: 'REAL ESTATE', percentage: 30, color: 'bg-teal-500' },
        { category: 'EQUITIES', percentage: 30, color: 'bg-emerald-500' },
        { category: 'PRIVATE DEBT', percentage: 20, color: 'bg-blue-500' },
        { category: 'ALTERNATIVES', percentage: 10, color: 'bg-amber-500' },
        { category: 'LIQUIDITY', percentage: 10, color: 'bg-slate-400' }
      ],
      systemicRisk: 'Trung Bình',
      liquidity30Days: `${(Number(newAUM) * 0.1 / 1000000).toFixed(1)}M`,
      targetVolatility: '±6.5%',
      riskSliderPosition: 50,
      riskText: 'Khấu vị cân bằng giữa tăng trưởng và an toàn.',
      decisionMakers: [
        { name: newManager || 'Nguyễn Phi Long', role: 'Người Chăm Sóc', authority: 'Veto Power', initials: 'PL' }
      ],
      strategicGoals: 'Đảm bảo sự an tâm trường thọ tài sản và gia thế lâu năm.',
      governanceScore: 8.5,
      governanceScoreDesc: 'Gửi báo cáo tư vấn hiệu lực hằng quý và phản ứng tức thì.',
      riskAppetiteLabel: 'Cân bằng (Balanced)',
      subEntities: [
        { id: `NEW-E1`, name: `${newName} Holdings`, category: 'Bất động sản', description: 'Đơn vị ủy thác gia đình.', value: `$${(Number(newAUM) * 0.5).toLocaleString()} Định giá` }
      ],
      timeline: [
        { date: 'Hôm nay', title: 'Khởi tạo tài khoản hệ thống', type: 'meeting', description: 'Cấu hình hồ sơ khách hàng thành công và kích hoạt phân cấp định quyền tư vấn.' }
      ],
      ownedAssets: [
        { id: `NEW-A1`, name: 'Quỹ Đầu tư An toàn', type: 'Cổ phần phòng vệ', category: 'Quỹ Đầu tư', value: Number(newAUM) * 0.5, yieldPct: 5.6 }
      ],
      legalProfile: {
        managerName: newManager || 'Nguyễn Chuyên Viên',
        birthdate: '31 / 12 / 1980',
        verificationStatus: 'Đang chờ duyệt KYC Lvl 1',
        compliancePct: 50,
        associatedEntities: [],
        documents: [
          { id: 'NEW-D1', name: 'Đơn đăng ký kiêm Hợp đồng Mở tài khoản', category: 'Hợp đồng', expiryDate: '—', status: 'Đang xử lý' }
        ]
      }
    };

    setClients([newClient, ...clients]);
    setShowAddForm(false);
    
    // Reset inputs
    setNewName('');
    setNewCode('');
    setNewSegment('HIGH NET WORTH');
    setNewAUM(15000000);
    setNewDesc('');
    setNewManager('');
  };

  return (
    <div className="space-y-6">
      {/* Sticky task bar */}
      <StickyBar
        title="DANH SÁCH KHÁCH HÀNG"
        subtitle="Quản lý danh mục Khách hàng Cá nhân & Tổ chức Siêu giàu (HNW/UHNW)"
        badgeLabel={`${clients.length} THỰC THỂ`}
        badgeColor="emerald"
        actionsSlot={
          <button
            onClick={() => setShowAddForm(true)}
            className="flex items-center gap-2 bg-[#0097A7] hover:bg-[#00838F] text-white px-4 py-2.5 rounded-xl font-bold text-xs tracking-wider uppercase transition-colors shadow-sm cursor-pointer"
          >
            <Plus size={15} />
            Thêm Khách Hàng
          </button>
        }
        filtersSlot={
          <div className="flex items-center gap-2.5">
            <span className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase flex items-center gap-1.5">
              <Filter size={12} /> Lọc quy mô:
            </span>
            <div className="flex p-0.5 bg-slate-100 dark:bg-slate-900 rounded-lg border border-slate-200/50 dark:border-slate-800/50">
              <button
                onClick={() => setSelectedSegment('all')}
                className={`px-3 py-1.5 rounded-md text-[10px] font-bold tracking-wider uppercase transition-all cursor-pointer ${
                  selectedSegment === 'all'
                    ? 'bg-white dark:bg-slate-800 text-[#0097A7] dark:text-teal-400 shadow-sm'
                    : 'text-slate-400 dark:text-slate-500 hover:text-slate-700 dark:hover:text-slate-300'
                }`}
              >
                TẤT CẢ
              </button>
              <button
                onClick={() => setSelectedSegment('ULTRA HIGH NET WORTH')}
                className={`px-3 py-1.5 rounded-md text-[10px] font-bold tracking-wider uppercase transition-all cursor-pointer ${
                  selectedSegment === 'ULTRA HIGH NET WORTH'
                    ? 'bg-white dark:bg-slate-800 text-[#0097A7] dark:text-teal-400 shadow-sm'
                    : 'text-slate-400 dark:text-slate-500 hover:text-slate-700 dark:hover:text-slate-300'
                }`}
              >
                UHNW
              </button>
              <button
                onClick={() => setSelectedSegment('FAMILY OFFICE')}
                className={`px-3 py-1.5 rounded-md text-[10px] font-bold tracking-wider uppercase transition-all cursor-pointer ${
                  selectedSegment === 'FAMILY OFFICE'
                    ? 'bg-white dark:bg-slate-800 text-[#0097A7] dark:text-teal-400 shadow-sm'
                    : 'text-slate-400 dark:text-slate-500 hover:text-slate-700 dark:hover:text-slate-300'
                }`}
              >
                Family Office
              </button>
              <button
                onClick={() => setSelectedSegment('HIGH NET WORTH')}
                className={`px-3 py-1.5 rounded-md text-[10px] font-bold tracking-wider uppercase transition-all cursor-pointer ${
                  selectedSegment === 'HIGH NET WORTH'
                    ? 'bg-white dark:bg-slate-800 text-[#0097A7] dark:text-teal-400 shadow-sm'
                    : 'text-slate-400 dark:text-slate-500 hover:text-slate-700 dark:hover:text-slate-300'
                }`}
              >
                HNW
              </button>
            </div>
          </div>
        }
        searchSlot={
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 dark:text-slate-500" size={15} />
            <input
              type="text"
              placeholder="Tìm kiếm khách hàng, mã..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-9 pr-4 py-2 text-xs bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 rounded-xl focus:outline-none focus:border-[#0097A7] dark:focus:border-teal-400 transition-colors text-slate-800 dark:text-slate-200 font-medium"
            />
          </div>
        }
      />

      {/* Aggregate metric mini widgets */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        <div className="p-5 rounded-2xl border border-slate-200/80 dark:border-slate-800/80 bg-white dark:bg-slate-950 shadow-sm flex items-center justify-between">
          <div className="space-y-1">
            <span className="text-[10px] font-bold tracking-wider text-slate-400 dark:text-slate-500 uppercase text-left block">
              TỔNG AUM KHỐI KHÁCH HÀNG
            </span>
            <span className="text-2xl font-black text-slate-900 dark:text-white block font-sans tracking-tight">
              ${(totalClientsAUM / 1000000000).toFixed(2)}B
            </span>
          </div>
          <div className="w-12 h-12 rounded-xl bg-teal-500/10 text-teal-500 dark:text-teal-400 flex items-center justify-center">
            <DollarSign size={20} />
          </div>
        </div>

        <div className="p-5 rounded-2xl border border-slate-200/80 dark:border-slate-800/80 bg-white dark:bg-slate-950 shadow-sm flex items-center justify-between">
          <div className="space-y-1">
            <span className="text-[10px] font-bold tracking-wider text-slate-400 dark:text-slate-500 uppercase text-left block">
              QUY MÔ TRUNG BÌNH HỘ GIA ĐÌNH
            </span>
            <span className="text-2xl font-black text-slate-900 dark:text-white block font-sans tracking-tight">
              ${((totalClientsAUM / clients.length) / 1000000).toFixed(1)}M
            </span>
          </div>
          <div className="w-12 h-12 rounded-xl bg-emerald-500/10 text-emerald-500 dark:text-emerald-400 flex items-center justify-center">
            <TrendingUp size={20} />
          </div>
        </div>

        <div className="p-5 rounded-2xl border border-slate-200/80 dark:border-slate-800/80 bg-white dark:bg-slate-950 shadow-sm flex items-center justify-between">
          <div className="space-y-1">
            <span className="text-[10px] font-bold tracking-wider text-slate-400 dark:text-slate-500 uppercase text-left block">
              CHẤT LƯỢNG ĐỊNH DANH (KYC)
            </span>
            <span className="text-2xl font-black text-slate-900 dark:text-white block font-sans tracking-tight">
              100% Verified
            </span>
          </div>
          <div className="w-12 h-12 rounded-xl bg-blue-500/10 text-blue-500 dark:text-blue-400 flex items-center justify-center">
            <Users size={20} />
          </div>
        </div>
      </div>

      {/* Add Client Dialog Overlay / Inline Panel */}
      {showAddForm && (
        <div className="fixed inset-0 bg-slate-950/40 backdrop-blur-xs flex items-center justify-center z-50 p-4 animate-fade-in">
          <div className="bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 p-6 md:p-8 rounded-3xl w-full max-w-xl shadow-2xl space-y-5 animate-scale-up">
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-900 pb-3">
              <h2 className="text-base font-bold text-slate-950 dark:text-white uppercase tracking-wider flex items-center gap-2">
                <Users className="text-[#0097A7]" size={18} />
                Thêm Khách Hàng Siêu Giàu Mới
              </h2>
              <button 
                onClick={() => setShowAddForm(false)}
                className="p-1 px-1.5 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-900 cursor-pointer"
              >
                <X size={15} />
              </button>
            </div>

            <form onSubmit={handleAddClient} className="space-y-4 text-left">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">
                    Tên Gia tộc / Công ty / Khách hàng
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="VD: Gia tộc Nguyễn Huỳnh, Tập đoàn TechG"
                    value={newName}
                    onChange={(e) => setNewName(e.target.value)}
                    className="w-full px-3 py-2 text-xs bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-850 rounded-lg focus:outline-none focus:border-[#0097A7] dark:focus:border-teal-400 text-slate-800 dark:text-slate-100"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">
                    Mã khách hàng (Mã Nội bộ)
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="VD: GT-888-VN"
                    value={newCode}
                    onChange={(e) => setNewCode(e.target.value)}
                    className="w-full px-3 py-2 text-xs bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-850 rounded-lg focus:outline-none focus:border-[#0097A7] dark:focus:border-teal-400 text-slate-800 dark:text-slate-100"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">
                    Phân khúc Quy mô
                  </label>
                  <select
                    value={newSegment}
                    onChange={(e) => setNewSegment(e.target.value as any)}
                    className="w-full px-3 py-2 text-xs bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-850 rounded-lg focus:outline-none focus:border-[#0097A7] text-slate-800 dark:text-slate-200"
                  >
                    <option value="ULTRA HIGH NET WORTH">ULTRA HIGH NET WORTH</option>
                    <option value="FAMILY OFFICE">FAMILY OFFICE / MULTI-FAMILY</option>
                    <option value="HIGH NET WORTH">HIGH NET WORTH</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">
                    Tổng tài sản quản lý ban đầu ($ USD)
                  </label>
                  <input
                    type="number"
                    required
                    value={newAUM}
                    onChange={(e) => setNewAUM(Number(e.target.value))}
                    className="w-full px-3 py-2 text-xs bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-850 rounded-lg focus:outline-none focus:border-[#0097A7] text-slate-800 dark:text-slate-100"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">
                  Phân khối định hướng hoặc Mô tả tóm lược
                </label>
                <textarea
                  rows={2}
                  placeholder="VD: Trọng tâm phân bổ vào bất động sản dòng tiền cốt lõi và trái phiếu bảo đảm..."
                  value={newDesc}
                  onChange={(e) => setNewDesc(e.target.value)}
                  className="w-full px-3 py-2 text-xs bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-850 rounded-lg focus:outline-none focus:border-[#0097A7] text-slate-800 dark:text-slate-100"
                />
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">
                  Người đại diện / SFO Manager chịu trách nhiệm chính
                </label>
                <input
                  type="text"
                  placeholder="VD: Nguyễn Phi Long"
                  value={newManager}
                  onChange={(e) => setNewManager(e.target.value)}
                  className="w-full px-3 py-2 text-xs bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-850 rounded-lg focus:outline-none focus:border-[#0097A7] text-slate-800 dark:text-slate-100"
                />
              </div>

              <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-slate-100 dark:border-slate-900">
                <button
                  type="button"
                  onClick={() => setShowAddForm(false)}
                  className="px-4 py-2 text-xs uppercase font-bold tracking-wider text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 bg-slate-50 hover:bg-slate-100 dark:bg-slate-900/40 dark:hover:bg-slate-900 rounded-lg cursor-pointer"
                >
                  Hủy Bỏ
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-xs uppercase font-bold tracking-wider text-white bg-[#0097A7] hover:bg-[#00838F] rounded-lg transition-colors cursor-pointer"
                >
                  Lưu Thông Tin
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Main Table / Grid layout for HNW directories */}
      <div className="bg-white dark:bg-slate-950 rounded-3xl border border-slate-200/80 dark:border-slate-800/80 overflow-hidden shadow-sm transition-colors duration-250">
        <div className="p-6 border-b border-slate-100 dark:border-slate-900 flex items-center justify-between">
          <h3 className="text-sm font-bold text-slate-900 dark:text-white uppercase tracking-wider">
            Danh sách đối tượng ủy thác
          </h3>
          <span className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase">
            Hiển thị {filteredClients.length} trên {clients.length} kết quả
          </span>
        </div>

        {filteredClients.length === 0 ? (
          <div className="p-20 text-center text-slate-400 dark:text-slate-500 space-y-3">
            <Users className="mx-auto text-slate-300 dark:text-slate-800" size={36} />
            <p className="text-sm font-medium">Không tìm thấy khách hàng nào khớp với bộ lọc.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full border-collapse">
              <thead>
                <tr className="bg-slate-50/50 dark:bg-slate-900/30 text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider text-left border-b border-slate-100 dark:border-slate-900">
                  <th className="py-4 px-6">Tên Khách Hàng</th>
                  <th className="py-4 px-6">Phân khúc</th>
                  <th className="py-4 px-6 text-right">Tổng tài sản quản lý (AUM)</th>
                  <th className="py-4 px-6 text-center">Rủi ro</th>
                  <th className="py-4 px-6">Người Giám Sát</th>
                  <th className="py-4 px-6 text-right">Phân Phối Toàn Cấp</th>
                </tr>
              </thead>
              <tbody>
                {filteredClients.map((client) => {
                  const firstManager = client.decisionMakers[0] || { name: 'Chưa có', role: '...', initials: '?' };
                  
                  return (
                    <tr 
                      key={client.id}
                      className="group border-b border-slate-100 dark:border-slate-900/60 hover:bg-slate-50/50 dark:hover:bg-slate-900/20 transition-colors duration-150 text-slate-700 dark:text-slate-300"
                    >
                      {/* Name & Code */}
                      <td className="py-4 px-6">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-teal-500/10 to-emerald-500/10 dark:from-teal-500/5 dark:to-emerald-500/5 flex items-center justify-center text-[#0097A7] font-bold text-xs ring-1 ring-slate-100 dark:ring-slate-800">
                            {client.name.split(' ').pop()?.substring(0, 2).toUpperCase() || 'CT'}
                          </div>
                          <div className="text-left">
                            <button
                              onClick={() => navigate(`/clients/detail/${client.id}`)}
                              className="text-xs font-bold text-slate-900 dark:text-white hover:text-[#0097A7] dark:hover:text-teal-400 block transition-colors cursor-pointer"
                            >
                              {client.name}
                            </button>
                            <span className="text-[10px] text-slate-400 dark:text-slate-500 font-mono uppercase mt-0.5 block">
                              MÃ ĐỊNH DANH: {client.code}
                            </span>
                          </div>
                        </div>
                      </td>

                      {/* Client Segment */}
                      <td className="py-4 px-6">
                        <span className={`inline-block px-2.5 py-0.5 rounded-md text-[9px] font-bold tracking-wider uppercase font-mono border ${
                          client.segment === 'ULTRA HIGH NET WORTH'
                            ? 'bg-amber-500/5 text-amber-500 dark:text-amber-400 border-amber-500/10'
                            : client.segment === 'FAMILY OFFICE'
                            ? 'bg-teal-500/5 text-teal-500 dark:text-teal-400 border-teal-500/10'
                            : 'bg-emerald-500/5 text-emerald-500 dark:text-emerald-400 border-emerald-500/10'
                        }`}>
                          {client.segment}
                        </span>
                      </td>

                      {/* Total AUM formatted */}
                      <td className="py-4 px-6 text-right font-semibold font-sans text-xs text-slate-800 dark:text-slate-200">
                        <div className="font-bold">{client.aumFormatted}</div>
                        <div className="text-[9px] text-teal-500 font-bold font-mono mt-0.5">
                          +{client.aumGrowthPct}% vs Quý trước
                        </div>
                      </td>

                      {/* Systemic Risk */}
                      <td className="py-4 px-6 text-center">
                        <span className={`inline-block px-2 py-0.5 rounded-md text-[9px] font-bold tracking-wider uppercase font-mono ${
                          client.systemicRisk === 'Cao'
                            ? 'bg-rose-500/10 text-rose-500 dark:text-rose-400'
                            : client.systemicRisk === 'Trung Bình'
                            ? 'bg-amber-500/10 text-amber-500 dark:text-amber-400'
                            : 'bg-emerald-500/10 text-emerald-500 dark:text-emerald-400'
                        }`}>
                          {client.systemicRisk}
                        </span>
                      </td>

                      {/* PIC / Lead Manager */}
                      <td className="py-4 px-6">
                        <div className="flex items-center gap-2">
                          <div className="w-6 h-6 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-[10px] font-bold text-slate-500 dark:text-slate-400 text-center border border-slate-200/50 dark:border-slate-700/50">
                            {firstManager.initials}
                          </div>
                          <div className="text-left text-xs">
                            <p className="font-semibold text-slate-800 dark:text-slate-200 leading-tight">
                              {firstManager.name}
                            </p>
                            <p className="text-[10px] text-slate-400 dark:text-slate-500">
                              {firstManager.role}
                            </p>
                          </div>
                        </div>
                      </td>

                      {/* Visual Sub-routing buttons */}
                      <td className="py-4 px-6">
                        <div className="flex items-center justify-end gap-1.5 opacity-80 group-hover:opacity-100 transition-all duration-150">
                          {/* Navigate to detail */}
                          <button
                            onClick={() => navigate(`/clients/detail/${client.id}`)}
                            title="Tổng quan tài sản"
                            className="bg-slate-100 hover:bg-teal-500/10 text-slate-600 dark:bg-slate-900 dark:hover:bg-teal-500/10 dark:text-slate-400 hover:text-[#0097A7] dark:hover:text-teal-400 p-2 rounded-lg transition-colors cursor-pointer"
                          >
                            <Eye size={13} />
                          </button>
                          
                          {/* Navigate to legal */}
                          <button
                            onClick={() => navigate(`/clients/legal/${client.id}`)}
                            title="Hồ sơ pháp lý & KYC"
                            className="bg-slate-100 hover:bg-teal-500/10 text-slate-600 dark:bg-slate-900 dark:hover:bg-teal-500/10 dark:text-slate-400 hover:text-[#0097A7] dark:hover:text-teal-400 p-2 rounded-lg transition-colors cursor-pointer"
                          >
                            <FileText size={13} />
                          </button>

                          {/* Navigate to decision-making */}
                          <button
                            onClick={() => navigate(`/clients/decision/${client.id}`)}
                            title="Cấu trúc ra quyết định (Decision Matrix)"
                            className="bg-slate-100 hover:bg-teal-500/10 text-slate-600 dark:bg-slate-900 dark:hover:bg-teal-500/10 dark:text-slate-400 hover:text-[#0097A7] dark:hover:text-teal-400 p-2 rounded-lg transition-colors cursor-pointer"
                          >
                            <Network size={13} />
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
    </div>
  );
};
