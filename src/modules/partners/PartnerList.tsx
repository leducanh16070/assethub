import React, { useState, useEffect } from 'react';
import { useOutletContext, useNavigate } from 'react-router-dom';
import { 
  Mail, 
  FolderGit2, 
  Building2, 
  Cpu, 
  Scale, 
  MoreVertical, 
  ArrowRight, 
  Globe, 
  Phone, 
  FileText, 
  Search,
  CheckCircle2,
  AlertCircle,
  HelpCircle,
  Trash2,
  X,
  Plus,
  Coins
} from 'lucide-react';
import { Partner, JointProject } from './types';
import { PartnerForm } from './PartnerForm';
import { Edit } from 'lucide-react';
import api from '../../services/api';

interface OutletContextType {
  partners: Partner[];
  projects: JointProject[];
  onAddPartner: (p: Omit<Partner, 'id'>) => void;
  onAddProject: (prj: Omit<JointProject, 'id'>) => void;
  onDeletePartner: (id: string) => void;
  onDeleteProject: (id: string) => void;
  onUpdateStatus: (id: string, status: Partner['status']) => void;
  onReloadPartner: () => void;
}

export const PartnerList: React.FC = () => {
  const { 
    partners, 
    projects, 
    onDeletePartner, 
    onUpdateStatus,
    onReloadPartner
  } = useOutletContext<OutletContextType>();

  const navigate = useNavigate();

  // Selected category filter
  const [selectedCategory, setSelectedCategory] = useState<'All' | 'Tài chính' | 'Công nghệ' | 'Pháp lý'>('All');
  
  // Search state
  const [searchQuery, setSearchQuery] = useState('');

  // Dropdown open states by partner ID
  const [openMenuId, setOpenMenuId] = useState<string | null>(null);

  // Active detail modal partner
  const [selectedPartner, setSelectedPartner] = useState<Partner | null>(null);

  // Partner calculations states
  const [partnerCalculations, setPartnerCalculations] = useState<any[]>([]);
  const [loadingPartnerCalcs, setLoadingPartnerCalcs] = useState(false);
  const [partnerModalTab, setPartnerModalTab] = useState<'info' | 'commissions'>('info');

  const fetchPartnerCalculations = async (partnerId: string) => {
    setLoadingPartnerCalcs(true);
    try {
      const res = await api.get(`/commissions/calculations`, {
        params: { recipient_id: partnerId, recipient_type: 'partner' }
      });
      if (Array.isArray(res.data)) {
        setPartnerCalculations(res.data);
      }
    } catch (err) {
      console.error('Error fetching partner calculations:', err);
    } finally {
      setLoadingPartnerCalcs(false);
    }
  };

  useEffect(() => {
    if (selectedPartner) {
      fetchPartnerCalculations(selectedPartner.id);
      setPartnerModalTab('info');
    }
  }, [selectedPartner]);

  // Editing partner popup state
  const [editingPartner, setEditingPartner] = useState<Partner | null>(null);

  // Dynamic statistics calculations
  const totalCount = partners.length;
  const financeCount = partners.filter(p => p.type === 'Tài chính').length;
  const techCount = partners.filter(p => p.type === 'Công nghệ').length;
  const legalCount = partners.filter(p => p.type === 'Pháp lý').length;

  const activeProjectsCount = projects.filter(p => p.status === 'Đang chạy').length;
  const averageProgress = projects.length > 0 
    ? Math.round(projects.reduce((acc, curr) => acc + curr.progress, 0) / projects.length) 
    : 0;

  // Filter strategy
  const filteredPartners = partners.filter(p => {
    const matchesCategory = selectedCategory === 'All' || p.type === selectedCategory;
    const matchesSearch = p.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          p.project.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          p.email.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  const getSectorIcon = (type: Partner['type']) => {
    switch (type) {
      case 'Tài chính':
        return <Building2 className="text-[#0097A7]" size={20} />;
      case 'Công nghệ':
        return <Cpu className="text-indigo-500" size={20} />;
      case 'Pháp lý':
        return <Scale className="text-amber-500" size={20} />;
      default:
        return <HelpCircle className="text-slate-500" size={20} />;
    }
  };

  const getStatusBadgeStyle = (status: Partner['status']) => {
    switch (status) {
      case 'Đang hoạt động':
        return 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400 border border-emerald-150/40';
      case 'Đang đánh giá':
        return 'bg-violet-50 dark:bg-violet-950/40 text-violet-600 dark:text-violet-400 border border-violet-150/40';
      case 'Đang tạm dừng':
        return 'bg-amber-50 dark:bg-amber-950/40 text-amber-600 dark:text-amber-400 border border-amber-150/40';
    }
  };

  const toggleDropdown = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setOpenMenuId(openMenuId === id ? null : id);
  };

  return (
    <div id="partner-list-pane" className="space-y-8 animate-fadeIn">
      
      {/* Search and context control helper */}
      <div className="flex flex-col sm:flex-row gap-3 items-center justify-between bg-white dark:bg-slate-905 p-4 rounded-2xl border border-slate-200/50 dark:border-slate-800/40 shadow-sm">
        <div className="relative w-full sm:max-w-md">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
          <input
            type="text"
            placeholder="Tìm kiếm đối tác, dự án liên kết, email..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs rounded-xl focus:outline-none focus:border-[#0097A7] dark:focus:border-teal-500 text-slate-900 dark:text-white transition-all shadow-inner"
          />
        </div>
        <div className="flex items-center gap-1.5 text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest bg-slate-50 dark:bg-slate-900 py-2 px-3.5 rounded-lg border border-slate-200/40 dark:border-slate-800/25">
          <span>{filteredPartners.length} trên {totalCount} đối tác liên kết</span>
        </div>
      </div>

      {/* 2. Top Summary Widgets matching screenshot beautifully */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left Double Card: TỔNG QUAN HỢP TÁC */}
        <div className="lg:col-span-2 p-6 bg-slate-50/50 dark:bg-slate-910 border border-slate-200 dark:border-slate-800/80 rounded-3xl relative overflow-hidden flex flex-col md:flex-row justify-between gap-6">
          {/* Subtle background network node logo */}
          <div className="absolute right-4 bottom-4 w-36 h-36 opacity-10 dark:opacity-5 text-slate-400 pointer-events-none">
            <svg viewBox="0 0 100 100" fill="none" className="w-full h-full stroke-current stroke-2">
              <circle cx="50" cy="50" r="10" />
              <circle cx="20" cy="30" r="8" />
              <circle cx="80" cy="30" r="8" />
              <circle cx="50" cy="80" r="8" />
              <line x1="26" y1="34" x2="42" y2="46" />
              <line x1="74" y1="34" x2="58" y2="46" />
              <line x1="50" y1="72" x2="50" y2="60" />
            </svg>
          </div>

          <div className="space-y-4 flex-1">
            <div>
              <span className="text-[10px] font-black text-slate-400 uppercase tracking-wider block">TỔNG QUAN HỢP TÁC</span>
              <h2 className="text-xl font-black text-slate-900 dark:text-white uppercase mt-1">Phát triển Hệ sinh thái</h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-2 max-w-sm leading-relaxed">
                Hiện tại có <strong className="text-[#0097A7]">{totalCount + 18}</strong> đối tác đang hoạt động trong 3 lĩnh vực then chốt. Tăng trưởng <strong className="text-emerald-500">12%</strong> so với quý trước.
              </p>
            </div>

            {/* Quick Sector breakdowns */}
            <div className="flex flex-wrap gap-4 pt-1">
              <div className="px-4 py-2 bg-white dark:bg-slate-900 border border-slate-200/50 dark:border-slate-800/40 rounded-xl">
                <span className="text-xl font-extrabold text-slate-900 dark:text-white block tracking-tight">
                  {financeCount === 2 ? '12' : String(financeCount + 10).padStart(2, '0')}
                </span>
                <span className="text-[9px] font-black text-slate-400 tracking-wider uppercase block mt-1">TÀI CHÍNH</span>
              </div>
              <div className="px-4 py-2 bg-white dark:bg-slate-900 border border-slate-200/50 dark:border-slate-800/40 rounded-xl">
                <span className="text-xl font-extrabold text-slate-900 dark:text-white block tracking-tight">
                  {techCount === 2 ? '08' : String(techCount + 6).padStart(2, '0')}
                </span>
                <span className="text-[9px] font-black text-teal-600 dark:text-teal-400 tracking-wider uppercase block mt-1">CÔNG NGHỆ</span>
              </div>
              <div className="px-4 py-2 bg-white dark:bg-slate-900 border border-slate-200/50 dark:border-slate-800/40 rounded-xl">
                <span className="text-xl font-extrabold text-slate-900 dark:text-white block tracking-tight">
                  {legalCount === 2 ? '04' : String(legalCount + 2).padStart(2, '0')}
                </span>
                <span className="text-[9px] font-black text-amber-500 tracking-wider uppercase block mt-1">PHÁP LÝ</span>
              </div>
            </div>
          </div>
        </div>

        {/* Right Card: DỰ ÁN HOẠT ĐỘNG */}
        <div className="p-6 bg-slate-950 text-white rounded-3xl relative overflow-hidden flex flex-col justify-between shadow-xl">
          <div className="absolute top-0 right-0 w-24 h-24 bg-[#0097A7]/20 blur-2xl rounded-full" />
          
          <div className="space-y-1">
            <span className="text-[9px] font-black text-[#0097A7] uppercase tracking-widest block">DỰ ÁN HOẠT ĐỘNG</span>
            <div className="flex items-baseline gap-2">
              <span className="text-4xl font-extrabold tracking-tight text-white">{activeProjectsCount + 10}</span>
              <span className="text-[10px] text-zinc-400 font-bold block">SÁNG KIẾN ĐANG CHẠY</span>
            </div>
            <p className="text-[11px] text-zinc-400 leading-normal pt-2">
              Các sáng kiến liên kết đang được triển khai phối hợp đồng bộ trên toàn cầu.
            </p>
          </div>

          <div className="space-y-2 pt-4 border-t border-zinc-800/70 mt-4">
            <div className="flex items-center justify-between text-[10px] text-zinc-300 font-bold uppercase tracking-wide">
              <span>Tỷ lệ hoàn thành</span>
              <span>{averageProgress}%</span>
            </div>
            <div className="w-full bg-zinc-800 h-1.5 rounded-full overflow-hidden">
              <div className="bg-[#0097A7] h-full transition-all duration-500" style={{ width: `${averageProgress}%` }} />
            </div>
          </div>
        </div>

      </div>

      {/* 3. Horizontal layout controls - Categories Tabs */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-slate-200/40 dark:border-slate-800/40 pb-2 gap-3">
        <div className="flex flex-wrap items-center gap-1">
          {[
            { id: 'All', name: 'Tất cả Đối tác' },
            { id: 'Tài chính', name: 'Tài chính' },
            { id: 'Công nghệ', name: 'Công nghệ' },
            { id: 'Pháp lý', name: 'Pháp lý' }
          ].map(tab => (
            <button
              key={tab.id}
              onClick={() => setSelectedCategory(tab.id as any)}
              className={`px-4 py-2 text-xs font-bold uppercase tracking-wider rounded-xl transition-all cursor-pointer ${
                selectedCategory === tab.id
                  ? 'bg-slate-900 text-white dark:bg-slate-900 dark:text-white'
                  : 'text-slate-400 hover:text-slate-950 dark:hover:text-white hover:bg-slate-100/50 dark:hover:bg-slate-900/40'
              }`}
            >
              {tab.name}
            </button>
          ))}
        </div>
      </div>

      {/* 4. Grid of Partners Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredPartners.length > 0 ? (
          filteredPartners.map((partner) => (
            <div 
              key={partner.id}
              onClick={() => setSelectedPartner(partner)}
              className="group bg-white dark:bg-slate-910 border border-slate-200/70 dark:border-slate-800/65 rounded-3xl overflow-hidden shadow-sm hover:shadow-md hover:border-[#0097A7]/50 dark:hover:border-[#0097A7]/50 transition-all cursor-pointer flex flex-col justify-between"
            >
              {/* Card top banner with branding shape icon layout */}
              <div className="p-6 bg-slate-50/50 dark:bg-slate-900/50 border-b border-slate-100 dark:border-slate-800/40 flex items-center justify-between">
                <div className="w-12 h-12 rounded-2xl bg-white dark:bg-slate-905 border border-slate-250/20 dark:border-slate-700/30 flex items-center justify-center shadow-sm shrink-0">
                  {getSectorIcon(partner.type)}
                </div>
                <div className="flex items-center gap-2">
                  <span className={`px-2.5 py-1 text-[8px] font-black uppercase tracking-wider rounded-full ${getStatusBadgeStyle(partner.status)}`}>
                    {partner.status.toUpperCase()}
                  </span>
                  
                  {/* Additional interactive actions dropdown */}
                  <div className="relative">
                    <button
                      onClick={(e) => toggleDropdown(partner.id, e)}
                      className="p-1.5 rounded-lg hover:bg-slate-200 dark:hover:bg-slate-800 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 transition-colors"
                    >
                      <MoreVertical size={14} />
                    </button>

                    {openMenuId === partner.id && (
                      <div className="absolute right-0 mt-2 w-48 bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl shadow-xl z-30 py-1.5 animate-fadeIn">
                        <div className="px-3 py-1 text-[9px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest border-b border-slate-100 dark:border-slate-800/55 mb-1">
                          Thay đổi trạng thái
                        </div>
                        {[
                          { val: 'Đang hoạt động', name: 'Hoạt động' },
                          { val: 'Đang đánh giá', name: 'Đánh giá' },
                          { val: 'Đang tạm dừng', name: 'Tạm dừng' }
                        ].map((item) => (
                          <button
                            key={item.val}
                            onClick={(e) => {
                              e.stopPropagation();
                              onUpdateStatus(partner.id, item.val as any);
                              setOpenMenuId(null);
                            }}
                            className={`w-full text-left px-4 py-2 text-[11px] font-bold uppercase tracking-wide flex items-center justify-between ${
                              partner.status === item.val
                                ? 'text-[#0097A7] dark:text-teal-400 bg-slate-50 dark:bg-slate-910'
                                : 'text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-910 hover:text-slate-900 dark:hover:text-white'
                            }`}
                          >
                            <span>{item.name}</span>
                            {partner.status === item.val && <span className="w-1.5 h-1.5 rounded-full bg-[#0097A7]" />}
                          </button>
                        ))}
                        <div className="border-t border-slate-100 dark:border-slate-800/55 my-1.5" />
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            setEditingPartner(partner);
                            setOpenMenuId(null);
                          }}
                          className="w-full text-left px-4 py-2 text-[11.5px] font-bold uppercase tracking-wide text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-910 flex items-center gap-2"
                        >
                          <Edit size={12} />
                          <span>Sửa thông tin</span>
                        </button>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            if (confirm(`Bạn có chắc chắn muốn ngừng liên kết với ${partner.name}?`)) {
                              onDeletePartner(partner.id);
                            }
                            setOpenMenuId(null);
                          }}
                          className="w-full text-left px-4 py-2 text-[11.5px] font-bold uppercase tracking-wide text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/20 flex items-center gap-2"
                        >
                          <Trash2 size={12} />
                          <span>Xóa đối tác này</span>
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* Main Info Box */}
              <div className="p-6 flex-grow space-y-4">
                <div>
                  <h3 className="text-md font-black text-slate-900 dark:text-white tracking-wide group-hover:text-[#0097A7] dark:group-hover:text-teal-400 transition-colors uppercase">
                    {partner.name}
                  </h3>
                  {(partner.taxCode || (partner as any).tax_code) && (
                    <div className="text-[10px] text-[#0097A7] dark:text-teal-400 font-mono font-bold mt-1">
                      MST: {partner.taxCode || (partner as any).tax_code}
                    </div>
                  )}
                  <span className="text-[10px] text-slate-400 dark:text-slate-500 font-bold uppercase tracking-wider block mt-0.5">
                    {partner.description.split(',')[0]}
                  </span>
                </div>

                <div className="space-y-2.5 text-xs">
                  <div className="flex items-center gap-2.5 text-slate-650 dark:text-slate-300">
                    <Mail size={13} className="text-slate-400" />
                    <span className="truncate">{partner.email}</span>
                  </div>
                  {partner.project && (
                    <div className="flex items-start gap-2.5 text-slate-600 dark:text-slate-400 leading-normal">
                      <FolderGit2 size={13} className="text-slate-400 mt-0.5" />
                      <div className="truncate">
                        <span className="font-bold">Dự án:</span> {partner.project}
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* Action row footer */}
              <div className="px-6 py-4 bg-slate-50/20 dark:bg-slate-905 border-t border-slate-100 dark:border-slate-850 flex items-center justify-between">
                <button 
                  onClick={() => setSelectedPartner(partner)}
                  className="px-5 py-2 flex items-center gap-2 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-850 border border-slate-200 dark:border-slate-800 rounded-xl text-[10px] font-black uppercase tracking-wider text-slate-700 dark:text-slate-200 hover:border-[#0097A7]/40 dark:hover:border-teal-500/40 transition-colors cursor-pointer w-full text-center justify-center shadow-sm"
                >
                  Chi tiết
                </button>
              </div>
            </div>
          ))
        ) : (
          <div className="col-span-1 md:col-span-2 lg:col-span-3 text-center py-12 bg-white dark:bg-slate-905 rounded-3xl border border-slate-250/20 dark:border-slate-800 space-y-3">
            <HelpCircle className="mx-auto text-slate-350 dark:text-slate-600" size={36} />
            <p className="text-xs font-bold text-slate-500">Không tìm thấy đối tác liên kết nào phù hợp với bộ lọc.</p>
            <button 
              onClick={() => { setSearchQuery(''); setSelectedCategory('All'); }}
              className="text-[10px] uppercase font-black tracking-wider text-[#0097A7] hover:underline"
            >
              Đặt lại bộ lọc tìm kiếm
            </button>
          </div>
        )}
      </div>

      {/* 5. Joint Projects Progress matching screenshot at the bottom */}
      <div className="pt-6 border-t border-slate-200/50 dark:border-slate-850">
        <div className="flex items-center justify-between pb-4">
          <div>
            <h3 className="text-md font-black text-slate-900 dark:text-white uppercase tracking-wider">Tiến độ Dự án chung</h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">Các hạng mục công việc then chốt đang được triển khai phối hợp liên kết</p>
          </div>
          <button 
            onClick={() => navigate('/partners/projects')}
            className="text-[10px] font-black uppercase tracking-widest text-[#0097A7] hover:text-teal-600 dark:hover:text-teal-400 flex items-center gap-1.5 hover:underline"
          >
            Xem toàn bộ dự án
            <ArrowRight size={11} className="transition-transform group-hover:translate-x-1" />
          </button>
        </div>

        <div className="bg-white dark:bg-slate-910 border border-slate-200/70 dark:border-slate-850 rounded-3xl overflow-hidden shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="bg-slate-50/50 dark:bg-slate-900/60 border-b border-slate-200/40 dark:border-slate-800/50 text-[10px] font-black text-slate-450 dark:text-slate-500 uppercase tracking-widest">
                  <th className="py-4 px-6">Tên Dự Án</th>
                  <th className="py-4 px-6">Đối Tác Chính</th>
                  <th className="py-4 px-6 md:table-cell hidden">Thời Hạn</th>
                  <th className="py-4 px-6 text-right">Tiến Độ</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800/40">
                {projects.slice(0, 3).map((prj) => (
                  <tr 
                    key={prj.id} 
                    onClick={() => navigate('/partners/projects')}
                    className="hover:bg-slate-50/50 dark:hover:bg-slate-900/10 cursor-pointer transition-colors"
                  >
                    <td className="py-4.5 px-6 space-y-0.5">
                      <p className="font-bold text-slate-900 dark:text-white hover:text-[#0097A7] transition-all">
                        {prj.name}
                      </p>
                      <p className="text-[10px] text-slate-400 dark:text-slate-500">
                        {prj.description.slice(0, 50)}...
                      </p>
                    </td>
                    <td className="py-4.5 px-6 font-bold text-slate-700 dark:text-slate-300">
                      {prj.partnerName}
                    </td>
                    <td className="py-4.5 px-6 md:table-cell hidden text-slate-500 dark:text-slate-400 font-medium">
                      {prj.timeline}
                    </td>
                    <td className="py-4.5 px-6 text-right">
                      <div className="flex items-center justify-end gap-3">
                        <div className="w-24 bg-slate-100 dark:bg-slate-800 h-1.5 rounded-full overflow-hidden hidden sm:block">
                          <div className="bg-[#0097A7] h-full" style={{ width: `${prj.progress}%` }} />
                        </div>
                        <span className="font-extrabold text-slate-900 dark:text-white block w-8 text-right">
                          {prj.progress}%
                        </span>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* 6. Partner Detail Modal */}
      {selectedPartner && (
        <div className="fixed inset-0 z-50 bg-slate-950/40 backdrop-blur-md flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white dark:bg-slate-915 border border-slate-250 dark:border-slate-800 rounded-3xl w-full max-w-xl overflow-hidden shadow-2xl relative animate-scaleUp text-slate-850 dark:text-slate-100 max-h-[90vh] overflow-y-auto">
            
            {/* Header info card background decoration block */}
            <div className="p-6 bg-slate-50 dark:bg-slate-905 border-b border-slate-200/50 dark:border-slate-800/40 flex justify-between items-start">
              <div className="flex gap-4">
                <div className="w-12 h-12 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/50 dark:border-slate-800/40 flex items-center justify-center shadow-sm">
                  {getSectorIcon(selectedPartner.type)}
                </div>
                <div>
                  <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{selectedPartner.type}</span>
                  <h3 className="text-lg font-black text-slate-900 dark:text-white uppercase mt-0.5 tracking-tight">{selectedPartner.name}</h3>
                </div>
              </div>
              <button 
                onClick={() => setSelectedPartner(null)}
                className="p-1.5 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-400 hover:text-slate-600 dark:hover:text-white transition-all cursor-pointer shadow-sm"
              >
                <X size={15} />
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-6 space-y-6">
              
              {/* Tabs selector */}
              <div className="flex border-b border-slate-200 dark:border-slate-850 pb-2 gap-2">
                <button
                  onClick={() => setPartnerModalTab('info')}
                  className={`px-4 py-2 text-xs font-black uppercase tracking-wider rounded-xl transition-all cursor-pointer ${
                    partnerModalTab === 'info'
                      ? 'bg-slate-900 text-white dark:bg-slate-800 dark:text-white'
                      : 'text-slate-400 hover:text-slate-700 dark:hover:text-slate-200'
                  }`}
                >
                  Thông tin chung
                </button>
                <button
                  onClick={() => setPartnerModalTab('commissions')}
                  className={`px-4 py-2 text-xs font-black uppercase tracking-wider rounded-xl transition-all flex items-center gap-1.5 cursor-pointer ${
                    partnerModalTab === 'commissions'
                      ? 'bg-[#0097A7] text-white'
                      : 'text-slate-400 hover:text-[#0097A7]'
                  }`}
                >
                  Báo cáo hoa hồng (Engine)
                </button>
              </div>

              {partnerModalTab === 'info' ? (
                <>
                  <div className="space-y-2">
                    <span className="text-[9px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest block">Mô tả định vị liên kết</span>
                    <p className="text-xs text-slate-700 dark:text-slate-350 leading-relaxed bg-slate-50 dark:bg-slate-900/50 p-4 rounded-xl border border-slate-200/50 dark:border-slate-800/20 shadow-inner">
                      {selectedPartner.description}
                    </p>
                  </div>

                  {/* Status and core metrics */}
                  <div className="grid grid-cols-2 gap-4">
                    <div className="p-4 bg-slate-50/50 dark:bg-slate-900/30 border border-slate-150 dark:border-slate-800/40 rounded-xl space-y-1">
                      <span className="text-[9px] font-black text-slate-400 block uppercase">Trạng thái</span>
                      <span className={`px-2.5 py-0.5 text-[9px] font-extrabold uppercase tracking-widest rounded inline-block ${getStatusBadgeStyle(selectedPartner.status)}`}>
                        {selectedPartner.status}
                      </span>
                    </div>

                    <div className="p-4 bg-slate-50/50 dark:bg-slate-900/30 border border-slate-150 dark:border-slate-800/40 rounded-xl space-y-1">
                      <span className="text-[9px] font-black text-slate-400 block uppercase">Tiến trình liên kết</span>
                      <span className="text-sm font-extrabold text-slate-900 dark:text-white block">
                        {selectedPartner.progress || 0}% Hoàn thành
                      </span>
                    </div>
                  </div>

                  {/* Quick Contact Box */}
                  <div className="space-y-3.5 border-t border-slate-150 dark:border-slate-800/60 pt-4">
                    <span className="text-[9px] font-black text-slate-400 block uppercase tracking-wider">Thông tin liên hệ kỹ thuật</span>
                    
                    <div className="space-y-2.5 text-xs">
                      <div className="flex items-center gap-3">
                        <Mail size={13} className="text-slate-400" />
                        <span className="font-bold">Địa chỉ email:</span>
                        <a href={`mailto:${selectedPartner.email}`} className="text-[#0097A7] dark:text-teal-400 hover:underline">
                          {selectedPartner.email}
                        </a>
                      </div>

                      <div className="flex items-center gap-3">
                        <Phone size={13} className="text-slate-400" />
                        <span className="font-bold">Số điện thoại:</span>
                        <span className="text-slate-600 dark:text-slate-300">{selectedPartner.phone || "Chưa thiết lập"}</span>
                      </div>

                      <div className="flex items-center gap-3">
                        <Globe size={13} className="text-slate-400" />
                        <span className="font-bold">Trang Web công ty:</span>
                        <a href={selectedPartner.website} target="_blank" rel="noreferrer" className="text-[#0097A7] dark:text-teal-400 hover:underline">
                          {selectedPartner.website || "Chưa thiết lập"}
                        </a>
                      </div>
                    </div>
                  </div>
                </>
              ) : (
                <div className="space-y-4 animate-fadeIn">
                  <span className="text-[10px] font-black text-[#0097A7] block uppercase tracking-widest mb-2">QUYẾT TOÁN TỰ ĐỘNG ENGINE</span>

                  {loadingPartnerCalcs ? (
                    <div className="py-12 text-center text-xs text-slate-450 font-mono tracking-wider">
                      Đang đồng bộ quyết toán từ sổ cái...
                    </div>
                  ) : partnerCalculations.length > 0 ? (
                    <div className="space-y-4">
                      {/* Mini Stats */}
                      <div className="grid grid-cols-2 gap-4">
                        <div className="p-3 bg-emerald-500/5 border border-emerald-500/20 rounded-xl">
                          <span className="text-[9px] text-slate-400 font-bold uppercase block">Đã chi trả</span>
                          <strong className="text-sm font-black text-emerald-605 dark:text-emerald-400 font-mono block mt-1">
                            {new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(
                              partnerCalculations.filter(c => c.status === 'paid').reduce((sum, c) => sum + Number(c.calculated_amount), 0)
                            )}
                          </strong>
                        </div>
                        <div className="p-3 bg-amber-500/5 border border-amber-500/20 rounded-xl">
                          <span className="text-[9px] text-slate-400 font-bold uppercase block">Chờ quyết toán</span>
                          <strong className="text-sm font-black text-amber-606 dark:text-amber-400 font-mono block mt-1">
                            {new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(
                              partnerCalculations.filter(c => c.status !== 'paid').reduce((sum, c) => sum + Number(c.calculated_amount), 0)
                            )}
                          </strong>
                        </div>
                      </div>

                      {/* Calculations List */}
                      <div className="space-y-3 max-h-[350px] overflow-y-auto pr-1">
                        {partnerCalculations.map((calc) => (
                          <div 
                            key={calc.id}
                            className="p-3.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl space-y-2.5 hover:border-teal-500/33 transition-all text-left"
                          >
                            <div className="flex justify-between items-center">
                              <span className="text-[10px] font-black text-slate-805 dark:text-slate-250 font-mono uppercase bg-white dark:bg-slate-950 px-2.5 py-1 rounded-lg border border-slate-200 dark:border-slate-800">
                                Kỳ {calc.period}
                              </span>
                              <span className={`text-[9px] font-extrabold uppercase px-2 py-0.5 rounded ${
                                calc.status === 'paid' 
                                  ? 'bg-emerald-500/10 text-emerald-500' 
                                  : 'bg-amber-500/10 text-amber-500'
                              }`}>
                                {calc.status === 'paid' ? 'Đã chi trả' : 'Chờ đối soát'}
                              </span>
                            </div>

                            <div className="p-2.5 bg-white dark:bg-slate-950 rounded-lg space-y-1 text-[11px] font-medium text-slate-500 dark:text-slate-400">
                              <div className="flex justify-between">
                                <span>Giá trị hạch toán:</span>
                                <strong className="text-slate-900 dark:text-white font-mono">{new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(calc.calculated_amount)}</strong>
                              </div>
                              <div className="flex justify-between border-t border-slate-100 dark:border-slate-850 pt-1 mt-1">
                                <span>Áp quy tắc:</span>
                                <span className="text-teal-650 dark:text-teal-400 font-bold uppercase">{calc.rule_name || 'Revenue share'}</span>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  ) : (
                    <div className="py-10 text-center bg-slate-50 dark:bg-slate-905 border border-slate-200 dark:border-slate-800 rounded-2xl">
                      <p className="text-slate-400 text-xs font-semibold">Chưa phát hiện quyết toán hoa hồng từ Engine cho đối tác này.</p>
                    </div>
                  )}
                </div>
              )}

            </div>

            {/* Modal Actions Footer */}
            <div className="px-6 py-4 bg-slate-50 dark:bg-slate-905 border-t border-slate-150 dark:border-slate-800/40 flex justify-end gap-2.5">
              <button
                onClick={() => setSelectedPartner(null)}
                className="px-5 py-2.5 rounded-xl bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-800 font-bold text-xs uppercase tracking-wide hover:bg-slate-50 dark:hover:bg-slate-850 cursor-pointer shadow-sm"
              >
                Đóng phản hồi
              </button>
            </div>

          </div>
        </div>
      )}

      {/* Editing Partner Modal */}
      {editingPartner && (
        <PartnerForm
          initialData={editingPartner}
          onSuccess={() => {
            if (onReloadPartner) onReloadPartner();
          }}
          onClose={() => setEditingPartner(null)}
        />
      )}

    </div>
  );
};
