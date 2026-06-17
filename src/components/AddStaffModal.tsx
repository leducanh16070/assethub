import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { UserCheck, AlertCircle, X } from 'lucide-react';

interface StaffUser {
  id: string;
  name: string;
  email: string;
  role: 'admin' | 'hr' | 'project_manager' | 'analyst' | 'viewer';
}

interface Project {
  id: string;
  name: string;
  description: string;
  createdAt: string;
}

interface AddStaffModalProps {
  isOpen: boolean;
  onClose: () => void;
  users: StaffUser[];
  projects: Project[];
  onAssign: (userId: string, projectId: string, roleInProject: 'manager' | 'analyst' | 'supporter', reason: string) => Promise<void>;
}

export const AddStaffModal: React.FC<AddStaffModalProps> = ({
  isOpen,
  onClose,
  users,
  projects,
  onAssign
}) => {
  const [targetUserId, setTargetUserId] = useState('');
  const [targetProjectId, setTargetProjectId] = useState(projects[0]?.id || '');
  const [roleInProject, setRoleInProject] = useState<'manager' | 'analyst' | 'supporter'>('analyst');
  const [reason, setReason] = useState('');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  // Filter out admins, viewers, hrs so we only list project-relevant operational staffs
  const eligibleUsers = users.filter(u => u.role === 'project_manager' || u.role === 'analyst');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!targetUserId) {
      setErrorMessage('Vui lòng chọn nhân viên gán.');
      return;
    }
    if (!targetProjectId) {
      setErrorMessage('Vui lòng chọn phân vùng dự án.');
      return;
    }
    if (!reason.trim()) {
      setErrorMessage('Lý do gán là bắt buộc đối với hoạt động kiểm tra tuân thủ.');
      return;
    }

    setErrorMessage(null);
    setSubmitting(true);
    try {
      await onAssign(targetUserId, targetProjectId, roleInProject, reason.trim());
      // Reset & exit
      setTargetUserId('');
      setReason('');
      onClose();
    } catch (err: any) {
      setErrorMessage(err.response?.data?.error || 'Không thể tạo phân cấp liên gán mới.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div id="add-staff-overlay" className="fixed inset-0 bg-slate-950/60 flex items-center justify-center z-50 p-4 backdrop-blur-sm overflow-y-auto">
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
              <div className="w-10 h-10 rounded-xl bg-teal-50 dark:bg-teal-950/30 flex items-center justify-center text-[#0097A7]">
                <UserCheck size={20} />
              </div>
              <h3 className="text-sm font-black text-slate-900 dark:text-white font-sans uppercase tracking-tight">Phân công nhân viên mới</h3>
              <p className="text-[11px] text-slate-405 leading-relaxed">Phân cấp chuyên trách, cấp quyền kết cấu rà soát và điều hành báo cáo cho phân vùng dự án.</p>
            </div>

            {errorMessage && (
              <div className="p-3 bg-red-500/10 text-red-650 dark:text-red-400 rounded-xl text-[11px] flex items-center gap-2 border border-red-500/10">
                <AlertCircle size={14} className="shrink-0" />
                <span>{errorMessage}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4 text-xs">
              {/* 1. Select Staff */}
              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-slate-400 dark:text-slate-500 font-mono uppercase tracking-wider block">Nhân Viên Vận Hành</label>
                <select
                  value={targetUserId}
                  onChange={(e) => setTargetUserId(e.target.value)}
                  className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl px-3.5 py-3 text-xs text-slate-900 dark:text-white outline-none focus:border-[#0097A7] transition-all"
                  required
                >
                  <option value="" disabled>-- Vui lòng chọn nhân viên --</option>
                  {eligibleUsers.map(u => (
                    <option key={u.id} value={u.id}>{u.name} ({u.role.replace('_', ' ').toUpperCase()})</option>
                  ))}
                </select>
              </div>

              {/* 2. Select Project */}
              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-slate-400 dark:text-slate-500 font-mono uppercase tracking-wider block">Phân Vùng Dự Án</label>
                <select
                  value={targetProjectId}
                  onChange={(e) => setTargetProjectId(e.target.value)}
                  className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl px-3.5 py-3 text-xs text-slate-900 dark:text-white outline-none focus:border-[#0097A7] transition-all"
                  required
                >
                  <option value="" disabled>-- Chọn dự án cần gán --</option>
                  {projects.map(p => (
                    <option key={p.id} value={p.id}>{p.name}</option>
                  ))}
                </select>
              </div>

              {/* 3. Role in project */}
              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-slate-400 dark:text-slate-500 font-mono uppercase tracking-wider block">Vai trò chịu trách nhiệm</label>
                <div className="flex flex-wrap gap-4 p-1">
                  <label className="flex items-center gap-2 text-xs text-slate-700 dark:text-slate-350 cursor-pointer">
                    <input
                      type="radio"
                      name="addRoleInProj"
                      value="analyst"
                      checked={roleInProject === 'analyst'}
                      onChange={() => setRoleInProject('analyst')}
                      className="accent-[#0097A7] h-3.5 w-3.5"
                    />
                    <span className="font-semibold">ANALYST (Phân tích, báo cáo)</span>
                  </label>
                  <label className="flex items-center gap-2 text-xs text-slate-700 dark:text-slate-350 cursor-pointer">
                    <input
                      type="radio"
                      name="addRoleInProj"
                      value="manager"
                      checked={roleInProject === 'manager'}
                      onChange={() => setRoleInProject('manager')}
                      className="accent-[#0097A7] h-3.5 w-3.5"
                    />
                    <span className="font-semibold">PROJECT MANAGER</span>
                  </label>
                  <label className="flex items-center gap-2 text-xs text-slate-700 dark:text-slate-350 cursor-pointer">
                    <input
                      type="radio"
                      name="addRoleInProj"
                      value="supporter"
                      checked={roleInProject === 'supporter'}
                      onChange={() => setRoleInProject('supporter')}
                      className="accent-[#0097A7] h-3.5 w-3.5"
                    />
                    <span className="font-semibold">SUPPORTER (Hỗ trợ)</span>
                  </label>
                </div>
              </div>

              {/* 4. Reason for change */}
              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-slate-400 dark:text-slate-500 font-mono uppercase tracking-wider block">Lý do phân công (Bắt buộc) *</label>
                <textarea
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  placeholder="Ví dụ: Bổ sung lực lượng rà soát pháp trị quý vơ, năng lực phân kỳ..."
                  rows={2.5}
                  className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl px-3.5 py-2.5 text-xs text-slate-900 dark:text-white outline-none focus:border-[#0097A7] focus:ring-1 focus:ring-teal-500/20 transition-all font-medium leading-normal"
                  required
                />
              </div>

              {/* Controls Footer */}
              <div className="flex gap-3 pt-3">
                <button
                  type="button"
                  onClick={onClose}
                  className="flex-1 py-3 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-755 text-slate-700 dark:text-slate-200 rounded-xl text-xs font-bold transition-all cursor-pointer"
                >
                  Huỷ bỏ
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="flex-1 py-3 bg-[#0097A7] hover:bg-[#00838F] text-white rounded-xl text-xs font-black tracking-wider uppercase transition-all shadow cursor-pointer disabled:opacity-50"
                >
                  {submitting ? 'Đang phân công...' : 'Xác nhận gán'}
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
