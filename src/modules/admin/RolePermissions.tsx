import React, { useState, useEffect } from 'react';
import { 
  Shield, 
  Plus, 
  Settings, 
  Check, 
  X, 
  RefreshCw, 
  FolderLock, 
  AlertCircle 
} from 'lucide-react';

interface RoleItem {
  id: number;
  name: string;
  description: string;
  priority: number;
  createdAt: string;
  permissions: string[];
}

const RESOURCES = [
  { key: 'client', label: 'Khách hàng (Client)' },
  { key: 'asset', label: 'Tài sản (Asset)' },
  { key: 'project', label: 'Dự án (Project)' },
  { key: 'vault', label: 'Tài liệu / Vault' },
  { key: 'partner', label: 'Đối tác (Partners)' },
  { key: 'transaction', label: 'Giao dịch (Transactions)' },
  { key: 'hr', label: 'Nhân sự / Ứng viên' },
  { key: 'audit', label: 'Hệ thống Audit Log' }
];

const ACTIONS = [
  { key: 'read', label: 'XEM' },
  { key: 'create', label: 'TẠO' },
  { key: 'update', label: 'SỬA' },
  { key: 'delete', label: 'XÓA' }
];

export default function RolePermissions() {
  const [roles, setRoles] = useState<RoleItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedRoleId, setSelectedRoleId] = useState<number | null>(null);
  const [rolePermissions, setRolePermissions] = useState<string[]>([]);
  const [isSaving, setIsSaving] = useState(false);

  // New role creation state
  const [showAddRole, setShowAddRole] = useState(false);
  const [newRole, setNewRole] = useState({ name: '', description: '' });
  const [alert, setAlert] = useState('');

  const fetchRoles = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('token') || '';
      const res = await fetch('/api/admin/roles', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (!res.ok) throw new Error('Không thể tải các vai trò hệ thống.');
      const data = await res.json();
      setRoles(data);
      if (data.length > 0 && selectedRoleId === null) {
        setSelectedRoleId(data[0].id);
        setRolePermissions(data[0].permissions || []);
      }
    } catch (err: any) {
      setError(err.message || 'Lỗi bất định.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRoles();
  }, []);

  // Update matrix selection when selectedRoleId transitions
  useEffect(() => {
    if (selectedRoleId !== null) {
      const active = roles.find(r => r.id === selectedRoleId);
      if (active) {
        setRolePermissions(active.permissions || []);
      }
    }
  }, [selectedRoleId, roles]);

  const handleRoleSelect = (id: number) => {
    setSelectedRoleId(id);
    setAlert('');
  };

  // Toggle permission cell in local state matrix
  const handlePermissionToggle = (resource: string, action: string) => {
    const permKey = `${resource}:${action}`;
    setRolePermissions(prev => {
      if (prev.includes(permKey)) {
        return prev.filter(k => k !== permKey);
      } else {
        return [...prev, permKey];
      }
    });
  };

  const handleCreateRole = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newRole.name.trim()) return;
    try {
      const token = localStorage.getItem('token') || '';
      const res = await fetch('/api/admin/roles', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(newRole)
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Tạo vai trò thất bại.');

      setAlert(`Đã tạo vai trò "${newRole.name}" thành công.`);
      setNewRole({ name: '', description: '' });
      setShowAddRole(false);
      fetchRoles();
    } catch (err: any) {
      setAlert(`Lỗi: ${err.message}`);
    }
  };

  const savePermissions = async () => {
    if (selectedRoleId === null) return;
    try {
      setIsSaving(true);
      setAlert('');
      const token = localStorage.getItem('token') || '';
      const res = await fetch(`/api/admin/roles/${selectedRoleId}/permissions`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ permissions: rolePermissions })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Cập nhật phân quyền thất bại.');

      // Refresh locally
      const updatedRoles = roles.map(r => {
        if (r.id === selectedRoleId) {
          return { ...r, permissions: rolePermissions };
        }
        return r;
      });
      setRoles(updatedRoles);
      setAlert('Đã lưu cấu hình ma trận phân quyền vào hệ thống thành công!');
    } catch (err: any) {
      setAlert(`Thất bại: ${err.message}`);
    } finally {
      setIsSaving(false);
    }
  };

  const activeRoleDetails = roles.find(r => r.id === selectedRoleId);

  return (
    <div className="space-y-6" id="roles-permissions-root">
      {/* Upper header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black tracking-tight text-slate-900 dark:text-white">
            QUẢN LÝ QUYỀN TRUY CẬP & VAI TRÒ
          </h1>
          <p className="text-xs font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-widest font-mono">
            Phân bổ vai trò (Roles) và thiết lập ma trận kiểm soát tài sản (Permissions Matrix)
          </p>
        </div>
        <button 
          onClick={() => setShowAddRole(true)}
          className="flex items-center gap-2 px-4 py-2.5 bg-[#0097A7] hover:bg-[#00838F] text-white text-xs font-extrabold tracking-wider uppercase rounded-xl shadow-md cursor-pointer transition-all"
        >
          <Plus size={15} />
          Định nghĩa vai trò mới
        </button>
      </div>

      {alert && (
        <div className="p-4 bg-emerald-50 dark:bg-emerald-950/20 border border-emerald-100 dark:border-emerald-900/30 text-emerald-800 dark:text-emerald-300 text-xs font-bold rounded-xl flex items-center justify-between">
          <p>{alert}</p>
          <button onClick={() => setAlert('')} className="p-0.5 hover:text-slate-950 dark:hover:text-white cursor-pointer ml-4">
            <X size={14} />
          </button>
        </div>
      )}

      {loading ? (
        <div className="p-12 text-center text-xs font-bold text-slate-400">
          <RefreshCw className="animate-spin text-[#0097A7] mx-auto mb-2" size={18} />
          Đang đồng bộ ma trận gán quyền gia tộc...
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          {/* Roles Selector list */}
          <div className="lg:col-span-1 bg-white dark:bg-slate-950 p-4 rounded-2xl border border-slate-200/50 dark:border-slate-850 shadow-sm space-y-4">
            <h2 className="text-[10px] font-black text-slate-400 uppercase tracking-widest font-mono">
              Danh sách nhóm vai trò
            </h2>
            <div className="space-y-1.5">
              {roles.map(r => {
                const isSelected = r.id === selectedRoleId;
                return (
                  <button
                    key={r.id}
                    onClick={() => handleRoleSelect(r.id)}
                    className={`w-full text-left p-3 rounded-xl transition-all border cursor-pointer ${
                      isSelected 
                        ? 'bg-[#0097A7]/10 dark:bg-[#0097A7]/20 border-[#0097A7]/30 text-[#0097A7] dark:text-teal-400 font-extrabold shadow-sm' 
                        : 'bg-transparent border-transparent text-slate-700 dark:text-slate-350 hover:bg-slate-50 dark:hover:bg-slate-900 hover:text-slate-950 dark:hover:text-white'
                    }`}
                  >
                    <div className="flex items-center gap-2 mb-1">
                      <Shield size={13} className={isSelected ? 'text-[#0097A7]' : 'text-slate-400'} />
                      <span className="text-xs font-bold tracking-wide uppercase font-mono">{r.name}</span>
                    </div>
                    <p className="text-[10px] text-slate-400 line-clamp-2 leading-relaxed">{r.description}</p>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Core Privileges Matrix */}
          <div className="lg:col-span-3 bg-white dark:bg-slate-950 p-6 rounded-2xl border border-slate-200/50 dark:border-slate-850 shadow-sm flex flex-col justify-between">
            <div>
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-slate-100 dark:border-slate-850 pb-4 mb-4">
                <div>
                  <h2 className="text-sm font-black text-slate-900 dark:text-white uppercase tracking-wider flex items-center gap-2">
                    <FolderLock size={16} className="text-[#0097A7]" />
                    Cấu hình ma trận phân quyền
                  </h2>
                  <p className="text-[11px] text-slate-400 mt-0.5">
                    Đang thiết lập quyền hạn cho nhóm <strong className="text-slate-900 dark:text-white capitalize font-bold">"{activeRoleDetails?.name}"</strong>
                  </p>
                </div>

                <button
                  onClick={savePermissions}
                  disabled={isSaving}
                  className="px-4 py-2 bg-slate-900 hover:bg-slate-800 dark:bg-slate-800 dark:hover:bg-slate-700 text-white text-xs font-extrabold rounded-lg shadow-sm transition-all cursor-pointer flex items-center gap-2 disabled:opacity-50"
                >
                  {isSaving ? <RefreshCw className="animate-spin" size={13} /> : <Check size={13} />}
                  Lưu thay đổi phân quyền
                </button>
              </div>

              {/* Grid matrix UI */}
              <div className="overflow-x-auto">
                <table className="w-full border-collapse border border-slate-100 dark:border-slate-850">
                  <thead>
                    <tr className="bg-slate-50/70 dark:bg-slate-900/40">
                      <th className="p-3 border-b border-r border-slate-150 dark:border-slate-850 text-left text-[10px] font-black text-slate-400 uppercase tracking-widest font-mono">Mục tài nguyên (Resource)</th>
                      {ACTIONS.map(act => (
                        <th key={act.key} className="p-3 border-b border-slate-150 dark:border-slate-850 text-center text-[10px] font-black text-slate-400 uppercase tracking-widest font-mono select-none w-24">
                          {act.label}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-850">
                    {RESOURCES.map(res => (
                      <tr key={res.key} className="hover:bg-slate-50/40 dark:hover:bg-slate-900/10">
                        <td className="p-3 border-r border-slate-100 dark:border-slate-850 text-xs font-extrabold text-slate-900 dark:text-slate-200">
                          {res.label}
                        </td>
                        {ACTIONS.map(act => {
                          const isActive = rolePermissions.includes(`${res.key}:${act.key}`);
                          return (
                            <td key={act.key} className="p-3 text-center">
                              <label className="inline-flex items-center justify-center cursor-pointer select-none">
                                <input 
                                  type="checkbox"
                                  checked={isActive}
                                  onChange={() => handlePermissionToggle(res.key, act.key)}
                                  className="sr-only"
                                />
                                <div className={`w-8 h-8 rounded-lg border flex items-center justify-center transition-all ${
                                  isActive
                                    ? 'bg-[#0097A7] border-[#0097A7] text-white shadow-sm shadow-[#0097A7]/30 scale-105'
                                    : 'bg-slate-50 dark:bg-slate-900/60 border-slate-200 dark:border-slate-800 text-transparent hover:border-slate-350 hover:text-slate-300 dark:hover:text-slate-600'
                                }`}>
                                  <Check size={14} strokeWidth={3} />
                                </div>
                              </label>
                            </td>
                          );
                        })}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            <div className="mt-4 p-3 bg-blue-50/50 dark:bg-blue-950/10 border border-blue-100 dark:border-blue-900/20 rounded-xl flex items-start gap-2.5 text-[10px] text-blue-800 dark:text-blue-300">
              <AlertCircle size={14} className="text-blue-500 mt-0.5 shrink-0" />
              <p className="leading-relaxed">
                <span className="font-bold">Mẹo cấu hình:</span> Việc sửa đổi ma trận này sẽ đồng bộ tức thời phân quyền RBAC hệ thống. Vui lòng kiểm tra kỹ kịch bản truy cập của vai trò Quản lý dự án để tránh xung đột quyền điều phối và phân phối hồ sơ UBO/AUM quan trọng.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* NEW ROLE DIALOG */}
      {showAddRole && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm">
          <div className="bg-white dark:bg-slate-950 rounded-2xl border border-slate-200 dark:border-slate-850 shadow-2xl w-full max-w-sm overflow-hidden">
            <div className="p-5 border-b border-slate-100 dark:border-slate-850 flex items-center justify-between">
              <h3 className="text-sm font-black text-slate-900 dark:text-white uppercase tracking-wider">ĐỊNH NGHĨA VAI TRÒ MỚI</h3>
              <button onClick={() => setShowAddRole(false)} className="text-slate-400 hover:text-slate-800 dark:hover:text-white cursor-pointer">
                <X size={15} />
              </button>
            </div>
            <form onSubmit={handleCreateRole} className="p-5 space-y-4">
              <div>
                <label className="block text-[10px] font-black text-slate-400 uppercase tracking-wider mb-1.5">Tên Vai Trò (Ví dụ: compliance)</label>
                <input 
                  type="text"
                  required
                  placeholder="Viết liền không dấu, ví dụ: risk_manager..."
                  value={newRole.name}
                  onChange={(e) => setNewRole({ ...newRole, name: e.target.value })}
                  className="w-full text-xs p-2.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg text-slate-900 dark:text-white focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-[10px] font-black text-slate-400 uppercase tracking-wider mb-1.5">Mô tả mục đích nhóm vai trò</label>
                <textarea 
                  rows={3}
                  required
                  placeholder="Ghi rõ quyền hạn cốt lõi định nghĩa cho vai trò này..."
                  value={newRole.description}
                  onChange={(e) => setNewRole({ ...newRole, description: e.target.value })}
                  className="w-full text-xs p-2.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg text-slate-900 dark:text-white focus:outline-none"
                />
              </div>

              <div className="flex items-center justify-end gap-2.5 pt-2">
                <button 
                  type="button" 
                  onClick={() => setShowAddRole(false)}
                  className="px-4 py-2 border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 text-xs font-bold rounded-lg cursor-pointer"
                >
                  Hủy bỏ
                </button>
                <button 
                  type="submit"
                  className="px-4 py-2 bg-[#0097A7] text-white text-xs font-bold rounded-lg hover:bg-[#00838F] cursor-pointer"
                >
                  Đăng ký vai trò
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
