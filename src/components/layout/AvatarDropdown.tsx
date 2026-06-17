import React, { useState, useRef, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { LogOut, ChevronDown, User, Settings, ShieldAlert, ShieldCheck, Database, Key } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useNavigate } from 'react-router-dom';

export const AvatarDropdown: React.FC = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Close dropdown on click outside
  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  if (!user) return null;

  // Verify authorization for Admin Center links
  const hasAdminAccess = ['admin', 'hr', 'compliance'].includes(user.role);

  const getRoleBadgeClass = () => {
    switch (user.role) {
      case 'admin': return 'bg-rose-550/10 text-rose-500 border border-rose-500/20';
      case 'hr': return 'bg-indigo-550/10 text-indigo-500 border border-indigo-500/20';
      case 'compliance': return 'bg-amber-550/10 text-amber-500 border border-amber-500/20';
      default: return 'bg-emerald-550/10 text-emerald-500 border border-emerald-500/20';
    }
  };

  const getRoleLabel = () => {
    switch (user.role) {
      case 'admin': return 'Hệ thống Admin';
      case 'hr': return 'Quản trị nhân sự';
      case 'project_manager': return 'Quản lý dự án';
      case 'analyst': return 'Phân tích viên';
      case 'compliance': return 'Kiểm soát tuân thủ';
      default: return 'Thành viên (Staff)';
    }
  };

  return (
    <div className="relative pl-1 border-l border-slate-200 dark:border-slate-800/80" ref={dropdownRef} id="avatar-dropdown-wrapper">
      <button 
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-2.5 p-1 px-2.5 py-1.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200/50 dark:border-slate-800/60 hover:border-[#0097A7]/40 shadow-sm dark:shadow-none transition-all duration-150 cursor-pointer text-left"
        title="Thông tin hồ sơ admin"
      >
        <div className="w-7 h-7 rounded-lg bg-[#0097A7] text-white font-extrabold text-xs flex items-center justify-center select-none shadow-inner uppercase shrink-0">
          {user.name ? user.name.slice(0, 2) : 'US'}
        </div>
        <div className="hidden sm:block">
          <div className="text-[11px] font-black text-slate-950 dark:text-white leading-none whitespace-nowrap">
            {user.name}
          </div>
          <div className="text-[9px] font-mono font-extrabold text-[#0097A7] dark:text-teal-550 uppercase tracking-wider mt-0.5 whitespace-nowrap">
            {getRoleLabel()}
          </div>
        </div>
        <ChevronDown size={11} className={`text-slate-400 transition-transform duration-200 shrink-0 ${isOpen ? 'rotate-180' : ''}`} />
      </button>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 10, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.95 }}
            transition={{ duration: 0.16, ease: "easeOut" }}
            className="absolute right-0 mt-2 w-56 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-2xl z-30 overflow-hidden divide-y divide-slate-100 dark:divide-slate-800/65"
          >
            {/* User Stats Card Header */}
            <div className="p-3.5 text-left bg-slate-50 dark:bg-slate-950/40">
              <p className="text-xs font-black text-slate-900 dark:text-white leading-none mb-1.5">{user.name}</p>
              <p className="text-[10px] text-slate-400 dark:text-slate-500 font-mono truncate">{user.email}</p>
              <span className={`inline-block mt-2 px-2 py-0.5 text-[8.5px] font-bold uppercase tracking-wider rounded-md ${getRoleBadgeClass()}`}>
                {getRoleLabel()}
              </span>
            </div>

            {/* General menu links */}
            <div className="p-1 space-y-0.5">
              <button 
                type="button"
                onClick={() => { setIsOpen(false); navigate('/profile'); }}
                className="w-full flex items-center gap-2 px-2.5 py-2 text-xs font-semibold text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800/60 rounded-xl transition-all text-left cursor-pointer"
              >
                <User size={13} className="text-slate-400" />
                Hồ sơ của tôi
              </button>

              <button 
                type="button"
                onClick={() => { setIsOpen(false); navigate('/settings'); }}
                className="w-full flex items-center gap-2 px-2.5 py-2 text-xs font-semibold text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800/60 rounded-xl transition-all text-left cursor-pointer"
              >
                <Settings size={13} className="text-slate-400" />
                Cài đặt hệ thống
              </button>
            </div>

            {/* Admin Center options */}
            {hasAdminAccess && (
              <div className="p-1.5 bg-slate-50/55 dark:bg-slate-950/20 space-y-1 text-left">
                <span className="text-[8px] font-mono font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest px-2 block py-0.5">ADMIN CENTER</span>
                
                <button 
                  type="button"
                  onClick={() => { setIsOpen(false); navigate('/admin/role-management'); }}
                  className="w-full flex items-center gap-2 px-2 py-1.5 text-[11px] font-semibold text-slate-700 dark:text-slate-300 hover:bg-white dark:hover:bg-slate-800 rounded-lg transition-all text-left cursor-pointer"
                >
                  <Key size={11} className="text-[#0097A7]" />
                  Quản lý người dùng
                </button>

                <button 
                  type="button"
                  onClick={() => { setIsOpen(false); navigate('/admin/audit-logs'); }}
                  className="w-full flex items-center gap-2 px-2 py-1.5 text-[11px] font-semibold text-slate-700 dark:text-slate-300 hover:bg-white dark:hover:bg-slate-800 rounded-lg transition-all text-left cursor-pointer"
                >
                  <Database size={11} className="text-emerald-500" />
                  Audit Log bảo mật
                </button>

                <button 
                  type="button"
                  onClick={() => { setIsOpen(false); navigate('/settings'); }}
                  className="w-full flex items-center gap-2 px-2 py-1.5 text-[11px] font-semibold text-slate-700 dark:text-slate-300 hover:bg-white dark:hover:bg-slate-800 rounded-lg transition-all text-left cursor-pointer"
                >
                  <ShieldCheck size={11} className="text-indigo-500" />
                  Hệ thống bảo mật
                </button>
              </div>
            )}

            {/* Logout button */}
            <div className="p-1">
              <button 
                type="button"
                onClick={() => { setIsOpen(false); logout(); }}
                className="w-full flex items-center gap-2 px-2.5 py-2 text-xs font-semibold text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/20 rounded-xl transition-all text-left cursor-pointer"
              >
                <LogOut size={13} />
                Đăng xuất hệ thống
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
