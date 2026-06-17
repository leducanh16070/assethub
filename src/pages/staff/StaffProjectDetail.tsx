import React, { useEffect, useState } from 'react';
import { useParams, useNavigate, useOutletContext, Link } from 'react-router-dom';
import { 
  ArrowLeft, 
  Calendar, 
  Trash2, 
  ShieldAlert, 
  UserCircle2, 
  Edit3, 
  UserPlus2, 
  Trophy, 
  Clock, 
  FileText,
  BadgeAlert
} from 'lucide-react';
import { 
  getStaffProjectDetailApi, 
  addProjectMemberApi, 
  updateProjectMemberRoleApi, 
  deleteProjectMemberApi 
} from '../../services/staffApi';
import { AddMemberToProjectModal } from './AddMemberToProjectModal';
import { EditMemberRoleModal } from './EditMemberRoleModal';

interface ProjectDetail {
  id: string;
  code: string;
  name: string;
  description: string;
  type: string;
  status: 'active' | 'pending' | 'completed';
  progress: number;
  startDate: string;
  endDate: string;
  members: Array<{
    id: string;
    fullName: string;
    position: string;
    roleInProject: string; // manager, analyst, supporter
  }>;
  currentUserPermissions: {
    canManageProject: boolean;
    roleInProject: string;
  };
}

export const StaffProjectDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { darkTheme, user } = useOutletContext<{ darkTheme: boolean; user: any }>();

  const [project, setProject] = useState<ProjectDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');

  // Modals state
  const [isAddMemberOpen, setIsAddMemberOpen] = useState(false);
  const [isEditRoleOpen, setIsEditRoleOpen] = useState(false);
  const [selectedMember, setSelectedMember] = useState<any | null>(null);

  const fetchProjectDetails = async () => {
    if (!id) return;
    setLoading(true);
    setErrorMsg('');
    try {
      const data = await getStaffProjectDetailApi(id);
      setProject(data);
    } catch (err: any) {
      console.error('Error loading project details:', err);
      setErrorMsg(err.response?.data?.error || 'Không thể tải thông tin chi tiết dự án này.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProjectDetails();
  }, [id]);

  const handleAddMember = async (staffId: string, role: string) => {
    if (!id) return;
    try {
      await addProjectMemberApi(id, { staffId, role });
      await fetchProjectDetails();
    } catch (err: any) {
      throw err;
    }
  };

  const handleUpdateRole = async (newRole: string) => {
    if (!id || !selectedMember) return;
    try {
      await updateProjectMemberRoleApi(id, selectedMember.id, newRole);
      await fetchProjectDetails();
    } catch (err: any) {
      throw err;
    }
  };

  const handleDeleteMember = async (staffId: string) => {
    if (!id) return;
    if (!window.confirm('Bạn có chắc chắn muốn ngắt kết nối nhân sự này khỏi dự án?')) {
      return;
    }

    try {
      await deleteProjectMemberApi(id, staffId);
      await fetchProjectDetails();
    } catch (err: any) {
      alert(err.response?.data?.error || 'Không thể loại bỏ thành viên khỏi dự án.');
    }
  };

  if (loading) {
    return (
      <div className="h-96 flex items-center justify-center">
        <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-indigo-500"></div>
      </div>
    );
  }

  if (errorMsg || !project) {
    return (
      <div className="space-y-4 max-w-lg mx-auto py-12 text-center">
        <BadgeAlert className="w-12 h-12 text-rose-500 mx-auto" />
        <h2 className="text-lg font-bold">Lỗi không thể truy xuất dữ liệu</h2>
        <p className="text-xs text-slate-400">{errorMsg || 'Không tìm thấy dự án tương ứng trong phạm vi phân vụ.'}</p>
        <button 
          onClick={() => navigate('/staff/projects')}
          className="px-4 py-2 bg-indigo-600 rounded-xl text-xs font-semibold text-white inline-flex items-center gap-1.5"
        >
          <ArrowLeft className="w-4 h-4" /> Quay lại danh sách
        </button>
      </div>
    );
  }

  const roleLabels: Record<string, string> = {
    manager: 'Quản lý Dự án (PM)',
    analyst: 'Chuyên viên Phân tích',
    supporter: 'Chuyên viên Pháp lý/Hỗ trợ'
  };

  const statusLabels: Record<string, string> = {
    active: 'Đang triển khai',
    pending: 'Đang chuẩn bị',
    completed: 'Đã hoàn tất'
  };

  const statusColorCls = {
    active: 'bg-indigo-500/10 text-indigo-400 border border-indigo-500/20',
    pending: 'bg-amber-500/10 text-amber-400 border border-amber-500/20',
    completed: 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
  };

  const canManage = project.currentUserPermissions?.canManageProject;

  return (
    <div className="space-y-6 animate-fade-in" id="project-detail-portal">
      {/* Header navigations */}
      <div className="flex justify-between items-center">
        <button
          onClick={() => navigate('/staff/projects')}
          className={`px-3 py-1.5 text-xs font-semibold rounded-xl border flex items-center gap-1.5 transition-all ${
            darkTheme 
              ? 'border-slate-800 hover:bg-slate-800 text-slate-200' 
              : 'border-slate-200 hover:bg-slate-50 text-slate-700'
          }`}
        >
          <ArrowLeft className="w-4 h-4" /> Bản đồ Dự án
        </button>

        <span className="text-xs text-slate-400 font-semibold font-mono">
          MỤC TIÊU: {project.code}
        </span>
      </div>

      {/* Main Grid: Description Card left, Members card right */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Left - Detail Info Column */}
        <div className="lg:col-span-2 space-y-6">
          <div className={`p-6 rounded-2xl border shadow-sm ${
            darkTheme ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'
          }`}>
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-2 mb-4 boder-b border-dashed border-slate-800 pb-4">
              <div>
                <span className={`px-2.5 py-1 text-[11px] font-bold rounded-full font-mono uppercase ${statusColorCls[project.status]}`}>
                  {statusLabels[project.status]}
                </span>
                <h1 className="text-xl md:text-2xl font-extrabold mt-2.5 text-slate-800 dark:text-white">
                  {project.name}
                </h1>
              </div>

              {/* Progress gauge */}
              <div className="flex items-center gap-2 border border-slate-800/60 p-2 rounded-xl bg-slate-950/20">
                <span className="text-xs font-semibold text-slate-400">Hoàn thành:</span>
                <span className="font-mono text-sm font-black text-indigo-400">{project.progress}%</span>
              </div>
            </div>

            <div className="space-y-4">
              <div>
                <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">Mô tả mục tiêu đầu tư</h3>
                <p className={`text-sm leading-relaxed ${darkTheme ? 'text-slate-300' : 'text-slate-600'}`}>
                  {project.description}
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-4 border-t border-dashed border-slate-800">
                <div className="flex items-center gap-3">
                  <div className="p-2.5 rounded-xl bg-indigo-500/10 text-indigo-400">
                    <Calendar className="w-4 h-4" />
                  </div>
                  <div>
                    <span className="text-[10px] uppercase font-bold text-slate-400 block">Thời hạn bắt đầu</span>
                    <strong className="text-xs dark:text-slate-200 text-slate-800">{project.startDate}</strong>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <div className="p-2.5 rounded-xl bg-teal-500/10 text-teal-400">
                    <Calendar className="w-4 h-4" />
                  </div>
                  <div>
                    <span className="text-[10px] uppercase font-bold text-slate-400 block">Thời hạn kết lửng</span>
                    <strong className="text-xs dark:text-slate-200 text-slate-800">{project.endDate}</strong>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Guidelines notes */}
          <div className={`p-6 rounded-2xl border ${
            darkTheme ? 'bg-slate-900 border-slate-800 text-slate-400' : 'bg-slate-50 border-slate-200 text-slate-600'
          }`}>
            <span className="flex items-center gap-1.5 text-xs text-indigo-400 font-bold mb-2 uppercase">
              <ShieldAlert className="w-4 h-4" /> Hướng dẫn chuyên môn phòng hộ
            </span>
            <p className="text-[12px] leading-relaxed">
              Mọi tài liệu đính kèm, danh mục thẩm định, biểu đồ tài sản và báo cáo kiểm soát rủi ro đều cần phải tuân thủ nghiêm ngặt theo biên bản NDA và khuôn khổ ủy thác khách hàng. Bất cứ hành vi rò rỉ thông tin thuộc danh mục phân quyền cấp này sẽ bị xem xét trách nhiệm kỷ luật nghiêm ngặt.
            </p>
          </div>
        </div>

        {/* Right - Members & Assignment Area */}
        <div className="space-y-6">
          <div className={`p-6 rounded-2xl border shadow-sm ${
            darkTheme ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'
          }`}>
            <div className="flex justify-between items-center mb-4">
              <div>
                <h3 className="text-sm font-bold uppercase tracking-wider text-slate-800 dark:text-white">Thành viên tham gia ({project.members?.length || 0})</h3>
                <p className="text-[10px] text-indigo-400 font-semibold">Quyền của bạn: {roleLabels[project.currentUserPermissions?.roleInProject] || 'Khán giả'}</p>
              </div>

              {canManage && (
                <button
                  onClick={() => setIsAddMemberOpen(true)}
                  className="p-1.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg transition-all"
                  title="Thêm thành viên"
                >
                  <UserPlus2 className="w-4 h-4" />
                </button>
              )}
            </div>

            <div className="space-y-3.5">
              {project.members && project.members.length === 0 ? (
                <div className="text-center py-6 text-xs text-slate-500">Chưa có thành viên nào hoạt động trong dự án này.</div>
              ) : (
                project.members?.map((m) => (
                  <div 
                    key={m.id}
                    className="p-3 rounded-xl bg-slate-950/20 dark:bg-slate-950/40 border border-slate-800/80 flex justify-between items-center"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div className="p-1 px-2 rounded-lg bg-indigo-500/10 text-indigo-400 border border-indigo-500/10">
                        <UserCircle2 className="w-4 h-4" />
                      </div>
                      <div className="min-w-0">
                        <h4 className="text-xs font-bold truncate text-slate-700 dark:text-slate-100">{m.fullName}</h4>
                        <div className="flex items-center gap-1.5">
                          <span className="text-[10px] text-slate-400 truncate">{m.position}</span>
                          <span className="text-[9px] px-1 bg-teal-500/15 border border-teal-500/10 text-teal-400 rounded-sm font-mono uppercase">
                            {m.roleInProject}
                          </span>
                        </div>
                      </div>
                    </div>

                    {canManage && (
                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          onClick={() => {
                            setSelectedMember(m);
                            setIsEditRoleOpen(true);
                          }}
                          className="p-1 text-slate-400 hover:text-indigo-400 hover:bg-indigo-500/10 rounded"
                          title="Sửa vai trò"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => handleDeleteMember(m.id)}
                          className="p-1 text-slate-400 hover:text-rose-500 hover:bg-rose-500/10 rounded"
                          title="Loại khỏi dự án"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    )}
                  </div>
                ))
              )}
            </div>
          </div>
        </div>

      </div>

      {/* Embedded Modal controls */}
      <AddMemberToProjectModal 
        isOpen={isAddMemberOpen}
        onClose={() => setIsAddMemberOpen(false)}
        onAdd={handleAddMember}
        darkTheme={darkTheme}
      />

      {selectedMember && (
        <EditMemberRoleModal
          isOpen={isEditRoleOpen}
          onClose={() => {
            setIsEditRoleOpen(false);
            setSelectedMember(null);
          }}
          onSave={handleUpdateRole}
          currentRole={selectedMember.roleInProject}
          memberName={selectedMember.fullName}
          darkTheme={darkTheme}
          isProjectMember={true}
        />
      )}
    </div>
  );
};
