import React, { useState } from 'react';
import { useOutletContext } from 'react-router-dom';
import { FolderGit2, Calendar, Target, Plus, Check, HeartHandshake, Search, Eye, X, ChevronRight } from 'lucide-react';
import { JointProject, Partner } from './types';

interface OutletContextType {
  partners: Partner[];
  projects: JointProject[];
  onAddProject: (prj: Omit<JointProject, 'id'>) => void;
  onDeleteProject: (id: string) => void;
}

export const Projects: React.FC = () => {
  const { partners, projects, onAddProject, onDeleteProject } = useOutletContext<OutletContextType>();

  // Interactive filters
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<'Tất cả' | 'Đang chạy' | 'Kế hoạch' | 'Hoàn thành'>('Tất cả');

  // New Project modal triggers
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [detailedProject, setDetailedProject] = useState<JointProject | null>(null);

  // New Project Inputs
  const [newProjName, setNewProjName] = useState('');
  const [newProjDesc, setNewProjDesc] = useState('');
  const [selectedPartnerName, setSelectedPartnerName] = useState(partners[0]?.name || 'Swiss Capital Group');
  const [newTimeline, setNewTimeline] = useState('Q4 2026');
  const [newProgress, setNewProgress] = useState(10);
  const [newStatus, setNewStatus] = useState<JointProject['status']>('Đang chạy');

  const filteredProjects = projects.filter(p => {
    const matchesSearch = p.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          p.partnerName.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'Tất cả' || p.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newProjName.trim()) return;

    onAddProject({
      name: newProjName.trim(),
      description: newProjDesc.trim() || "Dự án liên kết rà soát rủi ro pháp trị và đầu tư thụ động.",
      partnerName: selectedPartnerName,
      timeline: newTimeline,
      progress: newProgress,
      status: newStatus
    });

    // Reset inputs & close
    setNewProjName('');
    setNewProjDesc('');
    setNewProgress(10);
    setIsAddOpen(false);
  };

  const statusColors = (status: JointProject['status']) => {
    switch (status) {
      case 'Đang chạy':
        return 'bg-teal-50 dark:bg-teal-950/40 text-[#0097A7] dark:text-teal-400 border border-[#0097A7]/10';
      case 'Kế hoạch':
        return 'bg-amber-50 dark:bg-amber-950/40 text-amber-600 dark:text-amber-400 border border-amber-100/30';
      case 'Hoàn thành':
        return 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-450 border border-emerald-100/30';
    }
  };

  return (
    <div id="joint-projects-pane" className="space-y-6 animate-fadeIn">
      
      {/* Search & filtering row */}
      <div className="flex flex-col md:flex-row gap-4 items-center justify-between bg-white dark:bg-slate-910 p-5 rounded-3xl border border-slate-200/60 dark:border-slate-800/65 shadow-sm">
        <div className="relative w-full md:max-w-md">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" size={15} />
          <input
            type="text"
            placeholder="Tìm theo tên dự án hoặc đối tác bảo mật..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 bg-slate-50 dark:bg-slate-900 border border-slate-150 dark:border-slate-800 text-xs rounded-xl focus:outline-none focus:border-[#0097A7] dark:focus:border-teal-500 text-slate-900 dark:text-white"
          />
        </div>

        <div className="flex flex-wrap items-center gap-1.5 w-full md:w-auto">
          {['Tất cả', 'Đang chạy', 'Kế hoạch', 'Hoàn thành'].map((filter) => (
            <button
              key={filter}
              onClick={() => setStatusFilter(filter as any)}
              className={`px-4 py-2 rounded-xl text-[11px] font-black uppercase tracking-wider transition-all cursor-pointer ${
                statusFilter === filter
                  ? 'bg-slate-900 text-white dark:bg-slate-900'
                  : 'text-slate-450 hover:bg-slate-50 dark:hover:bg-slate-900'
              }`}
            >
              {filter}
            </button>
          ))}

          <button
            onClick={() => setIsAddOpen(true)}
            className="ml-auto px-4 py-2 bg-[#0097A7] hover:bg-[#0097A7]/90 text-white font-black text-[11px] uppercase tracking-wider rounded-xl flex items-center gap-1.5 shadow-md cursor-pointer transition-colors"
          >
            <Plus size={13} />
            Đăng ký dự án
          </button>
        </div>
      </div>

      {/* Main Table view of Joint Projects */}
      <div className="bg-white dark:bg-slate-910 border border-slate-200/60 dark:border-slate-850 rounded-3xl overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="bg-slate-50/50 dark:bg-slate-900/40 border-b border-slate-200/40 dark:border-slate-800/50 text-[10px] font-black text-slate-450 dark:text-slate-500 uppercase tracking-widest">
                <th className="py-4.5 px-6">TÊN DỰ ÁN & MÔ TẢ PHÂN KỲ</th>
                <th className="py-4.5 px-6">ĐỐI TÁC CHỦ QUẢN</th>
                <th className="py-4.5 px-6">THỜI HẠN / QUÝ</th>
                <th className="py-4.5 px-6">TIẾN ĐỘ THỰC TẾ</th>
                <th className="py-4.5 px-6 text-center">TRẠNG THÁI</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/40">
              {filteredProjects.length > 0 ? (
                filteredProjects.map((prj) => (
                  <tr 
                    key={prj.id}
                    onClick={() => setDetailedProject(prj)}
                    className="hover:bg-slate-50/40 dark:hover:bg-slate-900/10 cursor-pointer transition-colors"
                  >
                    <td className="py-5 px-6 space-y-1">
                      <p className="font-extrabold text-slate-900 dark:text-white uppercase tracking-tight text-xs hover:text-[#0097A7] transition-all">
                        {prj.name}
                      </p>
                      <p className="text-[11px] text-slate-450 dark:text-slate-500 leading-normal max-w-sm font-medium">
                        {prj.description}
                      </p>
                    </td>

                    <td className="py-5 px-6">
                      <div className="flex items-center gap-2">
                        <HeartHandshake size={13} className="text-[#0097A7] shrink-0" />
                        <span className="font-bold text-slate-850 dark:text-slate-250 uppercase tracking-tight text-[11px]">
                          {prj.partnerName}
                        </span>
                      </div>
                    </td>

                    <td className="py-5 px-6 font-mono text-[11px] text-slate-500 dark:text-slate-400 font-bold">
                      {prj.timeline}
                    </td>

                    <td className="py-5 px-6">
                      <div className="space-y-1.5 max-w-[120px]">
                        <div className="flex items-center justify-between text-[10px] font-extrabold text-slate-800 dark:text-slate-100">
                          <span>{prj.progress}%</span>
                        </div>
                        <div className="w-full bg-slate-100 dark:bg-slate-800 h-1 rounded-full overflow-hidden">
                          <div 
                            className="bg-[#0097A7] h-full transition-all duration-300" 
                            style={{ width: `${prj.progress}%` }} 
                          />
                        </div>
                      </div>
                    </td>

                    <td className="py-5 px-6 text-center">
                      <span className={`px-2.5 py-1 text-[8px] font-black uppercase tracking-wider rounded ${statusColors(prj.status)}`}>
                        {prj.status}
                      </span>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={5} className="py-12 text-center text-slate-400 font-bold">
                    Không tìm thấy hạng mục dự án nào.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* DETAILED PROJECT MODAL VIEW */}
      {detailedProject && (
        <div className="fixed inset-0 z-50 bg-slate-950/40 backdrop-blur-md flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white dark:bg-slate-915 border border-slate-200 dark:border-slate-800 rounded-3xl w-full max-w-lg overflow-hidden shadow-2xl relative animate-scaleUp text-slate-850 dark:text-slate-100 max-h-[90vh] overflow-y-auto">
            
            <div className="p-6 bg-slate-50 dark:bg-slate-905 border-b border-slate-200/50 dark:border-slate-800/40 flex justify-between items-center">
              <div className="flex gap-3 items-center">
                <FolderGit2 className="text-[#0097A7]" size={20} />
                <h3 className="text-md font-black text-slate-900 dark:text-white uppercase tracking-tight">Chi tiết dự án đồng phát triển</h3>
              </div>
              <button 
                onClick={() => setDetailedProject(null)}
                className="p-1 px-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded text-slate-400"
              >
                ✕
              </button>
            </div>

            <div className="p-6 space-y-5 text-xs">
              <div className="space-y-1">
                <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest block">Tên sáng kiến</span>
                <p className="text-sm font-black text-slate-900 dark:text-white bg-slate-50 dark:bg-slate-900 p-3.5 rounded-xl border border-slate-200/50">
                  {detailedProject.name}
                </p>
              </div>

              <div className="space-y-1">
                <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest block">Tính chất rà soát & mô tả chi tiết</span>
                <p className="text-xs text-slate-600 dark:text-slate-350 leading-relaxed bg-slate-50/50 p-4 border border-slate-100 dark:border-slate-800/50 rounded-xl">
                  {detailedProject.description}
                </p>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="p-3 bg-slate-50 dark:bg-slate-900 rounded-xl space-y-1">
                  <span className="text-[9px] text-slate-400 block font-bold uppercase">Đối tác liên quan</span>
                  <span className="font-extrabold text-slate-800 dark:text-white text-xs">{detailedProject.partnerName}</span>
                </div>
                <div className="p-3 bg-slate-50 dark:bg-slate-900 rounded-xl space-y-1">
                  <span className="text-[9px] text-slate-400 block font-bold uppercase">Thời hạn kiểm thử</span>
                  <span className="font-extrabold text-slate-800 dark:text-white text-xs">{detailedProject.timeline}</span>
                </div>
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between text-[10px] text-slate-400 font-bold uppercase">
                  <span>Tiến tiến độ dự kiến</span>
                  <span>{detailedProject.progress}%</span>
                </div>
                <div className="w-full bg-slate-100 dark:bg-slate-800 h-2 rounded-full overflow-hidden">
                  <div className="bg-[#0097A7] h-full" style={{ width: `${detailedProject.progress}%` }} />
                </div>
              </div>
            </div>

            <div className="px-6 py-4 bg-slate-50 dark:bg-slate-905 border-t border-slate-100 dark:border-slate-800 flex justify-between gap-3">
              <button
                onClick={() => {
                  if (confirm(`Bạn có chắc muốn xóa dự án ${detailedProject.name}?`)) {
                    onDeleteProject(detailedProject.id);
                    setDetailedProject(null);
                  }
                }}
                className="px-4 py-2.5 bg-rose-500/10 text-rose-500 border border-rose-500/20 rounded-xl font-bold text-xs uppercase hover:bg-rose-500/20 transition-all cursor-pointer"
              >
                Gỡ dự án này
              </button>

              <button
                onClick={() => setDetailedProject(null)}
                className="px-5 py-2.5 bg-[#0097A7] hover:bg-teal-600 text-white rounded-xl font-black text-xs uppercase cursor-pointer transition-colors"
                style={{ backgroundColor: '#0097A7' }}
              >
                Xác nhận
              </button>
            </div>

          </div>
        </div>
      )}

      {/* REGISTER NEW JOINT PROJECT MODAL */}
      {isAddOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/40 backdrop-blur-md flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white dark:bg-slate-915 border border-slate-200 dark:border-slate-800 rounded-3xl w-full max-w-lg overflow-hidden shadow-2xl relative animate-scaleUp text-slate-850 dark:text-slate-100 max-h-[90vh] overflow-y-auto">
            
            <div className="p-6 bg-slate-50 dark:bg-slate-905 border-b border-slate-200/50 dark:border-slate-800/40 flex justify-between items-center">
              <span className="text-md font-black text-slate-900 dark:text-white uppercase tracking-wider block">Thiết lập sáng kiến mới</span>
              <button 
                onClick={() => setIsAddOpen(false)}
                className="p-1 px-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded text-slate-400 cursor-pointer"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleCreate} className="p-6 space-y-4 text-xs">
              
              <div className="space-y-1.5">
                <label className="font-black text-slate-700 dark:text-slate-300 block uppercase tracking-wider">Tên dự án *</label>
                <input
                  type="text"
                  required
                  value={newProjName}
                  onChange={(e) => setNewProjName(e.target.value)}
                  placeholder="Hạ tầng API bảo mật, Kiểm toán ESG..."
                  className="w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-900 border border-slate-150 rounded-xl focus:outline-none focus:border-[#0097A7]"
                />
              </div>

              <div className="space-y-1.5">
                <label className="font-black text-slate-700 dark:text-slate-300 block uppercase tracking-wider">Mô tả công việc</label>
                <textarea
                  value={newProjDesc}
                  onChange={(e) => setNewProjDesc(e.target.value)}
                  placeholder="Sơ lược về mục tiêu, giải pháp kỹ thuật, ranh giới pháp lý liên kết..."
                  rows={2}
                  className="w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-900 border border-slate-150 rounded-xl focus:outline-none focus:border-[#0097A7]"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="font-black text-slate-700 dark:text-slate-300 block uppercase tracking-wider">Đối tác chính</label>
                  <select
                    value={selectedPartnerName}
                    onChange={(e) => setSelectedPartnerName(e.target.value)}
                    className="w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-900 border border-slate-150 rounded-xl"
                  >
                    {partners.map(p => (
                      <option key={p.id} value={p.name}>{p.name}</option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label className="font-black text-slate-700 dark:text-slate-300 block uppercase tracking-wider">Thời hạn kiểm soát</label>
                  <input
                    type="text"
                    value={newTimeline}
                    onChange={(e) => setNewTimeline(e.target.value)}
                    className="w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-900 border border-slate-150 rounded-xl"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="font-black text-slate-700 dark:text-slate-300 block uppercase tracking-wider">Trạng thái ban đầu</label>
                  <select
                    value={newStatus}
                    onChange={(e) => setNewStatus(e.target.value as any)}
                    className="w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-900 border border-slate-150 rounded-xl"
                  >
                    <option value="Đang chạy">Đang chạy</option>
                    <option value="Kế hoạch">Kế hoạch</option>
                    <option value="Hoàn thành">Hoàn thành</option>
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label className="font-black text-slate-700 dark:text-slate-300 block uppercase tracking-wider">Tiến trình khởi tạo ({newProgress}%)</label>
                  <input
                    type="range"
                    min="0"
                    max="100"
                    value={newProgress}
                    onChange={(e) => setNewProgress(Number(e.target.value))}
                    className="w-full h-1 bg-slate-200 accent-[#0097A7] cursor-pointer mt-3"
                  />
                </div>
              </div>

              <div className="pt-4 border-t border-slate-100 dark:border-slate-800 flex justify-end gap-3.5">
                <button
                  type="button"
                  onClick={() => setIsAddOpen(false)}
                  className="px-5 py-2.5 border border-slate-200 rounded-xl hover:bg-slate-50"
                >
                  Giải tán
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 bg-[#0097A7] text-white rounded-xl font-bold uppercase"
                >
                  Khởi chạy dự án
                </button>
              </div>

            </form>

          </div>
        </div>
      )}

    </div>
  );
};
