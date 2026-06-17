import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Edit3, AlertCircle, X } from 'lucide-react';

interface EditRoleModalProps {
  isOpen: boolean;
  onClose: () => void;
  assignment: {
    userId: string;
    projectId: string;
    userName: string;
    projectName: string;
    roleInProject: 'manager' | 'analyst' | 'supporter';
  } | null;
  onUpdateRole: (userId: string, projectId: string, newRole: 'manager' | 'analyst' | 'supporter', reason: string) => Promise<void>;
}

export const EditRoleModal: React.FC<EditRoleModalProps> = ({
  isOpen,
  onClose,
  assignment,
  onUpdateRole
}) => {
  const [role, setRole] = useState<'manager' | 'analyst' | 'supporter'>('analyst');
  const [reason, setReason] = useState('');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (assignment) {
      setRole(assignment.roleInProject);
      setReason('');
      setErrorMessage(null);
    }
  }, [assignment]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!assignment) return;
    if (!reason.trim()) {
      setErrorMessage('Lý do thay đổi vai trò là thông tin kiểm soát bắt buộc.');
      return;
    }

    setErrorMessage(null);
    setSubmitting(true);
    try {
      await onUpdateRole(assignment.userId, assignment.projectId, role, reason.trim());
      onClose();
    } catch (err: any) {
      setErrorMessage(err.response?.data?.error || 'Không thể cập nhật vai trò phân bổ.');
    } finally {
      setSubmitting(false);
    }
  };

  if (!assignment) return null;

  return (
    <AnimatePresence>
      {isOpen && (
        <div id="edit-role-overlay" className="fixed inset-0 bg-slate-950/60 flex items-center justify-center z-50 p-4 backdrop-blur-sm overflow-y-auto">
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
              <div className="w-10 h-10 rounded-xl bg-indigo-50 dark:bg-indigo-950/30 flex items-center justify-center text-indigo-550">
                <Edit3 size={18} />
              </div>
              <h3 className="text-sm font-black text-slate-900 dark:text-white font-sans uppercase tracking-tight">Thay đổi vai trò nhân sự</h3>
              <p className="text-[11px] text-slate-405 leading-relaxed">
                Cập nhật vai trò thuộc dự án cho <span className="font-bold text-slate-950 dark:text-white">{assignment.userName}</span> tại phân vùng <span className="font-bold text-[#0097A7]">{assignment.projectName}</span>.
              </p>
            </div>

            {errorMessage && (
              <div className="p-3 bg-red-500/10 text-red-650 dark:text-red-400 rounded-xl text-[11px] flex items-center gap-2 border border-red-500/10">
                <AlertCircle size={14} className="shrink-0" />
                <span>{errorMessage}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4 text-xs">
              {/* Role Radio */}
              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-slate-400 dark:text-slate-500 font-mono uppercase tracking-wider block">Vai trò trong dự án mới</label>
                <div className="flex flex-wrap gap-4 p-1">
                  <label className="flex items-center gap-2 text-xs text-slate-700 dark:text-slate-350 cursor-pointer">
                    <input
                      type="radio"
                      name="editRoleInProj"
                      value="analyst"
                      checked={role === 'analyst'}
                      onChange={() => setRole('analyst')}
                      className="accent-[#0097A7] h-3.5 w-3.5"
                    />
                    <span className="font-semibold">ANALYST</span>
                  </label>
                  <label className="flex items-center gap-2 text-xs text-slate-700 dark:text-slate-350 cursor-pointer">
                    <input
                      type="radio"
                      name="editRoleInProj"
                      value="manager"
                      checked={role === 'manager'}
                      onChange={() => setRole('manager')}
                      className="accent-[#0097A7] h-3.5 w-3.5"
                    />
                    <span className="font-semibold">PROJECT MANAGER</span>
                  </label>
                  <label className="flex items-center gap-2 text-xs text-slate-700 dark:text-slate-350 cursor-pointer">
                    <input
                      type="radio"
                      name="editRoleInProj"
                      value="supporter"
                      checked={role === 'supporter'}
                      onChange={() => setRole('supporter')}
                      className="accent-[#0097A7] h-3.5 w-3.5"
                    />
                    <span className="font-semibold">SUPPORTER (Hỗ trợ)</span>
                  </label>
                </div>
              </div>

              {/* Reason (mandatory, with suggestions) */}
              <div className="space-y-2">
                <label className="text-[10px] font-bold text-slate-400 dark:text-slate-500 font-mono uppercase tracking-wider block">Lý do thay đổi (Bắt buộc) *</label>
                <textarea
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  placeholder="Ví dụ: Năng lực chuyên môn đầy đủ, Điều chuyển nội bộ tối ưu dự toán, vấn đề cá nhân..."
                  rows={2.5}
                  className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl px-3.5 py-2.5 text-xs text-slate-900 dark:text-white outline-none focus:border-[#0097A7] transition-all font-medium leading-normal"
                  required
                />
                
                {/* Suggestions Shortcuts */}
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {['Điều chuyển nội bộ', 'Năng lực nhân sự', 'Xoay tua định kỳ', 'Vấn đề sức khỏe'].map((suggestion) => (
                    <button
                      key={suggestion}
                      type="button"
                      onClick={() => setReason(suggestion)}
                      className="px-2 py-1 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-755 text-slate-600 dark:text-slate-350 rounded-lg text-[10px] font-bold cursor-pointer transition-colors"
                    >
                      {suggestion}
                    </button>
                  ))}
                </div>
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
                  {submitting ? 'Đăng tải...' : 'Lưu thay đổi'}
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
