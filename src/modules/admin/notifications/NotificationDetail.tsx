import React, { useState, useEffect } from 'react';
import { ArrowLeft, Clock, Send, Eye, CheckCircle2, AlertCircle, Trash2, Calendar, Search, Filter } from 'lucide-react';
import { Card, CardHeader, CardBody } from '../../../components/common/Card';

interface NotificationDetails {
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

interface RecipientLog {
  id: string;
  notificationId: string;
  userId: string;
  isRead: boolean;
  readAt?: string | null;
  deliveredAt: string;
  userName: string;
  userEmail: string;
  roleLabel: string;
}

interface NotificationDetailProps {
  notificationId: string;
  onBack: () => void;
}

export const NotificationDetail: React.FC<NotificationDetailProps> = ({ notificationId, onBack }) => {
  const [loading, setLoading] = useState(true);
  const [details, setDetails] = useState<NotificationDetails | null>(null);
  const [logs, setLogs] = useState<RecipientLog[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [readFilter, setReadFilter] = useState<'all' | 'read' | 'unread'>('all');
  const [cancelling, setCancelling] = useState(false);

  const fetchDetailsAndLogs = async () => {
    setLoading(true);
    try {
      // Load info
      const infoRes = await fetch(`/api/admin/notifications/${notificationId}`);
      if (infoRes.ok) {
        const infoData = await infoRes.json();
        setDetails(infoData);
      }

      // Load logs
      const logsRes = await fetch(`/api/admin/notifications/${notificationId}/logs`);
      if (logsRes.ok) {
        const logsData = await logsRes.json();
        setLogs(logsData);
      }
    } catch (err) {
      console.error('Không thể tải chi tiết thông báo:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDetailsAndLogs();
  }, [notificationId]);

  const handleCancelNotification = async () => {
    if (!window.confirm('Bạn có chắc chắn muốn hủy thông báo lên lịch này?')) {
      return;
    }
    setCancelling(true);
    try {
      const res = await fetch(`/api/admin/notifications/${notificationId}/cancel`, {
        method: 'PUT'
      });
      if (res.ok) {
        alert('Đã hủy lịch phát sóng thông báo thành công.');
        fetchDetailsAndLogs();
      } else {
        const data = await res.json();
        alert(data.error || 'Hủy thất bại.');
      }
    } catch (err) {
      console.error('Lỗi khi hủy thông báo:', err);
      alert('Không thể kết nối máy chủ.');
    } finally {
      setCancelling(false);
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-20 bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-2xl">
        <div className="w-8 h-8 border-4 border-slate-200 border-t-[#0097A7] rounded-full animate-spin" />
        <p className="text-xs text-slate-400 mt-3 font-mono">Đang tải lịch sử chi tiết...</p>
      </div>
    );
  }

  if (!details) {
    return (
      <div className="text-center py-20 bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-2xl">
        <p className="text-sm text-slate-500">Không tìm thấy mã số thông báo này.</p>
        <button onClick={onBack} className="mt-4 text-[#0097A7] text-xs font-bold hover:underline cursor-pointer">
          Quay lại danh sách
        </button>
      </div>
    );
  }

  const filteredLogs = logs.filter(log => {
    const matchesSearch = log.userName.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          log.userEmail.toLowerCase().includes(searchTerm.toLowerCase());
    
    if (readFilter === 'read') return matchesSearch && log.isRead;
    if (readFilter === 'unread') return matchesSearch && !log.isRead;
    return matchesSearch;
  });

  const readPercent = details.recipientCount > 0 
    ? Math.round((details.readCount / details.recipientCount) * 100) 
    : 0;

  // Types config elements
  const typeConfig = {
    info: { title: 'Thông tin hệ thống', color: 'bg-blue-500/10 text-blue-500 border-blue-500/20' },
    success: { title: 'Hoàn tất/Thành công', color: 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20' },
    warning: { title: 'Nhắc nhở quan trọng', color: 'bg-amber-500/10 text-amber-500 border-amber-500/20' },
    error: { title: 'Sự cố khẩn cấp', color: 'bg-rose-500/10 text-rose-500 border-rose-500/20' }
  };

  const statusConfig = {
    pending: { label: 'Chờ gửi (Scheduled)', style: 'bg-amber-500/10 text-amber-500 border-amber-500/25' },
    sent: { label: 'Đã phát tin (Sent)', style: 'bg-emerald-500/10 text-emerald-500 border-emerald-500/25' },
    failed: { label: 'Lỗi gửi tin (Failed)', style: 'bg-rose-500/10 text-rose-500 border-rose-500/25' },
    cancelled: { label: 'Đã hủy lịch (Cancelled)', style: 'bg-slate-500/10 text-slate-500 border-slate-500/25' }
  };

  return (
    <div className="space-y-6" id="notification-detail-view">
      {/* Back to top click */}
      <div className="flex items-center gap-4">
        <button
          onClick={onBack}
          className="p-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:text-[#0097A7] hover:border-[#0097A7]/50 shadow-sm cursor-pointer transition-all"
        >
          <ArrowLeft size={16} />
        </button>
        <div>
          <h2 className="text-xl font-extrabold text-slate-900 dark:text-white">Lịch sử thống kê chiến dịch</h2>
          <p className="text-[10px] text-slate-400 font-mono tracking-wider">MÃ CHIẾN DỊCH: {details.id}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column - Details */}
        <div className="lg:col-span-1 space-y-6">
          <Card className="border border-slate-200 dark:border-slate-800 shadow-sm">
            <CardHeader className="bg-slate-50 dark:bg-slate-950/40 border-b border-slate-100 dark:border-slate-800 px-5 py-4">
              <div className="flex items-center justify-between">
                <span className={`px-2 py-0.5 text-[9px] font-bold uppercase tracking-wider rounded border ${typeConfig[details.type].color}`}>
                  {typeConfig[details.type].title}
                </span>
                <span className={`px-2 py-0.5 text-[9px] font-bold uppercase tracking-wider rounded border ${statusConfig[details.status].style}`}>
                  {statusConfig[details.status].label}
                </span>
              </div>
            </CardHeader>

            <CardBody className="p-5 space-y-4">
              <div>
                <h3 className="text-sm font-extrabold text-slate-900 dark:text-white leading-tight">
                  {details.title}
                </h3>
                <p className="text-[10px] font-mono text-slate-400 mt-1">
                  Đăng bởi: <span className="font-bold text-slate-600 dark:text-slate-300">{details.creatorName}</span>
                </p>
              </div>

              {/* Message content */}
              <div className="p-4 bg-slate-50 dark:bg-slate-950/50 rounded-xl border border-slate-100 dark:border-slate-800/65 text-xs text-slate-700 dark:text-slate-300 leading-relaxed whitespace-pre-wrap">
                {details.content}
              </div>

              {/* Delivery stats metadata */}
              <div className="space-y-3 pt-3 border-t border-slate-100 dark:border-slate-850">
                <div className="flex justify-between items-center text-xs">
                  <span className="text-slate-400 font-medium">Lập lịch gửi:</span>
                  <span className="font-semibold text-slate-700 dark:text-slate-300">{details.isScheduled ? 'Có (Scheduled)' : 'Không (Gửi ngay)'}</span>
                </div>

                {details.isScheduled && details.scheduledTime && (
                  <div className="flex justify-between items-center text-xs">
                    <span className="text-slate-400 font-medium">Lịch phát dự kiến:</span>
                    <span className="font-mono text-slate-700 dark:text-slate-300 text-[11px] flex items-center gap-1">
                      <Clock size={11} className="text-amber-500" />
                      {new Date(details.scheduledTime).toLocaleString('vi-VN')}
                    </span>
                  </div>
                )}

                {details.sentAt && (
                  <div className="flex justify-between items-center text-xs">
                    <span className="text-slate-400 font-medium">Thời gian phát sóng:</span>
                    <span className="font-mono text-slate-700 dark:text-slate-300 text-[11px] flex items-center gap-1">
                      <Calendar size={11} className="text-emerald-500" />
                      {new Date(details.sentAt).toLocaleString('vi-VN')}
                    </span>
                  </div>
                )}

                <div className="flex justify-between items-center text-xs">
                  <span className="text-slate-400 font-medium">Đối tượng nhận:</span>
                  <span className="font-semibold text-slate-700 dark:text-slate-300">
                    {details.targetRoles && details.targetRoles.length > 0 ? (
                      <span className="bg-slate-100 dark:bg-slate-800 px-1.5 py-0.5 rounded text-[10px]">
                        Vai trò: {details.targetRoles.join(', ')}
                      </span>
                    ) : details.targetUserIds && details.targetUserIds.length > 0 ? (
                      <span className="bg-slate-100 dark:bg-slate-800 px-1.5 py-0.5 rounded text-[10px]">
                        {details.targetUserIds.length} người nhận
                      </span>
                    ) : (
                      'Tất cả thành viên'
                    )}
                  </span>
                </div>
              </div>

              {/* Reader metrics slider */}
              {details.status === 'sent' && (
                <div className="space-y-2 pt-4 border-t border-slate-100 dark:border-slate-850">
                  <div className="flex justify-between items-center text-xs font-mono font-bold">
                    <span className="text-slate-400">Hiệu năng tiếp cận:</span>
                    <span className="text-[#0097A7]">{details.readCount} / {details.recipientCount} Đọc ({readPercent}%)</span>
                  </div>
                  <div className="w-full bg-slate-100 dark:bg-slate-800 h-2 rounded-full overflow-hidden">
                    <div className="bg-[#0097A7] h-full rounded-full transition-all duration-500" style={{ width: `${readPercent}%` }} />
                  </div>
                </div>
              )}

              {/* Cancel Button for pending */}
              {details.status === 'pending' && (
                <button
                  type="button"
                  disabled={cancelling}
                  onClick={handleCancelNotification}
                  className="w-full flex items-center justify-center gap-2 bg-rose-500 hover:bg-rose-600 text-white py-2.5 rounded-xl text-xs font-black transition-all cursor-pointer shadow-sm disabled:opacity-50"
                >
                  <Trash2 size={13} />
                  Huỷ lịch phát sóng
                </button>
              )}
            </CardBody>
          </Card>
        </div>

        {/* Right Column - User Delivery Logs */}
        <div className="lg:col-span-2">
          <Card className="border border-slate-200 dark:border-slate-800 shadow-sm h-full">
            <CardHeader className="bg-slate-50 dark:bg-slate-950/40 border-b border-slate-100 dark:border-slate-800 px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <h3 className="text-xs font-bold text-slate-800 dark:text-slate-100 uppercase tracking-wider font-mono">
                Nhật ký phát sóng ({filteredLogs.length} người nhận)
              </h3>

              {/* Fast logs filters details */}
              <div className="flex items-center gap-2">
                <div className="relative">
                  <Search size={12} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input
                    type="text"
                    placeholder="Tìm tên/email..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-7 pr-3 py-1 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-850 rounded-lg text-[11px] focus:outline-none focus:border-[#0097A7] w-36 sm:w-44"
                  />
                </div>

                <div className="flex items-center gap-1 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-850 rounded-lg px-2 py-1 text-[11px]">
                  <Filter size={11} className="text-slate-400" />
                  <select
                    value={readFilter}
                    onChange={(e) => setReadFilter(e.target.value as any)}
                    className="bg-transparent focus:outline-none text-slate-600 dark:text-slate-300 font-semibold cursor-pointer"
                  >
                    <option value="all">Tất cả</option>
                    <option value="read">Đã đọc</option>
                    <option value="unread">Chưa đọc</option>
                  </select>
                </div>
              </div>
            </CardHeader>

            <CardBody className="p-0 overflow-x-auto min-h-[300px]">
              {filteredLogs.length === 0 ? (
                <div className="text-center py-16">
                  <AlertCircle size={20} className="mx-auto text-slate-300 dark:text-slate-700 mb-2" />
                  <p className="text-xs text-slate-400">Không tìm thấy người nhận phù hợp.</p>
                </div>
              ) : (
                <table className="w-full text-left text-xs min-w-[500px]">
                  <thead>
                    <tr className="bg-slate-50/50 dark:bg-slate-950/20 text-[10px] text-slate-400 uppercase font-mono tracking-wider border-b border-slate-100 dark:border-slate-850">
                      <th className="py-2.5 px-4 font-bold">Người nhận</th>
                      <th className="py-2.5 px-4 font-bold">Vai trò</th>
                      <th className="py-2.5 px-4 font-bold">Nhận lúc</th>
                      <th className="py-2.5 px-4 font-bold">Trạng thái</th>
                      <th className="py-2.5 px-4 font-bold">Thời gian đọc</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-850">
                    {filteredLogs.map((log) => (
                      <tr key={log.id} className="hover:bg-slate-50/40 dark:hover:bg-slate-950/20 transition-colors">
                        <td className="py-3 px-4">
                          <div className="font-bold text-slate-800 dark:text-slate-100">{log.userName}</div>
                          <div className="text-[10px] text-slate-400 font-mono mt-0.5">{log.userEmail}</div>
                        </td>
                        <td className="py-3 px-4 text-slate-600 dark:text-slate-400 text-[11px]">
                          {log.roleLabel}
                        </td>
                        <td className="py-3 px-4 font-mono text-[10px] text-slate-500">
                          {log.deliveredAt ? new Date(log.deliveredAt).toLocaleString('vi-VN') : '—'}
                        </td>
                        <td className="py-3 px-4">
                          {log.isRead ? (
                            <span className="inline-flex items-center gap-1 text-[10px] font-bold text-emerald-600 bg-emerald-500/10 dark:text-emerald-400 dark:bg-emerald-950/20 p-1 px-1.5 rounded-full border border-emerald-500/10">
                              <CheckCircle2 size={10} />
                              Đã đọc
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 text-[10px] font-bold text-slate-500 bg-slate-500/10 dark:text-slate-400 dark:bg-slate-950/20 p-1 px-1.5 rounded-full border border-slate-500/10">
                              <Eye size={10} className="opacity-60" />
                              Chờ đọc
                            </span>
                          )}
                        </td>
                        <td className="py-3 px-4 font-mono text-[10px] text-slate-500">
                          {log.readAt ? new Date(log.readAt).toLocaleString('vi-VN') : '—'}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </CardBody>
          </Card>
        </div>
      </div>
    </div>
  );
};
