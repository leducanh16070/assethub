import React, { useState, useEffect } from 'react';
import { Sun, Moon, MessageSquare, Settings2, Search, X } from 'lucide-react';
import { Logo } from './Logo';
import { GlobalSearch } from './layout/GlobalSearch';
import { AvatarDropdown } from './layout/AvatarDropdown';
import { InternalChat } from './InternalChat';
import { NotificationBell } from './common/NotificationBell';
import { AnimatePresence, motion } from 'motion/react';
import { useAuth } from '../context/AuthContext';
import { useLocation } from 'react-router-dom';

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
  const { user } = useAuth();
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [isMobileSearchOpen, setIsMobileSearchOpen] = useState(false);
  const location = useLocation();

  // Auto-close mobile search modal when location/route changes
  useEffect(() => {
    setIsMobileSearchOpen(false);
  }, [location.pathname, location.search]);

  return (
    <header className="sticky top-0 z-20 backdrop-blur-md bg-white/70 dark:bg-slate-950/70 border-b border-slate-200 dark:border-slate-800 transition-all duration-300 -mx-6 md:-mx-10 px-6 md:px-10 py-5 mb-8">
      <div className="flex items-center justify-between gap-4 w-full">
        
        {/* 1. Left Side: Logo & Optional Title / Status */}
        <div className="flex items-center gap-3 sm:gap-6 flex-shrink-0">
          <Logo size="sm" iconOnly={true} className="xl:block hidden" />
          <div className="min-w-0">
            <h1 className="text-sm sm:text-xl font-extrabold tracking-tight flex items-center gap-1.5 text-slate-900 dark:text-white transition-colors duration-200">
              <span className="truncate max-w-[120px] sm:max-w-[200px] md:max-w-xs">{title}</span>
              <div className="h-2 w-2 rounded-full bg-[#0097A7] animate-pulse shrink-0" />
            </h1>
            <div className="flex items-center gap-1.5 mt-1">
              <span className="text-[7.5px] sm:text-[8.5px] text-slate-400 dark:text-slate-500 tracking-widest font-mono font-bold uppercase transition-colors shrink-0">
                PLUTUS SYS
              </span>
              <span className="h-0.5 w-0.5 rounded-full bg-slate-300 dark:bg-slate-705 shrink-0" />
              {apiStatus === 'success' ? (
                <span className="text-[7px] sm:text-[8px] font-bold text-emerald-500 bg-emerald-500/10 px-1.5 py-0.5 rounded uppercase font-mono tracking-wider shrink-0">
                  Live
                </span>
              ) : apiStatus === 'loading' ? (
                <span className="text-[7px] sm:text-[8px] font-bold text-amber-500 bg-amber-500/10 px-1.5 py-0.5 rounded uppercase font-mono tracking-wider animate-pulse shrink-0">
                  Sync...
                </span>
              ) : (
                <span className="text-[7px] sm:text-[8px] font-bold text-blue-500 bg-blue-500/10 px-1.5 py-0.5 rounded uppercase font-mono tracking-wider shrink-0">
                  Fallback
                </span>
              )}
            </div>
          </div>
        </div>

        {/* 2. Middle Block: Collapsible Global Search desktop version */}
        <div className="hidden md:block flex-1 max-w-sm lg:max-w-md xl:max-w-lg mx-auto">
          <GlobalSearch />
        </div>

        {/* 3. Right Side: Controls and Actions */}
        <div className="flex items-center gap-1.5 sm:gap-2.5 flex-shrink-0">
          
          {/* Mobile Search Button (Visible only on mobile/tablet) */}
          <button 
            type="button"
            onClick={() => setIsMobileSearchOpen(true)}
            className="md:hidden p-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-[#0097A7]/50 text-slate-500 dark:text-slate-400 hover:text-[#0097A7] dark:hover:text-white shadow-sm dark:shadow-none transition-all duration-200 flex items-center justify-center cursor-pointer"
            title="Tìm kiếm toàn cầu"
            aria-label="Mở tìm kiếm"
          >
            <Search size={16} />
          </button>
          
          {/* Internal Chat button drawer trigger */}
          <div className="relative">
            <button 
              type="button"
              onClick={() => setIsChatOpen(!isChatOpen)}
              className="chat-toggle-btn p-2 sm:p-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-[#0097A7]/50 text-slate-500 dark:text-slate-400 hover:text-[#0097A7] dark:hover:text-white shadow-sm dark:shadow-none transition-all duration-200 flex items-center justify-center cursor-pointer relative"
              title="Phòng Chat Nội Bộ (Messenger)"
              data-testid="chat-trigger-btn"
            >
              <MessageSquare 
                size={16} 
                className={`transition-all duration-300 ${isChatOpen ? 'text-[#0097A7] scale-110' : 'text-slate-500 dark:text-slate-400'}`} 
              />
              <span className="absolute top-1.5 right-1.5 w-1.5 h-1.5 bg-[#0097A7] rounded-full border border-white dark:border-slate-900 animate-pulse" />
            </button>
            <AnimatePresence>
              {isChatOpen && (
                <InternalChat onClose={() => setIsChatOpen(false)} />
              )}
            </AnimatePresence>
          </div>

          {/* Light/Dark Mode Switcher */}
          <button 
            type="button"
            onClick={onToggleDarkMode}
            className="p-2 sm:p-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800/80 hover:border-[#0097A7]/50 text-slate-500 dark:text-slate-400 hover:text-[#0097A7] dark:hover:text-white shadow-sm dark:shadow-none transition-all duration-200 flex items-center justify-center cursor-pointer"
            title={darkMode ? "Chuyển sang giao diện sáng" : "Chuyển sang giao diện tối"}
            aria-label="Toggle theme mode"
          >
            {darkMode ? (
              <Sun size={16} className="text-amber-400 fill-amber-400/10" />
            ) : (
              <Moon size={16} className="text-indigo-650" />
            )}
          </button>

          {/* Notifications Popover */}
          <NotificationBell />

          {/* Settings Shortcuts Button */}
          <button 
            type="button"
            className="p-2 sm:p-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-805 text-slate-500 dark:text-slate-400 hover:text-[#0097A7] dark:hover:text-white shadow-sm dark:shadow-none transition-all duration-200 hidden sm:block"
            title="Cấu hình hệ thống"
          >
            <Settings2 size={16} />
          </button>

          {/* User Profile Avatar with dropdown options */}
          <AvatarDropdown />
          
        </div>
      </div>

      {/* 4. Mobile Search Modal Overlay */}
      <AnimatePresence>
        {isMobileSearchOpen && (
          <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-sm flex items-start justify-center p-4 pt-16 md:hidden">
            <motion.div
              initial={{ scale: 0.95, opacity: 0, y: -10 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.95, opacity: 0, y: -10 }}
              transition={{ duration: 0.2, ease: "easeOut" }}
              className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 rounded-2xl w-full max-w-md shadow-2xl space-y-4 text-left"
            >
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-bold uppercase tracking-wider text-[#0097A7] flex items-center gap-2">
                  <Search size={14} /> Tìm kiếm hệ thống
                </h3>
                <button 
                  onClick={() => setIsMobileSearchOpen(false)}
                  className="p-1 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-amber-50 cursor-pointer"
                >
                  <X size={18} />
                </button>
              </div>
              <div className="relative">
                <GlobalSearch />
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </header>
  );
};
