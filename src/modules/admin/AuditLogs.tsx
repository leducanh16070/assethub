import React, { useState, useEffect } from 'react';
import { 
  Search, 
  Terminal, 
  RefreshCw, 
  Filter, 
  Eye, 
  X, 
  Clock, 
  Layers 
} from 'lucide-react';

interface AuditLogItem {
  id: string;
  userId: string;
  userName: string;
  userEmail: string;
  action: string;
  targetType: string;
  targetId?: string;
  details: any;
  createdAt: string;
}

export default function AuditLogs() {
  const [logs, setLogs] = useState<AuditLogItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [actionFilter, setActionFilter] = useState('');

  // Selected details modal
  const [activeLog, setActiveLog] = useState<AuditLogItem | null>(null);

  const fetchLogs = async () => {
    try {
      setLoading(true);
      setError('');
      const token = localStorage.getItem('token') || '';
      const params = new URLSearchParams();
      if (search) params.append('search', search);
      if (actionFilter) params.append('action', actionFilter);

      const res = await fetch(`/api/admin/audit-logs?${params.toString()}`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      if (!res.ok) throw new Error('Không thể đồng bộ cơ sở nhật ký Audit Logs.');
      const data = await res.json();
      setLogs(data);
    } catch (err: any) {
      setError(err.message || 'Lỗi bất định khi lấy lịch sử audit.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLogs();
  }, [search, actionFilter]);

  const uniqueActions = [
    'LOGIN',
    'CREATE_USER',
    'UPDATE_USER',
    'RESET_USER_PASSWORD',
    'CREATE_ROLE',
    'UPDATE_ROLE_PERMISSIONS',
    'UPDATE_SYSTEM_SETTINGS',
    'RESTART_JOB',
    'CANCEL_JOB',
    'REVOKE_SESSION',
    'CREATE_BACKUP',
    'RESTORE_BACKUP',
    'CREATE_PROJECT',
    'ASSIGN_STAFF_PROJECT',
    'REMOVE_STAFF_PROJECT'
  ];

  return (
    <div className="space-y-6" id="audit-logs-root">
      {/* Header section */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black tracking-tight text-slate-900 dark:text-white">
            NHẬT KÝ HOẠT ĐỘNG (AUDIT LOG)
          </h1>
          <p className="text-xs font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-widest font-mono">
            Bản ghi bất biến kiểm duyệt hành vi sửa đổi, truy cứu rủi ro & gán quyền
          </p>
        </div>
        <button 
          onClick={fetchLogs}
          className="flex items-center gap-2 px-4 py-2 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 text-xs font-black tracking-wider uppercase rounded-xl border border-slate-200"
        >
          <RefreshCw size={13} className={loading ? "animate-spin" : ""} />
          Tải lại nhật ký
        </button>
      </div>

      {error && (
        <div className="p-4 bg-rose-50 border border-rose-100 text-rose-800 dark:bg-rose-950/20 dark:border-rose-900/30 dark:text-rose-300 text-xs font-bold rounded-xl flex items-center justify-between">
          <p>{error}</p>
          <button onClick={() => setError('')} className="p-0.5 hover:text-slate-950 dark:hover:text-white cursor-pointer ml-4">
            Đóng
          </button>
        </div>
      )}

      {/* Filters bar */}
      <div className="bg-white dark:bg-slate-950 p-4 rounded-2xl border border-slate-200/50 dark:border-slate-850 shadow-sm flex flex-col md:flex-row gap-4">
        <div className="flex-1 relative">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
          <input 
            type="text" 
            placeholder="Tìm theo quản trị viên email, hành vi thao tác, mục phân hệ..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 bg-slate-50 dark:bg-slate-900/60 text-xs text-slate-900 dark:text-white border border-slate-200 dark:border-slate-800 rounded-xl focus:outline-none focus:ring-1 focus:ring-[#0097A7]"
          />
        </div>

        <div className="flex items-center gap-2">
          <Filter size={14} className="text-slate-400 shrink-0" />
          <select 
            value={actionFilter}
            onChange={(e) => setActionFilter(e.target.value)}
            className="px-3 py-2.5 bg-slate-50 dark:bg-slate-900/60 text-xs text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-800 rounded-xl focus:outline-none"
          >
            <option value="">Lọc theo Hành động</option>
            {uniqueActions.map(act => (
              <option key={act} value={act}>{act}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Logs Table */}
      <div className="bg-white dark:bg-slate-950 rounded-2xl border border-slate-200/50 dark:border-slate-850 shadow-sm overflow-hidden">
        {loading && logs.length === 0 ? (
          <div className="p-12 text-center text-xs text-slate-400 font-bold">
            <RefreshCw className="animate-spin text-[#0097A7] mx-auto mb-2" size={18} />
            Đang cấu trúc biên dịch cơ sở nhật ký...
          </div>
        ) : logs.length === 0 ? (
          <div className="p-12 text-center text-xs text-slate-400/80 font-bold">
            Không tìm thấy bản ghi Audit Log nào khớp với điều kiện lọc.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50/70 dark:bg-slate-900/60 border-b border-slate-100 dark:border-slate-850">
                  <th className="p-4 text-[10px] font-black text-slate-400 uppercase tracking-widest font-mono">Thời gian</th>
                  <th className="p-4 text-[10px] font-black text-slate-400 uppercase tracking-widest font-mono">Quản trị viên / Actor</th>
                  <th className="p-4 text-[10px] font-black text-slate-400 uppercase tracking-widest font-mono">Mã Thao Tác (Action)</th>
                  <th className="p-4 text-[10px] font-black text-slate-400 uppercase tracking-widest font-mono">Phân hệ (Resource)</th>
                  <th className="p-4 text-[10px] font-black text-slate-400 uppercase tracking-widest font-mono text-right">Chi tiết</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-850">
                {logs.map(log => {
                  const isCritical = log.action.includes('REVOKE') || log.action.includes('RESTORE') || log.action.includes('RESET');
                  return (
                    <tr key={log.id} className="hover:bg-slate-50/40 dark:hover:bg-slate-900/10 transition-colors">
                      <td className="p-4">
                        <div className="flex items-center gap-2 text-slate-500 dark:text-slate-450 text-[10px] font-mono">
                          <Clock size={11} className="text-[#0097A7]" />
                          {new Date(log.createdAt).toLocaleString('vi-VN')}
                        </div>
                      </td>
                      <td className="p-4">
                        <div>
                          <p className="text-xs font-extrabold text-slate-900 dark:text-slate-150 leading-snug">{log.userName}</p>
                          <p className="text-[10px] text-slate-400 font-mono">{log.userEmail}</p>
                        </div>
                      </td>
                      <td className="p-4">
                        <span className={`px-2.5 py-0.5 text-[10px] font-black rounded font-mono ${
                          isCritical
                            ? 'bg-rose-50 text-rose-600 border border-rose-100/40 dark:bg-rose-950/20' 
                            : 'bg-indigo-50 text-indigo-600 dark:bg-indigo-950/20'
                        }`}>
                          {log.action}
                        </span>
                      </td>
                      <td className="p-4">
                        <div className="flex items-center gap-1.5 text-xs font-bold text-slate-600 dark:text-slate-400 font-mono uppercase">
                          <Layers size={11} className="text-[#0097A7]" />
                          {log.targetType || 'SYSTEM'}
                        </div>
                      </td>
                      <td className="p-4 text-right">
                        <button
                          onClick={() => setActiveLog(log)}
                          className="px-2.5 py-1.5 bg-slate-100 hover:bg-slate-200 dark:bg-slate-900 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-350 hover:text-slate-950 text-[10px] font-black uppercase rounded-lg cursor-pointer flex items-center gap-1.5 ml-auto transition-all"
                        >
                          <Eye size={11} />
                          Xem JSON
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* JSON CONSOLE VIEW */}
      {activeLog && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm">
          <div className="bg-white dark:bg-slate-950 rounded-2xl border border-slate-200 dark:border-slate-850 shadow-2xl w-full max-w-lg overflow-hidden flex flex-col h-[400px]">
            <div className="p-4.5 border-b border-slate-100 dark:border-slate-850 bg-slate-50/70 dark:bg-slate-900/40 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Terminal size={14} className="text-[#0097A7]" />
                <h3 className="text-xs font-black text-slate-900 dark:text-white uppercase tracking-wider">
                  RAW AUDIT METADATA LOG CONSOLE
                </h3>
              </div>
              <button onClick={() => setActiveLog(null)} className="text-slate-400 hover:text-slate-800 dark:hover:text-white cursor-pointer">
                <X size={15} />
              </button>
            </div>
            
            <div className="flex-1 overflow-y-auto p-5 bg-[#1e293b] text-[#38bdf8] font-mono text-[11px] leading-relaxed selection:bg-[#0097A7]/30">
              <pre className="whitespace-pre-wrap word-break">
                {JSON.stringify({
                  id: activeLog.id,
                  action: activeLog.action,
                  actorId: activeLog.userId,
                  actorName: activeLog.userName,
                  actorEmail: activeLog.userEmail,
                  targetType: activeLog.targetType,
                  targetId: activeLog.targetId,
                  createdAt: activeLog.createdAt,
                  payload: activeLog.details
                }, null, 2)}
              </pre>
            </div>

            <div className="p-3 border-t border-slate-100 dark:border-slate-850 text-right">
              <button 
                onClick={() => setActiveLog(null)}
                className="px-4 py-1.5 bg-slate-900 text-white text-xs font-bold rounded-lg cursor-pointer hover:bg-slate-800"
              >
                Đóng console
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
