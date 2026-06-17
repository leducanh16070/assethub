import React, { useState, useEffect } from 'react';
import { Outlet, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { Users, Plus, List, FolderGit2, BarChart3, Handshake, DollarSign } from 'lucide-react';
import { Partner, JointProject } from './types';
import { initialPartners, initialProjects } from './mockData';
import { useAuth } from '../../context/AuthContext';
import api from '../../services/api';

import { useHybridData } from '../../hooks/useHybridData';

export const PartnersLayout: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { user } = useAuth();

  const [projects, setProjects] = useState<JointProject[]>(initialProjects);

  // Sync state with back-end REST endpoints using useHybridData
  const { 
    data: partners, 
    loading, 
    isOfflineMode, 
    createItem, 
    updateItem, 
    deleteItem, 
    refetch: loadPartnersData 
  } = useHybridData<Partner>('partners', { realtime: true, fallbackData: initialPartners });

  // Operational mutators
  const handleAddPartner = async (newPartner: Omit<Partner, 'id'>) => {
    if (!user) return;
    try {
      await createItem({
        ...newPartner,
        requesterId: user.id
      } as any);
    } catch (err) {
      console.error("Failed adding partner through hybrid system", err);
    }
  };

  const handleDeletePartner = async (id: string) => {
    if (!user) return;
    try {
      await deleteItem(id);
    } catch (err) {
      console.error("Failed deleting partner from hybrid system", err);
    }
  };

  const handleUpdatePartnerStatus = async (id: string, nextStatus: Partner['status']) => {
    if (!user) return;
    try {
      const existing = partners.find(p => p.id === id);
      if (!existing) return;
      await updateItem(id, {
        ...existing,
        status: nextStatus,
        requesterId: user.id
      });
    } catch (err) {
      console.error("Failed updating partner status in hybrid system", err);
    }
  };

  const handleAddProject = (newProj: Omit<JointProject, 'id'>) => {
    const nextId = `PRJ-${String(projects.length + 1).padStart(2, '0')}`;
    const insertProj: JointProject = {
      ...newProj,
      id: nextId
    };
    setProjects(prev => [insertProj, ...prev]);
  };

  const handleDeleteProject = (id: string) => {
    setProjects(prev => prev.filter(prj => prj.id !== id));
  };

  // Tab configurations
  const tabs = [
    { name: 'Tất cả đối tác', path: '/partners/list', icon: List },
    { name: 'Thêm đối tác mới', path: '/partners/add', icon: Plus },
    { name: 'Dự án hợp tác', path: '/partners/projects', icon: FolderGit2 },
    { name: 'Báo cáo hợp tác', path: '/partners/reports', icon: BarChart3 },
    { name: 'Hoa hồng đối tác', path: '/partners/commissions', icon: DollarSign },
  ];

  return (
    <div id="partners-module-root" className="space-y-6 animate-fadeIn pb-12">
      {/* Upper header title card block */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-slate-200/50 dark:border-slate-800/40">
        <div>
          <span className="text-[10px] font-black text-[#0097A7] uppercase tracking-widest block">STRATEGIC NETWORK ENVIRONMENT</span>
          <h1 className="text-3xl font-black text-slate-900 dark:text-white mt-1 uppercase tracking-tight flex items-center gap-3">
            <Handshake className="text-[#0097A7]" size={28} />
            Mạng lưới Đối tác
            {isOfflineMode && (
              <span className="text-xs bg-amber-100 text-amber-800 px-2 py-0.5 rounded font-mono font-bold animate-pulse normal-case tracking-normal">
                Dữ liệu cục bộ
              </span>
            )}
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 max-w-2xl leading-relaxed">
            Hệ sinh thái chiến lược liên kết chiều sâu. Giám sát các hiệp ước liên doanh, kiểm thử tích hợp công nghệ mã hóa và kiểm toán tuân thủ khung pháp lý hoạt động.
          </p>
        </div>

        <div className="flex items-center gap-2">
          {location.pathname !== '/partners/add' && (
            <button
              onClick={() => navigate('/partners/add')}
              className="px-4 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 dark:bg-slate-900 dark:hover:bg-slate-850 text-white font-black text-[11px] uppercase tracking-wider flex items-center gap-2.5 transition-all shadow-md group cursor-pointer"
            >
              <Plus size={14} className="group-hover:rotate-90 transition-transform duration-300" />
              Thêm Đối tác mới
            </button>
          )}
        </div>
      </div>

      {/* Segmented Tab Bar navigation links */}
      <div className="border-b border-slate-200/40 dark:border-slate-800/40">
        <div className="flex flex-wrap items-center gap-1.5">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const isActive = location.pathname === tab.path || (tab.path === '/partners/list' && location.pathname === '/partners');
            
            return (
              <button
                key={tab.path}
                onClick={() => navigate(tab.path)}
                className={`px-5 py-3 rounded-t-xl text-xs font-bold uppercase tracking-wider cursor-pointer border-b-2 transition-all flex items-center gap-2 ${
                  isActive
                    ? 'border-[#0097A7] text-[#0097A7] dark:text-teal-400 bg-slate-100/10 dark:bg-slate-900/10 font-extrabold'
                    : 'border-transparent text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                <Icon size={13} />
                {tab.name}
              </button>
            );
          })}
        </div>
      </div>

      {/* Render sub route content and inject master context */}
      <div className="mt-6">
        {loading ? (
          <div className="py-20 text-center space-y-3">
            <div className="w-8 h-8 border-3 border-[#0097A7] border-t-transparent rounded-full animate-spin mx-auto" />
            <span className="text-xs text-slate-450 font-mono tracking-widest uppercase">Đang đồng bộ mạng lưới đối tác...</span>
          </div>
        ) : (
          <Outlet context={{
            partners,
            projects,
            onAddPartner: handleAddPartner,
            onAddProject: handleAddProject,
            onDeletePartner: handleDeletePartner,
            onDeleteProject: handleDeleteProject,
            onUpdateStatus: handleUpdatePartnerStatus,
            onReloadPartner: loadPartnersData
          }} />
        )}
      </div>
    </div>
  );
};
