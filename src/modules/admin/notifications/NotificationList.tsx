import React, { useState, useEffect } from 'react';
import { Bell, Info, AlertTriangle, CheckCircle, Flame, Clock, Send, Eye, XOctagon, Plus, Search, Calendar, RefreshCcw } from 'lucide-react';
import { NotificationStats } from './NotificationStats';
import { Card, CardHeader, CardBody } from '../../../components/common/Card';

interface NotificationItem {
  id: string;
  title: string;
  content: string;
  type: 'info' | 'warning' | 'success' | 'error';
  targetRoles: string[] | null;
  targetUserIds: string[] | null;
  isScheduled: boolean;
  scheduledTime?: string;
  sentAt?: string | null;
  status: 'pending' | 'sent' | 'failed' | 'cancelled';
  createdBy: string;
  creatorName: string;
  createdAt: string;
  updatedAt: string;
  recipientCount: number;
  readCount: number;
}

interface NotificationListProps {
  onSelect: (id: string) => void;
  onCompose: () => void;
}

export const NotificationList: React.FC<NotificationListProps> = ({ onSelect, onCompose }) => {
  const [list, setList] = useState<NotificationItem[]>([]);
  const [loading, setLoading] = useState(true);
  
  // Filtering & search
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState<'all' | 'info' | 'success' | 'warning' | 'error'>('all');
  const [statusFilter, setStatusFilter] = useState<'all' | 'pending' | 'sent' | 'cancelled'>('all');

  const fetchNotifications = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/admin/notifications');
      if (res.ok) {
        const data = await res.json();
        setList(data);
      }
    } catch (err) {
      console.error('Lỗi khi nạp danh sách thông báo admin:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchNotifications();
  }, []);

  const handleCancel = async (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    if (!window.confirm('Bạn có chắc chắn muốn hủy lịch phát thông báo này?')) {
      return;
    }
    try {
      const res = await fetch(`/api/admin/notifications/${id}/cancel`, {
        method: 'PUT'
      });
      if (res.ok) {
        fetchNotifications();
      } else {
        const data = await res.json();
        alert(data.error || 'Có lỗi xảy ra.');
      }
    } catch (err) {
      console.error('Lỗi kết nối hủy thông báo:', err);
    }
  };

  // Compile real-time totals for stats
  const total = list.length;
  const sent = list.filter(n => n.status === 'sent').length;
  const pending = list.filter(n => n.status === 'pending').length;
  const cancelled = list.filter(n => n.status === 'cancelled').length;
  const deliveredCount = list.reduce((acc, n) => acc + (n.recipientCount || 0), 0);
  const readCount = list.reduce((acc, n) => acc + (n.readCount || 0), 0);

  const stats = { total, sent, pending, cancelled, deliveredCount, readCount };

  // Filters application
  const filteredList = list.filter((n) => {
    const matchesSearch = 
      n.title.toLowerCase().includes(search.toLowerCase()) || 
      n.content.toLowerCase().includes(search.toLowerCase());
    
    const matchesType = typeFilter === 'all' || n.type === typeFilter;
    const matchesStatus = statusFilter === 'all' || n.status === statusFilter;

    return matchesSearch && matchesType && matchesStatus;
  });

  // Render classification decoration helper
  const renderTypeIcon = (type: 'info' | 'warning' | 'success' | 'error') => {
    const iconConfig = {
      info: { icon: Info, color: 'text-blue-500' },
      success: { icon: CheckCircle, color: 'text-emerald-500' },
      warning: { icon: AlertTriangle, color: 'text-amber-500' },
      error: { icon: Flame, color: 'text-rose-500' }
    };
    const Conf = iconConfig[type];
    return <Conf.icon className={`${Conf.color} shrink-0`} size={16} />;
  };

  const statusTags = {
    pending: { label: 'Chờ phát', style: 'bg-amber-500/10 text-amber-500 border-amber-500/20' },
    sent: { label: 'Đã gửi', style: 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20' },
    failed: { label: 'Gửi lỗi', style: 'bg-rose-500/10 text-rose-500 border-rose-500/20' },
    cancelled: { label: 'Đã hủy', style: 'bg-slate-500/10 text-slate-500 border-slate-500/20' }
  };

  return (
    <div className="space-y-6" id="admin-notifications-container">
      {/* Dynamic stats cards */}
      <NotificationStats stats={stats} />

      {/* Main Table Grid controls */}
      <Card className="border border-slate-200 dark:border-slate-800 shadow-sm">
        <CardHeader className="bg-slate-50 dark:bg-slate-950/40 border-b border-slate-100 dark:border-slate-800 px-6 py-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h3 className="text-sm font-black text-slate-900 dark:text-white flex items-center gap-1.5 uppercase font-mono">
              Danh sách thông báo chiến dịch
            </h3>
            <p className="text-[10px] text-slate-400 mt-0.5">
              Quản trị viên có toàn quyền kiểm soát lịch sử, gửi, hủy chiến dịch thông báo.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {/* Sync trigger */}
            <button
              onClick={fetchNotifications}
              className="p-2.5 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-850 text-slate-500 hover:text-[#0097A7] cursor-pointer"
              title="Làm mới dữ liệu"
            >
              <RefreshCcw size={14} className={loading ? 'animate-spin' : ''} />
            </button>

            {/* Compose trigger button */}
            <button
              onClick={onCompose}
              className="flex items-center gap-1.5 bg-[#0097A7] hover:bg-[#00838F] text-white px-4 py-2 rounded-xl text-xs font-black shadow-md shadow-teal-500/5 cursor-pointer transition-all"
            >
              <Plus size={14} />
              Tạo thông báo mới
            </button>
          </div>
        </CardHeader>

        {/* Filters and searches options panel */}
        <div className="p-4 bg-slate-50/50 dark:bg-slate-950/20 border-b border-slate-100 dark:border-slate-800/80 flex flex-wrap gap-3 items-center">
          <div className="relative w-full sm:w-64">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              placeholder="Tìm theo tiêu đề, nội dung..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-850 rounded-xl pl-9 pr-4 py-2 text-xs text-slate-800 dark:text-slate-100 placeholder-slate-400 outline-none focus:border-[#0097A7]"
            />
          </div>

          {/* Type dropdown */}
          <div className="flex items-center gap-1.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-850 rounded-xl px-3 py-1.5 text-xs text-slate-500">
            <span className="font-semibold text-slate-400">Loại:</span>
            <select
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value as any)}
              className="bg-transparent text-slate-750 dark:text-slate-350 focus:outline-none font-bold cursor-pointer"
            >
              <option value="all">Tất cả các loại</option>
              <option value="info">Thông tin (Info)</option>
              <option value="success">Thành công (Success)</option>
              <option value="warning">Nhắc nhở (Warning)</option>
              <option value="error">Sự cố khẩn (Error)</option>
            </select>
          </div>

          {/* Status filtering */}
          <div className="flex items-center gap-1.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-850 rounded-xl px-3 py-1.5 text-xs text-slate-500">
            <span className="font-semibold text-slate-400">Trạng thái:</span>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as any)}
              className="bg-transparent text-slate-755 dark:text-slate-355 focus:outline-none font-bold cursor-pointer"
            >
              <option value="all">Tất cả trạng thái</option>
              <option value="pending">Chờ gửi (Scheduled)</option>
              <option value="sent">Đã gửi (Sent)</option>
              <option value="cancelled">Đã hủy (Cancelled)</option>
            </select>
          </div>
        </div>

        {/* Listing content */}
        <CardBody className="p-0 overflow-x-auto">
          {loading ? (
            <div className="flex flex-col items-center justify-center py-20">
              <div className="w-8 h-8 border-4 border-slate-200 border-t-[#0097A7] rounded-full animate-spin" />
              <p className="text-xs text-slate-400 mt-3 font-mono">Đang nạp dữ liệu máy chủ...</p>
            </div>
          ) : filteredList.length === 0 ? (
            <div className="text-center py-20">
              <Bell size={24} className="mx-auto text-slate-300 dark:text-slate-700 mb-2" />
              <p className="text-xs text-slate-400">Không tìm thấy thông báo hệ thống nào.</p>
              {search || typeFilter !== 'all' || statusFilter !== 'all' ? (
                <button
                  onClick={() => { setSearch(''); setTypeFilter('all'); setStatusFilter('all'); }}
                  className="mt-2 text-xs text-[#0097A7] font-bold hover:underline cursor-pointer"
                >
                  Xóa bộ lọc tìm kiếm
                </button>
              ) : null}
            </div>
          ) : (
            <table className="w-full text-left text-xs min-w-[700px]">
              <thead>
                <tr className="bg-slate-50/50 dark:bg-slate-950/20 text-[10px] text-slate-400 uppercase font-mono tracking-wider border-b border-slate-100 dark:border-slate-850">
                  <th className="py-3 px-6 font-bold w-12">Phân loại</th>
                  <th className="py-3 px-6 font-bold">Thông tin thông báo</th>
                  <th className="py-3 px-6 font-bold">Đối tượng nhận</th>
                  <th className="py-3 px-6 font-bold">Ngày tạo / Lập lịch</th>
                  <th className="py-3 px-6 font-bold">Trạng thái</th>
                  <th className="py-3 px-6 font-bold">Số nhận / Đọc</th>
                  <th className="py-3 px-6 font-bold text-right">Hành động</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-150/40 dark:divide-slate-850">
                {filteredList.map((item) => (
                  <tr
                    key={item.id}
                    onClick={() => onSelect(item.id)}
                    className="hover:bg-slate-50/50 dark:hover:bg-slate-950/20 cursor-pointer transition-colors"
                  >
                    <td className="py-4 px-6 text-center select-none">
                      {renderTypeIcon(item.type)}
                    </td>
                    <td className="py-4 px-6 max-w-sm">
                      <div className="font-extrabold text-slate-800 dark:text-slate-100 truncate hover:text-[#0097A7]">
                        {item.title}
                      </div>
                      <div className="text-[10px] text-slate-400 mt-1 truncate max-w-xs">{item.content}</div>
                    </td>
                    <td className="py-4 px-6">
                      <div className="text-[11px] font-bold text-slate-700 dark:text-slate-300">
                        {item.targetRoles && item.targetRoles.length > 0 ? (
                          <span className="bg-blue-50/50 dark:bg-blue-950/20 text-blue-600 dark:text-blue-400 px-1.5 py-0.5 rounded text-[10px]">
                            {item.targetRoles.join(', ')}
                          </span>
                        ) : item.targetUserIds && item.targetUserIds.length > 0 ? (
                          <span className="bg-[#0097A7]/5 text-[#0097A7] dark:text-teal-400 px-1.5 py-0.5 rounded text-[10px]">
                            {item.targetUserIds.length} người nhận
                          </span>
                        ) : (
                          <span className="bg-slate-100 dark:bg-slate-800 px-1.5 py-0.5 rounded text-[10px]">Tất cả</span>
                        )}
                      </div>
                    </td>
                    <td className="py-4 px-6 font-mono text-[10px] text-slate-500 whitespace-nowrap">
                      <div>Tạo: {new Date(item.createdAt).toLocaleString('vi-VN')}</div>
                      {item.isScheduled && item.scheduledTime ? (
                        <div className="text-amber-500 font-semibold mt-1 flex items-center gap-1.5">
                          <Clock size={11} />
                          Gửi: {new Date(item.scheduledTime).toLocaleString('vi-VN')}
                        </div>
                      ) : (
                        <div className="text-emerald-500 font-semibold mt-1 flex items-center gap-1.5">
                          <Send size={11} />
                          Gửi ngay
                        </div>
                      )}
                    </td>
                    <td className="py-4 px-6">
                      <span className={`inline-block px-2 py-0.5 text-[9px] font-bold uppercase tracking-wider rounded border ${statusTags[item.status].style}`}>
                        {statusTags[item.status].label}
                      </span>
                    </td>
                    <td className="py-4 px-6 whitespace-nowrap">
                      {item.status === 'sent' ? (
                        <div className="text-xs">
                          <span className="font-bold text-slate-700 dark:text-slate-200">{item.readCount}</span>
                          <span className="text-slate-350 dark:text-slate-550"> / {item.recipientCount} Đọc</span>
                          <span className="text-[10px] block text-emerald-500 font-mono font-bold">
                            ({item.recipientCount > 0 ? Math.round((item.readCount / item.recipientCount) * 100) : 0}%)
                          </span>
                        </div>
                      ) : (
                        <span className="text-slate-400">—</span>
                      )}
                    </td>
                    <td className="py-4 px-6 text-right whitespace-nowrap">
                      <div className="flex justify-end gap-2" onClick={(e) => e.stopPropagation()}>
                        {item.status === 'pending' && (
                          <button
                            onClick={(e) => handleCancel(e, item.id)}
                            className="bg-rose-50 dark:bg-rose-950/20 text-rose-600 dark:text-rose-400 hover:bg-rose-100 px-2.5 py-1 rounded-lg text-[10px] font-black transition-all cursor-pointer flex items-center gap-1"
                          >
                            <Calendar size={11} />
                            Hủy lịch
                          </button>
                        )}
                        <button
                          onClick={() => onSelect(item.id)}
                          className="bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 px-2.5 py-1 rounded-lg text-[10px] font-black transition-all cursor-pointer flex items-center gap-1"
                        >
                          <Eye size={11} />
                          Nhật ký
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </CardBody>
      </Card>
    </div>
  );
};
