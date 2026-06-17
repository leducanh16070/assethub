import React, { useState, useEffect } from 'react';
import { 
  Search, 
  UserPlus, 
  Key, 
  UserX, 
  CheckCircle, 
  Edit3, 
  FolderGit, 
  Lock, 
  Mail, 
  RefreshCw, 
  Filter, 
  Check, 
  X,
  ChevronLeft,
  ChevronRight
} from 'lucide-react';

interface UserItem {
  id: string;
  name: string;
  email: string;
  status: 'active' | 'suspended';
  role: string;
  projects?: string[];
  createdAt: string;
}

export default function UserManagement() {
  const [users, setUsers] = useState<UserItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');

  // Modals state
  const [showAddModal, setShowAddModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [activeUser, setActiveUser] = useState<UserItem | null>(null);

  // Form states
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    role: 'viewer',
    status: 'active'
  });

  // Action feedback states
  const [alertMsg, setAlertMsg] = useState({ type: '', text: '' });

  const fetchUsers = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('token') || '';
      const params = new URLSearchParams();
      if (search) params.append('search', search);
      if (roleFilter) params.append('role', roleFilter);
      if (statusFilter) params.append('status', statusFilter);

      const res = await fetch(`/api/admin/users?${params.toString()}`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      if (!res.ok) throw new Error('Không thể đồng bộ danh sách thành viên.');
      const data = await res.json();
      setUsers(data);
    } catch (err: any) {
      setError(err.message || 'Lỗi bất định khi lấy người dùng.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, [search, roleFilter, statusFilter]);

  const handleCreateUser = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const token = localStorage.getItem('token') || '';
      const res = await fetch('/api/admin/users', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(formData)
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Thâm nhập tạo thất bại.');

      setAlertMsg({ type: 'success', text: `Đã khởi tạo thành công tài khoản cho "${formData.name}".` });
      setShowAddModal(false);
      setFormData({ name: '', email: '', password: '', role: 'viewer', status: 'active' });
      fetchUsers();
    } catch (err: any) {
      setAlertMsg({ type: 'error', text: err.message });
    }
  };

  const handleEditUserSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeUser) return;
    try {
      const token = localStorage.getItem('token') || '';
      const res = await fetch(`/api/admin/users/${activeUser.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          name: activeUser.name,
          email: activeUser.email,
          status: activeUser.status,
          role: activeUser.role
        })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Cập nhật tài khoản thất bại.');

      setAlertMsg({ type: 'success', text: `Cập nhật thành viên "${activeUser.name}" thành công.` });
      setShowEditModal(false);
      fetchUsers();
    } catch (err: any) {
      setAlertMsg({ type: 'error', text: err.message });
    }
  };

  const handleResetPassword = async (userId: string, name: string) => {
    if (!window.confirm(`Xác nhận phát sinh mật khẩu mới ngẫu nhiên cho thành viên: ${name}?`)) return;
    try {
      const token = localStorage.getItem('token') || '';
      const res = await fetch(`/api/admin/users/${userId}/reset-password`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Không thể khôi phục mật khẩu.');

      setAlertMsg({ type: 'success', text: data.message });
    } catch (err: any) {
      setAlertMsg({ type: 'error', text: err.message });
    }
  };

  const handleStatusToggle = async (userId: string, currentStatus: string) => {
    const targetStatus = currentStatus === 'active' ? 'suspended' : 'active';
    try {
      const token = localStorage.getItem('token') || '';
      const res = await fetch(`/api/admin/users/${userId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ status: targetStatus })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Không thể thay đổi trạng thái.');

      setAlertMsg({ type: 'success', text: `Đã thay đổi trạng thái tài khoản thành ${targetStatus === 'active' ? 'HOẠT ĐỘNG' : 'TẠM KHÓA'}.` });
      fetchUsers();
    } catch (err: any) {
      setAlertMsg({ type: 'error', text: err.message });
    }
  };

  return (
    <div className="space-y-6" id="user-management-root">
      {/* Header section */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black tracking-tight text-slate-900 dark:text-white">
            QUẢN LÝ THÀNH VIÊN & NHÂN SỰ
          </h1>
          <p className="text-xs font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-widest font-mono">
            Phân quyền tài khoản cơ sở, thiết lập trạng thái & khôi phục mật mật khẩu
          </p>
        </div>
        <button 
          onClick={() => setShowAddModal(true)}
          className="flex items-center gap-2 px-4 py-2.5 bg-[#0097A7] hover:bg-[#00838F] text-white text-xs font-extrabold tracking-wider uppercase rounded-xl shadow-md cursor-pointer transition-all"
        >
          <UserPlus size={15} />
          Đăng ký tài khoản mới
        </button>
      </div>

      {/* Alert toast notification */}
      {alertMsg.text && (
        <div 
          className={`p-4 rounded-xl border flex items-center justify-between text-xs font-bold ${
            alertMsg.type === 'success' 
              ? 'bg-emerald-50 border-emerald-100 text-emerald-800 dark:bg-emerald-950/20 dark:border-emerald-900/30 dark:text-emerald-300' 
              : 'bg-rose-50 border-rose-100 text-rose-800 dark:bg-rose-950/20 dark:border-rose-900/30 dark:text-rose-300'
          }`}
        >
          <p>{alertMsg.text}</p>
          <button onClick={() => setAlertMsg({ type: '', text: '' })} className="p-0.5 hover:text-slate-900 dark:hover:text-white cursor-pointer ml-4">
            <X size={14} />
          </button>
        </div>
      )}

      {/* Search & Filters */}
      <div className="bg-white dark:bg-slate-950 p-4 rounded-2xl border border-slate-200/50 dark:border-slate-850 shadow-sm flex flex-col md:flex-row gap-4">
        <div className="flex-1 relative">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
          <input 
            type="text" 
            placeholder="Tìm kiếm theo họ tên, thư điện tử..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 bg-slate-50 dark:bg-slate-900/60 text-xs text-slate-900 dark:text-white border border-slate-200 dark:border-slate-800 rounded-xl focus:outline-none focus:ring-1 focus:ring-[#0097A7]"
          />
        </div>

        <div className="flex items-center gap-2">
          <Filter size={14} className="text-slate-400 shrink-0" />
          <select 
            value={roleFilter}
            onChange={(e) => setRoleFilter(e.target.value)}
            className="px-3 py-2.5 bg-slate-50 dark:bg-slate-900/60 text-xs text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-800 rounded-xl focus:outline-none"
          >
            <option value="">Tất cả Vai trò</option>
            <option value="admin">Quản trị viên (Admin)</option>
            <option value="hr">Nhân sự (HR)</option>
            <option value="project_manager">Quản lý Dự án</option>
            <option value="analyst">Phân tích viên</option>
            <option value="viewer">Viewer / Khách</option>
          </select>

          <select 
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-3 py-2.5 bg-slate-50 dark:bg-slate-900/60 text-xs text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-800 rounded-xl focus:outline-none"
          >
            <option value="">Tất cả Trạng thái</option>
            <option value="active">Hoạt động (Active)</option>
            <option value="suspended">Tài khoản Suspended</option>
          </select>
        </div>
      </div>

      {/* Main Table List */}
      <div className="bg-white dark:bg-slate-950 rounded-2xl border border-slate-200/50 dark:border-slate-850 shadow-sm overflow-hidden">
        {loading ? (
          <div className="p-12 text-center text-xs text-slate-400 font-bold">
            <RefreshCw className="animate-spin text-[#0097A7] mx-auto mb-2" size={18} />
            Đang truy cứu dữ liệu người dùng...
          </div>
        ) : users.length === 0 ? (
          <div className="p-12 text-center text-xs text-slate-400/80 font-bold">
            Không tìm thấy thành viên phù hợp với tiêu chí lọc bộ lọc.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50/70 dark:bg-slate-900/60 border-b border-slate-100 dark:border-slate-850">
                  <th className="p-4 text-[10px] font-black text-slate-400 uppercase tracking-widest font-mono">Thành viên</th>
                  <th className="p-4 text-[10px] font-black text-slate-400 uppercase tracking-widest font-mono">Nhóm Quyền</th>
                  <th className="p-4 text-[10px] font-black text-slate-400 uppercase tracking-widest font-mono">Dự án Gán</th>
                  <th className="p-4 text-[10px] font-black text-slate-400 uppercase tracking-widest font-mono">Ngày tạo</th>
                  <th className="p-4 text-[10px] font-black text-slate-400 uppercase tracking-widest font-mono text-center">Trạng thái</th>
                  <th className="p-4 text-[10px] font-black text-slate-400 uppercase tracking-widest font-mono text-right">Tương tác</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-850">
                {users.map(u => (
                  <tr key={u.id} className="hover:bg-slate-50/40 dark:hover:bg-slate-900/10">
                    <td className="p-4">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-slate-100 dark:bg-slate-850 text-[#0097A7] flex items-center justify-center font-black text-xs uppercase shadow-inner">
                          {u.name.charAt(0)}
                        </div>
                        <div>
                          <p className="text-xs font-extrabold text-slate-900 dark:text-slate-150 leading-snug">{u.name}</p>
                          <p className="text-[10px] text-slate-400 dark:text-slate-500 font-mono flex items-center gap-1">
                            <Mail size={10} />
                            {u.email}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="p-4">
                      <span className={`px-2.5 py-0.5 text-[9px] font-black uppercase tracking-widest rounded-full font-mono ${
                        u.role === 'admin' 
                          ? 'bg-rose-50 text-rose-600 dark:bg-rose-950/30 dark:text-rose-450 border border-rose-100/30' 
                          : u.role === 'hr'
                          ? 'bg-teal-50 text-teal-600 dark:bg-teal-950/30 dark:text-teal-450'
                          : u.role === 'project_manager'
                          ? 'bg-purple-50 text-purple-600 dark:bg-purple-950/30 dark:text-purple-450'
                          : u.role === 'analyst'
                          ? 'bg-indigo-50 text-indigo-600 dark:bg-indigo-950/30 dark:text-indigo-450'
                          : 'bg-slate-100 text-slate-500 dark:bg-slate-900 dark:text-slate-400'
                      }`}>
                        {u.role}
                      </span>
                    </td>
                    <td className="p-4 text-xs font-bold text-slate-600 dark:text-slate-400 font-mono">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        {u.projects && u.projects.length > 0 ? (
                          u.projects.map(proj => (
                            <span key={proj} className="px-1.5 py-0.5 bg-slate-50 dark:bg-slate-900 rounded border border-slate-200/50 dark:border-slate-800 text-[10px]">
                              {proj}
                            </span>
                          ))
                        ) : (
                          <span className="text-slate-400 text-[10px]">Chưa gán dự án</span>
                        )}
                      </div>
                    </td>
                    <td className="p-4 text-[10px] font-bold text-slate-500 dark:text-slate-400 font-mono">
                      {new Date(u.createdAt).toLocaleDateString('vi-VN')}
                    </td>
                    <td className="p-4 text-center">
                      <button 
                        onClick={() => handleStatusToggle(u.id, u.status)}
                        className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-extrabold tracking-wider uppercase border cursor-pointer transition-all ${
                          u.status === 'active' 
                            ? 'bg-emerald-50 text-emerald-600 border-emerald-100/80 hover:bg-emerald-100 dark:bg-emerald-950/20 dark:text-emerald-400 dark:border-emerald-900' 
                            : 'bg-amber-50 text-amber-600 border-amber-100/80 hover:bg-amber-100 dark:bg-amber-950/20 dark:text-amber-400 dark:border-amber-900'
                        }`}
                      >
                        {u.status === 'active' ? 'Hoạt động' : 'Tạm khóa'}
                      </button>
                    </td>
                    <td className="p-4 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <button 
                          onClick={() => {
                            setActiveUser(u);
                            setShowEditModal(true);
                          }}
                          title="Sửa chi tiết tài khoản"
                          className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500 hover:text-slate-950 dark:hover:text-white cursor-pointer"
                        >
                          <Edit3 size={13} />
                        </button>
                        <button 
                          onClick={() => handleResetPassword(u.id, u.name)}
                          title="Tái cấp mật khẩu ngẫu nhiên"
                          className="p-1.5 rounded-lg hover:bg-sky-50 dark:hover:bg-sky-950/30 text-sky-600 hover:text-sky-700 cursor-pointer"
                        >
                          <Key size={13} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* ADD ACCOUNT MODAL */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm">
          <div className="bg-white dark:bg-slate-950 rounded-2xl border border-slate-200 dark:border-slate-850 shadow-2xl w-full max-w-md overflow-hidden">
            <div className="p-5 border-b border-slate-100 dark:border-slate-850 flex items-center justify-between">
              <h3 className="text-sm font-black text-slate-900 dark:text-white uppercase tracking-wider">ĐĂNG KÝ THÀNH VIÊN MỚI</h3>
              <button onClick={() => setShowAddModal(false)} className="text-slate-400 hover:text-slate-800 dark:hover:text-white cursor-pointer">
                <X size={15} />
              </button>
            </div>
            <form onSubmit={handleCreateUser} className="p-5 space-y-4">
              <div>
                <label className="block text-[10px] font-black text-slate-400 uppercase tracking-wider mb-1.5">Họ và tên</label>
                <input 
                  type="text"
                  required
                  placeholder="Nhập tên người sử dụng..."
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="w-full text-xs p-2.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg text-slate-900 dark:text-white text-xs focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-[10px] font-black text-slate-400 uppercase tracking-wider mb-1.5">Hộp thư điện tử (Email)</label>
                <input 
                  type="email"
                  required
                  placeholder="name@company.com"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  className="w-full text-xs p-2.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg text-slate-900 dark:text-white text-xs focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-[10px] font-black text-slate-400 uppercase tracking-wider mb-1.5">Mật khẩu ban đầu</label>
                <input 
                  type="password"
                  required
                  placeholder="Tối thiểu 6 ký tự..."
                  value={formData.password}
                  onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                  className="w-full text-xs p-2.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg text-slate-900 dark:text-white text-xs focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-[10px] font-black text-slate-400 uppercase tracking-wider mb-1.5">Nhóm Vai Trò Hệ Thống</label>
                <select 
                  value={formData.role}
                  onChange={(e) => setFormData({ ...formData, role: e.target.value })}
                  className="w-full text-xs p-2.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg text-slate-700 dark:text-slate-300 text-xs focus:outline-none"
                >
                  <option value="viewer">Viewer (Xem báo cáo tham dự)</option>
                  <option value="analyst">Analyst (Phân tích viên thẩm định tài sản)</option>
                  <option value="project_manager">Project Manager (Quản lý dự án)</option>
                  <option value="hr">HR (Công tác Nhân sự nội bộ)</option>
                  <option value="admin">Admin (Kiểm soát quản trị toàn quyền)</option>
                </select>
              </div>

              <div>
                <label className="block text-[10px] font-black text-slate-400 uppercase tracking-wider mb-1.5">Trạng thái khởi tạo</label>
                <select 
                  value={formData.status}
                  onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                  className="w-full text-xs p-2.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg text-slate-700 dark:text-slate-300 text-xs focus:outline-none"
                >
                  <option value="active">Cho phép hoạt động ngay (Active)</option>
                  <option value="suspended">Tạo ở chế độ tạm dừng (Suspended)</option>
                </select>
              </div>

              <div className="flex items-center justify-end gap-2.5 pt-4">
                <button 
                  type="button" 
                  onClick={() => setShowAddModal(false)}
                  className="px-4 py-2 border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 text-xs font-bold rounded-lg cursor-pointer"
                >
                  Hủy bỏ
                </button>
                <button 
                  type="submit"
                  className="px-4 py-2 bg-[#0097A7] text-white text-xs font-bold rounded-lg hover:bg-[#00838F] cursor-pointer"
                >
                  Ghi lại dữ liệu
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* EDIT ACCOUNT MODAL */}
      {showEditModal && activeUser && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm">
          <div className="bg-white dark:bg-slate-950 rounded-2xl border border-slate-200 dark:border-slate-850 shadow-2xl w-full max-w-md overflow-hidden">
            <div className="p-5 border-b border-slate-100 dark:border-slate-850 flex items-center justify-between">
              <h3 className="text-sm font-black text-slate-900 dark:text-white uppercase tracking-wider">CẬP NHẬT TÀI KHOẢN</h3>
              <button onClick={() => setShowEditModal(false)} className="text-slate-400 hover:text-slate-800 dark:hover:text-white cursor-pointer">
                <X size={15} />
              </button>
            </div>
            <form onSubmit={handleEditUserSubmit} className="p-5 space-y-4">
              <div>
                <label className="block text-[10px] font-black text-slate-400 uppercase tracking-wider mb-1.5">Họ và tên</label>
                <input 
                  type="text"
                  required
                  value={activeUser.name}
                  onChange={(e) => setActiveUser({ ...activeUser, name: e.target.value })}
                  className="w-full text-xs p-2.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg text-slate-900 dark:text-white text-xs focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-[10px] font-black text-slate-400 uppercase tracking-wider mb-1.5">Địa chỉ Email</label>
                <input 
                  type="email"
                  required
                  value={activeUser.email}
                  disabled
                  className="w-full text-xs p-2.5 bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg text-slate-500 text-xs focus:outline-none cursor-not-allowed"
                />
              </div>

              <div>
                <label className="block text-[10px] font-black text-slate-400 uppercase tracking-wider mb-1.5">Vai Trò</label>
                <select 
                  value={activeUser.role}
                  onChange={(e) => setActiveUser({ ...activeUser, role: e.target.value })}
                  className="w-full text-xs p-2.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg text-slate-700 dark:text-slate-300 text-xs focus:outline-none"
                >
                  <option value="viewer">viewer</option>
                  <option value="analyst">analyst</option>
                  <option value="project_manager">project_manager</option>
                  <option value="hr">hr</option>
                  <option value="admin">admin</option>
                </select>
              </div>

              <div>
                <label className="block text-[10px] font-black text-slate-400 uppercase tracking-wider mb-1.5">Trạng thái hoạt động</label>
                <select 
                  value={activeUser.status}
                  onChange={(e) => setActiveUser({ ...activeUser, status: e.target.value as any })}
                  className="w-full text-xs p-2.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg text-slate-700 dark:text-slate-300 text-xs focus:outline-none"
                >
                  <option value="active">Active (Hoạt động bình thường)</option>
                  <option value="suspended">Suspended (Ngăn chặn đăng nhập)</option>
                </select>
              </div>

              <div className="flex items-center justify-end gap-2.5 pt-4">
                <button 
                  type="button" 
                  onClick={() => setShowEditModal(false)}
                  className="px-4 py-2 border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 text-xs font-bold rounded-lg cursor-pointer"
                >
                  Hủy bỏ
                </button>
                <button 
                  type="submit"
                  className="px-4 py-2 bg-[#0097A7] text-white text-xs font-bold rounded-lg hover:bg-[#00838F] cursor-pointer"
                >
                  Cập nhật ngay
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
