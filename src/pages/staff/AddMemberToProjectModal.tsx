import React, { useState, useEffect } from 'react';
import { X, UserPlus, Shield } from 'lucide-react';
import { getStaffMyTeamApi } from '../../services/staffApi';

interface AddMemberToProjectModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAdd: (staffId: string, role: string) => Promise<void>;
  darkTheme: boolean;
}

export const AddMemberToProjectModal: React.FC<AddMemberToProjectModalProps> = ({
  isOpen,
  onClose,
  onAdd,
  darkTheme,
}) => {
  const [teamMembers, setTeamMembers] = useState<any[]>([]);
  const [selectedStaffId, setSelectedStaffId] = useState('');
  const [selectedRole, setSelectedRole] = useState('analyst');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [fetchingMembers, setFetchingMembers] = useState(false);

  useEffect(() => {
    if (!isOpen) return;

    const loadTeamMembers = async () => {
      setFetchingMembers(true);
      try {
        const teamData = await getStaffMyTeamApi();
        if (teamData && teamData.members) {
          // Filter out members that may already be PM or are in list
          setTeamMembers(teamData.members);
          if (teamData.members.length > 0) {
            setSelectedStaffId(teamData.members[0].id);
          }
        }
      } catch (err) {
        console.error('Error loading team members for selection:', err);
        setErrorMsg('Không thể tả danh sách thành viên nhóm.');
      } finally {
        setFetchingMembers(false);
      }
    };

    loadTeamMembers();
  }, [isOpen]);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedStaffId) {
      setErrorMsg('Vui lòng chọn một nhân viên hỗ trợ.');
      return;
    }

    setLoading(true);
    setErrorMsg('');
    try {
      await onAdd(selectedStaffId, selectedRole);
      onClose();
    } catch (err: any) {
      setErrorMsg(err.response?.data?.error || 'Không thể thêm nhân viên vào dự án này.');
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
          <UserPlus className="w-5 h-5 text-indigo-500" />
          <h3 className="text-base font-extrabold tracking-tight">Thêm thành viên vào dự án</h3>
        </div>

        {errorMsg && (
          <div className="p-3 mb-4 rounded-xl bg-rose-500/10 border border-rose-500/20 text-xs text-rose-400 font-medium">
            {errorMsg}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">
              Chọn nhân viên trong Team
            </label>
            {fetchingMembers ? (
              <div className="py-2 text-xs text-slate-400 animate-pulse">Đang tải danh sách thành viên...</div>
            ) : teamMembers.length === 0 ? (
              <div className="p-3 bg-amber-500/5 text-amber-400 rounded-xl text-xs">
                Không tìm thấy thành viên khả dụng nào thuộc team quản lý của bạn.
              </div>
            ) : (
              <select
                value={selectedStaffId}
                onChange={(e) => setSelectedStaffId(e.target.value)}
                className="w-full p-2.5 bg-slate-950/60 border border-slate-800 rounded-xl text-xs font-semibold focus:outline-none focus:ring-1 focus:ring-indigo-500"
              >
                {teamMembers.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.fullName} ({m.position})
                  </option>
                ))}
              </select>
            )}
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">
              Vai trò / Nhiệm vụ trong dự án
            </label>
            <div className="grid grid-cols-3 gap-2">
              <button
                type="button"
                onClick={() => setSelectedRole('manager')}
                className={`p-3.5 rounded-xl border text-center transition-all ${
                  selectedRole === 'manager' 
                    ? 'bg-indigo-600/15 border-indigo-500 text-indigo-400' 
                    : 'bg-slate-950/20 border-slate-800/50 hover:border-slate-700 text-slate-400'
                }`}
              >
                <Shield className="w-4 h-4 mx-auto mb-1" />
                <span className="text-[10px] font-bold block">PM / Leader</span>
              </button>

              <button
                type="button"
                onClick={() => setSelectedRole('analyst')}
                className={`p-3.5 rounded-xl border text-center transition-all ${
                  selectedRole === 'analyst' 
                    ? 'bg-indigo-600/15 border-indigo-500 text-indigo-400' 
                    : 'bg-slate-950/20 border-slate-800/50 hover:border-slate-700 text-slate-400'
                }`}
              >
                <div className="font-mono text-[9px] font-bold mx-auto mb-1 tracking-widest text-indigo-400">ANA</div>
                <span className="text-[10px] font-bold block">Phân tích viên</span>
              </button>

              <button
                type="button"
                onClick={() => setSelectedRole('supporter')}
                className={`p-3.5 rounded-xl border text-center transition-all ${
                  selectedRole === 'supporter' 
                    ? 'bg-indigo-600/15 border-indigo-500 text-indigo-400' 
                    : 'bg-slate-950/20 border-slate-800/50 hover:border-slate-700 text-slate-400'
                }`}
              >
                <div className="font-mono text-[9px] font-bold mx-auto mb-1 tracking-widest text-indigo-400">SUP</div>
                <span className="text-[10px] font-bold block">Giải pháp/Hỗ trợ</span>
              </button>
            </div>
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
              disabled={loading || teamMembers.length === 0}
              className="flex-1 p-2.5 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold rounded-xl transition-all shadow-md shadow-indigo-600/10 disabled:opacity-50"
            >
              {loading ? 'Đang thêm...' : 'Thêm vào dự án'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
