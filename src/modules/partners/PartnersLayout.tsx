import React, { useState, useEffect } from 'react';
import { Outlet, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { Users, Plus, List, FolderGit2, BarChart3, Handshake } from 'lucide-react';
import { Partner, JointProject } from './types';
import { initialPartners, initialProjects } from './mockData';

export const PartnersLayout: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();

  // Load from localStorage or initial
  const [partners, setPartners] = useState<Partner[]>(() => {
    try {
      const saved = localStorage.getItem('partners_data');
      return saved ? JSON.parse(saved) : initialPartners;
    } catch {
      return initialPartners;
    }
  });

  const [projects, setProjects] = useState<JointProject[]>(() => {
    try {
      const saved = localStorage.getItem('projects_data');
      return saved ? JSON.parse(saved) : initialProjects;
    } catch {
      return initialProjects;
    }
  });

  // Keep state synchronized
  useEffect(() => {
    localStorage.setItem('partners_data', JSON.stringify(partners));
  }, [partners]);

  useEffect(() => {
    localStorage.setItem('projects_data', JSON.stringify(projects));
  }, [projects]);

  // Operational mutators
  const handleAddPartner = (newPartner: Omit<Partner, 'id'>) => {
    const nextId = `PT-${String(partners.length + 1).padStart(2, '0')}`;
    const insertPartner: Partner = {
      ...newPartner,
      id: nextId
    };
    setPartners(prev => [insertPartner, ...prev]);

    // If there is an associated main project inside the model, additionally register it as a joint project
    if (newPartner.project) {
      const newProj: JointProject = {
        id: `PRJ-${String(projects.length + 1).padStart(2, '0')}`,
        name: newPartner.project,
        description: `Dự án ban đầu được liên kết khi đăng ký đối tác ${newPartner.name}.`,
        partnerName: newPartner.name,
        timeline: "Q3 2026",
        progress: newPartner.progress || 10,
        status: "Đang chạy"
      };
      setProjects(prev => [newProj, ...prev]);
    }
  };

  const handleAddProject = (newProj: Omit<JointProject, 'id'>) => {
    const nextId = `PRJ-${String(projects.length + 1).padStart(2, '0')}`;
    const insertProj: JointProject = {
      ...newProj,
      id: nextId
    };
    setProjects(prev => [insertProj, ...prev]);

    // Also update associated partners if they exist
    setPartners(prev => prev.map(p => {
      if (p.name === newProj.partnerName) {
        return {
          ...p,
          project: newProj.name,
          progress: newProj.progress
        };
      }
      return p;
    }));
  };

  const handleDeletePartner = (id: string) => {
    setPartners(prev => prev.filter(p => p.id !== id));
  };

  const handleDeleteProject = (id: string) => {
    setProjects(prev => prev.filter(prj => prj.id !== id));
  };

  const handleUpdatePartnerStatus = (id: string, nextStatus: Partner['status']) => {
    setPartners(prev => prev.map(p => p.id === id ? { ...p, status: nextStatus } : p));
  };

  // Tab configurations
  const tabs = [
    { name: 'Tất cả đối tác', path: '/partners/list', icon: List },
    { name: 'Thêm đối tác mới', path: '/partners/add', icon: Plus },
    { name: 'Dự án hợp tác', path: '/partners/projects', icon: FolderGit2 },
    { name: 'Báo cáo hợp tác', path: '/partners/reports', icon: BarChart3 },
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
        <Outlet context={{
          partners,
          projects,
          onAddPartner: handleAddPartner,
          onAddProject: handleAddProject,
          onDeletePartner: handleDeletePartner,
          onDeleteProject: handleDeleteProject,
          onUpdateStatus: handleUpdatePartnerStatus
        }} />
      </div>
    </div>
  );
};
