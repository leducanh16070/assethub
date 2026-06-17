import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Bell, Info, AlertTriangle, CheckCircle, Flame, CheckCheck, Eye, Trash, Filter, RefreshCw } from 'lucide-react';
import api from '../services/api';
import { Card, CardHeader, CardBody } from '../components/common/Card';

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

export const UserNotifications: React.FC = () => {
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [loading, setLoading] = useState(true);
  
  // Filtering states
  const [statusFilter, setStatusFilter] = useState<'all' | 'unread' | 'read'>('all');
  const [typeFilter, setTypeFilter] = useState<'all' | 'info' | 'warning' | 'success' | 'error'>('all');

  const loadNotifications = async () => {
    setLoading(true);
    try {
      const res = await api.get('/notifications');
      const data: NotificationItem[] = Array.isArray(res.data) ? res.data : [];
      setNotifications(data);
    } catch (err) {
      console.error('Không thể tải thông báo người dùng:', err);
      setNotifications([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadNotifications();
  }, []);

  const handleMarkAsRead = async (id: string) => {
    try {
      await api.put(`/notifications/${id}/read`);
      setNotifications(prev => prev.map(n => n.id === id ? { ...n, isRead: true, readAt: new Date().toISOString() } : n));
    } catch (err) {
      console.error('Lỗi khi đánh dấu đã đọc:', err);
    }
  };

  const handleMarkAllAsRead = async () => {
    try {
      await api.put('/notifications/read-all');
      setNotifications(prev => prev.map(n => ({ ...n, isRead: true, readAt: new Date().toISOString() })));
    } catch (err) {
      console.error('Lỗi khi đánh dấu đọc tất cả:', err);
    }
  };

  // Type visual elements mapping
  const typeStyle = {
    info: { icon: Info, title: 'Thông tin', bg: 'bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-500/15' },
    success: { icon: CheckCircle, title: 'Thành công', bg: 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/15' },
    warning: { icon: AlertTriangle, title: 'Nhắc nhở', bg: 'bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/15' },
    error: { icon: Flame, title: 'Khẩn cấp', bg: 'bg-rose-500/10 text-rose-600 dark:text-rose-400 border-rose-500/15' }
  };

  // Perform client side sorting and filtering
  const filtered = notifications.filter(n => {
    const matchesStatus = 
      statusFilter === 'all' || 
      (statusFilter === 'read' && n.isRead) || 
      (statusFilter === 'unread' && !n.isRead);

    const matchesType = typeFilter === 'all' || n.type === typeFilter;
    return matchesStatus && matchesType;
  });

  const unreadCount = notifications.filter(n => !n.isRead).length;

  return (
    <div className="space-y-6" id="user-notifications-view-page">
      {/* Upper header section */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 bg-gradient-to-r from-slate-900 to-slate-800 p-6 md:p-8 rounded-2xl shadow-xl overflow-hidden relative border border-slate-750">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_20%_30%,rgba(0,151,167,0.1),transparent_50%)] pointer-events-none" />
        <div className="relative z-10 flex items-start gap-4">
          <div className="p-3 bg-[#0097A7]/20 border border-[#0097A7]/40 rounded-xl text-[#0097A7]">
            <Bell size={24} className="mt-0.5 animate-pulse" />
          </div>
          <div>
            <h2 className="text-xl md:text-2xl font-black text-white tracking-tight">Hộp thư thông báo của tôi ({unreadCount} chưa xem)</h2>
            <p className="text-slate-350 text-xs mt-1">
              Xem các tin tức nội bộ, báo cáo rủi ro tự động, cảnh báo hoặc hoạt động hệ thống được ban hành tới tài khoản của bạn.
            </p>
          </div>
        </div>

        {unreadCount > 0 && (
          <button
            onClick={handleMarkAllAsRead}
            className="self-start sm:self-center bg-[#0097A7] hover:bg-[#00838F] text-white px-4 py-2 rounded-xl text-xs font-black shadow-md shadow-teal-500/10 transition-all cursor-pointer flex items-center gap-1.5 shrink-0"
          >
            <CheckCheck size={14} />
            Đánh dấu đã đọc tất đại
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 items-start">
        {/* Left column filters */}
        <div className="lg:col-span-1">
          <Card className="border border-slate-200 dark:border-slate-800 shadow-sm">
            <CardHeader className="bg-slate-50 dark:bg-slate-950 px-5 py-3.5 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
              <h3 className="text-xs font-bold uppercase font-mono tracking-wider text-slate-705 flex items-center gap-2">
                <Filter size={13} />
                Bộ lọc hộp thư
              </h3>
              <button
                onClick={loadNotifications}
                className="p-1 rounded-lg hover:bg-slate-150/50 dark:hover:bg-slate-850 text-slate-400 hover:text-slate-600 dark:hover:text-white cursor-pointer"
                title="Làm mới"
              >
                <RefreshCw size={13} className={loading ? 'animate-spin' : ''} />
              </button>
            </CardHeader>

            <CardBody className="p-4 space-y-4">
              {/* Filter by read conditions */}
              <div className="space-y-2">
                <label className="block text-[10px] font-bold text-slate-400 font-mono uppercase tracking-wider">Trạng thái thư</label>
                <div className="flex flex-col gap-1.5">
                  {[
                    { value: 'all', label: 'Tất cả thông báo', count: notifications.length },
                    { value: 'unread', label: 'Thư chưa đọc', count: unreadCount },
                    { value: 'read', label: 'Thư đã đọc', count: notifications.length - unreadCount }
                  ].map(opt => {
                    const active = statusFilter === opt.value;
                    return (
                      <button
                        key={opt.value}
                        onClick={() => setStatusFilter(opt.value as any)}
                        className={`flex items-center justify-between p-2 px-3 rounded-lg text-xs font-semibold cursor-pointer text-left transition-colors ${
                          active
                            ? 'bg-[#0097A7]/10 text-teal-700 dark:text-teal-400'
                            : 'hover:bg-slate-50 dark:hover:bg-slate-900 text-slate-600 dark:text-slate-400'
                        }`}
                      >
                        <span>{opt.label}</span>
                        <span className={`text-[10px] font-mono font-bold px-1.5 py-0.5 rounded-full ${active ? 'bg-[#0097A7]/20' : 'bg-slate-100 dark:bg-slate-800'}`}>
                          {opt.count}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Filter by severity classification */}
              <div className="space-y-2 pt-3 border-t border-slate-105/50 dark:border-slate-850">
                <label className="block text-[10px] font-bold text-slate-400 font-mono uppercase tracking-wider">Phân loại tin</label>
                <div className="flex flex-col gap-1.5">
                  {[
                    { value: 'all', label: 'Tất cả phân loại' },
                    { value: 'info', label: 'Thông tin thường' },
                    { value: 'success', label: 'Hoàn thành / Success' },
                    { value: 'warning', label: 'Nhắc nhở / Warning' },
                    { value: 'error', label: 'Cảnh báo đỏ / Error' }
                  ].map(opt => {
                    const active = typeFilter === opt.value;
                    return (
                      <button
                        key={opt.value}
                        onClick={() => setTypeFilter(opt.value as any)}
                        className={`p-2 px-3 rounded-lg text-xs font-semibold cursor-pointer text-left transition-colors ${
                          active
                            ? 'bg-slate-100 dark:bg-slate-800 text-slate-900 dark:text-white'
                            : 'hover:bg-slate-50 dark:hover:bg-slate-900 text-slate-600 dark:text-slate-400'
                        }`}
                      >
                        {opt.label}
                      </button>
                    );
                  })}
                </div>
              </div>
            </CardBody>
          </Card>
        </div>

        {/* Right column notifications listing */}
        <div className="lg:col-span-3">
          <Card className="border border-slate-200 dark:border-slate-800 shadow-sm">
            <CardBody className="p-0">
              {loading ? (
                <div className="flex flex-col items-center justify-center py-24">
                  <div className="w-8 h-8 border-4 border-slate-200 border-t-[#0097A7] rounded-full animate-spin" />
                  <p className="text-xs text-slate-400 mt-3 font-mono">Đang tải tin mới từ máy chủ...</p>
                </div>
              ) : filtered.length === 0 ? (
                <div className="text-center py-24 px-6">
                  <Bell size={28} className="mx-auto text-slate-300 dark:text-slate-700 mb-3" />
                  <p className="text-xs text-slate-400">Không có thông báo nào thỏa mãn bộ lọc hiện tại.</p>
                </div>
              ) : (
                <div className="divide-y divide-slate-100 dark:divide-slate-850">
                  <AnimatePresence initial={false}>
                    {filtered.map(notif => {
                      const Conf = typeStyle[notif.type || 'info'];
                      const Icon = Conf.icon;
                      return (
                        <motion.div
                          key={notif.id}
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                          exit={{ opacity: 0 }}
                          className={`p-5 flex flex-col sm:flex-row sm:items-start justify-between gap-4 transition-all duration-3 -300 ${
                            notif.isRead 
                              ? 'bg-white dark:bg-slate-900 opacity-90' 
                              : 'bg-[#0097A7]/[0.02] dark:bg-teal-950/[0.03] border-l-4 border-l-[#0097A7]'
                          }`}
                        >
                          <div className="flex gap-4 items-start flex-1 min-w-0">
                            {/* Type Icon indicator badge */}
                            <div className={`p-2.5 rounded-xl border flex items-center justify-center shrink-0 mt-0.5 ${Conf.bg}`}>
                              <Icon size={16} />
                            </div>

                            {/* Main core content */}
                            <div className="space-y-1.5 flex-1 min-w-0 text-left">
                              <div className="flex flex-wrap items-center gap-2">
                                <h4 className={`text-sm leading-tight ${notif.isRead ? 'text-slate-700 dark:text-slate-300 font-bold' : 'text-slate-905 dark:text-white font-black'}`}>
                                  {notif.title}
                                </h4>
                                {!notif.isRead && (
                                  <span className="bg-rose-500 text-[8.5px] font-black text-white px-1.5 py-0.5 rounded-full uppercase tracking-wider font-mono">
                                    Thư mới
                                  </span>
                                )}
                              </div>
                              <p className="text-xs text-slate-500 dark:text-slate-450 leading-relaxed whitespace-pre-wrap">
                                {notif.content}
                              </p>
                              <div className="flex flex-wrap gap-x-4 gap-y-1 items-center text-[10px] text-slate-400 font-mono pt-1">
                                <span className="flex items-center gap-1">
                                  Được phát: {new Date(notif.deliveredAt).toLocaleString('vi-VN')}
                                </span>
                                {notif.isRead && notif.readAt && (
                                  <span className="text-teal-600 dark:text-teal-400 flex items-center gap-1">
                                    Đã xem ngày: {new Date(notif.readAt).toLocaleString('vi-VN')}
                                  </span>
                                )}
                              </div>
                            </div>
                          </div>

                          {/* Quick inline Mark as read actions */}
                          {!notif.isRead && (
                            <button
                              onClick={() => handleMarkAsRead(notif.id)}
                              className="self-start sm:self-center flex items-center gap-1 bg-white hover:bg-slate-50 dark:bg-slate-800 dark:hover:bg-slate-700 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 px-3 py-1.5 rounded-xl text-[10px] font-black transition-all cursor-pointer whitespace-nowrap shadow-sm"
                            >
                              <Eye size={12} className="opacity-70" />
                              Đánh dấu đã đọc
                            </button>
                          )}
                        </motion.div>
                      );
                    })}
                  </AnimatePresence>
                </div>
              )}
            </CardBody>
          </Card>
        </div>
      </div>
    </div>
  );
};
