import React, { useEffect, useState } from 'react';
import { X, UserPlus, ShieldAlert, Loader2 } from 'lucide-react';
import { getUnassignedStaffApi } from '../../services/staffApi';

interface AddTeamMemberModalProps {
  id?: string;
  isOpen: boolean;
  onClose: () => void;
  onAdd: (staffId: string, role: string) => Promise<void>;
}

export const AddTeamMemberModal: React.FC<AddTeamMemberModalProps> = ({ isOpen, onClose, onAdd }) => {
  const [unassigned, setUnassigned] = useState<{ id: string; fullName: string; position: string }[]>([]);
  const [loading, setLoading] = useState(false);
  const [selectedStaffId, setSelectedStaffId] = useState('');
  const [roleInput, setRoleInput] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (isOpen) {
      const loadUnassigned = async () => {
        setLoading(true);
        setErrorMsg('');
        try {
          const data = await getUnassignedStaffApi();
          setUnassigned(data);
          if (data.length > 0) {
            setSelectedStaffId(data[0].id);
            setRoleInput(data[0].position);
          } else {
            setSelectedStaffId('');
            setRoleInput('');
          }
        } catch (err) {
          console.error('Error loading unassigned staff:', err);
          setErrorMsg('Không thể tải danh sách nhân sự tự do.');
        } finally {
          setLoading(false);
        }
      };
      loadUnassigned();
    }
  }, [isOpen]);

  const handleSelectChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const sId = e.target.value;
    setSelectedStaffId(sId);
    const found = unassigned.find(u => u.id === sId);
    if (found) {
      setRoleInput(found.position);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedStaffId) {
      setErrorMsg('Vui lòng chọn nhân viên cần thêm.');
      return;
    }
    setSubmitting(true);
    setErrorMsg('');
    try {
      await onAdd(selectedStaffId, roleInput);
      onClose();
    } catch (err: any) {
      setErrorMsg(err.response?.data?.error || 'Lỗi khi thêm thành viên.');
    } finally {
      setSubmitting(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div id="add-team-member-modal" className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
      <div className="w-full max-w-md overflow-hidden bg-white dark:bg-slate-900 rounded-xl shadow-2xl border border-slate-100 dark:border-slate-800 animate-fadeIn">
        {/* Header */}
        <div className="flex items-center justify-between p-5 border-b border-slate-100 dark:border-slate-800">
          <div className="flex items-center space-x-2 text-slate-800 dark:text-white">
            <UserPlus className="w-5 h-5 text-indigo-500" />
            <h3 className="text-lg font-semibold text-slate-800 dark:text-slate-100">Thêm thành viên</h3>
          </div>
          <button 
            id="close-add-modal-btn"
            type="button" 
            onClick={onClose}
            className="p-1 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {errorMsg && (
            <div className="flex items-start p-3 space-x-2 text-sm text-red-600 bg-red-50 dark:text-red-400 dark:bg-red-950/30 rounded-lg">
              <ShieldAlert className="w-4 h-4 mt-0.5 shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          {loading ? (
            <div className="flex flex-col items-center justify-center py-8 space-y-2">
              <Loader2 className="w-8 h-8 text-indigo-500 animate-spin" />
              <p className="text-sm text-slate-400">Đang quét danh sách nhân sự...</p>
            </div>
          ) : unassigned.length === 0 ? (
            <div className="py-6 text-center text-slate-500 dark:text-slate-400">
              <p className="font-medium">Tất cả nhân viên đã tham gia team!</p>
              <p className="text-xs text-slate-400 mt-1">Không thấy nhân viên tự do nào khả dụng để chỉ định thêm.</p>
            </div>
          ) : (
            <div className="space-y-4">
              <div>
                <label className="block text-xs font-medium uppercase tracking-wider text-slate-400 dark:text-slate-500 mb-1.5">
                  Chọn nhân viên chưa có nhóm
                </label>
                <select
                  id="unassigned-staff-select"
                  value={selectedStaffId}
                  onChange={handleSelectChange}
                  className="w-full px-3 py-2 text-sm bg-slate-50 dark:bg-slate-850 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                >
                  {unassigned.map(u => (
                    <option key={u.id} value={u.id}>
                      {u.fullName} ({u.position})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium uppercase tracking-wider text-slate-400 dark:text-slate-500 mb-1.5">
                  Chức vụ gán trong nhóm
                </label>
                <input
                  id="assigned-role-input"
                  type="text"
                  value={roleInput}
                  onChange={(e) => setRoleInput(e.target.value)}
                  placeholder="Ví dụ: Chuyên viên Phân tích BĐS"
                  className="w-full px-3 py-2 text-sm bg-slate-50 dark:bg-slate-850 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  required
                />
              </div>

              <div className="pt-4 flex items-center justify-end space-x-3">
                <button
                  id="cancel-add-btn"
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2 text-sm font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-850 rounded-lg transition-colors"
                >
                  Hủy bỏ
                </button>
                <button
                  id="submit-add-btn"
                  type="submit"
                  disabled={submitting}
                  className="flex items-center space-x-1.5 px-4 py-2 text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-400 rounded-lg transition-colors shadow-sm"
                >
                  {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
                  <span>Thêm nhân viên</span>
                </button>
              </div>
            </div>
          )}
        </form>
      </div>
    </div>
  );
};
