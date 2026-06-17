import React, { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate, Outlet } from 'react-router-dom';
import { motion } from 'motion/react';
import { 
  LayoutDashboard, 
  FolderGit2, 
  TrendingUp, 
  UserSquare2, 
  Bell, 
  LogOut, 
  Sun, 
  Moon, 
  Menu, 
  X, 
  ShieldAlert,
  User,
  CheckCircle2,
  Users
} from 'lucide-react';

interface StaffUser {
  id: string;
  name: string;
  email: string;
  role: string;
}

export const StaffLayout: React.FC = () => {
  const [user, setUser] = useState<StaffUser | null>(null);
  const [darkTheme, setDarkTheme] = useState(true);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    let saved = localStorage.getItem('staff_auth_user');
    let token = localStorage.getItem('staff_access_token');
    
    if (!saved || !token) {
      const generalUser = localStorage.getItem('auth_user');
      const generalToken = localStorage.getItem('access_token');
      if (generalUser && generalToken) {
        try {
          const parsed = JSON.parse(generalUser);
          if (parsed && ['admin', 'hr', 'project_manager'].includes(parsed.role)) {
            localStorage.setItem('staff_auth_user', generalUser);
            localStorage.setItem('staff_access_token', generalToken);
            saved = generalUser;
            token = generalToken;
          }
        } catch (e) {}
      }
    }

    if (!saved || !token) {
      navigate('/staff/login');
      return;
    }

    try {
      setUser(JSON.parse(saved));
    } catch {
      navigate('/staff/login');
    }
  }, [navigate]);

  useEffect(() => {
    // Sync theme with document class list
    if (darkTheme) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [darkTheme]);

  const handleLogout = () => {
    localStorage.removeItem('staff_access_token');
    localStorage.removeItem('staff_auth_user');
    navigate('/staff/login');
  };

  if (!user) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-500"></div>
      </div>
    );
  }

  const roleLabels: Record<string, { label: string; bg: string; border: string; text: string }> = {
    project_manager: { label: 'Project Manager', bg: 'bg-indigo-500/10', border: 'border-indigo-500/30', text: 'text-indigo-400' },
    analyst: { label: 'Financial Analyst', bg: 'bg-teal-500/10', border: 'border-teal-500/30', text: 'text-teal-400' },
    compliance: { label: 'Compliance Officer', bg: 'bg-amber-500/10', border: 'border-amber-500/30', text: 'text-amber-400' },
    hr: { label: 'HR Generalist', bg: 'bg-pink-500/10', border: 'border-pink-500/30', text: 'text-pink-400' },
    viewer: { label: 'Internal Viewer', bg: 'bg-slate-500/10', border: 'border-slate-500/30', text: 'text-slate-400' },
    admin: { label: 'System Administrator', bg: 'bg-rose-500/10', border: 'border-rose-500/30', text: 'text-rose-400' }
  };

  const badge = roleLabels[user.role] || { label: 'Staff member', bg: 'bg-slate-500/10', border: 'border-slate-500/30', text: 'text-slate-400' };

  const menuItems = [
    { label: 'Tổng quan', path: '/staff/dashboard', icon: LayoutDashboard },
    { label: 'Dự án phân công', path: '/staff/projects', icon: FolderGit2 },
    { label: 'Team của tôi', path: '/staff/team', icon: Users },
    { label: 'Báo cáo hiệu suất', path: '/staff/performance', icon: TrendingUp },
    { label: 'Hồ sơ cá nhân', path: '/staff/profile', icon: UserSquare2 },
    { label: 'Thông báo nội bộ', path: '/staff/notifications', icon: Bell },
  ];

  return (
    <div className={`min-h-screen font-sans flex transition-all duration-250 ${darkTheme ? 'bg-slate-950 text-slate-100' : 'bg-slate-50 text-slate-800'}`} id="staff-portal-layout">
      {/* Sidebar for desktop */}
      <aside className={`hidden md:flex flex-col w-64 shrink-0 border-r transition-colors ${darkTheme ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'}`} id="staff-sidebar">
        {/* Brand Header */}
        <div className="h-16 flex items-center px-6 gap-2 border-b border-inherit">
          <ShieldAlert className="w-6 h-6 text-indigo-500 shrink-0" />
          <span className={`font-mono text-lg font-bold tracking-wider ${darkTheme ? 'text-white' : 'text-slate-900'}`}>
            PLUTUS
            <span className="text-[10px] ml-1 px-1 py-0.5 rounded bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 font-sans tracking-normal vertical-mid">STAFF</span>
          </span>
        </div>

        {/* Navigation items */}
        <nav className="flex-1 px-4 py-6 space-y-1">
          {menuItems.map((item) => {
            const isActive = location.pathname === item.path || (item.path !== '/staff/dashboard' && location.pathname.startsWith(item.path));
            const Icon = item.icon;
            return (
              <Link
                key={item.path}
                to={item.path}
                className={`flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-medium transition-all ${
                  isActive 
                    ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/10' 
                    : darkTheme 
                      ? 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60' 
                      : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                }`}
              >
                <Icon className="w-5 h-5 shrink-0" />
                <span>{item.label}</span>
                {isActive && (
                  <motion.div 
                    layoutId="sidebar-indicator"
                    className="ml-auto w-1.5 h-1.5 rounded-full bg-white"
                  />
                )}
              </Link>
            );
          })}
        </nav>

        {/* Footer info & Logout */}
        <div className="p-4 border-t border-inherit space-y-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-indigo-600 to-indigo-400 flex items-center justify-center text-white font-semibold">
              {user.name.split(' ').pop()?.charAt(0) || 'U'}
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-sm font-semibold truncate">{user.name}</p>
              <span className={`inline-block mt-0.5 text-[10px] px-1.5 py-0.2 border rounded-full font-medium ${badge.bg} ${badge.border} ${badge.text}`}>
                {badge.label}
              </span>
            </div>
          </div>
          <button
            onClick={handleLogout}
            className="w-full flex items-center justify-center gap-2 px-4 py-2 bg-rose-500/10 hover:bg-rose-500 text-rose-500 hover:text-white rounded-xl text-xs font-semibold border border-rose-500/20 transition-all cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
            Đăng xuất
          </button>
        </div>
      </aside>

      {/* Mobile drawer header & sidebar */}
      <div className="md:hidden flex flex-col w-full" id="staff-mobile-nav">
        <header className={`h-16 flex items-center justify-between px-6 border-b ${darkTheme ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'}`}>
          <div className="flex items-center gap-2">
            <ShieldAlert className="w-6 h-6 text-indigo-500" />
            <span className={`font-mono text-lg font-bold tracking-wider ${darkTheme ? 'text-white' : 'text-slate-900'}`}>
              PLUTUS
            </span>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setDarkTheme(!darkTheme)}
              className={`p-2 rounded-xl border ${darkTheme ? 'border-slate-800 bg-slate-800 text-amber-400' : 'border-slate-200 bg-slate-100 text-indigo-500'}`}
            >
              {darkTheme ? <Sun className="w-4.5 h-4.5" /> : <Moon className="w-4.5 h-4.5" />}
            </button>
            <button
              onClick={() => setSidebarOpen(!sidebarOpen)}
              className={`p-2 rounded-xl border ${darkTheme ? 'border-slate-800 bg-slate-800' : 'border-slate-200 bg-slate-100'}`}
            >
              {sidebarOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </header>

        {/* Mobile menu panel */}
        {sidebarOpen && (
          <motion.div 
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            className={`border-b ${darkTheme ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'}`}
          >
            <nav className="px-4 py-4 space-y-1">
              {menuItems.map((item) => {
                const isActive = location.pathname === item.path || (item.path !== '/staff/dashboard' && location.pathname.startsWith(item.path));
                const Icon = item.icon;
                return (
                  <Link
                    key={item.path}
                    to={item.path}
                    onClick={() => setSidebarOpen(false)}
                    className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium ${
                      isActive 
                        ? 'bg-indigo-600 text-white' 
                        : darkTheme 
                          ? 'text-slate-400 hover:text-slate-200' 
                          : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    <Icon className="w-5 h-5" />
                    <span>{item.label}</span>
                  </Link>
                );
              })}
              <div className="pt-4 border-t border-inherit mt-4 space-y-3">
                <div className="flex items-center gap-3 px-4">
                  <div className="w-9 h-9 rounded-lg bg-indigo-600 flex items-center justify-center text-white font-bold">
                    {user.name.split(' ').pop()?.charAt(0) || 'U'}
                  </div>
                  <div>
                    <p className="text-sm font-semibold">{user.name}</p>
                    <p className="text-xs text-slate-500 scale-[0.9] origin-left">{badge.label}</p>
                  </div>
                </div>
                <button
                  onClick={handleLogout}
                  className="w-full flex items-center justify-center gap-2 px-4 py-2.5 bg-rose-500/10 text-rose-500 rounded-xl text-xs font-semibold"
                >
                  <LogOut className="w-4 h-4" />
                  Đăng xuất hệ thống
                </button>
              </div>
            </nav>
          </motion.div>
        )}
      </div>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0" id="staff-workspace-wrapper">
        {/* Top Header for desktop */}
        <header className={`hidden md:flex h-16 items-center justify-end px-8 border-b border-inherit shrink-0 ${darkTheme ? 'bg-slate-900' : 'bg-white'}`}>
          <div className="flex items-center gap-4">
            {/* Theme switcher */}
            <button
              onClick={() => setDarkTheme(!darkTheme)}
              className={`p-2 rounded-xl border cursor-pointer hover:opacity-90 transition-opacity ${
                darkTheme 
                  ? 'border-slate-800 bg-slate-800/60 text-amber-400' 
                  : 'border-slate-200 bg-slate-50 text-indigo-500'
              }`}
              title="Chuyển đổi giao diện"
            >
              {darkTheme ? <Sun className="w-4.5 h-4.5" /> : <Moon className="w-4.5 h-4.5" />}
            </button>

            {/* Portal type label */}
            <div className={`text-xs font-mono font-bold tracking-widest pl-4 border-l border-inherit flex items-center gap-2 ${darkTheme ? 'text-slate-400' : 'text-slate-500'}`}>
              <CheckCircle2 className="w-4 h-4 text-indigo-500 shrink-0" />
              PORTAL: <span className="text-indigo-500">STAFF_SECURE_NODE</span>
            </div>
          </div>
        </header>

        {/* Child Router Outlet Canvas inside a scrollable view */}
        <main className="flex-1 overflow-y-auto p-4 md:p-8">
          <Outlet context={{ darkTheme, user }} />
        </main>
      </div>
    </div>
  );
};
