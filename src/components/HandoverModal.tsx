import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { RefreshCw, Users, ShieldAlert, AlertCircle, X, Globe } from 'lucide-react';

interface Partner {
  id: string;
  name: string;
  companyName: string;
}

interface Project {
  id: string;
  name: string;
}

interface HandoverModalProps {
  isOpen: boolean;
  onClose: () => void;
  projects: Project[];
  partners: Partner[];
  selectedProject: Project | null;
  onHandover: (
    projectId: string,
    payload: {
      handoverToTeam: string | null;
      handoverToPartnerId: string | null;
      handoverNote: string;
    }
  ) => Promise<void>;
}

export const HandoverModal: React.FC<HandoverModalProps> = ({
  isOpen,
  onClose,
  projects,
  partners,
  selectedProject,
  onHandover
}) => {
  const [projectId, setProjectId] = useState('');
  const [handoverType, setHandoverType] = useState<'team' | 'partner'>('team');
  const [handoverToTeam, setHandoverToTeam] = useState('');
  const [handoverToPartnerId, setHandoverToPartnerId] = useState('');
  const [handoverNote, setHandoverNote] = useState('');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (selectedProject) {
      setProjectId(selectedProject.id);
    } else if (projects.length > 0) {
      setProjectId(projects[0].id);
    }
    setHandoverToTeam('');
    setHandoverToPartnerId(partners[0]?.id || '');
    setHandoverNote('');
    setErrorMessage(null);
  }, [selectedProject, isOpen, projects, partners]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!projectId) {
      setErrorMessage('Vui lòng chọn sáng kiến dự án dự định chuyển nhượng.');
      return;
    }

    const payload = {
      handoverToTeam: handoverType === 'team' ? handoverToTeam.trim() : null,
      handoverToPartnerId: handoverType === 'partner' ? handoverToPartnerId : null,
      handoverNote: handoverNote.trim()
    };

    if (handoverType === 'team' && !payload.handoverToTeam) {
      setErrorMessage('Vui lòng nhập tên Đội ngũ nhận bàn giao.');
      return;
    }
    if (handoverType === 'partner' && !payload.handoverToPartnerId) {
      setErrorMessage('Vui lòng chọn Đối tác nhận bàn giao.');
      return;
    }
    if (!payload.handoverNote) {
      setErrorMessage('Biên bản nội dung bàn giao là tài liệu bắt buộc.');
      return;
    }

    setErrorMessage(null);
    setSubmitting(true);
    try {
      await onHandover(projectId, payload);
      onClose();
    } catch (err: any) {
      setErrorMessage(err.response?.data?.error || 'Đã xảy ra lỗi khi hoàn tất bàn bàn giao.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div id="handover-modal-overlay" className="fixed inset-0 bg-slate-950/60 flex items-center justify-center z-50 p-4 backdrop-blur-sm overflow-y-auto">
          <motion.div
            initial={{ scale: 0.95, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.95, opacity: 0 }}
            className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl w-full max-w-md p-6 space-y-5 relative shadow-2xl text-slate-850 dark:text-slate-100 max-h-[90vh] overflow-y-auto"
          >
            <button 
              onClick={onClose}
              className="absolute right-4 top-4 p-1.5 hover:bg-slate-50 dark:hover:bg-slate-800 rounded-full text-slate-400 dark:text-slate-500 cursor-pointer transition-colors"
            >
              <X size={15} />
            </button>

            <div className="space-y-1.5">
              <div className="w-10 h-10 rounded-xl bg-amber-50 dark:bg-amber-950/30 flex items-center justify-center text-amber-550">
                <RefreshCw size={20} />
              </div>
              <h3 className="text-sm font-black text-slate-900 dark:text-white font-sans uppercase tracking-tight">Bàn giao Sáng kiến Dự án</h3>
              <p className="text-[11px] text-slate-405 leading-relaxed">
                Đưa dự án rẽ hướng sang đối tác đặc quyền hoặc nhóm chuyên môn nội bộ. Hệ thống sẽ gỡ các nhân sự vận hành hiện hữu tương đương do dừng nhiệm vụ.
              </p>
            </div>

            {errorMessage && (
              <div className="p-3 bg-red-500/10 text-red-650 dark:text-red-400 rounded-xl text-[11px] flex items-center gap-2 border border-red-500/10">
                <AlertCircle size={14} className="shrink-0" />
                <span>{errorMessage}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4 text-xs">
              {/* Select Project if not passed */}
              {!selectedProject && (
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-slate-400 dark:text-slate-500 font-mono uppercase tracking-wider block">Chọn Dự án để Bàn giao</label>
                  <select
                    value={projectId}
                    onChange={(e) => setProjectId(e.target.value)}
                    className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl px-3.5 py-3 text-xs text-slate-900 dark:text-white outline-none focus:border-[#0097A7] transition-all"
                    required
                  >
                    <option value="" disabled>-- Vui lòng chọn dự án --</option>
                    {projects.map(p => (
                      <option key={p.id} value={p.id}>{p.name}</option>
                    ))}
                  </select>
                </div>
              )}

              {/* Handover Target Selection Type */}
              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-slate-400 dark:text-slate-500 font-mono uppercase tracking-wider block">Bàn giao cho đối tượng</label>
                <div className="grid grid-cols-2 gap-2 bg-slate-50 dark:bg-slate-950 p-1 rounded-xl border border-slate-200 dark:border-slate-800">
                  <button
                    type="button"
                    onClick={() => setHandoverType('team')}
                    className={`py-2 px-3 rounded-lg font-bold flex items-center justify-center gap-2 transition-all cursor-pointer ${
                      handoverType === 'team'
                        ? 'bg-white dark:bg-slate-850 shadow-sm text-slate-900 dark:text-white'
                        : 'text-slate-400 dark:text-slate-500 hover:text-slate-600 dark:hover:text-slate-300'
                    }`}
                  >
                    <Users size={14} />
                    <span>Đội ngũ nội bộ</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setHandoverType('partner')}
                    className={`py-2 px-3 rounded-lg font-bold flex items-center justify-center gap-2 transition-all cursor-pointer ${
                      handoverType === 'partner'
                        ? 'bg-white dark:bg-slate-850 shadow-sm text-slate-900 dark:text-white'
                        : 'text-slate-400 dark:text-slate-500 hover:text-slate-600 dark:hover:text-slate-300'
                    }`}
                  >
                    <Globe size={14} />
                    <span>Đối tác ngoài</span>
                  </button>
                </div>
              </div>

              {/* Conditional Inputs */}
              {handoverType === 'team' ? (
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-slate-400 dark:text-slate-500 font-mono uppercase tracking-wider block">Tên Đội ngũ nhận bàn giao *</label>
                  <input
                    type="text"
                    value={handoverToTeam}
                    onChange={(e) => setHandoverToTeam(e.target.value)}
                    placeholder="Ví dụ: Team Alpha ESG, Khối Vốn Thị Trường..."
                    className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl px-3.5 py-3 text-xs text-slate-900 dark:text-white outline-none focus:border-[#0097A7] transition-all"
                    required
                  />
                </div>
              ) : (
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-slate-400 dark:text-slate-500 font-mono uppercase tracking-wider block">Chọn Đối tác tiếp quản *</label>
                  <select
                    value={handoverToPartnerId}
                    onChange={(e) => setHandoverToPartnerId(e.target.value)}
                    className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl px-3.5 py-3 text-xs text-slate-900 dark:text-white outline-none focus:border-[#0097A7] transition-all"
                    required
                  >
                    <option value="" disabled>-- Chọn đối tác tiếp nhận --</option>
                    {partners.map(p => (
                      <option key={p.id} value={p.id}>
                        {p.name} ({p.companyName})
                      </option>
                    ))}
                  </select>
                </div>
              )}

              {/* Handover Note / Report minutes */}
              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-slate-400 dark:text-slate-500 font-mono uppercase tracking-wider block">Biên bản bàn giao (Lý do & Cam kết) *</label>
                <textarea
                  value={handoverNote}
                  onChange={(e) => setHandoverNote(e.target.value)}
                  placeholder="Nhập nội dung biên bản cuộc họp bàn giao, ranh giới pháp lý trách nhiệm chuyển nhượng..."
                  rows={3}
                  className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl px-3.5 py-2.5 text-xs text-slate-900 dark:text-white outline-none focus:border-[#0097A7] focus:ring-1 focus:ring-teal-500/20 transition-all font-medium leading-normal"
                  required
                />
              </div>

              {/* Action Warnings */}
              <div className="p-3 bg-red-500/5 text-amber-600 dark:text-amber-400 rounded-2xl text-[10px] flex gap-2 border border-amber-500/10 leading-normal">
                <ShieldAlert size={15} className="shrink-0 mt-0.5" />
                <span>
                  <strong>Hành động pháp quy:</strong> Việc bàn bàn giao sẽ ngưng toàn bộ quyền truy cập trực tiếp của chuyên viên phân tích hiện hành. Biên bản sẽ được lưu vào vết kiểm toán hệ thống.
                </span>
              </div>

              {/* Controls Footer */}
              <div className="flex gap-3 pt-3">
                <button
                  type="button"
                  onClick={onClose}
                  className="flex-1 py-3 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-755 text-slate-700 dark:text-slate-200 rounded-xl text-xs font-bold transition-all cursor-pointer"
                >
                  Bỏ qua
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="flex-1 py-3 bg-[#0097A7] hover:bg-[#00838F] text-white rounded-xl text-xs font-black tracking-wider uppercase transition-all shadow cursor-pointer disabled:opacity-50"
                >
                  {submitting ? 'Đại diện bàn giao...' : 'Hoàn tất bàn giao'}
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
