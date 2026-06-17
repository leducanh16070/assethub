import React, { useEffect, useState } from 'react';
import { useOutletContext, useSearchParams, Link } from 'react-router-dom';
import { motion } from 'motion/react';
import { 
  FolderGit2, 
  CheckCircle2, 
  Clock, 
  Users, 
  Lock, 
  ShieldAlert, 
  Info, 
  CheckSquare, 
  Square,
  Plus,
  Trash2,
  AlertCircle
} from 'lucide-react';
import { getStaffProjectsApi, getStaffProjectTasksApi, getStaffTeamApi } from '../../services/staffApi';

interface Project {
  id: string;
  code: string;
  name: string;
  description: string;
  status: string;
  progress: number;
  roleInProject: string;
}

interface ProjectTask {
  id: string;
  name: string;
  status: 'completed' | 'pending';
  dueDate: string;
}

interface TeamMember {
  id: string;
  name: string;
  email: string;
  role: string;
  status: string;
  phone: string;
  avatarBg: string;
}

export const StaffProjects: React.FC = () => {
  const { darkTheme, user } = useOutletContext<{ darkTheme: boolean; user: any }>();
  const [searchParams, setSearchParams] = useSearchParams();
  const [projects, setProjects] = useState<Project[]>([]);
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);
  const [tasks, setTasks] = useState<ProjectTask[]>([]);
  const [team, setTeam] = useState<TeamMember[]>([]);
  
  // States for adding mock team members as PM
  const [newMemberEmail, setNewMemberEmail] = useState('');
  const [newMemberName, setNewMemberName] = useState('');
  const [newMemberRole, setNewMemberRole] = useState('Chuyên viên Phân tích Asset');
  const [successMsg, setSuccessMsg] = useState('');

  const [loading, setLoading] = useState(true);
  const [loadingDetails, setLoadingDetails] = useState(false);
  const [activeTab, setActiveTab] = useState<'tasks' | 'team'>('tasks');

  useEffect(() => {
    const loadProjects = async () => {
      try {
        const data = await getStaffProjectsApi();
        setProjects(data);
        
        // Check if there is a query param for specific project id
        const queryId = searchParams.get('id');
        const proj = data.find((p: Project) => p.id === queryId) || data[0] || null;
        setSelectedProject(proj);
      } catch (err) {
        console.error('Error loading staff projects:', err);
      } finally {
        setLoading(false);
      }
    };
    loadProjects();
  }, [searchParams]);

  useEffect(() => {
    if (!selectedProject) return;

    const loadProjectDetails = async () => {
      setLoadingDetails(true);
      try {
        // Fetch tasks
        const tskData = await getStaffProjectTasksApi(selectedProject.id);
        setTasks(tskData);

        // Fetch team (only PM can access /team endpoint securely, otherwise we query locally or show restricted)
        if (user.role === 'project_manager') {
          const teamData = await getStaffTeamApi();
          setTeam(teamData);
        } else {
          // Mock visible members for non-PM read-only view
          setTeam([
            { id: 'T1', name: 'Phạm Quốc Đạt', email: 'analyst@demo.com', role: 'Chuyên viên Phân tích Asset', status: 'Online', phone: '+84 944 555 666', avatarBg: 'bg-teal-500' },
            { id: 'T2', name: 'Lê Thị Hoài Thu', email: 'compliance@demo.com', role: 'Kiểm soát tuân thủ trưởng', status: 'Online', phone: '+84 909 888 111', avatarBg: 'bg-indigo-500' }
          ]);
        }
      } catch (err) {
        console.error('Error loading project details:', err);
      } finally {
        setLoadingDetails(false);
      }
    };

    loadProjectDetails();
  }, [selectedProject, user.role]);

  const selectProject = (proj: Project) => {
    setSelectedProject(proj);
    setSearchParams({ id: proj.id });
  };

  const handleToggleTask = (taskId: string) => {
    setTasks(prev => prev.map(t => {
      if (t.id === taskId) {
        return { ...t, status: t.status === 'completed' ? 'pending' : 'completed' };
      }
      return t;
    }));
  };

  const handleAddTeamMember = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMemberName || !newMemberEmail) return;

    const newM: TeamMember = {
      id: `T-${Date.now()}`,
      name: newMemberName,
      email: newMemberEmail,
      role: newMemberRole,
      status: 'Online',
      phone: '+84 900 111 222',
      avatarBg: 'bg-indigo-600'
    };

    setTeam(prev => [...prev, newM]);
    setNewMemberName('');
    setNewMemberEmail('');
    setSuccessMsg(`Đã gán và mời ${newM.name} tham dự ban nghiên cứu dự án thành công.`);
    
    setTimeout(() => {
      setSuccessMsg('');
    }, 4000);
  };

  const handleRemoveTeamMember = (id: string, name: string) => {
    setTeam(prev => prev.filter(t => t.id !== id));
    setSuccessMsg(`Đã thu hồi quyền chỉ huy của ${name} trong phân vụ này.`);
    setTimeout(() => {
      setSuccessMsg('');
    }, 4000);
  };

  if (loading) {
    return (
      <div className="h-96 flex items-center justify-center">
        <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-indigo-500"></div>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 animate-fade-in" id="staff-projects-page">
      {/* Left Sidebar: Projects List */}
      <div className="space-y-4">
        <div className="flex items-center gap-2 mb-4">
          <FolderGit2 className="text-indigo-500 w-6 h-6" />
          <h2 className="text-xl font-extrabold tracking-tight">Cơ cấu dự án ủy thác</h2>
        </div>

        <div className="space-y-3">
          {projects.map((proj) => {
            const isSelected = selectedProject?.id === proj.id;
            return (
              <button
                key={proj.id}
                onClick={() => selectProject(proj)}
                className={`w-full text-left p-5 rounded-2xl border text-sm transition-all focus:outline-none ${
                  isSelected 
                    ? 'bg-indigo-600 border-indigo-600 text-white shadow-lg shadow-indigo-600/10' 
                    : darkTheme 
                      ? 'bg-slate-900 border-slate-800 hover:border-slate-700 text-slate-300' 
                      : 'bg-white border-slate-200 hover:border-slate-300 text-slate-700'
                }`}
              >
                <div className="flex justify-between items-start mb-2">
                  <span className={`px-2 py-0.5 rounded font-mono text-[9px] font-bold tracking-wider ${
                    isSelected ? 'bg-white/20 text-white' : 'bg-indigo-500/10 text-indigo-400'
                  }`}>
                    {proj.code}
                  </span>
                  {isSelected ? null : (
                    <span className="text-[10px] text-slate-400 flex items-center gap-1 capitalize font-medium">
                      {proj.roleInProject === 'manager' ? 'Điều phối PM' : proj.roleInProject === 'analyst' ? 'Phân tích' : 'Quan sát'}
                    </span>
                  )}
                </div>
                <h3 className="font-bold text-sm mb-1 line-clamp-1">{proj.name}</h3>
                <p className={`text-xs mb-3 line-clamp-2 leading-relaxed ${
                  isSelected ? 'text-indigo-100' : darkTheme ? 'text-slate-400' : 'text-slate-500'
                }`}>
                  {proj.description}
                </p>
                <div className="flex justify-between items-center bg-black/10 py-1 px-3 rounded-lg text-[11px] font-medium">
                  <span>Tiến trình hoàn tất mục tiêu:</span>
                  <span className="font-mono font-bold text-teal-400 dark:text-emerald-400">{proj.progress}%</span>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Right Content Canvas: Project details & interactive workspace */}
      <div className="lg:col-span-2 space-y-6">
        {selectedProject ? (
          <div className={`p-6 rounded-2xl border shadow-sm ${darkTheme ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'}`}>
            {/* Project Header details */}
            <div className="pb-6 border-b border-inherit space-y-2">
              <div className="flex items-center gap-2">
                <span className="px-2 py-0.5 rounded bg-indigo-500/10 text-indigo-400 text-xs font-mono font-bold tracking-widest">
                  {selectedProject.code}
                </span>
                <span className="text-xs bg-teal-500/10 text-teal-400 px-2 py-0.5 rounded-full font-bold">
                  PORTFOLIO ACTIVE
                </span>
              </div>
              <h2 className="text-xl md:text-2xl font-extrabold tracking-tight dark:text-white text-slate-900">
                {selectedProject.name}
              </h2>
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mt-2">
                <p className={`text-xs leading-relaxed max-w-xl ${darkTheme ? 'text-slate-400' : 'text-slate-600'}`}>
                  {selectedProject.description}
                </p>
                <Link
                  to={`/staff/projects/${selectedProject.id}`}
                  className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold rounded-xl shadow-lg shadow-indigo-600/15 transition-all shrink-0 inline-flex items-center gap-1"
                >
                  Chi tiết & Phân nhiệm →
                </Link>
              </div>
            </div>

            {/* View Selection Tabs */}
            <div className="flex border-b border-inherit mt-6">
              <button
                onClick={() => setActiveTab('tasks')}
                className={`px-4 py-2.5 text-xs font-semibold tracking-wider uppercase border-b-2 transition-all cursor-pointer ${
                  activeTab === 'tasks' 
                    ? 'border-indigo-500 text-indigo-400' 
                    : 'border-transparent text-slate-400 hover:text-slate-300'
                }`}
              >
                Các nhiệm vụ bàn giao ({tasks.length})
              </button>
              <button
                onClick={() => setActiveTab('team')}
                className={`px-4 py-2.5 text-xs font-semibold tracking-wider uppercase border-b-2 transition-all cursor-pointer ${
                  activeTab === 'team' 
                    ? 'border-indigo-500 text-indigo-400' 
                    : 'border-transparent text-slate-400 hover:text-slate-300'
                }`}
              >
                Đội ngũ điều phối & giải quyết ({team.length})
              </button>
            </div>

            {/* Displaying loading indicator inside details */}
            {loadingDetails ? (
              <div className="py-20 flex items-center justify-center">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-500"></div>
              </div>
            ) : (
              <div className="py-6">
                {/* Active Tab Panel 1: Tasks list */}
                {activeTab === 'tasks' && (
                  <div className="space-y-4">
                    <div className="flex justify-between items-center mb-2">
                      <h3 className="text-sm font-bold uppercase tracking-wider text-slate-400">Cam kết nghiệp vụ & Checkoff</h3>
                      <span className="text-[10px] text-slate-500 flex items-center gap-1">
                        <Info className="w-3.5 h-3.5" /> Chạm vào checkbox để cập nhật trạng thái
                      </span>
                    </div>

                    <div className="space-y-2.5">
                      {tasks.map((task) => (
                        <div
                          key={task.id}
                          className={`p-4 rounded-xl border flex gap-3 text-left transition-colors items-center justify-between ${
                            task.status === 'completed' 
                              ? 'bg-slate-950/20 border-slate-800/40 opacity-75' 
                              : darkTheme 
                                ? 'bg-slate-950/40 border-slate-800 hover:border-slate-700' 
                                : 'bg-slate-50 border-slate-100 hover:bg-slate-100'
                          }`}
                        >
                          <div className="flex items-center gap-3 min-w-0 pr-4">
                            <button 
                              onClick={() => handleToggleTask(task.id)}
                              className="text-indigo-400 hover:text-indigo-300 shrink-0 cursor-pointer"
                              id={`toggle-${task.id}`}
                            >
                              {task.status === 'completed' 
                                ? <CheckSquare className="w-5.5 h-5.5 text-emerald-500" /> 
                                : <Square className="w-5.5 h-5.5 text-slate-500 hover:text-indigo-400" />
                              }
                            </button>
                            <span className={`text-sm font-medium leading-normal block ${
                              task.status === 'completed' ? 'line-through text-slate-500' : 'dark:text-slate-200'
                            }`}>
                              {task.name}
                            </span>
                          </div>

                          <span className={`text-[11px] shrink-0 font-mono flex items-center gap-1 font-bold ${
                            task.status === 'completed' ? 'text-emerald-500' : 'text-amber-500'
                          }`}>
                            {task.status === 'completed' ? 'Hoàn tất' : 'Hạn: ' + task.dueDate}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Active Tab Panel 2: Team control list */}
                {activeTab === 'team' && (
                  <div className="space-y-6">
                    {/* Role Warning / Indicator */}
                    <div className={`p-4 rounded-xl border flex items-start gap-3 text-xs leading-relaxed ${
                      user.role === 'project_manager' 
                        ? 'bg-indigo-500/5 border-indigo-500/20 text-indigo-400' 
                        : 'bg-amber-500/5 border-amber-500/20 text-amber-400'
                    }`}>
                      {user.role === 'project_manager' ? (
                        <>
                          <ShieldAlert className="w-5.5 h-5.5 shrink-0 text-indigo-500" />
                          <div>
                            <strong className="font-semibold text-indigo-300">QUYỀN HẠN: PROJECT_MANAGER</strong>
                            <p className="mt-0.5">Bạn có đầy đủ quyền hạn chỉ huy đội ngũ, gán thêm cộng tác viên đầu tư, pháp lý hoặc bãi bỏ vị trí nhân sự.</p>
                          </div>
                        </>
                      ) : (
                        <>
                          <Lock className="w-5.5 h-5.5 shrink-0 text-amber-500" />
                          <div>
                            <strong className="font-semibold text-amber-300">QUYỀN HẠN: READ_ONLY ({user.role.toUpperCase()})</strong>
                            <p className="mt-0.5">Bạn chỉ có quyền xem thông tin phân bổ ban vận hành. Mọi quy trình gán team mới đều chỉ được cho phép bởi Project Manager chỉ định.</p>
                          </div>
                        </>
                      )}
                    </div>

                    {successMsg && (
                      <motion.div 
                        initial={{ opacity: 0, y: -5 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="rounded-xl bg-emerald-500/10 border border-emerald-500/20 p-3.5 text-xs text-emerald-400 font-semibold"
                      >
                        {successMsg}
                      </motion.div>
                    )}

                    {/* Team Selections Grid */}
                    <div className="space-y-3">
                      <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400">Danh bộ vận hành dự án hiện hành</h4>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {team.map((member) => (
                          <div 
                            key={member.id}
                            className={`p-4 rounded-xl border flex justify-between items-start ${
                              darkTheme ? 'bg-slate-950/40 border-slate-800/80' : 'bg-slate-50 border-slate-100'
                            }`}
                          >
                            <div className="flex gap-3 min-w-0 pr-4">
                              <div className={`w-9 h-9 rounded-lg flex items-center justify-center text-white shrink-0 font-bold ${member.avatarBg}`}>
                                {member.name.split(' ').pop()?.charAt(0) || 'S'}
                              </div>
                              <div className="min-w-0">
                                <h5 className="text-xs font-bold truncate dark:text-slate-100 text-slate-800">{member.name}</h5>
                                <p className="text-[10px] text-slate-500 truncate">{member.email}</p>
                                <span className="inline-block mt-1 px-1.5 py-0.2 rounded bg-indigo-500/10 text-indigo-400 text-[9px] font-bold">
                                  {member.role}
                                </span>
                              </div>
                            </div>

                            {user.role === 'project_manager' && (
                              <button
                                onClick={() => handleRemoveTeamMember(member.id, member.name)}
                                className="text-slate-500 hover:text-rose-500 p-1 rounded-lg hover:bg-rose-500/10 transition-colors"
                                id={`remove-team-${member.id}`}
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            )}
                          </div>
                      ))}
                      </div>
                    </div>

                    {/* PM Form to add team members */}
                    {user.role === 'project_manager' && (
                      <div className={`p-5 rounded-xl border mt-6 ${darkTheme ? 'bg-slate-950/30 border-slate-800' : 'bg-slate-100/50 border-slate-200'}`}>
                        <h4 className="text-xs font-bold uppercase tracking-wider mb-3 flex items-center gap-1.5 text-indigo-400">
                          <Plus className="w-4.5 h-4.5" /> Gán ủy thác nhân sự mới
                        </h4>
                        
                        <form onSubmit={handleAddTeamMember} className="grid grid-cols-1 md:grid-cols-3 gap-3">
                          <input
                            type="text"
                            required
                            value={newMemberName}
                            onChange={(e) => setNewMemberName(e.target.value)}
                            placeholder="Tên nhân sự đầy đủ..."
                            className="p-2 py-1.5 bg-slate-950/60 border border-slate-800 rounded-lg text-xs font-medium placeholder-slate-500 focus:outline-none focus:ring-1 focus:ring-indigo-500 text-slate-100"
                          />
                          <input
                            type="email"
                            required
                            value={newMemberEmail}
                            onChange={(e) => setNewMemberEmail(e.target.value)}
                            placeholder="Email xác định..."
                            className="p-2 py-1.5 bg-slate-950/60 border border-slate-800 rounded-lg text-xs font-medium placeholder-slate-500 focus:outline-none focus:ring-1 focus:ring-indigo-500 text-slate-100"
                          />
                          <div className="flex gap-2">
                            <select
                              value={newMemberRole}
                              onChange={(e) => setNewMemberRole(e.target.value)}
                              className="p-2 py-1.5 bg-slate-150 dark:bg-slate-950/60 border border-slate-800 rounded-lg text-xs font-semibold focus:outline-none shrink-0"
                            >
                              <option value="Chuyên viên Phân tích Asset">Phân tích (Analyst)</option>
                              <option value="Môi Giới Tài sản">Môi giới (Relationship Manager)</option>
                              <option value="Kiểm soát rủi ro">Tuyển dung / Nhân sự</option>
                            </select>
                            <button
                              type="submit"
                              className="flex-1 bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-xs py-1.5 px-3 rounded-lg flex items-center justify-center gap-1 shadow-md shadow-indigo-600/15"
                            >
                              Gửi lời mời
                            </button>
                          </div>
                        </form>
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}
          </div>
        ) : (
          <div className="text-center py-20 text-slate-500">
            Không tìm thấy dự án được gán quyền phù hợp nào.
          </div>
        )}
      </div>
    </div>
  );
};
