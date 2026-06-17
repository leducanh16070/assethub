import React, { useState, useEffect } from 'react';
import { 
  ShieldAlert, 
  Trash2, 
  Radio, 
  MapPin, 
  Laptop, 
  RefreshCw, 
  LogOut, 
  UserCheck, 
  AlertCircle 
} from 'lucide-react';

interface SessionItem {
  id: string;
  token: string;
  userId: string;
  userName: string;
  userEmail: string;
  role: string;
  ip: string;
  userAgent: string;
  loginAt: string;
  lastActiveAt: string;
  isSelf: boolean;
}

export default function SessionsManagement() {
  const [sessions, setSessions] = useState<SessionItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [alert, setAlert] = useState('');
  const [isTerminatingAll, setIsTerminatingAll] = useState(false);

  const fetchSessions = async () => {
    try {
      setLoading(true);
      setError('');
      const token = localStorage.getItem('token') || '';
      const res = await fetch('/api/admin/sessions', {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      if (!res.ok) throw new Error('Không thể đồng bộ danh sách hệ thống phiên hoạt động.');
      const data = await res.json();
      setSessions(data);
    } catch (err: any) {
      setError(err.message || 'Lỗi bất định.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSessions();
  }, []);

  const handleRevokeSession = async (sessionToken: string, isSelf: boolean) => {
    if (isSelf) {
      window.alert('Bạn không thể tự chấm dứt phiên làm việc của mình từ trang này. Vui lòng bấm nút Đăng xuất tại menu cá nhân.');
      return;
    }
    if (!window.confirm('Xác nhận đăng xuất cưỡng bức tài khoản này khỏi nền tảng Plutus?')) return;

    try {
      const token = localStorage.getItem('token') || '';
      const res = await fetch(`/api/admin/sessions/${sessionToken}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Hủy phiên thất bại.');

      setAlert('Đã thực thi đăng xuất và thu hồi session token thành công.');
      fetchSessions();
    } catch (err: any) {
      setError(err.message);
    }
  };

  const handleRevokeAllOthers = async () => {
    if (!window.confirm('CẢNH BÁO: Hành động này sẽ lập tức trục xuất toàn bộ người sử dụng khác ra khỏi hệ thống. Bạn có muốn tiếp tục?')) return;

    try {
      setIsTerminatingAll(true);
      const token = localStorage.getItem('token') || '';
      const res = await fetch('/api/admin/sessions', {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Trục xuất diện rộng thất bại.');

      setAlert(data.message || 'Hủy toàn bộ phiên truy cập bên ngoài thành công.');
      fetchSessions();
    } catch (err: any) {
      setError(err.message);
    } finally {
      setIsTerminatingAll(false);
    }
  };

  const parseBrowser = (ua: string) => {
    if (ua.includes('Safari') && !ua.includes('Chrome')) return 'Apple Safari';
    if (ua.includes('Firefox')) return 'Mozilla Firefox';
    if (ua.includes('Edge')) return 'Microsoft Edge';
    return 'Google Chrome';
  };

  const parseOS = (ua: string) => {
    if (ua.includes('Macintosh') || ua.includes('Mac OS')) return 'macOS';
    if (ua.includes('iPhone')) return 'iOS';
    if (ua.includes('Android')) return 'Android';
    return 'Windows';
  };

  return (
    <div className="space-y-6" id="sessions-management-root">
      {/* Header section */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black tracking-tight text-slate-900 dark:text-white">
            GIÁM SÁT PHIÊN HOẠT ĐỘNG KHÁCH
          </h1>
          <p className="text-xs font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-widest font-mono">
            Mục lục cookie/token phiên kết nối thời gian thực, ngăn chặn chiếm quyền (Force-Logout)
          </p>
        </div>
        <button 
          onClick={handleRevokeAllOthers}
          disabled={isTerminatingAll || sessions.length <= 1}
          className="flex items-center gap-2 px-4 py-2.5 bg-rose-600 hover:bg-rose-750 disabled:opacity-50 text-white text-xs font-extrabold tracking-wider uppercase rounded-xl shadow-md cursor-pointer transition-all"
        >
          <LogOut size={14} />
          Trục xuất các phiên ngoài
        </button>
      </div>

      {/* Alert panels */}
      {alert && (
        <div className="p-4 bg-emerald-50 dark:bg-emerald-950/20 border border-emerald-100 dark:border-emerald-900/30 text-emerald-800 dark:text-emerald-300 text-xs font-bold rounded-xl flex items-center justify-between">
          <p>{alert}</p>
          <button onClick={() => setAlert('')} className="p-0.5 hover:text-slate-950 dark:hover:text-white cursor-pointer ml-4">
            Đóng
          </button>
        </div>
      )}

      {error && (
        <div className="p-4 bg-rose-50 dark:bg-rose-950/20 border border-rose-100 dark:border-rose-900/30 text-rose-850 dark:text-rose-350 text-xs font-bold rounded-xl flex items-center justify-between">
          <p>{error}</p>
          <button onClick={() => setError('')} className="p-0.5 hover:text-rose-950 dark:hover:text-white cursor-pointer ml-4">
            Đóng
          </button>
        </div>
      )}

      {/* Live Indicator banner */}
      <div className="bg-[#0097A7]/5 border border-[#0097A7]/20 p-4 rounded-xl flex items-start gap-3 text-xs">
        <Radio className="text-[#0097A7] animate-pulse shrink-0 mt-0.5" size={16} />
        <div>
          <span className="font-extrabold text-slate-900 dark:text-slate-100 block">Hiện đang ghi nhận {sessions.length} thiết bị trực tuyến</span>
          <p className="text-slate-500 mt-1 leading-relaxed">
            Hệ thống sử dụng cơ chế JWT có thời gian lưu trữ in-memory. Khi một phiên hoạt động bị "Trục xuất", token tương ứng sẽ lập tức bị xóa khỏi danh sách hợp lệ và ngăn chặn API ở các giây tiếp theo.
          </p>
        </div>
      </div>

      {/* Sessions Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {loading ? (
          <div className="p-12 text-center text-xs text-slate-400 font-bold col-span-full">
            <RefreshCw className="animate-spin text-[#0097A7] mx-auto mb-2" size={18} />
            Đang quét sơ đồ phiên...
          </div>
        ) : (
          sessions.map(sess => (
            <div 
              key={sess.id} 
              className={`bg-white dark:bg-slate-950 p-5 rounded-2xl border transition-all flex flex-col justify-between ${
                sess.isSelf 
                  ? 'border-[#0097A7]/40 ring-1 ring-[#0097A7]/25 shadow-md shadow-[#0097A7]/5' 
                  : 'border-slate-200/50 dark:border-slate-850 shadow-sm'
              }`}
            >
              <div>
                <div className="flex items-start justify-between gap-2.5 mb-4">
                  <div className="flex items-center gap-2">
                    <Laptop size={16} className={sess.isSelf ? 'text-[#0097A7]' : 'text-slate-400'} />
                    <span className="text-[11px] font-black text-slate-900 dark:text-slate-200 uppercase font-mono tracking-wider">
                      {parseOS(sess.userAgent)} • {parseBrowser(sess.userAgent)}
                    </span>
                  </div>

                  {sess.isSelf ? (
                    <span className="px-2 py-0.5 bg-[#0097A7]/10 text-[#0097A7] dark:text-teal-400 text-[8px] font-black uppercase tracking-widest rounded-full font-mono">
                      Phiên hiện tại
                    </span>
                  ) : (
                    <span className="px-2 py-0.5 bg-slate-150 dark:bg-slate-900 text-slate-500 text-[8px] font-bold uppercase tracking-widest rounded-full font-mono">
                      Phiên ngoài
                    </span>
                  )}
                </div>

                <div className="space-y-2 mb-4">
                  <div>
                    <span className="text-[10px] uppercase font-bold text-slate-400 font-mono block">Thành viên kết nối</span>
                    <span className="text-xs font-black text-slate-850 dark:text-slate-200 block">{sess.userName}</span>
                    <span className="text-[10px] text-slate-400 font-mono block">{sess.userEmail}</span>
                  </div>

                  <div className="grid grid-cols-2 gap-2 pt-2 border-t border-slate-100 dark:border-slate-850">
                    <div>
                      <span className="text-[9px] uppercase font-bold text-slate-400 font-mono block flex items-center gap-1">
                        <MapPin size={9} /> IP Address
                      </span>
                      <span className="text-[10px] text-slate-600 dark:text-slate-300 font-bold font-mono">{sess.ip}</span>
                    </div>

                    <div>
                      <span className="text-[9px] uppercase font-bold text-slate-400 font-mono block">Vai trò gán</span>
                      <span className="text-[10px] font-extrabold uppercase text-[#0097A7]">{sess.role}</span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="pt-3 border-t border-slate-100 dark:border-slate-850 flex items-center justify-between gap-4">
                <div className="text-[8px] text-slate-400 font-mono space-y-0.5">
                  <p>LOGIN: {new Date(sess.loginAt).toLocaleTimeString('vi-VN')}</p>
                  <p>ACTIVE: {new Date(sess.lastActiveAt).toLocaleTimeString('vi-VN')}</p>
                </div>

                {!sess.isSelf && (
                  <button
                    onClick={() => handleRevokeSession(sess.token, sess.isSelf)}
                    title="Cưỡng bức đăng xuất (Trục xuất)"
                    className="p-2 text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/20 rounded-lg cursor-pointer transition-colors"
                  >
                    <Trash2 size={13} />
                  </button>
                )}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
