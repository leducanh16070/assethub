import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  X, 
  Users, 
  History, 
  Briefcase, 
  UserPlus, 
  Trash2, 
  Edit3, 
  ArrowRightLeft, 
  Clock, 
  AlignLeft, 
  Building,
  AlertCircle,
  CheckCircle2,
  Lock
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

interface StaffUser {
  id: string;
  name: string;
  email: string;
  role: 'admin' | 'hr' | 'project_manager' | 'analyst' | 'viewer';
}

interface Partner {
  id: string;
  name: string;
  companyName?: string;
  representative?: string;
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
  previousRole?: string | null;
  newRole?: string | null;
  reason: string;
  changedByName: string;
  changedAt: string;
}

interface ProjectDetailModalProps {
  isOpen: boolean;
  onClose: () => void;
  project: Project;
  users: StaffUser[];
  partners: Partner[];
  assignments: Assignment[];
  histories: AssignmentHistory[];
  onAssignStaff: (userId: string, projectId: string, role: 'manager' | 'analyst' | 'supporter', reason: string) => Promise<void>;
  onUpdateRole: (userId: string, projectId: string, newRole: 'manager' | 'analyst' | 'supporter', reason: string) => Promise<void>;
  onRemoveStaff: (userId: string, projectId: string, reason: string) => Promise<void>;
  onHandover: (projectId: string, payload: { handoverToTeam: string | null; handoverToPartnerId: string | null; handoverNote: string }) => Promise<void>;
}

export const ProjectDetailModal: React.FC<ProjectDetailModalProps> = ({
  isOpen,
  onClose,
  project,
  users,
  partners,
  assignments,
  histories,
  onAssignStaff,
  onUpdateRole,
  onRemoveStaff,
  onHandover
}) => {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState<'info' | 'staff' | 'history'>('info');

  // Authorization checks
  const projectActivePMs = assignments.filter(as => as.projectId === project.id && as.roleInProject === 'manager');
  const isProjectPM = projectActivePMs.some(as => as.userId === user?.id);
  const isAuthorized = user?.role === 'admin' || isProjectPM || user?.role === 'project_manager';

  // Form states
  const [showAddStaffForm, setShowAddStaffForm] = useState(false);
  const [addUserId, setAddUserId] = useState('');
  const [addRole, setAddRole] = useState<'manager' | 'analyst' | 'supporter'>('analyst');
  const [addReason, setAddReason] = useState('');

  const [editingStaffId, setEditingStaffId] = useState<string | null>(null);
  const [editRole, setEditRole] = useState<'manager' | 'analyst' | 'supporter'>('analyst');
  const [editReason, setEditReason] = useState('');

  const [removingStaffId, setRemovingStaffId] = useState<string | null>(null);
  const [removeReason, setRemoveReason] = useState('');

  const [showHandoverForm, setShowHandoverForm] = useState(false);
  const [handoverType, setHandoverType] = useState<'team' | 'partner'>('team');
  const [handoverToTeam, setHandoverToTeam] = useState('');
  const [handoverToPartnerId, setHandoverToPartnerId] = useState('');
  const [handoverNote, setHandoverNote] = useState('');

  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  // Filter elements
  const currentAssignments = assignments.filter(as => as.projectId === project.id);
  const projectHistories = histories.filter(h => h.projectId === project.id);

  // Eligible users to be added to this project (not already assigned)
  const assignedUserIds = currentAssignments.map(as => as.userId);
  const eligibleUsers = users.filter(
    u => (u.role === 'project_manager' || u.role === 'analyst') && !assignedUserIds.includes(u.id)
  );

  // Reset messages when swapping tabs
  useEffect(() => {
    setErrorMsg(null);
    setSuccessMsg(null);
    setShowAddStaffForm(false);
    setEditingStaffId(null);
    setRemovingStaffId(null);
    setShowHandoverForm(false);
  }, [activeTab]);

  const handleAssign = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!addUserId) return setErrorMsg('Vui lòng chọn nhân sự.');
    if (!addReason.trim()) return setErrorMsg('Lý do bàn giao bổ nhiệm là bắt buộc.');

    setErrorMsg(null);
    setSuccessMsg(null);
    setLoading(true);
    try {
      await onAssignStaff(addUserId, project.id, addRole, addReason.trim());
      setSuccessMsg('Đã phân công nhân sự mới thành công.');
      setAddUserId('');
      setAddReason('');
      setShowAddStaffForm(false);
    } catch (err: any) {
      setErrorMsg(err.response?.data?.error || 'Lỗi khi phân công nhân sự.');
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateRole = async (e: React.FormEvent, userId: string) => {
    e.preventDefault();
    if (!editReason.trim()) return setErrorMsg('Yêu cầu điền lý do thay đổi nhiệm vụ.');

    setErrorMsg(null);
    setSuccessMsg(null);
    setLoading(true);
    try {
      await onUpdateRole(userId, project.id, editRole, editReason.trim());
      setSuccessMsg('Cập nhật vai trò nhân sự thành công.');
      setEditingStaffId(null);
      setEditReason('');
    } catch (err: any) {
      setErrorMsg(err.response?.data?.error || 'Lỗi khi cập nhật vai trò.');
    } finally {
      setLoading(false);
    }
  };

  const handleRemove = async (e: React.FormEvent, userId: string) => {
    e.preventDefault();
    if (!removeReason.trim()) return setErrorMsg('Lý do rút nhiệm vụ là bắt buộc.');

    setErrorMsg(null);
    setSuccessMsg(null);
    setLoading(true);
    try {
      await onRemoveStaff(userId, project.id, removeReason.trim());
      setSuccessMsg('Đã rút phân công nhân sự khỏi dự án.');
      setRemovingStaffId(null);
      setRemoveReason('');
    } catch (err: any) {
      setErrorMsg(err.response?.data?.error || 'Lỗi khi gỡ phân công.');
    } finally {
      setLoading(false);
    }
  };

  const handleHandoverSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (handoverType === 'team' && !handoverToTeam.trim()) return setErrorMsg('Vui lòng nhập tên Team nhận bàn giao.');
    if (handoverType === 'partner' && !handoverToPartnerId) return setErrorMsg('Vui lòng chọn Đối tác ngoài nhận bàn giao.');
    if (!handoverNote.trim()) return setErrorMsg('Mô tả biên bản ghi chú là bắt buộc.');

    setErrorMsg(null);
    setSuccessMsg(null);
    setLoading(true);
    try {
      await onHandover(project.id, {
        handoverToTeam: handoverType === 'team' ? handoverToTeam.trim() : null,
        handoverToPartnerId: handoverType === 'partner' ? handoverToPartnerId : null,
        handoverNote: handoverNote.trim()
      });
      setSuccessMsg('Đã chuyển giao bàn bàn giao sáng kiến thành công.');
      setShowHandoverForm(false);
      setHandoverToTeam('');
      setHandoverNote('');
    } catch (err: any) {
      setErrorMsg(err.response?.data?.error || 'Lỗi khi thực hiện bàn bàn giao.');
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div id="project-detail-overlay" className="fixed inset-0 bg-slate-950/70 flex items-center justify-center z-50 p-4 backdrop-blur-md overflow-y-auto">
        <motion.div
          initial={{ scale: 0.96, opacity: 0, y: 15 }}
          animate={{ scale: 1, opacity: 1, y: 0 }}
          exit={{ scale: 0.96, opacity: 0, y: 15 }}
          transition={{ type: 'spring', damping: 25, stiffness: 350 }}
          className="bg-white dark:bg-slate-905 border border-slate-200 dark:border-slate-800 rounded-3xl w-full max-w-2xl overflow-hidden shadow-2xl relative text-slate-850 dark:text-slate-100 flex flex-col max-h-[88vh]"
        >
          {/* Header */}
          <div className="p-6 border-b border-slate-150 dark:border-slate-850/50 flex justify-between items-center bg-slate-50/50 dark:bg-slate-900/10">
            <div className="flex gap-3 items-center">
              <div className="p-2.5 bg-[#0097A7]/10 text-[#0097A7] rounded-xl">
                <Briefcase size={20} />
              </div>
              <div>
                <span className="text-[10px] font-mono font-bold text-slate-400 block tracking-widest uppercase">
                  {project.code || 'PROJ-CORE'}
                </span>
                <h3 className="text-sm font-black text-slate-900 dark:text-white uppercase tracking-tight">
                  {project.name}
                </h3>
              </div>
            </div>
            <button 
              onClick={onClose}
              className="p-1 px-2.5 hover:bg-slate-100 dark:hover:bg-slate-800 rounded text-slate-400 cursor-pointer text-xs"
            >
              ✕
            </button>
          </div>

          {/* Navigation Tab bar */}
          <div className="flex items-center gap-1 border-b border-slate-150 dark:border-slate-850 px-6 py-2 bg-slate-50/20 dark:bg-slate-900/5">
            <button
              onClick={() => setActiveTab('info')}
              className={`py-1.5 px-3.5 rounded-lg text-[10px] font-black uppercase tracking-wider flex items-center gap-1.5 transition-all cursor-pointer ${
                activeTab === 'info'
                  ? 'bg-slate-900 dark:bg-slate-800 text-white shadow-sm'
                  : 'text-slate-400 dark:text-slate-500 hover:text-slate-650'
              }`}
            >
              <AlignLeft size={12} />
              Thông tin chung
            </button>
            <button
              onClick={() => setActiveTab('staff')}
              className={`py-1.5 px-3.5 rounded-lg text-[10px] font-black uppercase tracking-wider flex items-center gap-1.5 transition-all cursor-pointer ${
                activeTab === 'staff'
                  ? 'bg-slate-900 dark:bg-slate-800 text-white shadow-sm'
                  : 'text-slate-400 dark:text-slate-500 hover:text-slate-650'
              }`}
            >
              <Users size={12} />
              Nhân sự & Đối tác ({currentAssignments.length})
            </button>
            <button
              onClick={() => setActiveTab('history')}
              className={`py-1.5 px-3.5 rounded-lg text-[10px] font-black uppercase tracking-wider flex items-center gap-1.5 transition-all cursor-pointer ${
                activeTab === 'history'
                  ? 'bg-slate-900 dark:bg-slate-800 text-white shadow-sm'
                  : 'text-slate-400 dark:text-slate-500 hover:text-slate-650'
              }`}
            >
              <History size={12} />
              Lịch sử phân công ({projectHistories.length})
            </button>
          </div>

          {/* Messages */}
          <div className="px-6 pt-4">
            {errorMsg && (
              <div className="p-3.5 bg-red-500/10 text-red-600 dark:text-red-450 border border-red-500/10 rounded-xl text-[11px] flex items-center gap-2">
                <AlertCircle size={14} className="shrink-0" />
                <span>{errorMsg}</span>
              </div>
            )}
            {successMsg && (
              <div className="p-3.5 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/10 rounded-xl text-[11px] flex items-center gap-2">
                <CheckCircle2 size={14} className="shrink-0" />
                <span>{successMsg}</span>
              </div>
            )}
          </div>

          {/* Scrollable Body Content */}
          <div className="p-6 overflow-y-auto flex-1 space-y-6 text-xs min-h-[300px]">
            
            {/* TAB 1: GENERAL INFO */}
            {activeTab === 'info' && (
              <div className="space-y-4">
                <div className="space-y-1">
                  <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest block font-mono">Tập đoàn / Tên sáng kiến</span>
                  <p className="text-sm font-black text-slate-900 dark:text-white bg-slate-50/55 dark:bg-slate-950 p-3.5 rounded-xl border border-slate-150 dark:border-slate-850">
                    {project.name}
                  </p>
                </div>

                <div className="space-y-1">
                  <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest block font-mono">Nội dung mô tả phân kỳ</span>
                  <div className="text-xs text-slate-600 dark:text-slate-350 leading-relaxed bg-slate-50/30 p-4 border border-slate-100 dark:border-slate-850 rounded-xl whitespace-pre-wrap">
                    {project.description || 'Chưa có thông tin mô tả chi tiết của dự án.'}
                  </div>
                </div>

                {/* Handover Status Display */}
                {(project.handoverToTeam || project.handoverToPartnerId) ? (
                  <div className="p-4 bg-amber-500/5 border border-amber-500/15 rounded-xl space-y-3">
                    <div className="flex items-center gap-2 text-amber-600 dark:text-amber-400 font-extrabold text-[11px]">
                      <ArrowRightLeft size={14} />
                      <span>HỒ SƠ BÀN GIAO NGOÀI / ĐẦU MỐI NGOÀI</span>
                    </div>
                    <div className="grid grid-cols-2 gap-4 text-[11px]">
                      <div>
                        <span className="text-slate-400 block font-bold">Người tiếp quản:</span>
                        <span className="font-extrabold text-slate-900 dark:text-white">
                          {project.handoverToTeam ? `Team ${project.handoverToTeam}` : (partners.find(p => p.id === project.handoverToPartnerId)?.name || 'Đối tác ngoài')}
                        </span>
                      </div>
                      <div>
                        <span className="text-slate-400 block font-bold">Thời điểm bàn giao:</span>
                        <span className="font-mono text-slate-900 dark:text-white font-bold">
                          {project.handoverAt ? new Date(project.handoverAt).toLocaleDateString('vi-VN', { year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' }) : 'Chưa lưu vết'}
                        </span>
                      </div>
                    </div>
                    <div className="pt-2 border-t border-amber-500/10 text-[11px] text-slate-600 dark:text-slate-400 leading-relaxed">
                      <strong className="text-slate-700 dark:text-white block font-bold">Căn cứ biên bản:</strong>
                      {project.handoverNote}
                    </div>
                  </div>
                ) : (
                  <div className="p-4 bg-emerald-500/5 border border-emerald-500/10 rounded-xl flex items-center justify-between">
                    <div className="flex items-center gap-2 text-emerald-600 dark:text-emerald-400 font-bold leading-normal">
                      <CheckCircle2 size={14} />
                      <span>Dự án đang được quản lý trực tiếp bởi đội ngũ chuyên viên nội bộ.</span>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* TAB 2: STAFF & PARTNERS */}
            {activeTab === 'staff' && (
              <div className="space-y-4">
                
                {/* Authorization visual badge */}
                {!isAuthorized && (
                  <div className="p-3 bg-slate-100 dark:bg-slate-900/50 text-slate-400 dark:text-slate-500 rounded-xl text-[10px] flex items-center gap-2 border border-slate-150">
                    <Lock size={12} />
                    <span>Lưu ý: Chỉ quản trị viên và Project Manager phụ trách dự án này mới có đặc quyền chỉnh sửa phân công hay bàn bàn giao.</span>
                  </div>
                )}

                {/* current staff list table */}
                <div className="bg-slate-50/40 dark:bg-slate-950 p-4 border border-slate-150 dark:border-slate-850 rounded-2xl space-y-3">
                  <div className="flex items-center justify-between pb-2 border-b border-slate-150 dark:border-slate-800">
                    <span className="font-sans font-black text-slate-800 dark:text-slate-100 uppercase tracking-widest text-[10px]">Đội ngũ nhân sự hoạt động</span>
                    
                    {/* Action triggers if authorized */}
                    {isAuthorized && !project.handoverToTeam && !project.handoverToPartnerId && (
                      <div className="flex gap-2">
                        <button
                          onClick={() => {
                            setShowAddStaffForm(!showAddStaffForm);
                            setEditingStaffId(null);
                            setRemovingStaffId(null);
                          }}
                          className="px-2.5 py-1 text-[9px] font-black uppercase text-white bg-[#0097A7] rounded-lg tracking-wider hover:bg-[#00838F]"
                        >
                          + Thêm nhân sự
                        </button>
                        <button
                          onClick={() => setShowHandoverForm(!showHandoverForm)}
                          className="px-2.5 py-1 text-[9px] font-black uppercase text-amber-700 bg-amber-500/10 hover:bg-amber-500/20 rounded-lg tracking-wider"
                        >
                          ⇅ Bàn giao dự án
                        </button>
                      </div>
                    )}
                  </div>

                  {/* Operational add staff form */}
                  {showAddStaffForm && (
                    <form onSubmit={handleAssign} className="p-4 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl space-y-3">
                      <h4 className="text-[10px] font-black uppercase text-[#0097A7] block font-mono">Bổ sung nhân sự gán</h4>
                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <label className="text-[9px] text-slate-400 font-bold block mb-1">CHỌN CHUYÊN VIÊN</label>
                          <select
                            value={addUserId}
                            onChange={(e) => setAddUserId(e.target.value)}
                            className="w-full bg-white dark:bg-slate-955 border border-slate-200 dark:border-slate-800 rounded-lg px-2 py-1.5 text-xs text-slate-900 dark:text-white"
                          >
                            <option value="">-- Chọn nhân viên --</option>
                            {eligibleUsers.map(e => (
                              <option key={e.id} value={e.id}>{e.name} ({e.role.toUpperCase()})</option>
                            ))}
                          </select>
                        </div>
                        <div>
                          <label className="text-[9px] text-slate-400 font-bold block mb-1">VAI TRÒ TRONG DỰ ÁN</label>
                          <select
                            value={addRole}
                            onChange={(e) => setAddRole(e.target.value as any)}
                            className="w-full bg-white dark:bg-slate-955 border border-slate-200 dark:border-slate-800 rounded-lg px-2 py-1.5 text-xs text-slate-900 dark:text-white"
                          >
                            <option value="analyst">ANALYST (Phân tích)</option>
                            <option value="manager">PROJECT MANAGER (Quản lý)</option>
                            <option value="supporter">SUPPORTER (Hỗ trợ)</option>
                          </select>
                        </div>
                      </div>
                      <div>
                        <label className="text-[9px] text-slate-400 font-bold block mb-1">LÝ DO PHÂN CÔNG *</label>
                        <input
                          type="text"
                          value={addReason}
                          onChange={(e) => setAddReason(e.target.value)}
                          placeholder="Ví dụ: Nâng lực chuyên môn phù hợp, Điều chuyển nội bộ..."
                          className="w-full bg-white dark:bg-slate-955 border border-slate-200 dark:border-slate-800 rounded-lg px-3 py-1.5 text-xs text-slate-900 dark:text-white outline-none"
                        />
                      </div>
                      <div className="flex gap-2 justify-end pt-1">
                        <button 
                          type="button" 
                          onClick={() => setShowAddStaffForm(false)} 
                          className="px-3 py-1 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 text-slate-650 dark:text-slate-350 rounded"
                        >
                          Hủy
                        </button>
                        <button 
                          type="submit" 
                          disabled={loading} 
                          className="px-3 py-1 bg-[#0097A7] text-white rounded font-bold hover:bg-[#00838F]"
                        >
                          {loading ? 'Đang gán...' : 'Xác nhận'}
                        </button>
                      </div>
                    </form>
                  )}

                  {/* Operational Handover form */}
                  {showHandoverForm && (
                    <form onSubmit={handleHandoverSubmit} className="p-4 bg-amber-500/5 border border-amber-500/20 rounded-xl space-y-3">
                      <h4 className="text-[10px] font-black uppercase text-amber-600 block font-mono">Thiết lập Bàn giao sáng kiến</h4>
                      <p className="text-[10px] text-slate-405 leading-relaxed">
                        Thực hiện chuyển nhượng sáng kiến ra ngoài hoặc giao cho đội tự quản. Tất cả nhân sự nội bộ trực thuộc sẽ tự động được gõ bỏ ranh giới liên quan.
                      </p>
                      
                      <div className="flex gap-4 p-1">
                        <label className="flex items-center gap-1.5 text-[11px] font-bold text-slate-700 dark:text-slate-350 cursor-pointer">
                          <input
                            type="radio"
                            name="detailHandoverType"
                            checked={handoverType === 'team'}
                            onChange={() => setHandoverType('team')}
                            className="accent-amber-500"
                          />
                          <span>BÀN GIAO TEAM NỘI BỘ</span>
                        </label>
                        <label className="flex items-center gap-1.5 text-[11px] font-bold text-slate-700 dark:text-slate-350 cursor-pointer">
                          <input
                            type="radio"
                            name="detailHandoverType"
                            checked={handoverType === 'partner'}
                            onChange={() => setHandoverType('partner')}
                            className="accent-amber-500"
                          />
                          <span>BÀN GIAO ĐỐI TÁC NGOÀI</span>
                        </label>
                      </div>

                      <div className="grid grid-cols-1 gap-3">
                        {handoverType === 'team' ? (
                          <div>
                            <label className="text-[9px] text-slate-400 font-bold block mb-1">TÊN TEAM NHẬN BÀN GIAO</label>
                            <input
                              type="text"
                              value={handoverToTeam}
                              onChange={(e) => setHandoverToTeam(e.target.value)}
                              placeholder="Ví dụ: Team Blockchain R&D, Ban Đầu tư Phân kỳ Q4..."
                              className="w-full bg-white dark:bg-slate-955 border border-slate-200 dark:border-slate-800 rounded-lg px-3 py-1.5 text-xs text-slate-900 dark:text-white outline-none"
                            />
                          </div>
                        ) : (
                          <div>
                            <label className="text-[9px] text-slate-400 font-bold block mb-1">CHỌN ĐỐI TÁC NGOÀI</label>
                            <select
                              value={handoverToPartnerId}
                              onChange={(e) => setHandoverToPartnerId(e.target.value)}
                              className="w-full bg-white dark:bg-slate-955 border border-slate-200 dark:border-slate-800 rounded-lg px-2 py-1.5 text-xs text-slate-900 dark:text-white"
                            >
                              <option value="">-- Chọn đối tác --</option>
                              {partners.map(p => (
                                <option key={p.id} value={p.id}>{p.name}</option>
                              ))}
                            </select>
                          </div>
                        )}
                      </div>

                      <div>
                        <label className="text-[9px] text-slate-400 font-bold block mb-1">BIÊN BẢN BÀN GIAO / LÝ DO *</label>
                        <textarea
                          rows={2.5}
                          value={handoverNote}
                          onChange={(e) => setHandoverNote(e.target.value)}
                          placeholder="Nhập nội dung mô tả chi tiết biên bản cuộc họp bàn giao..."
                          className="w-full bg-white dark:bg-slate-955 border border-slate-200 dark:border-slate-800 rounded-lg px-3 py-1.5 text-xs text-slate-900 dark:text-white outline-none"
                        />
                      </div>

                      <div className="flex gap-2 justify-end">
                        <button 
                          type="button" 
                          onClick={() => setShowHandoverForm(false)} 
                          className="px-3 py-1 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 text-slate-650 dark:text-slate-350 rounded"
                        >
                          Hủy
                        </button>
                        <button 
                          type="submit" 
                          disabled={loading} 
                          className="px-3 py-1 bg-amber-650 hover:bg-amber-600 text-white rounded font-bold"
                        >
                          {loading ? 'Đang xử lý...' : 'Bàn giao'}
                        </button>
                      </div>
                    </form>
                  )}

                  {/* List of active personnel */}
                  {currentAssignments.length === 0 ? (
                    <p className="text-[11px] text-slate-400 italic py-4 text-center">
                      Không có nhân sự nào được phân công dự án này (hoặc dự án đã được bàn bàn giao toàn bộ).
                    </p>
                  ) : (
                    <div className="space-y-2">
                      {currentAssignments.map(as => {
                        const isEditingThis = editingStaffId === as.userId;
                        const isRemovingThis = removingStaffId === as.userId;

                        return (
                          <div 
                            key={as.userId}
                            className="p-3 border border-slate-100 dark:border-slate-850 rounded-xl bg-white dark:bg-slate-900/60 shadow-xs flex flex-col space-y-2.5"
                          >
                            <div className="flex items-center justify-between">
                              <div className="flex items-center gap-2">
                                <div className="w-7 h-7 bg-indigo-50 dark:bg-indigo-950/20 text-indigo-500 font-bold rounded-lg text-[9px] flex items-center justify-center">
                                  {as.userName ? as.userName.split(' ').slice(-1)[0].substring(0, 2).toUpperCase() : 'PM'}
                                </div>
                                <div>
                                  <span className="font-extrabold text-slate-900 dark:text-white block text-xs">{as.userName}</span>
                                  <span className="text-[10px] text-slate-400 leading-none">{as.userEmail}</span>
                                </div>
                              </div>

                              <div className="flex items-center gap-2">
                                <span className={`px-2 py-0.5 rounded text-[8px] font-black uppercase tracking-wider ${
                                  as.roleInProject === 'manager' 
                                    ? 'bg-emerald-50 text-emerald-600 dark:bg-emerald-950/30 dark:text-emerald-400' 
                                    : as.roleInProject === 'supporter'
                                    ? 'bg-purple-50 text-purple-700 dark:bg-purple-950/30 dark:text-purple-400 border border-purple-200/50'
                                    : 'bg-blue-50 text-blue-600 dark:bg-blue-950/30 dark:text-blue-400'
                                }`}>
                                  {as.roleInProject === 'manager' ? 'PM' : as.roleInProject === 'supporter' ? 'SUPPORTER' : 'ANALYST'}
                                </span>

                                {/* Edit or Delete action buttons triggers */}
                                {isAuthorized && !project.handoverToTeam && !project.handoverToPartnerId && (
                                  <div className="flex items-center gap-1">
                                    <button
                                      onClick={() => {
                                        setEditingStaffId(isEditingThis ? null : as.userId);
                                        setEditRole(as.roleInProject);
                                        setEditReason('');
                                        setRemovingStaffId(null);
                                      }}
                                      className="p-1 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-400 rounded-lg"
                                      title="Thay đổi vai trò"
                                    >
                                      <Edit3 size={11} />
                                    </button>
                                    <button
                                      onClick={() => {
                                        setRemovingStaffId(isRemovingThis ? null : as.userId);
                                        setRemoveReason('');
                                        setEditingStaffId(null);
                                      }}
                                      className="p-1 hover:bg-red-500/10 text-red-500 rounded-lg"
                                      title="Gỡ nhiệm vụ"
                                    >
                                      <Trash2 size={11} />
                                    </button>
                                  </div>
                                )}
                              </div>
                            </div>

                            {/* EDITING FORM */}
                            {isEditingThis && (
                              <form onSubmit={(e) => handleUpdateRole(e, as.userId)} className="p-3 bg-slate-50 dark:bg-slate-955 border border-slate-200 dark:border-slate-850 rounded-lg space-y-2.5">
                                <span className="text-[9px] font-bold text-indigo-500 block">THAY ĐỔI VAI TRÒ</span>
                                <div className="flex flex-wrap gap-4">
                                  <label className="flex items-center gap-1.5 text-[11px] font-bold text-slate-700 dark:text-slate-350 cursor-pointer">
                                    <input
                                      type="radio"
                                      checked={editRole === 'analyst'}
                                      onChange={() => setEditRole('analyst')}
                                      className="accent-[#0097A7]"
                                    />
                                    <span>ANALYST</span>
                                  </label>
                                  <label className="flex items-center gap-1.5 text-[11px] font-bold text-slate-700 dark:text-slate-350 cursor-pointer">
                                    <input
                                      type="radio"
                                      checked={editRole === 'manager'}
                                      onChange={() => setEditRole('manager')}
                                      className="accent-[#0097A7]"
                                    />
                                    <span>PROJECT MANAGER</span>
                                  </label>
                                  <label className="flex items-center gap-1.5 text-[11px] font-bold text-slate-700 dark:text-slate-350 cursor-pointer">
                                    <input
                                      type="radio"
                                      checked={editRole === 'supporter'}
                                      onChange={() => setEditRole('supporter')}
                                      className="accent-[#0097A7]"
                                    />
                                    <span>SUPPORTER</span>
                                  </label>
                                </div>
                                <input
                                  type="text"
                                  value={editReason}
                                  onChange={(e) => setEditReason(e.target.value)}
                                  placeholder="Nhập lý do thay đổi..."
                                  className="w-full bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg px-2.5 py-1 text-xs outline-none focus:border-[#0097A7]"
                                  required
                                />
                                <div className="flex gap-1.5 justify-end">
                                  <button type="button" onClick={() => setEditingStaffId(null)} className="px-2 py-0.5 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 rounded text-[10px]">Hủy</button>
                                  <button type="submit" disabled={loading} className="px-2 py-0.5 bg-[#0097A7] text-white rounded font-bold text-[10px]">{loading ? 'Đang lưu...' : 'Lưu'}</button>
                                </div>
                              </form>
                            )}

                            {/* REMOVING FORM */}
                            {isRemovingThis && (
                              <form onSubmit={(e) => handleRemove(e, as.userId)} className="p-3 bg-red-500/5 border border-red-500/20 rounded-lg space-y-2.5">
                                <span className="text-[9px] font-bold text-red-500 block">GỠ PHÂN CÔNG NHÂN SỰ</span>
                                <input
                                  type="text"
                                  value={removeReason}
                                  onChange={(e) => setRemoveReason(e.target.value)}
                                  placeholder="Vui lòng cung cấp lý do rút bỏ nhiệm vụ..."
                                  className="w-full bg-white dark:bg-slate-950 border border-red-200 dark:border-slate-800 rounded-lg px-2.5 py-1 text-xs outline-none focus:border-red-500"
                                  required
                                />
                                <div className="flex gap-1.5 justify-end">
                                  <button type="button" onClick={() => setRemovingStaffId(null)} className="px-2 py-0.5 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 rounded text-[10px]">Hủy</button>
                                  <button type="submit" disabled={loading} className="px-2 py-0.5 bg-red-650 text-white rounded font-bold text-[10px]">{loading ? 'Đang gỡ...' : 'Gỡ bỏ'}</button>
                                </div>
                              </form>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* TAB 3: ASSIGNMENT HISTORY */}
            {activeTab === 'history' && (
              <div className="space-y-4">
                <div className="bg-slate-50/40 dark:bg-slate-950 p-4 border border-slate-150 dark:border-slate-850 rounded-2xl">
                  <span className="font-sans font-black text-slate-800 dark:text-slate-100 uppercase tracking-widest text-[10px] block pb-2.5 border-b border-slate-150 dark:border-slate-800">Mô hình Audit Trail - Sổ cái thay đổi</span>
                  
                  {projectHistories.length === 0 ? (
                    <p className="text-[11px] text-slate-400 italic py-8 text-center">
                      Chưa ghi nhận lịch sử thay đổi phân nhiệm thuộc dự án này.
                    </p>
                  ) : (
                    <div className="divide-y divide-slate-100 dark:divide-slate-850 max-h-[350px] overflow-y-auto pr-1">
                      {projectHistories.map(h => {
                        let actionBadge = '';
                        switch (h.action) {
                          case 'ADD':
                            actionBadge = 'bg-teal-50 text-teal-650 border-teal-500/10 dark:bg-teal-950/20 dark:text-teal-400';
                            break;
                          case 'REMOVE':
                            actionBadge = 'bg-red-50 text-red-650 border-red-500/10 dark:bg-red-950/20 dark:text-red-400';
                            break;
                          case 'UPDATE_ROLE':
                            actionBadge = 'bg-blue-50 text-blue-650 border-blue-500/10 dark:bg-blue-950/20 dark:text-blue-400';
                            break;
                          case 'HANDOVER':
                            actionBadge = 'bg-amber-50 text-amber-650 border-amber-500/10 dark:bg-amber-950/20 dark:text-amber-400';
                            break;
                        }

                        return (
                          <div key={h.id} className="py-3 flex items-start gap-3 text-[11px] leading-relaxed relative">
                            {/* Time pointer */}
                            <div className="w-1.5 h-1.5 rounded-full bg-slate-300 dark:bg-slate-600 mt-1 shrink-0" />
                            <div className="space-y-1 w-full">
                              <div className="flex items-center justify-between gap-2 flex-wrap">
                                <div className="flex items-center gap-1.5 flex-wrap">
                                  <span className={`px-1.5 py-0.5 rounded text-[8px] font-black border uppercase tracking-wider ${actionBadge}`}>
                                    {h.action}
                                  </span>
                                  <strong className="text-slate-800 dark:text-slate-205 font-bold">
                                    {h.staffName || 'Dự án (Bàn giao)'}
                                  </strong>
                                </div>
                                <span className="text-[9px] font-mono text-slate-400 flex items-center gap-1 shrink-0">
                                  <Clock size={10} />
                                  {new Date(h.changedAt).toLocaleDateString('vi-VN', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
                                </span>
                              </div>
                              <div className="text-slate-500 dark:text-slate-450 text-[10px]">
                                {h.action === 'UPDATE_ROLE' && (
                                  <span>Vai trò: <span className="font-mono text-slate-600 dark:text-slate-300 font-bold">{h.previousRole || 'NONE'}</span> → <span className="font-mono text-[#0097A7] font-bold">{h.newRole}</span>. </span>
                                )}
                                <span>Lý do giải trình: <em className="text-slate-700 dark:text-slate-300 font-medium not-italic">"{h.reason}"</em></span>
                              </div>
                              <div className="text-[9px] text-slate-400 font-medium">
                                Người thực thi: <span className="font-bold">{h.changedByName || 'Quản lý viên Hệ thống'}</span>
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>
            )}

          </div>

          {/* Controls Footer */}
          <div className="p-6 border-t border-slate-150 dark:border-slate-850 bg-slate-50 dark:bg-slate-900/10 flex justify-end">
            <button
              onClick={onClose}
              className="px-5 py-2.5 bg-slate-900 hover:bg-slate-800 dark:bg-slate-800 dark:hover:bg-slate-750 text-white font-black text-[11px] uppercase tracking-wider rounded-xl cursor-pointer"
            >
              Đóng và Quay lại
            </button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
