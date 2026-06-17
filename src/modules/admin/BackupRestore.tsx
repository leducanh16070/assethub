import React, { useState, useEffect } from 'react';
import { 
  Database, 
  Download, 
  Upload, 
  Trash2, 
  RefreshCw, 
  FileJson, 
  ShieldAlert, 
  AlertTriangle, 
  Plus, 
  CheckCircle2,
  X
} from 'lucide-react';

interface BackupFile {
  filename: string;
  size: number;
  createdAt: string;
}

export default function BackupRestore() {
  const [backups, setBackups] = useState<BackupFile[]>([]);
  const [loading, setLoading] = useState(true);
  const [isCreating, setIsCreating] = useState(false);
  const [isRestoring, setIsRestoring] = useState<string | null>(null);
  const [error, setError] = useState('');
  const [alert, setAlert] = useState('');

  const fetchBackups = async () => {
    try {
      setLoading(true);
      setError('');
      const token = localStorage.getItem('token') || '';
      const res = await fetch('/api/admin/backups', {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      if (!res.ok) throw new Error('Không thể đồng bộ danh mục tập tin sao lưu.');
      const data = await res.json();
      setBackups(data);
    } catch (err: any) {
      setError(err.message || 'Lỗi bất định khi lấy thư mục saoluu.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBackups();
  }, []);

  const handleCreateBackup = async () => {
    try {
      setIsCreating(true);
      setError('');
      setAlert('');
      const token = localStorage.getItem('token') || '';
      const res = await fetch('/api/admin/backup', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Tập lệnh sao lưu lỗi.');

      setAlert(`Bản lưu trữ dữ liệu "${data.filename}" đã được khôi tạo vật lý thành công.`);
      fetchBackups();
    } catch (err: any) {
      setError(err.message);
    } finally {
      setIsCreating(false);
    }
  };

  const handleRestore = async (file: BackupFile) => {
    if (!window.confirm(`CẢNH BÁO QUAN TRỌNG:\nBạn có chắc muốn ghi đè TOÀN BỘ cấu trúc, người dùng, tài sản, dự án hiện tại bằng bản snapshot sao lưu: "${file.filename}"?\n\nHành động này không thể hoàn tác.`)) {
      return;
    }

    try {
      setIsRestoring(file.filename);
      setError('');
      setAlert('');
      const token = localStorage.getItem('token') || '';
      const res = await fetch(`/api/admin/backup/${file.filename}/restore`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Nạp lệnh khôi phục lỗi.');

      setAlert(`Đồng bộ khôi phục trạng thái thành công! Hệ thống đã phục kích toàn bộ mốc dữ liệu snapshot "${file.filename}".`);
      fetchBackups();
    } catch (err: any) {
      setError(`Lỗi đồng bộ khôi phục: ${err.message}`);
    } finally {
      setIsRestoring(null);
    }
  };

  const handleDelete = async (filename: string) => {
    if (!window.confirm(`Xác nhận xóa bỏ vĩnh viễn tập tin sao lưu "${filename}" khỏi bộ nhớ chính Express Cloud?`)) return;

    try {
      setError('');
      setAlert('');
      const token = localStorage.getItem('token') || '';
      const res = await fetch(`/api/admin/backup/${filename}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || 'Xóa thất bại.');
      }

      setAlert('Xóa bản sao lưu thành công.');
      fetchBackups();
    } catch (err: any) {
      setError(err.message);
    }
  };

  const handleDownload = (filename: string) => {
    const token = localStorage.getItem('token') || '';
    // Download via an anchor/fetch trigger to avoid iframe constraints
    const url = `/api/admin/backup/${filename}/download?token=${token}`;
    
    // Create fetch download to bypass and pass authorization header correctly
    fetch(url, {
      headers: {
        'Authorization': `Bearer ${token}`
      }
    })
    .then(async (res) => {
      if (!res.ok) throw new Error('Yêu cầu tải xuống bị từ chối.');
      return res.blob();
    })
    .then((blob) => {
      const downloadUrl = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.style.display = 'none';
      a.href = downloadUrl;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(downloadUrl);
      document.body.removeChild(a);
    })
    .catch((err) => {
      setError(`Lỗi tải xuống tập tin: ${err.message}`);
    });
  };

  const formatSize = (bytes: number) => {
    if (bytes >= 1048576) return (bytes / 1048576).toFixed(2) + ' MB';
    return (bytes / 1024).toFixed(2) + ' KB';
  };

  return (
    <div className="space-y-6" id="backup-restore-root">
      {/* Header section */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black tracking-tight text-slate-900 dark:text-white">
            SAO LƯU & KHÔI PHỤC DỮ LIỆU
          </h1>
          <p className="text-xs font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-widest font-mono">
            Kết xuất cơ sở dữ liệu vật lý mã hóa, phục hồi thảm họa tức thì
          </p>
        </div>
        <button 
          onClick={handleCreateBackup}
          disabled={isCreating}
          className="flex items-center gap-2 px-4 py-2.5 bg-[#0097A7] hover:bg-[#00838F] text-white text-xs font-extrabold tracking-wider uppercase rounded-xl shadow-md cursor-pointer disabled:opacity-50 transition-all"
        >
          {isCreating ? <RefreshCw className="animate-spin" size={14} /> : <Plus size={14} />}
          Khởi tạo Snapshot mới
        </button>
      </div>

      {alert && (
        <div className="p-4 bg-emerald-50 dark:bg-emerald-950/20 border border-emerald-100 dark:border-emerald-900/30 text-emerald-800 dark:text-emerald-300 text-xs font-bold rounded-xl flex items-center justify-between">
          <div className="flex items-center gap-2">
            <CheckCircle2 size={16} className="text-emerald-500 shrink-0" />
            <p>{alert}</p>
          </div>
          <button onClick={() => setAlert('')} className="p-0.5 hover:text-slate-950 dark:hover:text-white cursor-pointer ml-4">
            <X size={14} />
          </button>
        </div>
      )}

      {error && (
        <div className="p-4 bg-rose-50 dark:bg-rose-950/20 border border-rose-100 dark:border-rose-900/30 text-rose-850 dark:text-rose-350 text-xs font-bold rounded-xl flex items-center justify-between">
          <div className="flex items-center gap-2">
            <ShieldAlert size={16} className="text-rose-500 shrink-0" />
            <p>{error}</p>
          </div>
          <button onClick={() => setError('')} className="p-0.5 hover:text-rose-950 dark:hover:text-white cursor-pointer ml-4">
            <X size={14} />
          </button>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* backups list table */}
        <div className="lg:col-span-2 bg-white dark:bg-slate-950 rounded-2xl border border-slate-200/50 dark:border-slate-850 shadow-sm overflow-hidden flex flex-col justify-between min-h-[350px]">
          <div>
            <div className="p-4 bg-slate-50/70 dark:bg-slate-900/60 border-b border-slate-100 dark:border-slate-850 flex items-center justify-between">
              <h2 className="text-[10px] font-black text-slate-400 uppercase tracking-widest font-mono">Bản kiểm soát Snapshots</h2>
              <button onClick={fetchBackups} className="text-[#0097A7] hover:text-[#00838F] font-bold text-xs p-1 cursor-pointer">
                <RefreshCw size={12} className={loading ? "animate-spin" : ""} />
              </button>
            </div>

            {loading && backups.length === 0 ? (
              <div className="p-10 text-center text-xs text-slate-400 font-bold">
                <RefreshCw className="animate-spin text-[#0097A7] mx-auto mb-2" size={16} />
                Đang nạp file quản lý sao lưu...
              </div>
            ) : backups.length === 0 ? (
              <div className="p-10 text-center text-xs text-slate-400/80 font-bold col-span-full">
                Chưa ghi nhận bản Snapshot JSON cơ sở dữ liệu Express nào. Click nút bên phải để bắt đầu.
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-slate-150 dark:border-slate-850">
                      <th className="p-3.5 text-[10px] font-black text-slate-400 uppercase tracking-widest font-mono">Tên Snapshot File</th>
                      <th className="p-3.5 text-[10px] font-black text-slate-400 uppercase tracking-widest font-mono">Kích thước</th>
                      <th className="p-3.5 text-[10px] font-black text-slate-400 uppercase tracking-widest font-mono">Ngày kết xuất</th>
                      <th className="p-3.5 text-right text-[10px] font-black text-slate-400 uppercase tracking-widest font-mono">Điều khiển</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-850">
                    {backups.map(file => (
                      <tr key={file.filename} className="hover:bg-slate-50/40 dark:hover:bg-slate-900/10">
                        <td className="p-3.5">
                          <div className="flex items-center gap-2.5">
                            <FileJson size={14} className="text-[#0097A7] shrink-0" />
                            <span className="text-xs font-bold text-slate-850 dark:text-slate-200 font-mono select-all">
                              {file.filename}
                            </span>
                          </div>
                        </td>
                        <td className="p-3.5 text-xs font-bold text-slate-500 dark:text-slate-450 font-mono">
                          {formatSize(file.size)}
                        </td>
                        <td className="p-3.5 text-[10px] font-bold text-slate-500 dark:text-slate-450 font-mono">
                          {new Date(file.createdAt).toLocaleString('vi-VN')}
                        </td>
                        <td className="p-3.5 text-right">
                          <div className="flex items-center justify-end gap-1.5">
                            <button
                              onClick={() => handleRestore(file)}
                              disabled={isRestoring !== null}
                              title="Khôi phục dữ liệu từ điểm này"
                              className="p-1 px-2.5 border border-amber-200 bg-amber-50 dark:bg-amber-950/20 dark:border-amber-900 text-amber-600 dark:text-amber-400 hover:bg-amber-100 text-[10px] font-black uppercase rounded-lg cursor-pointer flex items-center gap-1.5 transition-all"
                            >
                              {isRestoring === file.filename ? (
                                <RefreshCw className="animate-spin" size={10} />
                              ) : (
                                <Upload size={10} />
                              )}
                              Restore
                            </button>

                            <button
                              onClick={() => handleDownload(file.filename)}
                              title="Tải tập tin về thiết bị cá nhân"
                              className="p-1.5 bg-slate-100 hover:bg-slate-200 dark:bg-slate-900 rounded-lg text-slate-500 hover:text-slate-950 cursor-pointer text-xs"
                            >
                              <Download size={11} />
                            </button>

                            <button
                              onClick={() => handleDelete(file.filename)}
                              title="Xóa vĩnh viễn"
                              className="p-1.5 hover:bg-rose-50 text-rose-500 rounded-lg cursor-pointer text-xs"
                            >
                              <Trash2 size={11} />
                            </button>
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

        {/* Restore guidelines */}
        <div className="bg-slate-900 text-white p-6 rounded-2xl border border-slate-800 shadow-2xl space-y-4 flex flex-col justify-between h-auto">
          <div className="space-y-4">
            <h3 className="text-xs font-black tracking-widest uppercase font-mono text-[#0097A7] flex items-center gap-2">
              <AlertTriangle size={15} className="text-amber-500 shrink-0" />
              Chế độ Phục hồi Thảm họa
            </h3>
            
            <p className="text-[11px] text-slate-350 leading-relaxed">
              Phân hệ cho phép kết xuất (serialize) cấu trúc toàn bộ dữ liệu in-memory của Node Server bao gồm phân quyền, khách hàng, hồ sơ lưu trữ và gán nhân sự thành các chuỗi JSON được mã hóa an toàn.
            </p>

            <ul className="text-[10px] text-slate-400 space-y-1.5 leading-relaxed pl-3.5 list-disc">
              <li>Mỗi bản kết xuất mang dấu mốc thời gian ISO8601.</li>
              <li>Khi nhấn Khôi phục (Restore), hệ thống sẽ thiết lập lại toàn bộ RAM của app về trạng thái snapshot đã nạp.</li>
              <li>Liên kết tải xuống cho phép chuyển dời snapshot sang môi trường Production dễ dàng.</li>
            </ul>
          </div>

          <div className="pt-4 border-t border-slate-800 flex items-center gap-2 text-[10px] text-[#0097A7] font-bold">
            <Database size={12} />
            <span>LOCAL BACKUPS ENGINE STATUS: ONLINE</span>
          </div>
        </div>
      </div>
    </div>
  );
}
