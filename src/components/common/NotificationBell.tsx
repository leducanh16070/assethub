import React, { useState, useEffect, useRef } from 'react';
import { Bell, Info, AlertTriangle, CheckCircle, Flame, CheckCheck, Eye, ExternalLink } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'motion/react';
import api from '../../services/api';

interface NotificationItem {
  id: string;
  logId: string;
  title: string;
  content: string;
  type: 'info' | 'warning' | 'success' | 'error';
  isRead: boolean;
  readAt?: string | null;
  deliveredAt: string;
}

export const NotificationBell: React.FC = () => {
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();

  // Load user notifications
  const loadNotifications = async () => {
    try {
      const res = await api.get('/notifications');
      const data: NotificationItem[] = Array.isArray(res.data) ? res.data : [];
      setNotifications(data);
      setUnreadCount(data.filter(n => !n.isRead).length);
    } catch (err) {
      console.error('Không thể tải thông báo người dùng:', err);
      setNotifications([]);
      setUnreadCount(0);
    }
  };

  // Poll notifications every 30 seconds as requested
  useEffect(() => {
    loadNotifications();
    const interval = setInterval(loadNotifications, 30000);
    return () => clearInterval(interval);
  }, []);

  // Handle clicking outside to close
  useEffect(() => {
    const handleOutsideClick = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutsideClick);
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, []);

  const handleMarkAsRead = async (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    try {
      await api.put(`/notifications/${id}/read`);
      // Update local state instantly
      setNotifications(prev => prev.map(n => n.id === id ? { ...n, isRead: true } : n));
      setUnreadCount(prev => Math.max(0, prev - 1));
    } catch (err) {
      console.error('Lỗi khi đánh dấu đã đọc:', err);
    }
  };

  const handleMarkAllAsRead = async () => {
    try {
      await api.put('/notifications/read-all');
      setNotifications(prev => prev.map(n => ({ ...n, isRead: true })));
      setUnreadCount(0);
    } catch (err) {
      console.error('Lỗi khi đánh dấu đọc tất cả:', err);
    }
  };

  const handleNotificationClick = async (notif: NotificationItem) => {
    if (!notif.isRead) {
      try {
        await api.put(`/notifications/${notif.id}/read`);
        setNotifications(prev => prev.map(n => n.id === notif.id ? { ...n, isRead: true } : n));
        setUnreadCount(prev => Math.max(0, prev - 1));
      } catch (err) {
        console.error(err);
      }
    }
    setIsOpen(false);
    navigate('/notifications');
  };

  const relativeTime = (isoString: string) => {
    const date = new Date(isoString);
    const now = new Date();
    const difSec = Math.floor((now.getTime() - date.getTime()) / 1000);

    if (difSec < 60) return 'Vừa xong';
    
    const difMin = Math.floor(difSec / 60);
    if (difMin < 60) return `${difMin} phút trước`;

    const difHr = Math.floor(difMin / 60);
    if (difHr < 24) return `${difHr} giờ trước`;

    const difDay = Math.floor(difHr / 24);
    if (difDay === 1) return 'Hôm qua';
    return date.toLocaleDateString('vi-VN');
  };

  // Types decorations
  const typeStyle = {
    info: { icon: Info, color: 'text-blue-500 bg-blue-500/10' },
    success: { icon: CheckCircle, color: 'text-emerald-500 bg-emerald-500/10' },
    warning: { icon: AlertTriangle, color: 'text-amber-500 bg-amber-500/10' },
    error: { icon: Flame, color: 'text-rose-500 bg-rose-500/10' }
  };

  return (
    <div className="relative" ref={dropdownRef} id="notification-bell-wrapper">
      {/* Target Trigger Bell Button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="relative p-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-[#0097A7]/50 text-slate-500 hover:text-slate-800 dark:hover:text-white shadow-sm dark:shadow-none transition-all duration-200 cursor-pointer flex items-center justify-center"
        title="Thông báo hệ thống"
      >
        <Bell size={16} />
        {unreadCount > 0 && (
          <>
            <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-rose-500 rounded-full border border-white dark:border-slate-900 animate-ping" />
            <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-rose-500 rounded-full border border-white dark:border-slate-900" />
            {/* Counts count badge */}
            <span className="absolute -top-1 -right-1 text-[8.5px] font-black text-white bg-rose-500 rounded-full h-4 min-w-4 px-1 flex items-center justify-center border-2 border-white dark:border-slate-950">
              {unreadCount}
            </span>
          </>
        )}
      </button>

      {/* Popover list panel */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 10 }}
            transition={{ duration: 0.15 }}
            className="absolute right-0 mt-2.5 w-80 sm:w-96 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-xl z-30 overflow-hidden filter drop-shadow"
          >
            {/* Popover Header */}
            <div className="bg-slate-50 dark:bg-slate-950 p-4 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
              <div>
                <h4 className="text-xs font-black text-slate-900 dark:text-white uppercase font-mono tracking-wider flex items-center gap-1.5">
                  <Bell size={13} className="text-[#0097A7]" />
                  Thông báo ({unreadCount} Chưa đọc)
                </h4>
              </div>
              {unreadCount > 0 && (
                <button
                  onClick={handleMarkAllAsRead}
                  className="text-[10px] text-[#0097A7] dark:text-teal-400 font-extrabold hover:underline flex items-center gap-1 cursor-pointer"
                >
                  <CheckCheck size={11} />
                  Đọc tất cả
                </button>
              )}
            </div>

            {/* Notifications scroll area (5-10 items) */}
            <div className="max-h-80 overflow-y-auto divide-y divide-slate-100 dark:divide-slate-850">
              {notifications.length === 0 ? (
                <div className="text-center py-10">
                  <Bell size={20} className="mx-auto text-slate-300 dark:text-slate-700 mb-2" />
                  <p className="text-xs text-slate-400">Không có thông báo nào cả.</p>
                </div>
              ) : (
                notifications.slice(0, 8).map((notif) => {
                  const Conf = typeStyle[notif.type || 'info'];
                  const Icon = Conf.icon;
                  return (
                    <div
                      key={notif.id}
                      onClick={() => handleNotificationClick(notif)}
                      className={`p-3.5 flex items-start gap-3 transition-colors cursor-pointer text-left ${
                        notif.isRead 
                          ? 'bg-white dark:bg-slate-900 hover:bg-slate-50/55 dark:hover:bg-slate-950/20' 
                          : 'bg-slate-50/70 dark:bg-slate-950/15 hover:bg-slate-50 dark:hover:bg-slate-950/30'
                      }`}
                    >
                      {/* Classification Icon badge */}
                      <div className={`p-2 rounded-xl mt-0.5 ${Conf.color} flex items-center justify-center shrink-0`}>
                        <Icon size={14} />
                      </div>

                      {/* Info details */}
                      <div className="space-y-1 flex-1 min-w-0">
                        <div className="flex justify-between items-start gap-1">
                          <p className={`text-xs leading-snug truncate ${notif.isRead ? 'text-slate-700 dark:text-slate-300 font-medium' : 'text-slate-900 dark:text-white font-extrabold'}`}>
                            {notif.title}
                          </p>
                          {!notif.isRead && (
                            <span className="w-1.5 h-1.5 bg-rose-500 rounded-full shrink-0" />
                          )}
                        </div>
                        <p className="text-[11px] text-slate-400 dark:text-slate-500 leading-snug line-clamp-2">
                          {notif.content}
                        </p>
                        <div className="flex justify-between items-center pt-1 text-[9.5px]">
                          <span className="text-slate-405 font-mono">{relativeTime(notif.deliveredAt)}</span>
                          
                          {/* Inline Read trigger */}
                          {!notif.isRead && (
                            <button
                              onClick={(e) => handleMarkAsRead(e, notif.id)}
                              className="text-[#0097A7] hover:underline font-bold flex items-center gap-0.5 cursor-pointer"
                              title="Đánh dấu đã đọc"
                            >
                              Đánh dấu đã đọc
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })
              )}
            </div>

            {/* Bottom redirection view all */}
            <div className="bg-slate-50 dark:bg-slate-950 px-4 py-2 text-center border-t border-slate-100 dark:border-slate-800">
              <button
                onClick={() => {
                  setIsOpen(false);
                  navigate('/notifications');
                }}
                className="inline-flex items-center gap-1 text-[11px] text-[#0097A7] dark:text-teal-400 font-extrabold hover:underline cursor-pointer"
              >
                <span>Xem tất cả thông báo</span>
                <ExternalLink size={10} />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
