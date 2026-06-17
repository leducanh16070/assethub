import React, { useEffect, useState } from 'react';
import { useOutletContext, Link } from 'react-router-dom';
import { motion } from 'motion/react';
import { 
  Users, 
  UserPlus, 
  ShieldAlert, 
  CheckCircle2, 
  Loader2, 
  Building2, 
  Briefcase, 
  Shield, 
  FileCheck,
  Send,
  Calendar,
  X
} from 'lucide-react';
import { 
  getStaffMyTeamApi, 
  addTeamMemberApi, 
  updateTeamMemberRoleApi, 
  deleteTeamMemberApi 
} from '../../services/staffApi';
import { TeamMemberList } from './TeamMemberList';
import { AddTeamMemberModal } from './AddTeamMemberModal';

interface TeamInfo {
  id: string;
  name: string;
  department: string;
}

interface TeamLeadInfo {
  id: string;
  fullName: string;
  position: string;
}

interface TeamMember {
  id: string;
  fullName: string;
  position: string;
  role: string;
  isTeamLead: boolean;
  joinedAt: string;
}

interface AssignedTask {
  id: string;
  title: string;
  assigneeName: string;
  priority: string;
  dueDate: string;
  status: string;
}

export const StaffTeam: React.FC = () => {
  const { darkTheme } = useOutletContext<{ darkTheme: boolean }>();
  const [teamInfo, setTeamInfo] = useState<TeamInfo | null>(null);
  const [teamLead, setTeamLead] = useState<TeamLeadInfo | null>(null);
  const [members, setMembers] = useState<TeamMember[]>([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  
  // Modals state
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [selectedAssignee, setSelectedAssignee] = useState<TeamMember | null>(null);
  
  // Local quick tasks assigned
  const [assignedTasks, setAssignedTasks] = useState<AssignedTask[]>([
    { id: 'tsk-101', title: 'Đối soát báo cáo bảo lãnh Elysium', assigneeName: 'Phạm Quốc Đạt', priority: 'Cao', dueDate: '2026-06-20', status: 'Đang làm' },
    { id: 'tsk-102', title: 'Thu thập hồ sơ dự bị pháp lý Diamond West', assigneeName: 'Vũ Hoàng Long', priority: 'Trung bình', dueDate: '2026-06-25', status: 'Chờ duyệt' }
  ]);

  // Quick task Form
  const [taskTitle, setTaskTitle] = useState('');
  const [taskPriority, setTaskPriority] = useState('Trung bình');
  const [taskDueDate, setTaskDueDate] = useState('');

  // Find if current staff is the lead
  const [isLead, setIsLead] = useState(false);

  const loadTeamData = async () => {
    setLoading(true);
    setErrorMsg('');
    try {
      const data = await getStaffMyTeamApi();
      setTeamInfo(data.team);
      setTeamLead(data.teamLead);
      setMembers(data.members || []);

      // Determine if current user is the lead of this team
      const storedUser = localStorage.getItem('staff_auth_user');
      if (storedUser && data.teamLead) {
        const parsed = JSON.parse(storedUser);
        setIsLead(parsed.role === 'project_manager' || parsed.role === 'compliance' || parsed.id === data.teamLead.id);
      }
    } catch (err: any) {
      console.error('Error fetching team:', err);
      setErrorMsg(err.response?.data?.error || 'Có lỗi xảy ra khi tải thông tin đội nhóm.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadTeamData();
  }, []);

  const handleAddMember = async (staffId: string, role: string) => {
    try {
      const res = await addTeamMemberApi({ staffId, role });
      setSuccessMsg(res.message || 'Thêm thành viên mới thành công!');
      await loadTeamData();
      setTimeout(() => setSuccessMsg(''), 4000);
    } catch (err: any) {
      throw err;
    }
  };

  const handleUpdateMemberRole = async (memberId: string, newRole: string) => {
    try {
      const res = await updateTeamMemberRoleApi(memberId, newRole);
      setSuccessMsg(res.message || 'Sửa chức vụ thành công!');
      await loadTeamData();
      setTimeout(() => setSuccessMsg(''), 4000);
    } catch (err: any) {
      setErrorMsg(err.response?.data?.error || 'Lỗi khi sửa chức vụ.');
    }
  };

  const handleRemoveMember = async (memberId: string) => {
    if (!window.confirm('Bạn có chắc chắn muốn xóa thành viên này khỏi đội nhóm không?')) {
      return;
    }
    try {
      const res = await deleteTeamMemberApi(memberId);
      setSuccessMsg(res.message || 'Đã trục xuất thành viên thành công.');
      await loadTeamData();
      setTimeout(() => setSuccessMsg(''), 4000);
    } catch (err: any) {
      setErrorMsg(err.response?.data?.error || 'Lỗi khi gỡ thành viên.');
    }
  };

  const triggerAssignTask = (member: TeamMember) => {
    setSelectedAssignee(member);
    setTaskTitle('');
    setTaskDueDate(new Date(Date.now() + 86400000 * 3).toISOString().split('T')[0]); // 3 days in future
  };

  const submitQuickTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!taskTitle.trim() || !selectedAssignee) return;

    const newTask: AssignedTask = {
      id: 'tsk-' + Math.random().toString(36).substring(4, 9),
      title: taskTitle,
      assigneeName: selectedAssignee.fullName,
      priority: taskPriority,
      dueDate: taskDueDate,
      status: 'Mới giao'
    };

    setAssignedTasks([newTask, ...assignedTasks]);
    setSuccessMsg(`Đã tạo và giao công việc: "${taskTitle}" thành công cho ${selectedAssignee.fullName}.`);
    setSelectedAssignee(null);
    setTaskTitle('');
    setTimeout(() => setSuccessMsg(''), 5000);
  };

  if (loading) {
    return (
      <div id="loading-team-spinner" className="flex flex-col items-center justify-center min-h-[400px] space-y-3">
        <Loader2 className="w-10 h-10 text-indigo-500 animate-spin" />
        <p className="text-slate-500 dark:text-slate-400 font-medium">Đang kết nối hệ thống chỉ định nhóm...</p>
      </div>
    );
  }

  return (
    <div id="staff-team-page-view" className="space-y-6">
      {/* Messages */}
      {errorMsg && (
        <div id="team-error-banner" className="flex items-start p-4 space-x-3 text-red-700 bg-red-100 dark:bg-red-950/40 dark:text-red-400 rounded-xl">
          <ShieldAlert className="w-5 h-5 shrink-0 mt-0.5" />
          <div>
            <p className="font-semibold">Lỗi cấu trúc</p>
            <p className="text-sm">{errorMsg}</p>
          </div>
        </div>
      )}

      {successMsg && (
        <div id="team-success-banner" className="flex items-start p-4 space-x-3 text-emerald-700 bg-emerald-100 dark:bg-emerald-950/40 dark:text-emerald-400 rounded-xl">
          <CheckCircle2 className="w-5 h-5 shrink-0 mt-0.5" />
          <div className="text-sm font-semibold">{successMsg}</div>
        </div>
      )}

      {/* Team Header card */}
      <div id="team-header-panel" className="bg-gradient-to-r from-indigo-500 via-indigo-600 to-indigo-700 rounded-2xl p-6 text-white shadow-lg relative overflow-hidden">
        <div className="absolute right-0 bottom-0 translate-x-12 translate-y-12 opacity-10">
          <Users className="w-80 h-80 rotate-12" />
        </div>
        
        <div className="relative flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-3">
            <div className="flex items-center space-x-2 bg-white/10 w-fit px-3 py-1 rounded-full text-xs font-semibold backdrop-blur-sm">
              <Building2 className="w-3.5 h-3.5" />
              <span>{teamInfo?.department || 'Ban HĐ quản lý'}</span>
            </div>
            
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
              {teamInfo?.name || 'Nhóm Dự Án Của Tôi'}
            </h1>
            
            <p className="max-w-xl text-sm text-indigo-100 leading-relaxed">
              Cổng quản lý và phối hợp hoạt động nội bộ. Trưởng nhóm có thể phân bổ nhiệm vụ, chỉ định vai trò và theo dõi tiến độ của từng chuyên viên trong ban.
            </p>
          </div>

          {teamLead && (
            <div className="bg-white/10 backdrop-blur-md rounded-xl p-4 border border-white/15 min-w-[240px] shrink-0 self-start md:self-center">
              <span className="block text-[10px] font-bold text-indigo-200 uppercase tracking-widest mb-1">
                Trưởng Nhóm (Team Lead)
              </span>
              <div className="flex items-center space-x-3">
                <div className="w-9 h-9 rounded-full bg-white text-indigo-600 font-extrabold flex items-center justify-center text-sm">
                  {teamLead.fullName.slice(-1)}
                </div>
                <div>
                  <h4 className="font-bold text-white text-sm flex items-center space-x-1">
                    <span>{teamLead.fullName}</span>
                    <Shield className="w-3.5 h-3.5 text-yellow-300 fill-yellow-300" />
                  </h4>
                  <p className="text-xs text-indigo-100">{teamLead.position}</p>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Members List Table Column */}
        <div className="lg:col-span-2 bg-white dark:bg-slate-900 border border-slate-105 dark:border-slate-800 rounded-2xl shadow-sm overflow-hidden">
          <div className="p-5 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
            <div>
              <h3 className="font-extrabold text-slate-800 dark:text-slate-100 text-lg">Đội ngũ cộng sự</h3>
              <p className="text-xs text-slate-400">Danh sách các cán bộ và chuyên viên đang hoạt động trong nhóm này.</p>
            </div>

            {isLead && (
              <button
                id="open-add-member-modal-btn"
                onClick={() => setIsAddModalOpen(true)}
                className="flex items-center space-x-1.5 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-xs px-3 py-2 rounded-xl transition-colors shadow-sm"
              >
                <UserPlus className="w-3.5 h-3.5" />
                <span>Thêm thành viên</span>
              </button>
            )}
          </div>

          <TeamMemberList
            members={members}
            isTeamLead={isLead}
            onUpdateRole={handleUpdateMemberRole}
            onRemoveMember={handleRemoveMember}
            onAssignTask={triggerAssignTask}
          />
        </div>

        {/* Task Management sidebar Column */}
        <div className="space-y-6">
          
          {/* Quick Assign Form */}
          {selectedAssignee && (
            <motion.div 
              initial={{ opacity: 0, y: 15 }} 
              animate={{ opacity: 1, y: 0 }}
              className="bg-indigo-50/50 dark:bg-indigo-950/10 border border-indigo-100 dark:border-indigo-900/30 rounded-2xl p-5"
            >
              <div className="flex items-center justify-between mb-3 pb-2 border-b border-indigo-100/45 dark:border-indigo-900/10">
                <div className="flex items-center space-x-2">
                  <Briefcase className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
                  <h4 className="font-extrabold text-sm text-indigo-950 dark:text-indigo-100">Gán nhanh công việc</h4>
                </div>
                <button 
                  onClick={() => setSelectedAssignee(null)}
                  className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 p-0.5"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="mb-3 text-xs bg-indigo-100/40 dark:bg-indigo-950/20 p-2.5 rounded-lg text-indigo-950 dark:text-indigo-250">
                Giao việc cho: <strong className="font-bold">{selectedAssignee.fullName}</strong> ({selectedAssignee.position})
              </div>

              <form onSubmit={submitQuickTask} className="space-y-3">
                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Tên tác vụ / Đầu việc</label>
                  <input
                    id="quick-task-title-input"
                    type="text"
                    value={taskTitle}
                    onChange={(e) => setTaskTitle(e.target.value)}
                    placeholder="Ví dụ: Kiểm duyệt pháp lý hợp đồng"
                    className="w-full px-3 py-1.5 text-sm bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg focus:ring-1 focus:ring-indigo-500 text-slate-800 dark:text-slate-100"
                    required
                  />
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Mức ưu tiên</label>
                    <select
                      id="quick-task-priority-select"
                      value={taskPriority}
                      onChange={(e) => setTaskPriority(e.target.value)}
                      className="w-full px-2.5 py-1.5 text-xs bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg focus:ring-1 focus:ring-indigo-500 text-slate-800 dark:text-slate-100"
                    >
                      <option value="Thấp">Thấp</option>
                      <option value="Trung bình">Trung bình</option>
                      <option value="Cao">Cao</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Hạn chót</label>
                    <input
                      id="quick-task-duedate-input"
                      type="date"
                      value={taskDueDate}
                      onChange={(e) => setTaskDueDate(e.target.value)}
                      className="w-full px-2.5 py-1.5 text-xs bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg focus:ring-1 focus:ring-indigo-500 text-slate-800 dark:text-slate-100"
                      required
                    />
                  </div>
                </div>

                <button
                  id="submit-quick-task-btn"
                  type="submit"
                  className="w-full flex items-center justify-center space-x-1.5 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold py-2 rounded-lg transition-colors shadow-sm"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>Xác nhận giao</span>
                </button>
              </form>
            </motion.div>
          )}

          {/* Active Tasks Panel */}
          <div id="active-tasks-panel" className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-2xl p-5 shadow-sm">
            <h3 className="font-extrabold text-slate-800 dark:text-slate-100 text-sm mb-3 flex items-center space-x-2">
              <FileCheck className="w-4 h-4 text-emerald-500" />
              <span>Nhiệm vụ trực thuộc</span>
            </h3>

            <div className="space-y-3">
              {assignedTasks.map((task) => (
                <div 
                  key={task.id} 
                  id={`task-card-${task.id}`}
                  className="p-3 bg-slate-50 dark:bg-slate-850 border border-slate-100 dark:border-slate-800 rounded-lg space-y-1.5"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-bold text-slate-400">{task.id}</span>
                    <span className={`text-[10px] px-1.5 py-0.5 font-bold rounded-full ${
                      task.priority === 'Cao' 
                        ? 'bg-rose-50 text-rose-600 dark:bg-rose-950/20 dark:text-rose-400' 
                        : 'bg-indigo-50 text-indigo-600 dark:bg-indigo-950/20 dark:text-indigo-400'
                    }`}>
                      {task.priority}
                    </span>
                  </div>

                  <h5 className="font-semibold text-slate-800 dark:text-slate-100 text-xs line-clamp-2">
                    {task.title}
                  </h5>

                  <div className="flex items-center justify-between text-[11px] text-slate-400">
                    <div>
                      Giao cho: <span className="font-medium text-slate-650 dark:text-slate-350">{task.assigneeName}</span>
                    </div>
                    <div className="flex items-center space-x-1">
                      <Calendar className="w-3 h-3 text-slate-400" />
                      <span>{task.dueDate}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

        </div>

      </div>

      {/* Add Member modal */}
      <AddTeamMemberModal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        onAdd={handleAddMember}
      />
    </div>
  );
};
