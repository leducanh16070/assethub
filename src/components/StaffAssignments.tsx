import React, { useState, useEffect } from 'react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { StickyBar } from './StickyBar';
import { checkBackendHealth } from '../services/healthService';
import { 
  Users, 
  Briefcase, 
  Plus, 
  UserMinus, 
  UserCheck, 
  AlertCircle,
  History,
  Shield,
  Layers,
  FileText,
  Clock,
  ShieldAlert,
  ArrowRightLeft,
  Building,
  Edit2,
  X
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { AddStaffModal } from './AddStaffModal';
import { ExportButton } from './common/ExportButton';
import { EditRoleModal } from './EditRoleModal';
import { HandoverModal } from './HandoverModal';
import { ProjectDetailModal } from './ProjectDetailModal';
import { CreateProjectModal } from './CreateProjectModal';

interface StaffUser {
  id: string;
  name: string;
  email: string;
  role: 'admin' | 'hr' | 'project_manager' | 'analyst' | 'viewer';
}

interface Project {
  id: string;
  code: string;
  name: string;
  description: string;
  status: 'active' | 'archived';
  createdAt: string;
  handoverToTeam?: string | null;
  handoverToPartnerId?: string | null;
  handoverNote?: string | null;
  handoverAt?: string | null;
  handoverBy?: string | null;
}

interface Assignment {
  userId: string;
  projectId: string;
  roleInProject: 'manager' | 'analyst' | 'supporter';
  assignedAt: string;
  userName: string;
  userEmail: string;
  projectName: string;
}

interface AssignmentHistory {
  id: string;
  projectId: string;
  projectName: string;
  staffId: string | null;
  staffName: string | null;
  staffEmail: string | null;
  partnerId: string | null;
  action: 'ADD' | 'REMOVE' | 'UPDATE_ROLE' | 'HANDOVER';
  previousRole?: 'manager' | 'analyst' | 'supporter' | string | null;
  newRole?: 'manager' | 'analyst' | 'supporter' | string | null;
  reason: string;
  changedBy: string;
  changedByName: string;
  changedAt: string;
}

export const StaffAssignments: React.FC = () => {
  const { user, logAction } = useAuth();
  
  // Tabs
  const [activeTab, setActiveTab] = useState<'assignments' | 'projects' | 'history'>('assignments');
  
  // Data State
  const [users, setUsers] = useState<StaffUser[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);
  const [assignments, setAssignments] = useState<Assignment[]>([]);
  const [partners, setPartners] = useState<any[]>([]);
  const [history, setHistory] = useState<AssignmentHistory[]>([]);
  
  const [loading, setLoading] = useState(true);
  const [isOfflineMode, setIsOfflineMode] = useState(false);

  // Modals Visibility
  const [showAddModal, setShowAddModal] = useState(false);
  const [showCreateProjectModal, setShowCreateProjectModal] = useState(false);
  const [editingAssignment, setEditingAssignment] = useState<Assignment | null>(null);
  const [handoverProject, setHandoverProject] = useState<Project | null>(null);
  const [showHandoverModal, setShowHandoverModal] = useState(false);

  // Project detail modal
  const [selectedDetailProject, setSelectedDetailProject] = useState<Project | null>(null);
  const [showDetailModal, setShowDetailModal] = useState(false);

  const handleCreateProject = async (projectData: {
    code: string;
    name: string;
    description: string;
    staffAssignments: Array<{ staffId: string; roleInProject: 'manager' | 'analyst' | 'supporter' }>;
  }) => {
    await api.post('/projects', projectData);
    await loadData();
  };

  // Sync viewed project details when state changes
  useEffect(() => {
    if (selectedDetailProject) {
      const refreshed = projects.find(p => p.id === selectedDetailProject.id);
      if (refreshed) {
        setSelectedDetailProject(refreshed);
      }
    }
  }, [projects]);

  // Custom Removal Modal
  const [removingAssignment, setRemovingAssignment] = useState<Assignment | null>(null);
  const [removeReason, setRemoveReason] = useState('');
  const [removeError, setRemoveError] = useState<string | null>(null);

  const loadData = async () => {
    setLoading(true);
    try {
      const isHealthy = await checkBackendHealth();
      if (!isHealthy) {
        setIsOfflineMode(true);
        setUsers([
          { id: 'usr-admin', name: 'Lê Hoài Nam', email: 'nam.le@assethub.com', role: 'admin' },
          { id: 'usr-pm', name: 'Nguyễn Minh Hoàng', email: 'hoang.nguyen@assethub.com', role: 'project_manager' },
          { id: 'usr-analyst', name: 'Phạm Gia Bảo', email: 'bao.pham@assethub.com', role: 'analyst' }
        ]);
        setProjects([
          { id: 'project-v-capital', code: 'PRJ-VCAP', name: 'Quỹ Đầu tư V-Capital', description: 'Đầu tư phát triển bất động sản và cổ phiếu tăng trưởng', status: 'active', createdAt: new Date().toISOString() }
        ]);
        setAssignments([
          { userId: 'usr-pm', projectId: 'project-v-capital', roleInProject: 'manager', assignedAt: new Date().toISOString(), userName: 'Nguyễn Minh Hoàng', userEmail: 'hoang.nguyen@assethub.com', projectName: 'Quỹ Đầu tư V-Capital' }
        ]);
        setLoading(false);
        return;
      }

      const savedUser = localStorage.getItem('auth_user');
      const uId = savedUser ? JSON.parse(savedUser).id : 'usr-admin';

      const [usersRes, projectsRes, assignmentsRes, partnersRes, historyRes] = await Promise.all([
        api.get('/users/list'),
        api.get(`/projects?requesterId=${uId}`),
        api.get(`/project-assignments?requesterId=${uId}`),
        api.get('/partners'),
        api.get('/project-assignments/history')
      ]);

      setUsers(usersRes.data);
      setProjects(projectsRes.data);
      setAssignments(assignmentsRes.data);
      setPartners(partnersRes.data || []);
      setHistory(historyRes.data || []);
      setIsOfflineMode(false);
    } catch (err) {
      console.error('Failed to sync administrative assets assignments lists', err);
      setIsOfflineMode(true);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
    if (user) {
      logAction('VIEW_STAFF_ASSIGNMENTS', 'ASSIGNMENT', undefined, 'Xem chi tiết bảng phân công nhân sự vào dự án và vết bàn giao sáng kiến.');
    }
  }, []);

  // 1. ADD ASSIGNMENT (via modal)
  const handleAssignStaff = async (userId: string, projectId: string, roleInProject: 'manager' | 'analyst' | 'supporter', reason: string) => {
    const savedUser = localStorage.getItem('auth_user');
    const uId = savedUser ? JSON.parse(savedUser).id : 'usr-admin';

    await api.post('/project-assignments', {
      requesterId: uId,
      userId,
      projectId,
      roleInProject,
      reason
    });

    await loadData();
  };

  // 2. EDIT ROLE (via modal)
  const handleUpdateStaffRole = async (userId: string, projectId: string, newRole: 'manager' | 'analyst' | 'supporter', reason: string) => {
    const savedUser = localStorage.getItem('auth_user');
    const uId = savedUser ? JSON.parse(savedUser).id : 'usr-admin';

    await api.put(`/project-assignments/${userId}/${projectId}`, {
      requesterId: uId,
      roleInProject: newRole,
      reason
    });

    await loadData();
  };

  // 3. REMOVE ASSIGNMENT (via custom reasons modal)
  const handleInitiateRemove = (as: Assignment) => {
    setRemovingAssignment(as);
    setRemoveReason('');
    setRemoveError(null);
  };

  const handleConfirmRemove = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!removingAssignment) return;
    if (!removeReason.trim()) {
      setRemoveError('Vui lòng cung cấp lý do gỡ phân nhiệm.');
      return;
    }

    try {
      const savedUser = localStorage.getItem('auth_user');
      const uId = savedUser ? JSON.parse(savedUser).id : 'usr-admin';

      await api.delete(`/project-assignments/${removingAssignment.userId}/${removingAssignment.projectId}?requesterId=${uId}&reason=${encodeURIComponent(removeReason.trim())}`);
      
      setRemovingAssignment(null);
      await loadData();
    } catch (err: any) {
      setRemoveError(err.response?.data?.error || 'Không thể huỷ bỏ phân nhiệm dự án này.');
    }
  };

  // 4. PROJECT HANDOVER (via modal)
  const handleProjectHandover = async (projectId: string, payload: { handoverToTeam: string | null, handoverToPartnerId: string | null, handoverNote: string }) => {
    const savedUser = localStorage.getItem('auth_user');
    const uId = savedUser ? JSON.parse(savedUser).id : 'usr-admin';
    
    await api.post(`/projects/${projectId}/handover`, {
      requesterId: uId,
      ...payload
    });

    await loadData();
  };

  // 5. REMOVE STAFF FOR DETAIL MODAL (direct api call)
  const handleRemoveStaffDirectly = async (userId: string, projectId: string, reason: string) => {
    const savedUser = localStorage.getItem('auth_user');
    const uId = savedUser ? JSON.parse(savedUser).id : 'usr-admin';
    await api.delete(`/project-assignments/${userId}/${projectId}?requesterId=${uId}&reason=${encodeURIComponent(reason)}`);
    await loadData();
  };

  return (
    <div className="space-y-6">
      <StickyBar
        title="ĐIỀU PHỐI DỰ ÁN & PHÂN CÔNG NHÂN SỰ"
        subtitle="Quản lý nhân viên vận hành, điều chuyển chuyên viên phân tích tài chính (Analyst) / Quản lý dự án (Project Manager), và lưu vết lịch sử bàn giao sáng kiến."
        badgeLabel={isOfflineMode ? "CHẾ ĐỘ CỤC BỘ" : `${assignments.length} ĐANG VẬN HÀNH`}
        badgeColor={isOfflineMode ? "amber" : "cyan"}
        actionsSlot={
          <div className="flex gap-2 items-center">
            <ExportButton 
              reportType="staff" 
              filters={{}} 
            />
            <button
              onClick={() => {
                setHandoverProject(null);
                setShowHandoverModal(true);
              }}
              className="flex items-center gap-1.5 border border-amber-500/30 hover:border-amber-500 bg-amber-500/5 text-amber-600 dark:text-amber-400 px-3.5 py-2.5 rounded-xl font-bold text-xs tracking-wider uppercase transition-all cursor-pointer whitespace-nowrap"
            >
              <ArrowRightLeft size={14} />
              Bàn giao Dự án
            </button>
            <button
              onClick={() => setShowAddModal(true)}
              className="flex items-center gap-1.5 bg-[#0097A7] hover:bg-[#00838F] text-white px-4 py-2.5 rounded-xl font-bold text-xs tracking-wider uppercase transition-colors shadow-sm cursor-pointer whitespace-nowrap"
            >
              <Plus size={15} />
              Gán Nhân viên
            </button>
          </div>
        }
      />

      {/* DASHBOARD TABS NAVIGATION */}
      <div className="flex items-center gap-2 border-b border-slate-150 dark:border-slate-850 p-1">
        <button
          onClick={() => setActiveTab('assignments')}
          className={`py-2 px-4 rounded-xl font-bold text-xs uppercase tracking-wider flex items-center gap-2 transition-all cursor-pointer ${
            activeTab === 'assignments'
              ? 'bg-gradient-to-r from-[#0097A7] to-[#00838F] text-white shadow shadow-cyan-900/10'
              : 'text-slate-400 dark:text-slate-500 hover:text-slate-600 dark:hover:text-slate-355 bg-transparent'
          }`}
        >
          <Users size={14} />
          Bảng Phân công hiện tại
        </button>
        <button
          onClick={() => setActiveTab('projects')}
          className={`py-2 px-4 rounded-xl font-bold text-xs uppercase tracking-wider flex items-center gap-2 transition-all cursor-pointer ${
            activeTab === 'projects'
              ? 'bg-gradient-to-r from-[#0097A7] to-[#00838F] text-white shadow shadow-cyan-900/10'
              : 'text-slate-400 dark:text-slate-500 hover:text-slate-600 dark:hover:text-slate-355 bg-transparent'
          }`}
        >
          <Layers size={14} />
          Trạng thái & Bàn giao sáng kiến
        </button>
        <button
          onClick={() => setActiveTab('history')}
          className={`py-2 px-4 rounded-xl font-bold text-xs uppercase tracking-wider flex items-center gap-2 transition-all cursor-pointer ${
            activeTab === 'history'
              ? 'bg-gradient-to-r from-[#0097A7] to-[#00838F] text-white shadow shadow-cyan-900/10'
              : 'text-slate-400 dark:text-slate-500 hover:text-slate-600 dark:hover:text-slate-355 bg-transparent'
          }`}
        >
          <History size={14} />
          Vết lịch sử thay đổi ({history.length})
        </button>
      </div>

      {loading ? (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-850 rounded-3xl p-16 text-center space-y-3">
          <div className="w-8 h-8 border-3 border-[#0097A7] border-t-transparent rounded-full animate-spin mx-auto animate-duration-700" />
          <span className="text-[10px] text-slate-450 dark:text-slate-500 font-mono tracking-widest uppercase">Đang đồng bộ dữ liệu hoạt vụ...</span>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
          
          {/* TAB CONTENT: TAB 1 (CURRENT ACTIVE ASSIGNMENTS) */}
          {activeTab === 'assignments' && (
            <div className="lg:col-span-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-850 rounded-3xl p-6 shadow-sm space-y-4">
              <div className="flex items-center justify-between pb-2 border-b border-slate-150 dark:border-slate-850">
                <h3 className="text-xs font-black text-slate-800 dark:text-slate-100 tracking-wider uppercase font-sans">Danh sách chuyên viên liên đới</h3>
                <span className="text-[9px] font-mono text-emerald-550 bg-emerald-50 dark:bg-emerald-950/20 px-2 py-0.5 rounded font-black uppercase">Hoạt động trực tiếp</span>
              </div>

              {assignments.length === 0 ? (
                <div className="py-16 text-center space-y-3">
                  <Shield size={32} className="mx-auto text-slate-350 dark:text-slate-700 animate-pulse" />
                  <h4 className="text-xs font-bold text-slate-500 uppercase tracking-widest font-mono">Chưa có gán phân nhiệm</h4>
                  <p className="text-[10px] text-slate-400 max-w-sm mx-auto leading-relaxed">Hệ thống chưa ghi nhận nhân sự can thiệp. Hãy nhấn nút Phân công Dự án để trao quyền cho Analyst hoặc Project Manager phụ trách.</p>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="border-b border-slate-100 dark:border-slate-800 text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase font-mono">
                        <th className="pb-3 text-left">Nhân viên</th>
                        <th className="pb-3 text-left">Dự án & phân vùng</th>
                        <th className="pb-3 text-left">Vai trò phụ trách</th>
                        <th className="pb-3 text-left">Ngày bổ nhiệm</th>
                        <th className="pb-3 text-right">Tác vụ</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-slate-850/60 text-xs">
                      {assignments.map((as) => (
                        <tr key={`${as.userId}-${as.projectId}`} className="hover:bg-slate-50/50 dark:hover:bg-slate-850/20 transition-colors">
                          <td className="py-4">
                            <div className="flex items-center gap-2.5">
                              <div className="w-8 h-8 rounded-lg bg-indigo-50 dark:bg-indigo-950/20 text-indigo-600 dark:text-indigo-400 font-sans font-black flex items-center justify-center text-[10px] shrink-0 border border-indigo-100 dark:border-indigo-950/40">
                                {as.userName ? as.userName.split(' ').slice(-1)[0].substring(0, 2).toUpperCase() : 'PM'}
                              </div>
                              <div>
                                <div className="font-bold text-slate-900 dark:text-white">{as.userName || 'Nhân viên'}</div>
                                <div className="text-[10px] font-mono text-slate-400 dark:text-slate-500">{as.userEmail}</div>
                              </div>
                            </div>
                          </td>
                          <td className="py-4 font-bold text-slate-700 dark:text-slate-350 leading-relaxed">
                            {as.projectName}
                          </td>
                          <td className="py-4 font-mono font-bold">
                            <span className={`px-2 py-0.5 rounded text-[9px] uppercase tracking-wide ${
                              as.roleInProject === 'manager' 
                                ? 'bg-emerald-50 text-emerald-600 dark:bg-emerald-950/30 dark:text-emerald-400 border border-emerald-500/10' 
                                : 'bg-blue-50 text-blue-600 dark:bg-blue-950/30 dark:text-blue-400 border border-blue-500/10'
                            }`}>
                              {as.roleInProject === 'manager' ? 'PROJECT MANAGER' : 'ANALYST'}
                            </span>
                          </td>
                          <td className="py-4 text-[10px] font-mono text-slate-405">
                            {new Date(as.assignedAt).toLocaleDateString('vi-VN', { year: 'numeric', month: 'short', day: 'numeric' })}
                          </td>
                          <td className="py-4 text-right shrink-0">
                            <div className="flex items-center justify-end gap-1.5">
                              <button
                                onClick={() => setEditingAssignment(as)}
                                className="p-1.5 hover:bg-slate-100 hover:text-slate-900 dark:hover:bg-slate-800 dark:hover:text-white text-slate-400 rounded-lg transition-colors cursor-pointer"
                                title="Thay đổi vai trò / lý do"
                              >
                                <Edit2 size={13} />
                              </button>
                              <button
                                onClick={() => handleInitiateRemove(as)}
                                className="p-1.5 hover:bg-red-50 hover:text-red-650 dark:hover:bg-red-950/30 text-slate-400 dark:text-slate-500 rounded-lg transition-colors cursor-pointer"
                                title="Gỡ phân nhiệm với lý do"
                              >
                                <UserMinus size={13} />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          {/* TAB CONTENT: TAB 2 (PROJECTS HANDOVER) */}
          {activeTab === 'projects' && (
            <div className="lg:col-span-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-850 rounded-3xl p-6 shadow-sm space-y-5">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-2 border-b border-slate-150 dark:border-slate-850">
                <div>
                  <h3 className="text-xs font-black text-slate-800 dark:text-slate-100 tracking-wider uppercase font-sans">Liên kết Bản đồ Sáng kiến</h3>
                  <p className="text-[10px] text-slate-400">Xem và thiết lập điều phối rẽ hướng đối tác cho cấu trúc dự án của gia tộc.</p>
                </div>
                <div className="flex items-center gap-2.5">
                  <span className="text-[9px] font-mono text-amber-550 bg-amber-50 dark:bg-amber-950/20 px-2 py-0.5 rounded font-bold uppercase shrink-0">Bàn giao & Ký văn kiện</span>
                  {(user?.role === 'admin' || user?.role === 'project_manager') && (
                    <button
                      onClick={() => setShowCreateProjectModal(true)}
                      className="px-3 py-1.5 bg-[#0097A7] hover:bg-[#00838F] text-white rounded-xl text-[10px] font-black uppercase tracking-wider transition-colors cursor-pointer flex items-center gap-1"
                    >
                      <Plus size={12} />
                      Sáng lập Dự án
                    </button>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {projects.map(p => {
                  const assignedPMs = assignments.filter(as => as.projectId === p.id);
                  const isHandedOver = p.handoverToTeam || p.handoverToPartnerId;
                  const partnerName = p.handoverToPartnerId 
                    ? (partners.find(pt => pt.id === p.handoverToPartnerId)?.name || 'Đối tác bảo mật')
                    : null;

                  return (
                    <div 
                      key={p.id}
                      className="p-4 border border-slate-200 dark:border-slate-850 rounded-2xl flex flex-col justify-between bg-slate-50/40 dark:bg-slate-950/10 space-y-4"
                    >
                      <div className="space-y-2">
                        <div className="flex items-center justify-between">
                          <span className="text-[9px] font-mono font-bold px-1.5 py-0.5 bg-slate-105 border border-slate-200 dark:bg-slate-850 dark:border-slate-800 text-slate-600 dark:text-slate-400 rounded">
                            {p.code || 'PROJ-CORE'}
                          </span>
                          
                          {isHandedOver ? (
                            <span className="px-1.5 py-0.5 bg-amber-50 border border-amber-205 text-amber-600 dark:bg-amber-950/30 dark:text-amber-400 rounded text-[9px] font-black uppercase font-mono tracking-wide">
                              Đã bàn giao
                            </span>
                          ) : (
                            <span className="px-1.5 py-0.5 bg-emerald-50 border border-emerald-205 text-emerald-600 dark:bg-emerald-950/30 dark:text-emerald-400 rounded text-[9px] font-mono font-bold uppercase tracking-wide">
                              Nội bộ chạy
                            </span>
                          )}
                        </div>

                        <div className="space-y-1">
                          <h4 className="text-xs font-black text-slate-900 dark:text-slate-100">{p.name}</h4>
                          <p className="text-[10px] text-slate-400 dark:text-slate-500 leading-relaxed line-clamp-2">{p.description || 'Chưa cung cấp tôn chỉ mục tiêu mô tả sơ lược.'}</p>
                        </div>
                      </div>

                      {/* Associated Team bubbles */}
                      <div className="pt-3 border-t border-slate-100 dark:border-slate-850 space-y-2">
                        <div className="text-[9px] font-bold text-slate-400 dark:text-slate-500 font-mono uppercase tracking-wider">Đội ngũ gán trực tiếp:</div>
                        <div className="flex flex-wrap items-center gap-1.5 min-h-[22px]">
                          {assignedPMs.length === 0 ? (
                            <span className="text-[10px] text-slate-400 italic font-medium">Chưa có ai gán (hoặc là đã bàn giao)</span>
                          ) : (
                            assignedPMs.map(as => (
                              <span 
                                key={as.userId}
                                className="px-2 py-0.5 bg-indigo-50/50 dark:bg-indigo-950/10 text-indigo-700 dark:text-indigo-350 rounded-lg text-[10px] font-bold flex items-center gap-1"
                              >
                                <span className="w-1 h-1 bg-indigo-500 rounded-full" />
                                {as.userName}
                              </span>
                            ))
                          )}
                        </div>
                      </div>

                      {/* Display Handover state details */}
                      {isHandedOver && (
                        <div className="p-3 bg-amber-500/5 border border-amber-500/10 rounded-xl space-y-1.5">
                          <div className="flex justify-between items-center text-[9px] font-mono font-black text-amber-600 dark:text-amber-400 uppercase">
                            <span>Sáng kiến đã ủy quyền</span>
                            <span>{p.handoverAt ? new Date(p.handoverAt).toLocaleDateString('vi-VN') : ''}</span>
                          </div>
                          <div className="text-[10px] text-slate-700 dark:text-slate-300 font-bold leading-normal">
                            → Chuyển nhượng cho:{' '}
                            <span className="text-slate-900 dark:text-white underline decoration-amber-500/50 font-black">
                              {p.handoverToTeam ? `Team ${p.handoverToTeam}` : `Đối tác ${partnerName}`}
                            </span>
                          </div>
                          {p.handoverNote && (
                            <p className="text-[10px] text-slate-455 dark:text-slate-500 leading-normal italic font-medium">
                              "{p.handoverNote}"
                            </p>
                          )}
                        </div>
                      )}

                      <div className="pt-2 flex gap-2">
                        <button
                          onClick={() => {
                            setSelectedDetailProject(p);
                            setShowDetailModal(true);
                          }}
                          className="flex-1 py-2 bg-[#0097A7]/10 hover:bg-[#0097A7]/20 text-[#0097A7] dark:text-cyan-400 text-[10px] font-bold uppercase rounded-lg tracking-wider cursor-pointer transition-colors text-center block border border-[#0097A7]/20"
                        >
                          Chi tiết & Lịch sử
                        </button>
                        <button
                          onClick={() => {
                            setHandoverProject(p);
                            setShowHandoverModal(true);
                          }}
                          className="flex-1 py-2 bg-slate-100 hover:bg-slate-200 dark:bg-slate-850 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 text-[10px] font-bold uppercase rounded-lg tracking-wider cursor-pointer transition-colors text-center block"
                        >
                          Bàn giao / Uỷ quyền
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* TAB CONTENT: TAB 3 (AUDIT LOGS HISTORIES) */}
          {activeTab === 'history' && (
            <div className="lg:col-span-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-850 rounded-3xl p-6 shadow-sm space-y-4">
              <div className="flex items-center justify-between pb-2 border-b border-slate-150 dark:border-slate-850">
                <div>
                  <h3 className="text-xs font-black text-slate-800 dark:text-slate-100 tracking-wider uppercase font-sans">Nhật ký biến động liên gán</h3>
                  <p className="text-[10px] text-slate-400">Rà soát chứng từ lịch sử gán, thay đổi vai trò hoặc rẽ hướng bàn giao dự án.</p>
                </div>
                <span className="text-[9px] font-mono text-cyan-600 bg-cyan-50 dark:bg-cyan-950/20 px-2 py-0.5 rounded font-black uppercase shrink-0">Kiểm toán tuân thủ (Audit Log)</span>
              </div>

              {history.length === 0 ? (
                <div className="py-16 text-center space-y-3">
                  <Clock size={32} className="mx-auto text-slate-350 dark:text-slate-700" />
                  <h4 className="text-xs font-bold text-slate-500 uppercase tracking-widest font-mono">Chưa phát sinh vết lịch sử</h4>
                  <p className="text-[10px] text-slate-400 max-w-sm mx-auto leading-relaxed">Không tìm thấy biến động phân nhiệm nào trong hệ cơ sở dữ liệu hiện hữu.</p>
                </div>
              ) : (
                <div className="space-y-4 max-h-[600px] overflow-y-auto pr-1">
                  {history.map((h) => {
                    let badgeColor = "bg-slate-100 text-slate-650 dark:bg-slate-800 dark:text-slate-300";
                    let actionText = h.action;

                    if (h.action === 'ADD') {
                      badgeColor = "bg-emerald-50 text-emerald-600 dark:bg-emerald-950/20 dark:text-emerald-400 border border-emerald-500/10";
                      actionText = "+ THÊM MỚI";
                    } else if (h.action === 'REMOVE') {
                      badgeColor = "bg-red-50 text-red-600 dark:bg-red-950/20 dark:text-red-400 border border-red-500/10";
                      actionText = "- GỠ BỎ";
                    } else if (h.action === 'UPDATE_ROLE') {
                      badgeColor = "bg-blue-50 text-blue-600 dark:bg-blue-950/20 dark:text-blue-400 border border-blue-500/10";
                      actionText = "⇅ THAY VAI TRÒ";
                    } else if (h.action === 'HANDOVER') {
                      badgeColor = "bg-amber-50 text-amber-600 dark:bg-amber-950/20 dark:text-amber-400 border border-amber-500/10";
                      actionText = "↱ BÀN GIAO SÁNG KIẾN";
                    }

                    return (
                      <div 
                        key={h.id}
                        className="p-3.5 border border-slate-100 dark:border-slate-850 hover:border-slate-200 dark:hover:border-slate-800 rounded-2xl bg-slate-50/20 dark:bg-slate-950/5 space-y-2.5 transition-all text-[11px]"
                      >
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
                          <div className="flex items-center gap-2">
                            <span className={`px-2 py-0.5 rounded text-[8px] font-black uppercase tracking-wider font-mono ${badgeColor}`}>
                              {actionText}
                            </span>
                            <span className="font-bold text-[#0097A7] dark:text-cyan-400">{h.projectName}</span>
                          </div>
                          
                          <div className="text-[10px] font-mono text-slate-400 dark:text-slate-500 flex items-center gap-1 shrink-0">
                            <Clock size={11} />
                            {new Date(h.changedAt).toLocaleString('vi-VN')}
                          </div>
                        </div>

                        <div className="space-y-1 bg-white dark:bg-slate-950 border border-slate-100 dark:border-slate-850 p-2.5 rounded-xl font-medium text-slate-700 dark:text-slate-350 leading-relaxed">
                          <div>
                            • Người gán tác vụ:{' '}
                            <span className="text-slate-900 dark:text-white font-extrabold">{h.changedByName || 'Quản lý viên'}</span>
                          </div>
                          <div>
                            • Tác động nhân sự:{' '}
                            <span className="text-slate-900 dark:text-white font-bold">{h.staffName || 'Dự án (Đối tác bàn giao)'}</span>{' '}
                            {h.staffEmail && <span className="text-slate-400 dark:text-slate-500 font-mono text-[9px]">({h.staffEmail})</span>}
                          </div>
                          
                          {h.action === 'UPDATE_ROLE' && h.previousRole && h.newRole && (
                            <div className="text-[10px] text-slate-550 flex items-center gap-1.5 font-mono">
                              <span>Sự thay đổi vai trò:</span>
                              <span className="bg-slate-100 dark:bg-slate-800 px-1.5 py-0.5 rounded uppercase font-bold text-slate-650">{h.previousRole}</span>
                              <span>⟶</span>
                              <span className="bg-emerald-50 dark:bg-emerald-950/20 text-emerald-600 px-1.5 py-0.5 rounded uppercase font-bold">{h.newRole}</span>
                            </div>
                          )}

                          <div className="pt-1.5 border-t border-slate-50 dark:border-slate-900 mt-1.5 text-xs">
                            <span className="text-[10px] font-bold text-slate-400 dark:text-slate-500 font-mono uppercase block">Lập luận lý do thay đổi:</span>
                            <p className="text-slate-950 dark:text-stone-100 italic leading-relaxed font-semibold">
                              "{h.reason}"
                            </p>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* RIGHT SIDEBAR: CURRENT ACTIVE SYSTEM USERS LIST OVERVIEW */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-850 rounded-3xl p-6 shadow-sm space-y-4">
            <div className="flex items-center gap-2 pb-3 border-b border-slate-150 dark:border-slate-850">
              <Users size={16} className="text-[#0097A7]" />
              <h3 className="text-xs font-black tracking-wider text-slate-800 dark:text-slate-100 uppercase font-sans">Chuyên viên Vận Hành</h3>
            </div>

            <p className="text-[10px] text-slate-405 leading-relaxed">
              Danh bạ chuyên viên hoạt vụ thuộc Plutus của gia tộc có thể được bổ nhiệm phân tích rà soát tài sản.
            </p>

            <div className="space-y-3.5 max-h-[460px] overflow-y-auto pr-1">
              {users.map(u => (
                <div 
                  key={u.id} 
                  className="p-3 bg-slate-50/50 dark:bg-slate-950/40 border border-slate-200/50 dark:border-slate-850 rounded-2xl flex items-center justify-between transition-colors hover:border-[#0097A7]/20"
                >
                  <div className="flex items-center gap-2.5">
                    <div className={`w-8 h-8 rounded-lg font-black text-[10px] flex items-center justify-center border ${
                      u.role === 'admin' 
                        ? 'bg-red-50 text-red-650 border-red-100 dark:bg-red-950/20 dark:text-red-400' 
                        : u.role === 'project_manager' 
                        ? 'bg-emerald-50 text-emerald-600 border-emerald-100 dark:bg-emerald-950/20 dark:text-emerald-400' 
                        : 'bg-blue-50 text-blue-600 border-blue-100 dark:bg-blue-950/20 dark:text-blue-400'
                    }`}>
                      {u.role ? u.role.substring(0, 2).toUpperCase() : 'PM'}
                    </div>
                    <div>
                      <h4 className="text-xs font-black text-slate-900 dark:text-slate-250">{u.name}</h4>
                      <p className="text-[10px] font-mono text-slate-400 dark:text-slate-500">{u.email}</p>
                    </div>
                  </div>

                  <span className="text-[9px] font-mono font-bold tracking-wider text-slate-450 uppercase">
                    {u.role ? u.role.replace('_', ' ') : 'VIEWER'}
                  </span>
                </div>
              ))}
            </div>
          </div>

        </div>
      )}

      {/* 1. ADD ASSIGNMENT MODAL */}
      <AddStaffModal
        isOpen={showAddModal}
        onClose={() => setShowAddModal(false)}
        users={users}
        projects={projects}
        onAssign={handleAssignStaff}
      />

      {/* 2. EDIT ROLE MODAL */}
      <EditRoleModal
        isOpen={!!editingAssignment}
        onClose={() => setEditingAssignment(null)}
        assignment={editingAssignment}
        onUpdateRole={handleUpdateStaffRole}
      />

      {/* 3. PROJECT HANDOVER MODAL */}
      <HandoverModal
        isOpen={showHandoverModal}
        onClose={() => {
          setShowHandoverModal(false);
          setHandoverProject(null);
        }}
        projects={projects}
        partners={partners}
        selectedProject={handoverProject}
        onHandover={handleProjectHandover}
      />

      {/* 3.5. PROJECT DETAILED INSIGHTS & HISTORIES MODAL */}
      {selectedDetailProject && (
        <ProjectDetailModal
          isOpen={showDetailModal}
          onClose={() => {
            setShowDetailModal(false);
            setSelectedDetailProject(null);
          }}
          project={selectedDetailProject}
          users={users}
          partners={partners}
          assignments={assignments}
          histories={history}
          onAssignStaff={handleAssignStaff}
          onUpdateRole={handleUpdateStaffRole}
          onRemoveStaff={handleRemoveStaffDirectly}
          onHandover={handleProjectHandover}
        />
      )}

      {/* 3.6. DYNAMIC PROJECT CREATION MODAL WITH INITIAL HANDOVER */}
      <CreateProjectModal
        isOpen={showCreateProjectModal}
        onClose={() => setShowCreateProjectModal(false)}
        users={users}
        onCreate={handleCreateProject}
      />

      {/* 4. CUSTOM DELETION REASON MANDATORY MODAL */}
      <AnimatePresence>
        {removingAssignment && (
          <div id="delete-reason-overlay" className="fixed inset-0 bg-slate-950/60 flex items-center justify-center z-50 p-4 backdrop-blur-sm">
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl w-full max-w-sm p-6 space-y-5 relative shadow-2xl text-slate-850 dark:text-slate-100"
            >
              <button 
                onClick={() => setRemovingAssignment(null)}
                className="absolute right-4 top-4 p-1.5 hover:bg-slate-50 dark:hover:bg-slate-800 rounded-full text-slate-400 dark:text-slate-500 cursor-pointer transition-colors"
              >
                <X size={15} />
              </button>

              <div className="space-y-1.5">
                <div className="w-10 h-10 rounded-xl bg-red-50 dark:bg-red-950/20 flex items-center justify-center text-red-650">
                  <UserMinus size={18} />
                </div>
                <h3 className="text-sm font-black text-slate-900 dark:text-white font-sans uppercase tracking-tight text-red-650">Gỡ bỏ phân bổ dự án</h3>
                <p className="text-[11px] text-slate-405 leading-relaxed">
                  Ngưng phân nhiệm tài chính cho <span className="font-bold text-slate-900 dark:text-white">{removingAssignment.userName}</span> khỏi phân vùng dự án <span className="font-bold text-[#0097A7]">{removingAssignment.projectName}</span>.
                </p>
              </div>

              {removeError && (
                <div className="p-3 bg-red-500/10 text-red-650 dark:text-red-400 rounded-xl text-[11px] flex items-center gap-2 border border-red-500/10">
                  <AlertCircle size={14} className="shrink-0" />
                  <span>{removeError}</span>
                </div>
              )}

              <form onSubmit={handleConfirmRemove} className="space-y-4 text-xs">
                {/* Deletion Reason Input */}
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-slate-400 dark:text-slate-500 font-mono uppercase tracking-wider block">Lý do chấm dứt nhiệm vụ (Bắt buộc) *</label>
                  <textarea
                    value={removeReason}
                    onChange={(e) => setRemoveReason(e.target.value)}
                    placeholder="Ví dụ: Hoàn tất thời khoá rà soát, Điều chuyển dự toán hoặc năng lực tối ưu..."
                    rows={2.5}
                    className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl px-3.5 py-2.5 text-xs text-slate-900 dark:text-white outline-none focus:border-red-500/50 transition-all font-medium leading-normal"
                    required
                  />
                  
                  {/* Suggestion tags */}
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {['Xoay tua định kỳ', 'Hoàn tất nhiệm vụ', 'Vấn đề năng lực chuyên môn', 'Lý do sức khỏe cá nhân'].map((suggestion) => (
                      <button
                        key={suggestion}
                        type="button"
                        onClick={() => setRemoveReason(suggestion)}
                        className="px-2 py-1 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-755 text-slate-600 dark:text-slate-350 rounded-lg text-[9px] font-bold cursor-pointer transition-colors"
                      >
                        {suggestion}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="p-3 bg-slate-50 dark:bg-slate-950 text-slate-500 rounded-2xl text-[10px] leading-relaxed">
                  <strong>Cam kết an ninh:</strong> Nhật ký sẽ lập tức ghi sổ kiểm tra tuân thủ nhằm phục vụ kiểm định nội bộ của cổ đông lớn.
                </div>

                {/* Confirm/Hủy controls */}
                <div className="flex gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => setRemovingAssignment(null)}
                    className="flex-1 py-3 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-755 text-slate-700 dark:text-slate-200 rounded-xl text-xs font-bold transition-all cursor-pointer"
                  >
                    Bỏ qua
                  </button>
                  <button
                    type="submit"
                    className="flex-1 py-3 bg-red-600 hover:bg-red-700 text-white rounded-xl text-xs font-black tracking-wider uppercase transition-all shadow cursor-pointer text-center"
                  >
                    Xác nhận gỡ bỏ
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
};
