import React, { useState, useEffect } from 'react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { StickyBar } from './StickyBar';
import { checkBackendHealth } from '../services/healthService';
import { 
  ShieldCheck, 
  Search, 
  User, 
  Clock, 
  FileCheck, 
  Compass, 
  Eye, 
  Download, 
  Sliders,
  CheckCircle,
  Database
} from 'lucide-react';

interface AuditLog {
  id: string;
  userId: string;
  userEmail: string;
  userName: string;
  action: string;
  targetType: string;
  targetId?: string;
  details: {
    ip?: string;
    userAgent?: string;
    description: string;
    [key: string]: any;
  };
  createdAt: string;
}

export const AuditLogViewer: React.FC = () => {
  const { user, logAction } = useAuth();
  const [logs, setLogs] = useState<AuditLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [actionFilter, setActionFilter] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [isOfflineMode, setIsOfflineMode] = useState(false);

  const fetchAuditLogs = async () => {
    setLoading(true);
    try {
      const isHealthy = await checkBackendHealth();
      if (!isHealthy) {
        setIsOfflineMode(true);
        setLogs([
          {
            id: 'log-1',
            userId: 'usr-admin',
            userEmail: 'nam.le@assethub.com',
            userName: 'Lê Hoài Nam',
            action: 'VIEW_AUDIT_LOG_LIST',
            targetType: 'SYSTEM',
            details: { description: 'Xem nhật ký bảo mật hệ thống (Offline Mode)' },
            createdAt: new Date().toISOString()
          }
        ]);
        setLoading(false);
        return;
      }

      const savedUser = localStorage.getItem('auth_user');
      const uId = savedUser ? JSON.parse(savedUser).id : 'usr-admin';

      let query = `?requesterId=${uId}`;
      if (actionFilter !== 'all') query += `&action=${actionFilter}`;
      if (searchTerm) query += `&search=${encodeURIComponent(searchTerm)}`;

      const res = await api.get(`/audit-logs${query}`);
      setLogs(res.data);
      setIsOfflineMode(false);
    } catch (err) {
      console.error('Failed to retrieve audit logging records', err);
      setIsOfflineMode(true);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAuditLogs();
  }, [actionFilter, searchTerm]);

  useEffect(() => {
    if (user) {
      logAction('VIEW_AUDIT_LOG_LIST', 'SYSTEM', undefined, 'Xem nhật ký bảo mật hệ thống (Audit Logs)');
    }
  }, []);

  return (
    <div className="space-y-6">
      <StickyBar
        title="NHẬT KÝ HOẠT ĐỘNG (AUDIT LOGS)"
        subtitle="Hệ thống giám sát bảo mật ghi chép toàn bộ hoạt vụ đăng nhập, thay đổi thông tin tài sản, kiểm duyệt ứng viên và chiết xuất báo cáo."
        badgeLabel={isOfflineMode ? "DỮ LIỆU CỤC BỘ (OFFLINE)" : "CHỈ ADMIN"}
        badgeColor={isOfflineMode ? "amber" : "red"}
      />

      {/* Security Deck Filters card */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-850 rounded-3xl p-6 shadow-sm space-y-4">
        <div className="flex items-center gap-2 pb-2 border-b border-slate-100 dark:border-slate-800">
          <Sliders size={16} className="text-slate-400" />
          <h4 className="text-xs font-black tracking-wider text-slate-800 dark:text-slate-100 uppercase font-sans">Bộ Phân Giải Nhật Ký</h4>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {/* Action type selection */}
          <div className="space-y-1.5 animate-fade-in">
            <label className="text-[10px] font-bold text-slate-400 dark:text-slate-500 font-mono uppercase tracking-wider block">Phân loại Nghiệp vụ</label>
            <select
              value={actionFilter}
              onChange={(e) => setActionFilter(e.target.value)}
              className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-850 rounded-xl px-3 py-2.5 text-xs text-slate-900 dark:text-white outline-none focus:border-[#0097A7] transition-colors cursor-pointer"
            >
              <option value="all">-- TẤT CẢ HOẠT ĐỘNG --</option>
              <option value="LOGIN">ĐĂNG NHẬP (LOGIN)</option>
              <option value="LOGOUT">ĐĂNG XUẤT (LOGOUT)</option>
              <option value="APPROVE_CANDIDATE">DUYỆT ỨNG VIÊN (APPROVE_CANDIDATE)</option>
              <option value="REJECT_CANDIDATE">TỪ CHỐI ỨNG VIÊN (REJECT_CANDIDATE)</option>
              <option value="VIEW_CLIENT_DETAIL">XEM KHÁCH HÀNG (VIEW_CLIENT_DETAIL)</option>
              <option value="VIEW_ASSET_DETAIL">XEM CHI TIẾT TÀI SẢN (VIEW_ASSET_DETAIL)</option>
              <option value="DOWNLOAD_CV">DOWNLOAD TÀI LIỆU CV</option>
              <option value="EXPORT_REPORT">XUẤT FILE COREPORT</option>
              <option value="ASSIGN_STAFF_PROJECT">PHÂN CÔNG DỰ ÁN (STAFF_PROJECT)</option>
            </select>
          </div>

          {/* Search trigger */}
          <div className="md:col-span-2 space-y-1.5">
            <label className="text-[10px] font-bold text-slate-400 dark:text-slate-500 font-mono uppercase tracking-wider block">Tìm kiếm cụ thể</label>
            <div className="relative flex items-center bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-850 rounded-xl px-3 py-2">
              <Search size={15} className="text-slate-450 mr-2" />
              <input
                type="text"
                placeholder="Nhập tên nhân viên, email, hoặc hành động cụ thể để truy vết..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full bg-transparent text-xs text-slate-900 dark:text-white placeholder-slate-450 dark:placeholder-slate-550 outline-none"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Main logging grid */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-850 rounded-3xl p-6 shadow-sm overflow-hidden space-y-4">
        <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
          <span className="text-xs font-black text-slate-800 dark:text-slate-200 uppercase font-sans tracking-wide">Nhật ký truy vết bảo mật tổng thu thập</span>
          <span className="text-[10px] px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 font-mono font-bold text-slate-500">{logs.length} bản ghi</span>
        </div>

        {loading ? (
          <div className="py-16 text-center space-y-3">
            <div className="w-8 h-8 border-3 border-[#0097A7] border-t-transparent rounded-full animate-spin mx-auto" />
            <span className="text-[10px] text-slate-400 font-mono tracking-widest uppercase">Đang tải nhật ký bảo mật...</span>
          </div>
        ) : logs.length === 0 ? (
          <div className="py-20 text-center space-y-3">
            <Database size={36} className="mx-auto text-slate-300 dark:text-slate-700" />
            <h4 className="text-xs font-bold text-slate-500 font-mono uppercase tracking-widest">Không có dữ liệu nhật ký phù hợp</h4>
            <p className="text-[10px] text-slate-400 max-w-sm mx-auto">Vui lòng điều chỉnh lại phân loại nghiệp vụ hoặc xoá từ khoá tìm kiếm.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-100 dark:border-slate-800 text-[10px] font-black text-slate-450 dark:text-slate-500 uppercase font-mono">
                  <th className="pb-3 text-left">Thời gian</th>
                  <th className="pb-3 text-left">Nhân viên thực hiện</th>
                  <th className="pb-3 text-left">Hành động (Action)</th>
                  <th className="pb-3 text-left">Nội dung / Mô tả chi tiết</th>
                  <th className="pb-3 text-right">Luồng metadata</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-850/50 text-xs">
                {logs.map(log => (
                  <tr key={log.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-850/20 transition-colors">
                    <td className="py-4 text-[10px] font-mono text-slate-550 shrink-0">
                      <div className="flex items-center gap-1.5">
                        <Clock size={11} className="text-slate-400" />
                        <span>{new Date(log.createdAt).toLocaleString('vi-VN')}</span>
                      </div>
                    </td>
                    <td className="py-4">
                      <div className="font-bold text-slate-900 dark:text-white">{log.userName}</div>
                      <div className="text-[10px] font-mono text-slate-450 dark:text-slate-500">{log.userEmail}</div>
                    </td>
                    <td className="py-4 font-mono font-bold">
                      <span className={`px-2.5 py-0.5 rounded text-[9px] uppercase font-bold ${
                        log.action.includes('APPROVE') ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-450 border border-emerald-500/10' :
                        log.action.includes('REJECT') ? 'bg-red-500/10 text-red-600 dark:text-red-400 border border-red-500/10' :
                        log.action.includes('LOGIN') ? 'bg-teal-500/10 text-teal-600 dark:text-teal-400 border border-[#0097A7]/10' :
                        log.action.includes('ASSIGN') ? 'bg-indigo-500/10 text-indigo-600 dark:text-indigo-400' :
                        'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400'
                      }`}>
                        {log.action}
                      </span>
                    </td>
                    <td className="py-4 text-slate-700 dark:text-slate-300 font-medium max-w-sm leading-relaxed font-sans font-sans">
                      {log.details?.description || 'N/A'}
                    </td>
                    <td className="py-4 text-right text-[10px] font-mono text-slate-450 dark:text-slate-500 space-y-0.5">
                      <div>IP: {log.details?.ip || '127.0.0.1'}</div>
                      <div className="truncate max-w-[120px] text-[9px]" title={log.details?.userAgent}>
                        UA: {log.details?.userAgent ? log.details.userAgent.substring(0, 15) : '—'}...
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};
