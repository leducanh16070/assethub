import React, { useState, useEffect } from 'react';
import { X, ShieldAlert } from 'lucide-react';

interface EditMemberRoleModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (newRole: string) => Promise<void>;
  currentRole: string;
  memberName: string;
  darkTheme: boolean;
  isProjectMember?: boolean;
}

export const EditMemberRoleModal: React.FC<EditMemberRoleModalProps> = ({
  isOpen,
  onClose,
  onSave,
  currentRole,
  memberName,
  darkTheme,
  isProjectMember = false
}) => {
  const [roleText, setRoleText] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    if (isOpen) {
      setRoleText(currentRole);
      setErrorMsg('');
    }
  }, [isOpen, currentRole]);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!roleText.trim()) {
      setErrorMsg('Vui lòng điền đúng vai trò mong muốn.');
      return;
    }

    setLoading(true);
    setErrorMsg('');
    try {
      await onSave(roleText);
      onClose();
    } catch (err: any) {
      setErrorMsg(err.response?.data?.error || 'Không thể bảo lưu thay đổi vai trò.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />

      {/* Modal Content */}
      <div className={`relative w-full max-w-md rounded-2xl border p-6 shadow-2xl transition-all ${
        darkTheme ? 'bg-slate-900 border-slate-800 text-slate-100' : 'bg-white border-slate-200 text-slate-800'
      }`}>
        <button 
          onClick={onClose}
          className="absolute top-4 right-4 p-1 rounded-lg hover:bg-slate-500/10 text-slate-400 hover:text-slate-200"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="flex items-center gap-2 mb-4">
          <ShieldAlert className="w-5 h-5 text-indigo-550 text-indigo-400" />
          <h3 className="text-base font-extrabold tracking-tight">Cập nhật quyền hạn & chức trách</h3>
        </div>

        <p className="text-xs text-slate-400 mb-4">
          Tên nhân sự: <strong className="text-slate-200">{memberName}</strong>
        </p>

        {errorMsg && (
          <div className="p-3 mb-4 rounded-xl bg-rose-500/10 border border-rose-500/20 text-xs text-rose-400 font-medium">
            {errorMsg}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">
              Vai trò / Chức vụ ủy thác mới
            </label>
            {isProjectMember ? (
              <select
                value={roleText}
                onChange={(e) => setRoleText(e.target.value)}
                className="w-full p-2.5 bg-slate-150 dark:bg-slate-950/60 border border-slate-350 dark:border-slate-800 rounded-xl text-xs font-semibold focus:outline-none"
              >
                <option value="manager">PM / Quản lý điều phối (manager)</option>
                <option value="analyst">Chuyên viên Phân tích (analyst)</option>
                <option value="supporter">Chuyên viên Pháp lý/Hỗ trợ (supporter)</option>
              </select>
            ) : (
              <input
                type="text"
                required
                value={roleText}
                onChange={(e) => setRoleText(e.target.value)}
                placeholder="Ví dụ: Chuyên viên Phân tích, Trưởng ban rủi ro..."
                className="w-full p-2.5 bg-slate-150 dark:bg-slate-950/60 border border-slate-355 dark:border-slate-800 rounded-xl text-xs font-medium focus:outline-none"
              />
            )}
          </div>

          <div className="flex gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className={`flex-1 p-2.5 text-xs font-semibold rounded-xl border transition-all ${
                darkTheme ? 'border-slate-800 hover:bg-slate-800 text-slate-300' : 'border-slate-200 hover:bg-slate-50 text-slate-700'
              }`}
            >
              Hủy bỏ
            </button>
            <button
              type="submit"
              disabled={loading}
              className="flex-1 p-2.5 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold rounded-xl transition-all shadow-md shadow-indigo-600/10"
            >
              {loading ? 'Đang cập nhật...' : 'Bảo lưu thay đổi'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
