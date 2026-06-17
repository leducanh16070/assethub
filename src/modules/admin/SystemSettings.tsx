import React, { useState, useEffect } from 'react';
import { 
  Settings, 
  Save, 
  RefreshCw, 
  Building2, 
  Mail, 
  ShieldCheck, 
  Coins, 
  Hourglass,
  Sliders,
  CheckCircle2
} from 'lucide-react';

interface ConfigItem {
  key: string;
  value: string;
  description: string;
}

export default function SystemSettings() {
  const [configs, setConfigs] = useState<ConfigItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);

  const fetchSettings = async () => {
    try {
      setLoading(true);
      setError('');
      const token = localStorage.getItem('token') || '';
      const res = await fetch('/api/admin/settings', {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      if (!res.ok) throw new Error('Không thể đồng bộ tham số cấu hình hệ thống.');
      const data = await res.json();
      setConfigs(data);
    } catch (err: any) {
      setError(err.message || 'Lỗi bất định khi tải cấu hình.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSettings();
  }, []);

  const handleChangeValue = (key: string, value: string) => {
    setConfigs(prev => prev.map(c => c.key === key ? { ...c, value } : c));
  };

  const handleSaveAll = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setIsSaving(true);
      setSaveSuccess(false);
      const token = localStorage.getItem('token') || '';
      const res = await fetch('/api/admin/settings', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(configs)
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Lỗi ghi cấu hình.');

      setSaveSuccess(true);
      setTimeout(() => setSaveSuccess(false), 4000);
    } catch (err: any) {
      setError(`Lỗi lưu thiết lập: ${err.message}`);
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="space-y-6" id="system-settings-root">
      {/* Header section */}
      <div>
        <h1 className="text-2xl font-black tracking-tight text-slate-900 dark:text-white">
          CẤU HÌNH HỆ THỐNG MÃ NGUỒN
        </h1>
        <p className="text-xs font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-widest font-mono">
          Thiết lập tham số tổ chức, kiểm soát tài chính tự động & bảo mật tài khoản
        </p>
      </div>

      {saveSuccess && (
        <div className="p-4 bg-emerald-50 dark:bg-emerald-950/20 border border-emerald-100 dark:border-emerald-900/30 text-emerald-800 dark:text-emerald-300 text-xs font-bold rounded-xl flex items-center gap-3">
          <CheckCircle2 size={16} className="text-emerald-500" />
          <p>Tất cả các thay đổi tham số cấu hình hệ thống đã được đồng bộ & duy trì thành công!</p>
        </div>
      )}

      {error && (
        <div className="p-4 bg-rose-50 dark:bg-rose-950/20 border border-rose-100 dark:border-rose-900/30 text-rose-800 dark:text-rose-300 text-xs font-bold rounded-xl flex items-center justify-between">
          <p>{error}</p>
          <button onClick={() => setError('')} className="p-0.5 hover:text-slate-900 dark:hover:text-white cursor-pointer ml-4">
            Làm sạch lỗi
          </button>
        </div>
      )}

      {loading ? (
        <div className="p-12 text-center text-xs font-bold text-slate-400">
          <RefreshCw className="animate-spin text-[#0097A7] mx-auto mb-2" size={18} />
          Đang đồng bộ tham số biến cấu hình Plutus...
        </div>
      ) : (
        <form onSubmit={handleSaveAll} className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="md:col-span-2 space-y-6">
            <div className="bg-white dark:bg-slate-950 p-6 rounded-2xl border border-slate-200/50 dark:border-slate-850 shadow-sm space-y-5">
              <h2 className="text-xs font-black text-slate-900 dark:text-white uppercase tracking-wider border-b border-slate-100 dark:border-slate-850 pb-3 flex items-center gap-2">
                <Sliders size={15} className="text-[#0097A7]" />
                Thay đổi giá trị biến hệ thống (Key-Value)
              </h2>

              <div className="space-y-4">
                {configs.map(cfg => {
                  // Determine proper icon
                  const isEmail = cfg.key.includes('email');
                  const isNumericLimit = cfg.key.includes('threshold') || cfg.key.includes('limit');
                  const isTime = cfg.key.includes('expiry') || cfg.key.includes('hours');
                  const isSecurity = cfg.key.includes('2fa') || cfg.key.includes('roles');

                  return (
                    <div key={cfg.key} className="grid grid-cols-1 sm:grid-cols-3 gap-3 items-start pb-4 border-b border-slate-50 dark:border-slate-900 last:border-0 last:pb-0">
                      <div>
                        <span className="block text-[11px] font-black text-slate-850 dark:text-slate-250 uppercase tracking-wider font-mono">
                          {cfg.key}
                        </span>
                        <span className="block text-[10px] text-slate-400 mt-1 leading-normal">
                          {cfg.description}
                        </span>
                      </div>

                      <div className="sm:col-span-2 relative">
                        <div className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400">
                          {isEmail ? (
                            <Mail size={14} />
                          ) : isNumericLimit ? (
                            <Coins size={14} className="text-amber-500" />
                          ) : isTime ? (
                            <Hourglass size={14} className="text-blue-500" />
                          ) : isSecurity ? (
                            <ShieldCheck size={14} className="text-rose-500" />
                          ) : (
                            <Building2 size={14} />
                          )}
                        </div>
                        <input 
                          type="text" 
                          required
                          value={cfg.value}
                          onChange={(e) => handleChangeValue(cfg.key, e.target.value)}
                          className="w-full pl-9 pr-4 py-2 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg text-xs font-bold text-slate-900 dark:text-slate-150 focus:outline-none focus:ring-1 focus:ring-[#0097A7]"
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Settings helper box / Submit button panel */}
          <div className="space-y-6">
            <div className="bg-slate-900 text-white p-6 rounded-2xl border border-slate-800 shadow-xl space-y-4">
              <h3 className="text-xs font-black tracking-widest uppercase font-mono text-[#0097A7]">
                Tác vụ điều khiển
              </h3>
              <p className="text-[11px] text-slate-350 leading-relaxed">
                Các cấu hình trên đại diện cho những hằng số kết nối hoạt động của lõi ứng dụng Plutus. Khuyến nghị chỉ thay đổi khi đã thống nhất các kịch bản triển khai bảo mật RBAC.
              </p>
              
              <div className="pt-2">
                <button
                  type="submit"
                  disabled={isSaving}
                  className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-[#0097A7] hover:bg-[#00838F] text-white text-xs font-extrabold tracking-wider uppercase rounded-xl cursor-pointer disabled:opacity-50 shadow-md transition-all"
                >
                  {isSaving ? <RefreshCw className="animate-spin" size={14} /> : <Save size={14} />}
                  Chấp thuận & Lưu đổi cấu hình
                </button>
              </div>
            </div>

            <div className="bg-white dark:bg-slate-950 p-5 rounded-2xl border border-slate-200/50 dark:border-slate-850 shadow-sm">
              <h4 className="text-[10px] font-black uppercase tracking-widest font-mono text-slate-400 mb-2">Thao tác nhanh</h4>
              <button 
                type="button"
                onClick={fetchSettings}
                className="w-full text-left px-3.5 py-2.5 rounded-lg text-xs font-bold text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-900 border border-transparent hover:border-slate-200/60 dark:hover:border-slate-800 transition-all flex items-center gap-2 cursor-pointer"
              >
                <RefreshCw size={13} />
                Tải lại cấu hình từ file
              </button>
            </div>
          </div>
        </form>
      )}
    </div>
  );
}
