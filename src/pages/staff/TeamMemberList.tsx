import React, { useState } from 'react';
import { Edit2, Trash2, Calendar, ClipboardList, Check, X, Shield } from 'lucide-react';

interface TeamMember {
  id: string;
  fullName: string;
  position: string;
  role: string;
  isTeamLead: boolean;
  joinedAt: string;
}

interface TeamMemberListProps {
  id?: string;
  members: TeamMember[];
  isTeamLead: boolean;
  onUpdateRole: (memberId: string, newRole: string) => Promise<void>;
  onRemoveMember: (memberId: string) => Promise<void>;
  onAssignTask: (member: TeamMember) => void;
}

export const TeamMemberList: React.FC<TeamMemberListProps> = ({
  members,
  isTeamLead,
  onUpdateRole,
  onRemoveMember,
  onAssignTask,
}) => {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingRoleText, setEditingRoleText] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const startEdit = (member: TeamMember) => {
    setEditingId(member.id);
    setEditingRoleText(member.position);
  };

  const cancelEdit = () => {
    setEditingId(null);
    setEditingRoleText('');
  };

  const saveEdit = async (memberId: string) => {
    if (!editingRoleText.trim()) return;
    setSubmitting(true);
    try {
      await onUpdateRole(memberId, editingRoleText);
      setEditingId(null);
    } catch (err) {
      console.error('Error updating member role:', err);
    } finally {
      setSubmitting(false);
    }
  };

  const getInitials = (name: string) => {
    return name
      .split(' ')
      .pop()
      ?.charAt(0)
      .toUpperCase() || 'S';
  };

  const getAvatarBg = (name: string) => {
    const code = name.charCodeAt(0) % 5;
    const bgColors = [
      'bg-indigo-500 text-white',
      'bg-teal-500 text-white',
      'bg-violet-500 text-white',
      'bg-rose-500 text-white',
      'bg-amber-500 text-white',
    ];
    return bgColors[code];
  };

  return (
    <div id="team-member-list-wrapper" className="overflow-x-auto">
      <table className="w-full text-left border-collapse">
        <thead>
          <tr className="border-b border-slate-100 dark:border-slate-800">
            <th className="py-4 px-6 text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider">Thành viên</th>
            <th className="py-4 px-6 text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider">Chức vụ</th>
            <th className="py-4 px-6 text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider">Vai trò</th>
            <th className="py-4 px-6 text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider">Ngày gia nhập</th>
            {isTeamLead && (
              <th className="py-4 px-6 text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider text-right">Thao tác</th>
            )}
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
          {members.map((member) => (
            <tr 
              key={member.id} 
              id={`member-row-${member.id}`}
              className="group hover:bg-slate-50/50 dark:hover:bg-slate-800/10 transition-all duration-150"
            >
              <td className="py-4 px-6">
                <div className="flex items-center space-x-3">
                  <div className={`w-10 h-10 rounded-full flex items-center justify-center font-semibold text-sm shrink-0 ${getAvatarBg(member.fullName)}`}>
                    {getInitials(member.fullName)}
                  </div>
                  <div>
                    <div className="flex items-center space-x-2">
                      <span className="font-semibold text-slate-800 dark:text-slate-100">{member.fullName}</span>
                      {member.isTeamLead && (
                        <span className="flex items-center space-x-0.5 bg-indigo-50 dark:bg-indigo-950/40 text-indigo-600 dark:text-indigo-400 text-[10px] px-1.5 py-0.5 rounded font-mono">
                          <Shield className="w-3 h-3" />
                          <span>Team Lead</span>
                        </span>
                      )}
                    </div>
                    <span className="text-xs text-slate-400">{member.id}</span>
                  </div>
                </div>
              </td>
              <td className="py-4 px-6 text-slate-700 dark:text-slate-300">
                {editingId === member.id ? (
                  <div className="flex items-center space-x-2">
                    <input
                      id={`edit-role-input-${member.id}`}
                      type="text"
                      value={editingRoleText}
                      onChange={(e) => setEditingRoleText(e.target.value)}
                      className="px-2.5 py-1 text-sm bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded focus:ring-1 focus:ring-indigo-500 text-slate-800 dark:text-slate-100"
                      disabled={submitting}
                      required
                    />
                    <button
                      id={`save-role-btn-${member.id}`}
                      onClick={() => saveEdit(member.id)}
                      disabled={submitting}
                      className="p-1.5 text-emerald-500 hover:bg-emerald-50 dark:hover:bg-emerald-950/20 rounded transition-colors"
                      title="Lưu"
                    >
                      <Check className="w-4 h-4" />
                    </button>
                    <button
                      id={`cancel-role-btn-${member.id}`}
                      onClick={cancelEdit}
                      disabled={submitting}
                      className="p-1.5 text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/20 rounded transition-colors"
                      title="Hủy"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                ) : (
                  <div className="flex items-center space-x-2">
                    <span className="text-sm font-medium">
                      {member.position}
                    </span>
                    {isTeamLead && !member.isTeamLead && (
                      <button
                        id={`edit-member-btn-${member.id}`}
                        onClick={() => startEdit(member)}
                        className="opacity-0 group-hover:opacity-100 p-1 text-slate-400 hover:text-indigo-500 rounded transition-all"
                        title="Chỉnh sửa chức vụ"
                      >
                        <Edit2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                )}
              </td>
              <td className="py-4 px-6 text-sm text-slate-750 dark:text-slate-450">
                <span className="px-2.5 py-0.5 text-xs rounded bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 uppercase font-mono tracking-wider">
                  {member.role === 'project_manager' ? 'PM' : member.role === 'analyst' ? 'Analyst' : member.role === 'compliance' ? 'Compliance' : member.role === 'hr' ? 'HR' : 'Staff'}
                </span>
              </td>
              <td className="py-4 px-6 text-sm text-slate-500 dark:text-slate-400">
                <div className="flex items-center space-x-1.5">
                  <Calendar className="w-4 h-4 text-slate-400" />
                  <span>{new Date(member.joinedAt).toLocaleDateString('vi-VN')}</span>
                </div>
              </td>
              {isTeamLead && (
                <td className="py-4 px-6 text-right">
                  {!member.isTeamLead ? (
                    <div className="flex items-center justify-end space-x-2">
                      <button
                        id={`assign-task-btn-${member.id}`}
                        onClick={() => onAssignTask(member)}
                        className="flex items-center space-x-1 px-2.5 py-1 text-xs font-semibold text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-950/20 hover:bg-indigo-100 dark:hover:bg-indigo-950/40 rounded transition-all shadow-sm"
                        title="Phân công công việc"
                      >
                        <ClipboardList className="w-3.5 h-3.5" />
                        <span className="hidden sm:inline">Gán task</span>
                      </button>
                      <button
                        id={`remove-member-btn-${member.id}`}
                        onClick={() => onRemoveMember(member.id)}
                        className="p-1.5 text-slate-400 hover:text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/20 rounded transition-all"
                        title="Xóa khỏi nhóm"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ) : (
                    <span className="text-xs text-slate-400 dark:text-slate-500 font-mono">Bản Thân</span>
                  )}
                </td>
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};
