import React, { useState, useEffect, useRef } from 'react';
import { Search, Bell, Settings2, Sun, Moon, MessageSquare, LogOut, ChevronDown } from 'lucide-react';
import { InternalChat } from './InternalChat';
import { AnimatePresence, motion } from 'motion/react';
import { useAuth } from '../context/AuthContext';

interface HeaderProps {
  title?: string;
  darkMode: boolean;
  onToggleDarkMode: () => void;
  apiStatus: 'success' | 'loading' | 'fallback';
}

export const Header: React.FC<HeaderProps> = ({ 
  title = 'Tổng quan AUM',
  darkMode,
  onToggleDarkMode,
  apiStatus
}) => {
  const { user, logout } = useAuth();
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [showUserDropdown, setShowUserDropdown] = useState(false);
  
  const userDropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (userDropdownRef.current && !userDropdownRef.current.contains(e.target as Node)) {
        setShowUserDropdown(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  return (
    <header className="flex flex-col xl:flex-row xl:items-center justify-between gap-5 -mx-6 md:-mx-10 px-6 md:px-10 py-5 -mt-6 md:-mt-10 mb-8 sticky top-0 z-30 backdrop-blur-md bg-white/70 dark:bg-slate-950/70 border-b border-slate-200 dark:border-slate-800 transition-all duration-300">
      {/* Title block */}
      <div>
        <h1 className="text-2xl font-extrabold tracking-tight flex items-center gap-2 text-slate-900 dark:text-white transition-colors duration-200">
          {title}
          <div className="h-2.5 w-2.5 rounded-full bg-[#0097A7] animate-pulse" />
        </h1>
        <div className="flex items-center gap-2 mt-1.5">
          <span className="text-[9.5px] text-slate-400 dark:text-slate-500 tracking-widest font-mono font-bold uppercase transition-colors">
            TRẠNG THÁI HỆ THỐNG • PHÂN HỆ ASSETHUB
          </span>
          <span className="h-1 w-1 rounded-full bg-slate-300 dark:bg-slate-700" />
          {apiStatus === 'success' ? (
            <span className="text-[9px] font-bold text-emerald-500 bg-emerald-500/10 px-1.5 py-0.5 rounded uppercase font-mono tracking-wider">
              API Hoạt động
            </span>
          ) : apiStatus === 'loading' ? (
            <span className="text-[9px] font-bold text-amber-500 bg-[#0097A7]/10 p-1.5 px-1.5 py-0.5 rounded uppercase font-mono tracking-wider animate-pulse">
              Đang kết nối API...
            </span>
          ) : (
            <span className="text-[9px] font-bold text-blue-500 bg-blue-500/10 px-1.5 py-0.5 rounded uppercase font-mono tracking-wider">
              Cơ chế nội bộ
            </span>
          )}
        </div>
      </div>

      {/* Modern Search and Quick Actions Bar */}
      <div className="flex flex-wrap items-center gap-4">
        {/* Search Input Box */}
        <div className="relative w-full sm:w-72 lg:w-80 group">
          <Search 
            size={16} 
            className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 dark:text-slate-500 group-focus-within:text-[#0097A7] transition-colors duration-200" 
          />
          <input
            type="text"
            placeholder="Tìm kiếm tài sản, khách hàng..."
            className="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800/80 rounded-xl pl-11 pr-4 py-2.5 text-xs text-slate-800 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500 outline-none focus:border-[#0097A7] dark:focus:border-[#0097A7] focus:ring-1 focus:ring-[#0097A7] dark:focus:ring-[#0097A7] shadow-sm dark:shadow-none transition-all duration-300"
          />
        </div>

        {/* Action Triggers and Toggle */}
        <div className="flex items-center gap-2.5 ml-auto sm:ml-0 relative">
          {/* Chat widget trigger (Beside sun/moon theme switcher button) */}
          <div className="relative">
            <button 
              onClick={() => setIsChatOpen(!isChatOpen)}
              className="chat-toggle-btn p-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-[#0097A7]/50 text-slate-500 dark:text-slate-400 hover:text-[#0097A7] dark:hover:text-white shadow-sm dark:shadow-none transition-all duration-200 flex items-center justify-center cursor-pointer relative"
              title="Phòng Chat Nội Bộ (Messenger)"
              data-testid="chat-trigger-btn"
            >
              <MessageSquare 
                size={17} 
                className={`transition-all duration-300 ${isChatOpen ? 'text-[#0097A7] scale-110' : 'text-slate-500 dark:text-slate-400'}`} 
              />
              {/* Unread indicator dot */}
              <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-rose-500 rounded-full border border-white dark:border-slate-900 animate-pulse" />
            </button>
            <AnimatePresence>
              {isChatOpen && (
                <InternalChat onClose={() => setIsChatOpen(false)} />
              )}
            </AnimatePresence>
          </div>

          {/* Light/Dark Mode Switcher */}
          <button 
            onClick={onToggleDarkMode}
            className="p-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-[#0097A7]/50 text-slate-500 dark:text-slate-400 hover:text-[#0097A7] dark:hover:text-white shadow-sm dark:shadow-none transition-all duration-200 flex items-center justify-center cursor-pointer"
            title={darkMode ? "Chuyển sang giao diện sáng" : "Chuyển sang giao diện tối"}
            aria-label="Toggle theme mode"
          >
            {darkMode ? (
              <Sun size={17} className="text-amber-400 fill-amber-400/10 animate-spin-slow" />
            ) : (
              <Moon size={17} className="text-indigo-600 fill-indigo-600/10" />
            )}
          </button>

          {/* Notifications Button */}
          <button 
            className="relative p-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-[#0097A7]/50 text-slate-400 hover:text-slate-700 dark:hover:text-white shadow-sm dark:shadow-none transition-all duration-200"
            title="Thông báo hệ thống"
          >
            <Bell size={16} className="text-slate-500 dark:text-slate-400" />
            <span className="absolute top-2 right-2 w-2 h-2 bg-[#0097A7] rounded-full border border-white dark:border-slate-900 animate-ping" />
            <span className="absolute top-2 right-2 w-2 h-2 bg-[#0097A7] rounded-full border border-white dark:border-slate-900" />
          </button>

          {/* Configuration / Options Button */}
          <button 
            className="p-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-[#0097A7]/50 text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-white shadow-sm dark:shadow-none transition-all duration-200"
            title="Cấu hình hệ thống"
          >
            <Settings2 size={16} />
          </button>

          {/* User Profile dropdown */}
          {user && (
            <div className="relative pl-1 border-l border-slate-200 dark:border-slate-800/80" ref={userDropdownRef}>
              <button 
                onClick={() => setShowUserDropdown(!showUserDropdown)}
                className="flex items-center gap-2.5 p-1 px-2.5 py-1.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200/50 dark:border-slate-800/60 hover:border-[#0097A7]/40 shadow-sm dark:shadow-none transition-all duration-150 cursor-pointer"
                title="Thông tin hồ sơ"
              >
                <div className="w-7 h-7 rounded-lg bg-[#0097A7] text-white font-extrabold text-xs flex items-center justify-center select-none shadow-inner uppercase">
                  {user.name ? user.name.slice(0, 2) : 'US'}
                </div>
                <div className="hidden sm:block text-left">
                  <div className="text-[11px] font-black text-slate-950 dark:text-white leading-none whitespace-nowrap">
                    {user.name}
                  </div>
                  <div className="text-[9px] font-mono font-extrabold text-[#0097A7] dark:text-teal-500 uppercase tracking-wider mt-0.5">
                    {user.role === 'admin' ? "Hệ thống Admin" : "Thành viên (Staff)"}
                  </div>
                </div>
                <ChevronDown size={11} className={`text-slate-400 transition-transform duration-200 ${showUserDropdown ? 'rotate-180' : ''}`} />
              </button>

              <AnimatePresence>
                {showUserDropdown && (
                  <motion.div
                    initial={{ opacity: 0, y: 10, scale: 0.95 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 8, scale: 0.95 }}
                    transition={{ duration: 0.16, ease: "easeOut" }}
                    className="absolute right-0 mt-2 w-52 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-xl z-50 overflow-hidden divide-y divide-slate-100 dark:divide-slate-800/60"
                  >
                    {/* User Info stats card */}
                    <div className="p-3.5 text-left">
                      <p className="text-xs font-black text-slate-900 dark:text-white leading-none mb-1.5">{user.name}</p>
                      <p className="text-[10px] text-slate-400 dark:text-slate-500 font-mono truncate">{user.email}</p>
                      <span className={`inline-block mt-2 px-2 py-0.5 text-[9px] font-bold uppercase tracking-wider rounded-md ${
                        user.role === 'admin' 
                          ? 'bg-rose-500/10 text-rose-500' 
                          : 'bg-emerald-500/10 text-emerald-500'
                      }`}>
                        {user.role === 'admin' ? "Hệ thống Admin" : "Thành viên (Staff)"}
                      </span>
                    </div>

                    <div className="p-1">
                      <button 
                        onClick={logout}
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
          )}
        </div>
      </div>
    </header>
  );
};
