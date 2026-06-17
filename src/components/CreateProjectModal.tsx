import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Briefcase, UserPlus, Trash2, X, AlertCircle, Plus, Info } from 'lucide-react';

interface StaffUser {
  id: string;
  name: string;
  email: string;
  role: string;
}

interface SelectedAssignment {
  staffId: string;
  staffName: string;
  staffEmail: string;
  roleInProject: 'manager' | 'analyst' | 'supporter';
}

interface CreateProjectModalProps {
  isOpen: boolean;
  onClose: () => void;
  users: StaffUser[];
  onCreate: (projectData: {
    code: string;
    name: string;
    description: string;
    staffAssignments: Array<{ staffId: string; roleInProject: 'manager' | 'analyst' | 'supporter' }>;
  }) => Promise<void>;
}

export const CreateProjectModal: React.FC<CreateProjectModalProps> = ({
  isOpen,
  onClose,
  users,
  onCreate
}) => {
  const [code, setCode] = useState('');
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  
  // Dynamic staff assignments list
  const [assignments, setAssignments] = useState<SelectedAssignment[]>([]);
  
  // Temporary current assignment inputs
  const [currentStaffId, setCurrentStaffId] = useState('');
  const [currentRole, setCurrentRole] = useState<'manager' | 'analyst' | 'supporter'>('analyst');
  
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  // Eligible users: project managers and analysts
  const eligibleUsers = users.filter(
    u => (u.role === 'project_manager' || u.role === 'analyst' || u.role === 'admin') && 
         !assignments.some(a => a.staffId === u.id)
  );

  const handleAddAssignment = () => {
    if (!currentStaffId) {
      setErrorMsg('Vui lòng chọn nhân sự muốn gán.');
      return;
    }
    const staffObj = users.find(u => u.id === currentStaffId);
    if (!staffObj) return;

    const newAssign: SelectedAssignment = {
      staffId: currentStaffId,
      staffName: staffObj.name,
      staffEmail: staffObj.email,
      roleInProject: currentRole
    };

    setAssignments([...assignments, newAssign]);
    setCurrentStaffId('');
    setCurrentRole('analyst');
    setErrorMsg(null);
  };

  const handleRemoveAssignment = (staffId: string) => {
    setAssignments(assignments.filter(a => a.staffId !== staffId));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!code.trim()) return setErrorMsg('Yêu cầu điền mã kiểm soát dự án.');
    if (!name.trim()) return setErrorMsg('Yêu cầu điền tên dự án.');

    setErrorMsg(null);
    setSubmitting(true);
    try {
      await onCreate({
        code: code.trim().toUpperCase(),
        name: name.trim(),
        description: description.trim(),
        staffAssignments: assignments.map(a => ({
          staffId: a.staffId,
          roleInProject: a.roleInProject
        }))
      });

      // Reset form states
      setCode('');
      setName('');
      setDescription('');
      setAssignments([]);
      onClose();
    } catch (err: any) {
      setErrorMsg(err.response?.data?.error || err.message || 'Lỗi khi đồng bộ dự án mới.');
    } finally {
      setSubmitting(false);
    }
  };

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div id="create-project-overlay" className="fixed inset-0 bg-slate-950/65 flex items-center justify-center z-50 p-4 backdrop-blur-md overflow-y-auto">
        <motion.div
          initial={{ scale: 0.96, opacity: 0, y: 15 }}
          animate={{ scale: 1, opacity: 1, y: 0 }}
          exit={{ scale: 0.96, opacity: 0, y: 15 }}
          className="bg-white dark:bg-slate-905 border border-slate-200 dark:border-slate-800 rounded-3xl w-full max-w-2xl overflow-hidden shadow-2xl relative text-slate-850 dark:text-slate-100 flex flex-col max-h-[90vh] overflow-y-auto"
        >
          {/* Header */}
          <div className="p-6 border-b border-slate-150 dark:border-slate-850/50 flex justify-between items-center bg-slate-50/50 dark:bg-slate-900/10">
            <div className="flex gap-3 items-center">
              <div className="p-2.5 bg-[#0097A7]/10 text-[#0097A7] rounded-xl">
                <Briefcase size={20} />
              </div>
              <div>
                <span className="text-[10px] font-mono font-bold text-slate-400 block tracking-widest uppercase">
                  Sáng lập sáng kiến mới
                </span>
                <h3 className="text-sm font-black text-slate-900 dark:text-white uppercase tracking-tight">
                  Khởi tạo & Phân cấp liên gán
                </h3>
              </div>
            </div>
            <button 
              type="button"
              onClick={onClose}
              className="p-1 px-2.5 hover:bg-slate-100 dark:hover:bg-slate-800 rounded text-slate-400 cursor-pointer text-xs"
            >
              ✕
            </button>
          </div>

          <form onSubmit={handleSubmit} className="flex-1 p-6 space-y-5 overflow-y-auto text-xs">
            {errorMsg && (
              <div className="p-3.5 bg-red-500/10 text-red-650 rounded-xl text-[11px] flex items-center gap-2 border border-red-500/10">
                <AlertCircle size={14} className="shrink-0" />
                <span>{errorMsg}</span>
              </div>
            )}

            {/* Project Basic Specs */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="space-y-1.5 sm:col-span-1">
                <label className="text-[10px] font-bold text-slate-400 font-mono uppercase tracking-wider block">MÃ DỰ ÁN *</label>
                <input
                  type="text"
                  required
                  placeholder="Ví dụ: PRJ-VCAP"
                  value={code}
                  onChange={(e) => setCode(e.target.value)}
                  className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl px-3.5 py-2.5 text-xs text-slate-900 dark:text-white outline-none focus:border-[#0097A7] transition-all uppercase"
                />
              </div>

              <div className="space-y-1.5 sm:col-span-2">
                <label className="text-[10px] font-bold text-slate-400 font-mono uppercase tracking-wider block">TÊN DỰ ÁN *</label>
                <input
                  type="text"
                  required
                  placeholder="Ví dụ: Quỹ đầu tư mạo hiểm V-Capital"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl px-3.5 py-2.5 text-xs text-slate-900 dark:text-white outline-none focus:border-[#0097A7] transition-all"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-[10px] font-bold text-slate-400 font-mono uppercase tracking-wider block">MÔ TẢ CHI TIẾT TÔN CHỈ</label>
              <textarea
                placeholder="Nhập nội dung tóm tắt ranh giới chuyên trách, tôn chỉ hoạt động phục vụ gia tộc..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                rows={2}
                className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl px-3.5 py-2.5 text-xs text-slate-900 dark:text-white outline-none focus:border-[#0097A7] transition-all"
              />
            </div>

            {/* Assignments Section */}
            <div className="pt-4 border-t border-slate-100 dark:border-slate-850 space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="font-sans font-black text-slate-800 dark:text-slate-100 uppercase tracking-widest text-[10px]">
                    GÁN NHÂN SỰ NGAY KHI KHỞI TẠO (TÙY CHỌN)
                  </h4>
                  <p className="text-[10px] text-slate-400">Chọn thành viên và chỉ định vai trò để tự động phân cấp cùng biểu mẫu tạo mới.</p>
                </div>
              </div>

              {/* Assignment Form inputs */}
              <div className="p-4 bg-slate-50 dark:bg-slate-950 border border-slate-150 dark:border-slate-850 rounded-2xl items-end grid grid-cols-1 sm:grid-cols-4 gap-3">
                <div className="space-y-1.5 sm:col-span-2">
                  <label className="text-[9px] text-slate-400 font-bold block">CHUYÊN VIÊN</label>
                  <select
                    value={currentStaffId}
                    onChange={(e) => setCurrentStaffId(e.target.value)}
                    className="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg px-2 py-2 text-xs text-slate-900 dark:text-white"
                  >
                    <option value="">-- Chọn nhân sự --</option>
                    {eligibleUsers.map(u => (
                      <option key={u.id} value={u.id}>{u.name} ({u.role.replace('_', ' ').toUpperCase()})</option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1.5 sm:col-span-1">
                  <label className="text-[9px] text-slate-400 font-bold block">VAI TRÒ</label>
                  <select
                    value={currentRole}
                    onChange={(e) => setCurrentRole(e.target.value as any)}
                    className="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg px-2 py-2 text-xs text-slate-900 dark:text-white"
                  >
                    <option value="analyst">ANALYST</option>
                    <option value="manager">PM (Quản lý)</option>
                    <option value="supporter">SUPPORTER (Hỗ trợ)</option>
                  </select>
                </div>

                <button
                  type="button"
                  onClick={handleAddAssignment}
                  className="py-2.5 px-3 bg-[#0097A7] hover:bg-[#00838F] text-white rounded-lg font-bold flex items-center justify-center gap-1 cursor-pointer transition-colors sm:col-span-1"
                >
                  <Plus size={13} />
                  Thêm gán
                </button>
              </div>

              {/* Grid of added assignments */}
              {assignments.length > 0 && (
                <div className="border border-slate-150 dark:border-slate-850 rounded-2xl overflow-hidden bg-white/50 dark:bg-slate-910">
                  <table className="w-full text-left text-xs border-collapse">
                    <thead>
                      <tr className="bg-slate-50 dark:bg-slate-900 border-b border-slate-250/20 text-[9px] font-black text-slate-400 uppercase tracking-widest">
                        <th className="py-2.5 px-3">Thành viên</th>
                        <th className="py-2.5 px-3">Vai trò</th>
                        <th className="py-2.5 px-3 text-right">Gỡ</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-slate-800/40">
                      {assignments.map(a => (
                        <tr key={a.staffId} className="hover:bg-slate-50/50 dark:hover:bg-slate-950/20">
                          <td className="py-3 px-3">
                            <span className="font-extrabold text-[#111] dark:text-white block">{a.staffName}</span>
                            <span className="text-[9px] text-slate-400">{a.staffEmail}</span>
                          </td>
                          <td className="py-3 px-3 font-mono font-bold">
                            <span className={`px-2 py-0.5 rounded text-[8px] font-black uppercase ${
                              a.roleInProject === 'manager' 
                                ? 'bg-emerald-50 text-emerald-600 dark:bg-emerald-950/30' 
                                : a.roleInProject === 'supporter'
                                ? 'bg-purple-50 text-purple-700 dark:bg-purple-950/30 dark:text-purple-400 border border-purple-200/50'
                                : 'bg-blue-50 text-blue-600 dark:bg-blue-950/30'
                            }`}>
                              {a.roleInProject}
                            </span>
                          </td>
                          <td className="py-3 px-3 text-right">
                            <button
                              type="button"
                              onClick={() => handleRemoveAssignment(a.staffId)}
                              className="text-red-500 hover:bg-red-50 p-1 rounded cursor-pointer"
                            >
                              <Trash2 size={13} />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>

            {/* Footer Buttons */}
            <div className="pt-4 border-t border-slate-100 dark:border-slate-850 flex justify-end gap-3">
              <button
                type="button"
                onClick={onClose}
                className="px-5 py-2.5 border border-slate-200 dark:border-slate-800 rounded-xl hover:bg-slate-50 cursor-pointer"
              >
                Hủy bỏ
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="px-5 py-2.5 bg-[#0097A7] text-white rounded-xl font-bold uppercase tracking-wider transition-all disabled:opacity-50 cursor-pointer shadow-md"
              >
                {submitting ? 'Đang khởi tạo...' : 'Khởi lập dự án'}
              </button>
            </div>
          </form>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
