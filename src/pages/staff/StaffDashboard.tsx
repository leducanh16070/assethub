import React, { useEffect, useState } from 'react';
import { useOutletContext, Link } from 'react-router-dom';
import { motion } from 'motion/react';
import { 
  TrendingUp, 
  FolderGit2, 
  Wallet, 
  Clock, 
  CheckCircle2, 
  ChevronRight, 
  Plus, 
  ListTodo,
  Users,
  ShieldCheck,
  LucideIcon
} from 'lucide-react';
import { getStaffProfileApi, getStaffNotificationsApi, getStaffDashboardApi } from '../../services/staffApi';

interface DashboardStats {
  id: string;
  fullName: string;
  email: string;
  position: string;
  department: string;
  cumulativeCommissions: number;
  commissionOutstanding: number;
  kpi: string;
  rating: number;
  revenueTarget: string;
  revenueCurrent: string;
  roleType: string;
}

export const StaffDashboard: React.FC = () => {
  const { darkTheme, user } = useOutletContext<{ darkTheme: boolean; user: any }>();
  const [profile, setProfile] = useState<DashboardStats | null>(null);
  const [dashboardStats, setDashboardStats] = useState<any>(null);
  const [notifications, setNotifications] = useState<any[]>([]);
  const [tasks, setTasks] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadDashboardData = async () => {
      try {
        const prof = await getStaffProfileApi();
        setProfile(prof);

        const stats = await getStaffDashboardApi();
        setDashboardStats(stats);

        try {
          const notifs = await getStaffNotificationsApi();
          setNotifications(notifs.slice(0, 2));
        } catch {
          // Failsafe fallback
        }

        // Aggregate mock pending tasks inside projects
        setTasks([
          { id: 'tsk-v2', name: 'Lập báo cáo lợi nhuận ròng quý 2 quỹ đầu tư', project: 'Quỹ đầu tư V-Capital', status: 'pending', dueDate: '25/06/2026' },
          { id: 'tsk-v3', name: 'Giải ngân đợt 2 cho chuỗi cung ứng nông sản', project: 'Quỹ đầu tư V-Capital', status: 'pending', dueDate: '30/06/2026' },
          { id: 'tsk-e3', name: 'Thẩm định nợ đòn bẩy LTV Biệt thự Hồ Tràm', project: 'Dự án Elysium Trust', status: 'pending', dueDate: '22/06/2026' }
        ]);

      } catch (err) {
        console.error('Error loading staff dashboard data:', err);
      } finally {
        setLoading(false);
      }
    };

    loadDashboardData();
  }, []);

  if (loading) {
    return (
      <div className="h-96 flex items-center justify-center">
        <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-indigo-500"></div>
      </div>
    );
  }

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(amount);
  };

  const roleNameVn: Record<string, string> = {
    project_manager: 'Quản lý Dự án Trung cấp (Team Lead)',
    analyst: 'Chuyên viên Phân tích',
    compliance: 'Kiểm soát tuân thủ trưởng',
    hr: 'Nhân sự tuyển dụng',
    viewer: 'Ban quan sát / Viewer'
  };

  const isTeamLead = user?.role === 'project_manager' || profile?.roleType === 'project_manager' || (profile as any)?.can_manage_team;

  // Pie chart variables
  const activeCount = dashboardStats?.statusDistribution?.active || 0;
  const completedCount = dashboardStats?.statusDistribution?.completed || 0;
  const pendingCount = dashboardStats?.statusDistribution?.pending || 0;
  const totalStates = activeCount + completedCount + pendingCount || 1;

  const activePct = (activeCount / totalStates) * 100;
  const completedPct = (completedCount / totalStates) * 100;
  const pendingPct = (pendingCount / totalStates) * 100;

  return (
    <div className="space-y-8 animate-fade-in" id="staff-dashboard">
      {/* Welcome Banner */}
      <div className={`p-6 md:p-8 rounded-2xl border flex flex-col md:flex-row justify-between items-start md:items-center gap-4 shadow-sm ${
        darkTheme 
          ? 'bg-gradient-to-r from-slate-900 to-slate-800 border-slate-800' 
          : 'bg-gradient-to-r from-indigo-50 to-white border-slate-200'
      }`}>
        <div>
          <span className="text-xs font-semibold tracking-wider text-indigo-500 uppercase">Hệ Thống Phân Nhiệm Plutus</span>
          <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight mt-1 text-slate-800 dark:text-white">
            Chào mừng trở lại, {user?.name}!
          </h1>
          <p className={`text-sm mt-1.5 ${darkTheme ? 'text-slate-400' : 'text-slate-600'}`}>
            Phòng ban: <strong className="font-semibold">{profile?.department}</strong> | Vai trò: <strong className="text-indigo-500 font-semibold">{roleNameVn[user?.role] || 'Nhân sự'}</strong>.
          </p>
        </div>
        <div className="flex gap-2">
          <Link
            to="/staff/profile"
            className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold rounded-xl transition-all shadow-md shadow-indigo-600/10 shrink-0"
          >
            Chỉnh sửa liên hệ
          </Link>
          <Link
            to="/staff/projects"
            className={`px-4 py-2 text-xs font-semibold rounded-xl border transition-all shrink-0 ${
              darkTheme 
                ? 'border-slate-700 bg-slate-850 hover:bg-slate-800 text-slate-200' 
                : 'border-slate-200 bg-white hover:bg-slate-50 text-slate-700'
            }`}
          >
            Xem dự án của tôi
          </Link>
        </div>
      </div>

      {/* Grid Status Metrics */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5" id="dashboard-metric-cards">
        <motion.div 
          whileHover={{ y: -4 }}
          className={`p-5 rounded-2xl border shadow-sm ${darkTheme ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'}`}
        >
          <div className="flex justify-between items-start">
            <div>
              <p className="text-xs font-medium text-slate-400 uppercase tracking-widest">KPI Đạt được</p>
              <h3 className="text-2xl font-bold font-mono tracking-tight mt-1.5">{profile?.kpi || '85%'}</h3>
            </div>
            <div className="p-2.5 bg-indigo-500/10 text-indigo-400 rounded-xl">
              <TrendingUp className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-4 flex items-center justify-between text-xs text-slate-400">
            <span>Tiến trình hoàn thành:</span>
            <span className="font-bold text-indigo-400">{profile?.revenueCurrent || 'N/A'}</span>
          </div>
          <div className="mt-2 w-full bg-slate-100 dark:bg-slate-950/40 rounded-full h-1.5 overflow-hidden">
            <div 
              className="bg-indigo-500 h-full rounded-full" 
              style={{ width: `${profile?.kpi ? parseInt(profile.kpi) : 85}%` }}
            />
          </div>
        </motion.div>

        <motion.div 
          whileHover={{ y: -4 }}
          className={`p-5 rounded-2xl border shadow-sm ${darkTheme ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'}`}
        >
          <div className="flex justify-between items-start">
            <div>
              <p className="text-xs font-medium text-slate-400 uppercase tracking-widest">Phân bổ Dự án</p>
              <h3 className="text-2xl font-bold font-mono tracking-tight mt-1.5">{dashboardStats?.projectCount || 0}</h3>
            </div>
            <div className="p-2.5 bg-teal-500/10 text-teal-400 rounded-xl">
              <FolderGit2 className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-4 flex items-center gap-1.5 text-xs text-slate-400">
            <span className="inline-block w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            <span>Đang hoạt động trên các danh mục đầu tư</span>
          </div>
          <div className="mt-3.5 text-xs text-indigo-400 flex justify-between font-medium">
            <span>Quyền hạn dự án:</span>
            <span className="capitalize">{user?.role === 'viewer' ? 'Xem báo cáo' : 'Đóng góp ý kiến'}</span>
          </div>
        </motion.div>

        {isTeamLead ? (
          <motion.div 
            whileHover={{ y: -4 }}
            className={`p-5 rounded-2xl border shadow-sm ${darkTheme ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'}`}
          >
            <div className="flex justify-between items-start">
              <div>
                <p className="text-xs font-medium text-slate-400 uppercase tracking-widest">Thành viên team</p>
                <h3 className="text-2xl font-bold font-mono tracking-tight mt-1.5 text-indigo-400">{dashboardStats?.teamMembersCount || 0}</h3>
              </div>
              <div className="p-2.5 bg-indigo-500/10 text-indigo-400 rounded-xl">
                <Users className="w-5 h-5" />
              </div>
            </div>
            <div className="mt-4 flex items-center justify-between text-xs text-slate-400">
              <span>Trạng thái nhóm:</span>
              <span className="font-bold text-indigo-400">Team Lead kích hoạt</span>
            </div>
            <div className="mt-3 text-xs flex justify-between text-slate-500">
              <span>Đặc quyền:</span>
              <span className="text-teal-500 font-semibold">Thêm/Xóa/Sửa Thành viên</span>
            </div>
          </motion.div>
        ) : (
          <motion.div 
            whileHover={{ y: -4 }}
            className={`p-5 rounded-2xl border shadow-sm ${darkTheme ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'}`}
          >
            <div className="flex justify-between items-start">
              <div>
                <p className="text-xs font-medium text-slate-400 uppercase tracking-widest">Nhiệm vụ ưu tiên</p>
                <h3 className="text-2xl font-bold font-mono tracking-tight mt-1.5 text-amber-500">{dashboardStats?.pendingTasksCount || 0}</h3>
              </div>
              <div className="p-2.5 bg-amber-500/10 text-amber-400 rounded-xl">
                <ListTodo className="w-5 h-5" />
              </div>
            </div>
            <div className="mt-4 flex items-center justify-between text-xs text-slate-400">
              <span>Trạng thái:</span>
              <span className="font-bold text-amber-500">Chờ hoàn tất</span>
            </div>
            <div className="mt-3 text-xs flex justify-between text-slate-500">
              <span>Xem chi tiết:</span>
              <span className="text-indigo-400 font-semibold hover:underline">Vào tab Dự án</span>
            </div>
          </motion.div>
        )}

        <motion.div 
          whileHover={{ y: -4 }}
          className={`p-5 rounded-2xl border shadow-sm ${darkTheme ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'}`}
        >
          <div className="flex justify-between items-start">
            <div>
              <p className="text-xs font-medium text-slate-400 uppercase tracking-widest">Hoa hồng chờ chi trả</p>
              <h3 className="text-xl font-extrabold font-mono tracking-tight mt-1.5 text-amber-500">
                {profile?.commissionOutstanding ? formatCurrency(profile.commissionOutstanding) : formatCurrency(45000000)}
              </h3>
            </div>
            <div className="p-2.5 bg-amber-500/10 text-amber-400 rounded-xl">
              <Wallet className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-4 flex items-center justify-between text-xs text-slate-400">
            <span>Đánh giá nghiệp vụ:</span>
            <span className="font-bold text-indigo-400">{profile?.rating || 5}.0 ★</span>
          </div>
          <div className="mt-2 text-xs flex justify-between text-slate-500">
            <span>Lũy kế đã nhận:</span>
            <span className="text-emerald-500 font-bold">
              {profile?.cumulativeCommissions ? formatCurrency(profile.cumulativeCommissions) : formatCurrency(120000000)}
            </span>
          </div>
        </motion.div>
      </div>

      {/* Primary Split View: Left (Projects & Charts), Right (Tasks & Announcements) */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Side: Workload Projects & Status Donut Chart */}
        <div className="lg:col-span-2 space-y-6">
          
          {/* Status Distribution Donut Chart */}
          <div className={`p-6 rounded-2xl border shadow-sm ${darkTheme ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'}`}>
            <h3 className="text-sm font-bold uppercase tracking-wider mb-4 text-slate-800 dark:text-white flex items-center gap-2">
              <ShieldCheck className="w-5 h-5 text-indigo-400" /> Phân bố trạng thái dự án của team
            </h3>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-center">
              {/* Custom SVG Donut Chart */}
              <div className="flex justify-center relative py-4">
                <svg width="180" height="180" viewBox="0 0 36 36" className="transform -rotate-90">
                  <circle cx="18" cy="18" r="15.915" fill="none" stroke={darkTheme ? "#1e293b" : "#f1f5f9"} strokeWidth="3" />
                  
                  {/* Completed Segment (Emerald) */}
                  <circle 
                    cx="18" cy="18" r="15.915" 
                    fill="none" 
                    stroke="#10b981" 
                    strokeWidth="3.2" 
                    strokeDasharray={`${completedPct} ${100 - completedPct}`} 
                    strokeDashoffset="0" 
                  />
                  
                  {/* Active Segment (Indigo) */}
                  <circle 
                    cx="18" cy="18" r="15.915" 
                    fill="none" 
                    stroke="#6366f1" 
                    strokeWidth="3.2" 
                    strokeDasharray={`${activePct} ${100 - activePct}`} 
                    strokeDashoffset={-completedPct} 
                  />

                  {/* Pending Segment (Amber) */}
                  <circle 
                    cx="18" cy="18" r="15.915" 
                    fill="none" 
                    stroke="#f59e0b" 
                    strokeWidth="3.2" 
                    strokeDasharray={`${pendingPct} ${100 - pendingPct}`} 
                    strokeDashoffset={-(completedPct + activePct)} 
                  />
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                  <span className="text-2xl font-black font-mono text-slate-800 dark:text-white">
                    {dashboardStats?.projectCount || 0}
                  </span>
                  <span className="text-[10px] uppercase font-bold text-slate-400">Dự án</span>
                </div>
              </div>

              {/* Chart Legend with Metrics */}
              <div className="space-y-4">
                <div className="flex items-center justify-between p-2 rounded-xl bg-indigo-500/5 border border-indigo-500/10">
                  <div className="flex items-center gap-2">
                    <span className="w-3.5 h-3.5 rounded-full bg-indigo-500 text-transparent">●</span>
                    <span className="text-xs font-semibold text-slate-600 dark:text-slate-300">Đang triển khai (Active)</span>
                  </div>
                  <span className="font-mono text-xs font-bold text-indigo-400">{activeCount} ({activePct.toFixed(0)}%)</span>
                </div>

                <div className="flex items-center justify-between p-2 rounded-xl bg-emerald-500/5 border border-emerald-500/10">
                  <div className="flex items-center gap-2">
                    <span className="w-3.5 h-3.5 rounded-full bg-emerald-500 text-transparent">●</span>
                    <span className="text-xs font-semibold text-slate-600 dark:text-slate-300">Đã hoàn thành (Done)</span>
                  </div>
                  <span className="font-mono text-xs font-bold text-emerald-400">{completedCount} ({completedPct.toFixed(0)}%)</span>
                </div>

                <div className="flex items-center justify-between p-2 rounded-xl bg-amber-500/5 border border-amber-500/10">
                  <div className="flex items-center gap-2">
                    <span className="w-3.5 h-3.5 rounded-full bg-amber-500 text-transparent">●</span>
                    <span className="text-xs font-semibold text-slate-600 dark:text-slate-300">Chờ rà soát (Pending/Hold)</span>
                  </div>
                  <span className="font-mono text-xs font-bold text-amber-500">{pendingCount} ({pendingPct.toFixed(0)}%)</span>
                </div>
              </div>
            </div>
          </div>

          <div className={`p-6 rounded-2xl border shadow-sm ${darkTheme ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'}`}>
            <div className="flex justify-between items-center mb-6">
              <div className="flex items-center gap-2">
                <FolderGit2 className="w-5 h-5 text-indigo-500" />
                <h2 className="text-lg font-bold tracking-tight text-slate-800 dark:text-white">Dự án được phân nhiệm gần nhất</h2>
              </div>
              <Link 
                to="/staff/projects" 
                className="text-xs text-indigo-500 hover:text-indigo-400 flex items-center gap-0.5 font-semibold"
              >
                Danh sách dự án <ChevronRight className="w-4 h-4" />
              </Link>
            </div>

            <div className="space-y-4">
              {(dashboardStats?.recentProjects || []).map((project: any) => (
                <div 
                  key={project.id}
                  className={`p-4 rounded-xl border transition-colors flex flex-col md:flex-row justify-between items-start md:items-center gap-4 ${
                    darkTheme ? 'bg-slate-950/40 border-slate-800/80 hover:bg-slate-850' : 'bg-slate-50 border-slate-100 hover:bg-slate-100/50'
                  }`}
                >
                  <div className="space-y-1 min-w-0 flex-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="px-2 py-0.5 rounded bg-indigo-500/10 text-indigo-400 text-[10px] font-mono font-bold tracking-wider">
                        {project.code}
                      </span>
                      <h4 className="text-sm font-bold truncate text-slate-700 dark:text-slate-100">{project.name}</h4>
                    </div>
                    <span className="inline-block px-2 py-0.5 text-[10px] rounded bg-teal-500/10 text-teal-400 font-semibold uppercase">
                      Trạng thái: {project.status === 'active' ? 'Hoạt động' : project.status === 'completed' ? 'Hoàn tất' : 'Đang xử lý'}
                    </span>
                  </div>

                  <div className="flex md:flex-col items-end shrink-0 gap-4 md:gap-1.5 w-full md:w-auto border-t md:border-t-0 border-inherit pt-3 md:pt-0 justify-between md:justify-center">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-semibold text-slate-400">Tiến trình:</span>
                      <span className="font-mono text-xs font-bold text-indigo-400">{project.progress}%</span>
                    </div>
                    <Link
                      to={`/staff/projects?id=${project.id}`}
                      className="px-3 py-1 bg-indigo-500/10 text-indigo-400 hover:bg-indigo-500 hover:text-white rounded-lg text-[11px] font-semibold transition-all border border-indigo-500/20"
                    >
                      Mở Không Gian Việc
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right Side: Tasks Matrix & Corporate Notices */}
        <div className="space-y-6">
          {/* Active Tasks list */}
          <div className={`p-6 rounded-2xl border shadow-sm ${darkTheme ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'}`}>
            <div className="flex justify-between items-center mb-5">
              <div className="flex items-center gap-2">
                <ListTodo className="w-5 h-5 text-indigo-500" />
                <h3 className="text-sm font-bold uppercase tracking-wider text-slate-800 dark:text-white">Nhiệm vụ sắp tới</h3>
              </div>
              <span className="px-1.5 py-0.5 rounded bg-amber-500/10 text-[10px] font-mono text-amber-400 font-bold">CHỜ XỬ LÝ</span>
            </div>

            {tasks.length === 0 ? (
              <div className="text-center py-6 text-xs text-slate-500">Không có nhiệm vụ ưu tiên chờ giải quyết nào.</div>
            ) : (
              <div className="space-y-3">
                {tasks.map((tsk) => (
                  <div 
                    key={tsk.id}
                    className={`p-3.5 rounded-xl border flex gap-3 text-left ${darkTheme ? 'bg-slate-950/30 border-slate-800/60' : 'bg-slate-50 border-slate-100'}`}
                  >
                    <CheckCircle2 className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
                    <div className="space-y-1 min-w-0 flex-1">
                      <p className="text-xs font-semibold truncate leading-tight dark:text-slate-200 text-slate-700">{tsk.name}</p>
                      <div className="flex justify-between items-center text-[10px] text-slate-400">
                        <span className="truncate">{tsk.project}</span>
                        <span className="font-bold flex items-center gap-0.5 shrink-0 text-amber-500">
                          <Clock className="w-3.5 h-3.5" />
                          Hạn: {tsk.dueDate}
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Internal Corporate Alerts */}
          <div className={`p-6 rounded-2xl border shadow-sm ${darkTheme ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'}`}>
            <div className="flex justify-between items-center mb-5">
              <h3 className="text-sm font-bold uppercase tracking-wider text-slate-800 dark:text-white">Bảng tin ban điều hành</h3>
              <Link 
                to="/staff/notifications" 
                className="text-[11px] font-semibold text-indigo-500 hover:text-indigo-400 flex items-center"
              >
                Xem hết <ChevronRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            <div className="space-y-4">
              {notifications.map((notif) => (
                <div 
                  key={notif.id}
                  className="space-y-2 pb-4 border-b border-dashed border-slate-200 dark:border-slate-800 last:border-0 last:pb-0"
                >
                  <div className="flex justify-between items-center gap-2">
                    <span className="px-1.5 py-0.5 rounded bg-indigo-500/10 text-indigo-400 text-[9px] font-bold uppercase">
                      {notif.tag}
                    </span>
                    <span className="text-[10px] text-slate-500">{notif.time}</span>
                  </div>
                  <h4 className="text-xs font-bold leading-snug dark:text-slate-200 text-slate-800">
                    {notif.title}
                  </h4>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 line-clamp-2 leading-relaxed">
                    {notif.content}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
