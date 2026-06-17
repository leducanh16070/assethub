import React, { useState, useEffect } from 'react';
import { 
  Play, 
  Square, 
  Terminal, 
  Clock, 
  CheckCircle, 
  XOctagon, 
  RefreshCw, 
  RotateCw,
  FolderLock 
} from 'lucide-react';

interface JobItem {
  id: string;
  name: string;
  status: 'waiting' | 'running' | 'completed' | 'failed';
  category: string;
  progress: number;
  startedAt?: string;
  finishedAt?: string;
  log?: string;
}

export default function JobQueue() {
  const [jobs, setJobs] = useState<JobItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [activeLogJobId, setActiveLogJobId] = useState<string | null>(null);

  const fetchJobs = async () => {
    try {
      const token = localStorage.getItem('token') || '';
      const res = await fetch('/api/admin/jobs', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (!res.ok) throw new Error('Không thể đồng bộ danh sách hàng đợi tác vụ.');
      const data = await res.json();
      setJobs(data);
      if (data.length > 0 && activeLogJobId === null) {
        setActiveLogJobId(data[0].id);
      }
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchJobs();
    // Poll the list every 3 seconds while some job is running
    const interval = setInterval(() => {
      fetchJobs();
    }, 3000);
    return () => clearInterval(interval);
  }, []);

  const handleRestartJob = async (id: string) => {
    try {
      const token = localStorage.getItem('token') || '';
      const res = await fetch(`/api/admin/jobs/${id}/restart`, {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      fetchJobs();
    } catch (err: any) {
      setError(`Lỗi khởi tạo và khởi động tác vụ: ${err.message}`);
    }
  };

  const handleCancelJob = async (id: string) => {
    try {
      const token = localStorage.getItem('token') || '';
      const res = await fetch(`/api/admin/jobs/${id}/cancel`, {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      fetchJobs();
    } catch (err: any) {
      setError(`Lỗi hủy bỏ tác vụ nền: ${err.message}`);
    }
  };

  const activeJobLogs = jobs.find(j => j.id === activeLogJobId);

  return (
    <div className="space-y-6" id="job-queue-root">
      {/* Header section */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black tracking-tight text-slate-900 dark:text-white">
            QUẢN TRỊ TÁC VỤ NỀN & QUEUE
          </h1>
          <p className="text-xs font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-widest font-mono">
            Hạ tầng hàng đợi nền, đồng bộ dữ liệu rủi ro định kỳ & sao lưu định kỳ
          </p>
        </div>
        <button 
          onClick={fetchJobs}
          className="flex items-center gap-2 px-4 py-2 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 text-xs font-black tracking-wider uppercase rounded-xl border border-slate-200"
        >
          <RotateCw size={12} />
          Làm mới bảng xếp lịch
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

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Jobs queue column */}
        <div className="lg:col-span-2 space-y-4">
          <div className="bg-white dark:bg-slate-950 rounded-2xl border border-slate-200/50 dark:border-slate-850 shadow-sm overflow-hidden">
            <div className="p-4 border-b border-slate-100 dark:border-slate-850 bg-slate-50/70 dark:bg-slate-900/60 flex items-center justify-between">
              <h2 className="text-[10px] font-black text-slate-400 uppercase tracking-widest font-mono">Hàng Đợi Trạng Thái Chạy</h2>
              <span className="text-[10px] bg-sky-100 text-sky-800 dark:bg-sky-950/40 dark:text-sky-300 px-2 py-0.5 font-bold rounded">
                Tự động Refresh (3s)
              </span>
            </div>

            {loading && jobs.length === 0 ? (
              <div className="p-10 text-center text-xs text-slate-400 font-bold">
                <RefreshCw className="animate-spin text-[#0097A7] mx-auto mb-2" size={16} />
                Đang quét các luồng máy chủ...
              </div>
            ) : (
              <div className="divide-y divide-slate-100 dark:divide-slate-850">
                {jobs.map(job => {
                  const isRunning = job.status === 'running';
                  const isCompleted = job.status === 'completed';
                  const isFailed = job.status === 'failed';
                  const isWaiting = job.status === 'waiting';

                  return (
                    <div 
                      key={job.id}
                      onClick={() => setActiveLogJobId(job.id)}
                      className={`p-4 transition-all hover:bg-slate-50/40 dark:hover:bg-slate-900/10 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 cursor-pointer ${
                        activeLogJobId === job.id ? 'bg-[#0097A7]/5 dark:bg-[#0097A7]/10' : ''
                      }`}
                    >
                      <div className="flex-1 min-w-0 pr-2">
                        <div className="flex items-center gap-2 mb-1.5 flex-wrap">
                          <span className="text-xs font-black text-slate-900 dark:text-slate-150 leading-snug">
                            {job.name}
                          </span>
                          <span className="text-[8px] font-bold text-slate-400 font-mono uppercase bg-slate-100 dark:bg-slate-900 px-1.5 py-0.5 rounded">
                            {job.category}
                          </span>
                        </div>

                        {/* Progress Bar container */}
                        <div className="flex items-center gap-3">
                          <div className="w-full bg-slate-100 dark:bg-slate-900 rounded-full h-1.5 max-w-[150px]">
                            <div 
                              className={`h-1.5 rounded-full transition-all duration-500 ${
                                isFailed ? 'bg-rose-500' : isRunning ? 'bg-[#0097A7] animate-pulse' : 'bg-emerald-500'
                              }`}
                              style={{ width: `${job.progress}%` }}
                            />
                          </div>
                          <span className="text-[10px] font-black text-slate-500 dark:text-slate-400 font-mono">
                            {job.progress}%
                          </span>
                        </div>
                      </div>

                      {/* Status indicator / buttons */}
                      <div className="flex items-center gap-3 justify-between sm:justify-end">
                        <span className={`inline-flex items-center gap-1.5 px-2 py-0.5 text-[9px] font-black uppercase tracking-widest rounded font-mono border ${
                          isRunning 
                            ? 'bg-blue-50 text-blue-600 border-blue-100 animate-pulse dark:bg-blue-950/20' 
                            : isCompleted 
                            ? 'bg-emerald-50 text-emerald-600 border-emerald-100 dark:bg-emerald-950/20'
                            : isFailed
                            ? 'bg-rose-50 text-rose-500 border-rose-100 dark:bg-rose-950/20'
                            : 'bg-amber-50 text-amber-600 border-amber-100 dark:bg-amber-950/20'
                        }`}>
                          {job.status}
                        </span>

                        <div className="flex items-center gap-1">
                          {isRunning ? (
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                handleCancelJob(job.id);
                              }}
                              title="Hủy ngang nhiệm vụ"
                              className="p-1.5 bg-rose-50 text-rose-500 hover:bg-rose-100 dark:bg-rose-950/40 dark:hover:bg-rose-900/30 rounded-lg cursor-pointer transition-all"
                            >
                              <Square size={12} className="fill-rose-500" />
                            </button>
                          ) : (
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                handleRestartJob(job.id);
                              }}
                              title="Yêu cầu chạy lại tác vụ"
                              className="p-1.5 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-600 hover:text-slate-900 dark:text-slate-350 dark:hover:text-white rounded-lg cursor-pointer transition-all"
                            >
                              <Play size={12} className="fill-slate-600 dark:fill-slate-350" />
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* Selected Job Output console Logs */}
        <div className="lg:col-span-1 bg-[#1e293b] text-slate-300 p-5 rounded-2xl border border-[#334155] flex flex-col justify-between h-[360px] shadow-2xl relative overflow-hidden font-mono text-[11px]">
          <div>
            <div className="flex items-center gap-2 text-slate-400 border-b border-[#334155] pb-3 mb-4">
              <Terminal size={14} className="text-[#0097A7]" />
              <span className="text-[10px] font-black uppercase tracking-widest text-[#0097A7]">Bộ ghi nhận Console logs</span>
            </div>

            {activeJobLogs ? (
              <div className="space-y-3 leading-relaxed">
                <div>
                  <span className="text-slate-500 uppercase font-black block text-[9px] tracking-wide">[Tác vụ định danh]</span>
                  <span className="text-white font-extrabold text-xs block">{activeJobLogs.name}</span>
                </div>
                <div>
                  <span className="text-slate-500 uppercase font-black block text-[9px] tracking-wide">[Ngày lập lịch khởi chạy]</span>
                  <span className="text-slate-200 block text-[10px]">
                    {activeJobLogs.startedAt ? new Date(activeJobLogs.startedAt).toLocaleString('vi-VN') : 'N/A: Chờ nạp hàng đợi'}
                  </span>
                </div>
                <div>
                  <span className="text-slate-500 uppercase font-black block text-[9px] tracking-wide">[Chi tiết ghi nhận lỗi/thành công]</span>
                  <p className="text-[#38bdf8] bg-slate-950/60 p-2.5 rounded-lg border border-[#334155]/50 leading-loose scrollbar-hide select-all text-[10px]">
                    {activeJobLogs.log || 'Không có bản ghi nhật ký tự động nào phát sinh trong phiên.'}
                  </p>
                </div>
              </div>
            ) : (
              <div className="text-center text-slate-500 py-12">
                Bấm chọn một tác vụ ở danh sách bên cạnh để xem log chi tiết phát sinh.
              </div>
            )}
          </div>

          <div className="pt-2 border-t border-[#334155] text-slate-500 text-[9px] text-right flex items-center justify-between">
            <span>KERNEL: 2.5(Stable)</span>
            <span>SYSTEM STATE: SAFE</span>
          </div>
        </div>
      </div>
    </div>
  );
}
