import React, { useState, useMemo, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { StickyBar } from '../../components/StickyBar';
import { StaffMember } from '../../mock/staffData';
import { 
  Search, 
  ChevronRight, 
  MapPin, 
  DollarSign, 
  ShieldAlert, 
  UserPlus, 
  Mail, 
  Phone,
  Briefcase,
  Star,
  Trash2,
  Edit,
  Coins
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { StaffForm } from './StaffForm';
import { ProjectAssignmentModal } from './ProjectAssignmentModal';
import { PlusCircle } from 'lucide-react';
import api from '../../services/api';

interface StaffListProps {
  staffList: StaffMember[];
  onReload?: () => void;
}

export const StaffList: React.FC<StaffListProps> = ({ staffList, onReload }) => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [searchTerm, setSearchTerm] = useState('');
  const [roleFilter, setRoleFilter] = useState('all');
  const [deptFilter, setDeptFilter] = useState('all');

  // Custom Form Modal states
  const [showFormModal, setShowFormModal] = useState(false);
  const [editingStaff, setEditingStaff] = useState<StaffMember | null>(null);
  const [assigningStaff, setAssigningStaff] = useState<StaffMember | null>(null);

  // High-level commission metrics from Engine
  const [totalPayable, setTotalPayable] = useState<number>(145000000);
  const [loadingPayable, setLoadingPayable] = useState(false);

  useEffect(() => {
    const fetchPayableCommissions = async () => {
      setLoadingPayable(true);
      try {
        const res = await api.get('/commissions/calculations');
        if (Array.isArray(res.data)) {
          // Payable items are 'pending' or 'approved'
          const payable = res.data
            .filter((c: any) => c.status === 'pending' || c.status === 'approved')
            .reduce((sum: number, c: any) => sum + Number(c.calculated_amount), 0);
          setTotalPayable(payable);
        }
      } catch (err) {
        console.error('Error fetching payable commissions:', err);
      } finally {
        setLoadingPayable(false);
      }
    };
    fetchPayableCommissions();
  }, [staffList]);

  // List of departments for filtering
  const departments = useMemo(() => {
    const depts = new Set<string>();
    staffList.forEach(member => {
      if (member.department) depts.add(member.department);
    });
    return Array.from(depts);
  }, [staffList]);

  // Filter & Search Staff
  const filteredStaff = useMemo(() => {
    return staffList.filter(member => {
      const matchesSearch = 
        member.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        member.role.toLowerCase().includes(searchTerm.toLowerCase()) ||
        member.email.toLowerCase().includes(searchTerm.toLowerCase());
        
      const matchesRole = roleFilter === 'all' || member.roleType === roleFilter;
      const matchesDept = deptFilter === 'all' || member.department === deptFilter;
      
      return matchesSearch && matchesRole && matchesDept;
    });
  }, [staffList, searchTerm, roleFilter, deptFilter]);

  // Aggregate stats
  const totalStaff = staffList.length;
  const totalCommissions = staffList.reduce((sum, s) => sum + (s.cumulativeCommissions || 0), 0);

  const fields: any[] = [
    { key: 'name', label: 'Họ và Tên', type: 'text', required: true, placeholder: 'VD: Trần Đức Anh' },
    { key: 'email', label: 'Email Liên Hệ Bảo Mật', type: 'text', required: true, placeholder: 'VD: ducanh.tran@assethub.vn' },
    { key: 'phone', label: 'Số Điện Thoại', type: 'text', required: true, placeholder: 'VD: 0912345678' },
    { key: 'role', label: 'Vị trí nhiệm vụ cụ thể', type: 'text', required: true, placeholder: 'VD: Chuyên Viên Quản Lý Danh Mục' },
    { key: 'department', label: 'Phòng Ban', type: 'text', required: true, placeholder: 'VD: Ban Đầu Tư Bất Động Sản' },
    { 
      key: 'roleType', 
      label: 'Phân Hạng Chức Giao', 
      type: 'select', 
      required: true,
      options: [
        { value: 'specialist', label: 'Chuyên Viên (Specialist)' },
        { value: 'manager', label: 'Quản Lý (Manager)' },
        { value: 'collaborator', label: 'Cộng Tác Viên (Collaborator)' }
      ]
    },
    { key: 'revenueTarget', label: 'Mục Tiêu Doanh Thu định kỳ', type: 'text', required: true, placeholder: 'VD: 100 tỷ VND' },
    { key: 'revenueCurrent', label: 'Doanh Thu Hiện Tại Đạt Được', type: 'text', required: true, placeholder: 'VD: 68 tỷ VND' }
  ];

  // Save changes
  const handleFormSubmit = async (formData: any) => {
    if (!user) return;
    try {
      if (editingStaff) {
        await api.put(`/staff/${editingStaff.id}`, {
          ...formData,
          requesterId: user.id
        });
      } else {
        await api.post(`/staff`, {
          ...formData,
          requesterId: user.id
        });
      }
      setShowFormModal(false);
      setEditingStaff(null);
      if (onReload) onReload();
    } catch (err) {
      console.error("Failed persisting staff records with backend", err);
    }
  };

  const handleDeleteStaff = async (id: string, name: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (!user) return;
    if (!window.confirm(`Bạn có chắc chắn muốn xóa nhân sự ${name}? Cột mốc kiểm toán sẽ lưu lại.`)) return;
    try {
      await api.delete(`/staff/${id}?requesterId=${user.id}`);
      if (onReload) onReload();
    } catch (err) {
      console.error("Failed soft-deleting staff", err);
    }
  };

  return (
    <div className="space-y-6 animate-fadeIn transition-colors duration-250">
      {/* Dynamic Header & Filter controls via StickyBar */}
      <StickyBar
        title="Danh sách Nhân sự & Hoa hồng"
        subtitle="Quản lý hiệu suất đội ngũ cộng tác viên và theo dõi dòng tiền hoa hồng dự kiến."
        badgeLabel={`${totalStaff} thành viên`}
        badgeColor="blue"
        actionsSlot={
          <button
            onClick={() => {
              setEditingStaff(null);
              setShowFormModal(true);
            }}
            className="flex items-center gap-2 px-4 py-2.5 bg-[#0097A7] text-white hover:bg-[#00838F] active:scale-[0.98] text-xs font-bold rounded-xl transition-all uppercase tracking-wide shadow-md shadow-[#0097A7]/25 cursor-pointer"
          >
            <UserPlus size={15} />
            <span>Thêm nhân sự mới</span>
          </button>
        }
        filtersSlot={
          <div className="flex flex-wrap items-center gap-2">
            {/* Filter by Role Type */}
            <select
              value={roleFilter}
              onChange={(e) => setRoleFilter(e.target.value)}
              className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-800 dark:text-slate-200 text-xs px-3 py-2 rounded-lg font-bold outline-none uppercase tracking-wider cursor-pointer focus:border-[#0097A7]"
            >
              <option value="all">Tất cả chức vụ</option>
              <option value="specialist">Chuyên viên</option>
              <option value="manager">Quản lý</option>
              <option value="collaborator">Cộng tác viên</option>
            </select>

            {/* Filter by Department */}
            <select
              value={deptFilter}
              onChange={(e) => setDeptFilter(e.target.value)}
              className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-800 dark:text-slate-200 text-xs px-3 py-2 rounded-lg font-bold outline-none uppercase tracking-wider cursor-pointer focus:border-[#0097A7]"
            >
              <option value="all">Tất cả phòng ban</option>
              {departments.map(dept => (
                <option key={dept} value={dept}>{dept}</option>
              ))}
            </select>
          </div>
        }
        searchSlot={
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 dark:text-slate-500" size={15} />
            <input
              type="text"
              placeholder="Tìm kiếm nhân sự, dự án, email..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full bg-slate-100 dark:bg-slate-900 border border-transparent dark:border-slate-800 rounded-xl pl-9 pr-4 py-2 text-slate-900 dark:text-slate-100 text-xs focus:bg-white dark:focus:bg-slate-950 focus:border-[#0097A7] outline-none transition-all placeholder:text-slate-400 dark:placeholder:text-slate-500 font-medium"
            />
          </div>
        }
      />

      {/* Dynamic Popups */}
      {showFormModal && (
        <StaffForm
          initialData={editingStaff}
          onSuccess={() => {
            if (onReload) onReload();
          }}
          onClose={() => {
            setShowFormModal(false);
            setEditingStaff(null);
          }}
        />
      )}

      {assigningStaff && (
        <ProjectAssignmentModal
          staffId={assigningStaff.id}
          staffName={assigningStaff.name}
          onClose={() => setAssigningStaff(null)}
          onSuccess={() => {
            if (onReload) onReload();
          }}
        />
      )}

      {/* High Level Metrics Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <div id="metric-total-staff" className="p-6 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800/80 rounded-2xl flex items-center justify-between shadow-sm">
          <div className="space-y-1 text-left">
            <span className="text-slate-400 dark:text-slate-500 text-[10px] font-bold tracking-widest uppercase">Tổng số nhân sự</span>
            <div className="text-2xl font-black text-slate-900 dark:text-white flex items-baseline gap-1.5 font-mono">
              <span>{totalStaff}</span>
              <span className="text-xs font-semibold text-emerald-500">+12.4%</span>
            </div>
            <p className="text-[10px] text-slate-500 dark:text-slate-400 font-medium font-mono">Quản lý trực tiếp & CTV liên kết</p>
          </div>
          <div className="w-12 h-12 rounded-xl bg-blue-500/10 flex items-center justify-center text-blue-500 border border-blue-500/15">
            <Briefcase size={20} />
          </div>
        </div>

        <div id="metric-total-commission" className="p-6 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800/80 rounded-2xl flex items-center justify-between shadow-sm">
          <div className="space-y-1 text-left">
            <span className="text-slate-400 dark:text-slate-500 text-[10px] font-bold tracking-widest uppercase">Hoa hồng lũy kế</span>
            <div className="text-2xl font-black text-slate-900 dark:text-white font-mono flex items-baseline gap-1">
              <span>{(totalCommissions / 1000000).toFixed(1)}M</span>
              <span className="text-xs font-bold text-slate-500">VND</span>
            </div>
            <p className="text-[10px] text-slate-500 dark:text-slate-400 font-medium font-mono">Tổng giá trị đã duyệt chi trả</p>
          </div>
          <div className="w-12 h-12 rounded-xl bg-emerald-500/10 flex items-center justify-center text-emerald-500 border border-emerald-500/15">
            <DollarSign size={20} />
          </div>
        </div>

        <div id="metric-payable-commission" className="p-6 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800/80 rounded-2xl flex items-center justify-between shadow-sm">
          <div className="space-y-1 text-left">
            <span className="text-slate-400 dark:text-slate-500 text-[10px] font-bold tracking-widest uppercase">Tổng hoa hồng cần chi trả</span>
            <div className="text-2xl font-black text-amber-500 dark:text-amber-400 font-mono flex items-baseline gap-1">
              <span>{loadingPayable ? '...' : (totalPayable / 1000000).toFixed(1)}M</span>
              <span className="text-xs font-bold text-slate-500">VND</span>
            </div>
            <p className="text-[10px] text-slate-500 dark:text-slate-400 font-medium font-mono">Đang chờ giải ngân quyết toán</p>
          </div>
          <div className="w-12 h-12 rounded-xl bg-amber-500/10 flex items-center justify-center text-amber-500 border border-amber-500/15">
            <Coins size={20} />
          </div>
        </div>

        <div id="metric-payout-ratio" className="p-6 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800/80 rounded-2xl flex items-center justify-between shadow-sm">
          <div className="space-y-1 text-left">
            <span className="text-slate-400 dark:text-slate-500 text-[10px] font-bold tracking-widest uppercase">Chỉ số rủi ro nhân sự</span>
            <div className="text-2xl font-black text-emerald-500 dark:text-emerald-400 font-mono uppercase">An toàn</div>
            <p className="text-[10px] text-slate-500 dark:text-slate-400 font-medium font-mono">98.2% Tuân thủ bảo mật hệ tộc</p>
          </div>
          <div className="w-12 h-12 rounded-xl bg-emerald-500/10 flex items-center justify-center text-emerald-500 border border-emerald-500/15">
            <ShieldAlert size={20} />
          </div>
        </div>
      </div>

      {/* Main Grid: Staff Directory Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-2 gap-6">
        {filteredStaff.length > 0 ? (
          filteredStaff.map((member) => (
            <div
              key={member.id}
              className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-850/60 rounded-3xl p-6 shadow-sm hover:shadow-md dark:hover:border-slate-800 hover:border-slate-300 hover:scale-[1.01] transition-all duration-300 flex flex-col justify-between"
            >
              {/* Header section with Name + Role Badge */}
              <div className="flex items-start justify-between gap-4">
                <div className="flex items-center gap-4">
                  {/* Stylized Avatar Placeholder */}
                  <div className="w-14 h-14 rounded-2xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700/80 overflow-hidden flex items-center justify-center shrink-0">
                    <svg viewBox="0 0 100 100" className="w-full h-full text-slate-400 dark:text-slate-500">
                      <rect width="100" height="100" fill="#0f172a" />
                      <circle cx="50" cy="40" r="22" fill="#1e293b" />
                      <path d="M15 90 C 20 62, 80 62, 85 90 Z" fill="#334155" />
                    </svg>
                  </div>

                  <div className="text-left">
                    <h3 className="text-base font-extrabold text-slate-900 dark:text-white tracking-tight flex items-center gap-2">
                      {member.name}
                      {member.rating && (
                        <div className="flex items-center gap-0.5 text-amber-500">
                          {Array.from({ length: member.rating }).map((_, i) => (
                            <Star key={i} size={11} fill="currentColor" />
                          ))}
                        </div>
                      )}
                    </h3>
                    <p className="text-[#0097A7] dark:text-teal-400 text-xs font-bold tracking-wide uppercase mt-0.5">
                      {member.role}
                    </p>
                    <p className="text-slate-400 dark:text-slate-500 text-[10px] font-semibold mt-0.5">
                      {member.department}
                    </p>
                  </div>
                </div>

                {/* Role Specific Badges */}
                <span className={`text-[9px] font-black tracking-wider uppercase px-2.5 py-1 rounded-lg ${
                  member.roleType === 'manager' 
                    ? 'text-purple-500 bg-purple-500/10' 
                    : member.roleType === 'specialist'
                    ? 'text-teal-500 bg-teal-500/10'
                    : 'text-amber-500 bg-amber-500/10'
                }`}>
                  {member.roleType === 'manager' ? 'Quản Lý' : member.roleType === 'specialist' ? 'Chuyên Viên' : 'Cộng Tác Viên'}
                </span>
              </div>

              {/* Progress and Targets Metrics Block */}
              <div className="mt-5 space-y-3 bg-slate-50 dark:bg-slate-950/40 p-4 rounded-2xl border border-slate-100 dark:border-slate-900/40">
                <div className="flex items-center justify-between text-xs font-bold">
                  <span className="text-slate-400 dark:text-slate-500 uppercase tracking-wider text-[10px]">Tiến độ doanh thu</span>
                  <span className="text-slate-900 dark:text-slate-200 font-mono">{member.revenueProgress || 65}%</span>
                </div>
                {/* Visual Progress Bar */}
                <div className="w-full bg-slate-200 dark:bg-slate-800 h-2 rounded-full overflow-hidden">
                  <div 
                    className="bg-gradient-to-r from-teal-500 to-[#0097A7] h-full rounded-full transition-all duration-500"
                    style={{ width: `${member.revenueProgress || 65}%` }}
                  />
                </div>
                <div className="flex justify-between text-[11px] font-semibold">
                  <div className="flex items-center gap-1">
                    <span className="text-slate-400">Hiện tại:</span>
                    <strong className="text-slate-800 dark:text-slate-200 font-mono">{member.revenueCurrent}</strong>
                  </div>
                  <div className="flex items-center gap-1">
                    <span className="text-slate-400">Mục tiêu:</span>
                    <strong className="text-slate-400 font-mono">{member.revenueTarget}</strong>
                  </div>
                </div>
              </div>

              {/* Contact Information & Detail redirect */}
              <div className="mt-5 pt-4 border-t border-slate-100 dark:border-slate-900 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
                <div className="space-y-1 text-slate-500 dark:text-slate-400 font-medium text-left">
                  <div className="flex items-center gap-2">
                    <Mail size={13} className="text-slate-400" />
                    <span className="hover:text-[#0097A7] transition-all cursor-pointer">{member.email}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Phone size={13} className="text-slate-400" />
                    <span>{member.phone}</span>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  {/* Project Assignment Button */}
                  <button
                    onClick={() => setAssigningStaff(member)}
                    title="Phân công dự án"
                    className="flex items-center justify-center p-2 rounded-xl bg-slate-100 dark:bg-slate-850 hover:bg-[#0097A7]/10 text-slate-500 hover:text-[#0097A7] transition-colors cursor-pointer"
                  >
                    <PlusCircle size={14} />
                  </button>

                  {/* Edit Button */}
                  <button
                    onClick={() => {
                      setEditingStaff(member);
                      setShowFormModal(true);
                    }}
                    title="Chỉnh sửa thông tin nhân sự"
                    className="flex items-center justify-center p-2 rounded-xl bg-slate-100 dark:bg-slate-850 hover:bg-amber-500/10 text-slate-500 hover:text-amber-500 transition-colors cursor-pointer"
                  >
                    <Edit size={14} />
                  </button>

                  {/* Delete Button */}
                  <button
                    onClick={(e) => handleDeleteStaff(member.id, member.name, e)}
                    title="Xóa nhân sự (Soft Delete)"
                    className="flex items-center justify-center p-2 rounded-xl bg-slate-100 dark:bg-slate-850 hover:bg-rose-500/10 text-slate-500 hover:text-rose-500 transition-colors cursor-pointer"
                  >
                    <Trash2 size={14} />
                  </button>

                  <button
                    onClick={() => navigate(`/staff/detail/${member.id}`)}
                    className="flex items-center justify-center gap-1.5 px-3 py-2 bg-slate-100 dark:bg-slate-850 hover:bg-[#0097A7] hover:text-white dark:hover:bg-[#0097A7] text-slate-700 dark:text-slate-300 transition-all font-bold tracking-wide text-xs rounded-xl cursor-pointer group"
                  >
                    <span>Xem hồ sơ</span>
                    <ChevronRight size={13} className="group-hover:translate-x-0.5 transition-transform" />
                  </button>
                </div>
              </div>
            </div>
          ))
        ) : (
          <div className="col-span-full py-20 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-center rounded-3xl">
            <p className="text-slate-500 dark:text-slate-400 text-sm">Không tìm thấy nhân viên nào khớp với điều kiện lọc.</p>
          </div>
        )}
      </div>
    </div>
  );
};
