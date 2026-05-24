import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { StickyBar } from '../../components/StickyBar';
import { StaffMember } from '../../mock/staffData';
import { 
  ArrowLeft, 
  UserSquare2, 
  Mail, 
  Phone, 
  Calendar, 
  Zap, 
  ShieldCheck, 
  Check, 
  Percent, 
  DollarSign,
  AlertCircle
} from 'lucide-react';

interface StaffAddProps {
  onAddStaff: (newStaff: StaffMember) => void;
}

export const StaffAdd: React.FC<StaffAddProps> = ({ onAddStaff }) => {
  const navigate = useNavigate();

  // Basic Form States
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [joinDate, setJoinDate] = useState(() => new Date().toISOString().split('T')[0]);
  const [department, setDepartment] = useState('Private Equity & Real Estate');
  const [roleTitle, setRoleTitle] = useState('Analyst');
  
  // Custom interactive selectors representing Image 8
  const [roleType, setRoleType] = useState<'manager' | 'specialist' | 'collaborator'>('specialist');
  const [allowRealEstate, setAllowRealEstate] = useState(true);
  const [allowGovBonds, setAllowGovBonds] = useState(false);
  const [commissionRate, setCommissionRate] = useState('12.5');
  const [monthlyBonus, setMonthlyBonus] = useState('2000000');

  // Basic validation
  const [errors, setErrors] = useState<{ [key: string]: string }>({});
  const [successMsg, setSuccessMsg] = useState('');

  const validateForm = () => {
    const newErrors: { [key: string]: string } = {};
    if (!name.trim()) newErrors.name = 'Họ và tên bắt buộc phải nhập.';
    if (!email.trim()) {
      newErrors.email = 'Địa chỉ email bắt buộc phải nhập.';
    } else if (!/\S+@\S+\.\S+/.test(email)) {
      newErrors.email = 'Vui lòng điền đúng địa chỉ email hợp lệ.';
    }
    if (!phone.trim()) newErrors.phone = 'Số điện thoại bắt buộc phải nhập.';
    if (!commissionRate || isNaN(Number(commissionRate))) newErrors.commissionRate = 'Phần trăm hoa hồng phải là một số hợp lệ.';
    if (!monthlyBonus || isNaN(Number(monthlyBonus))) newErrors.monthlyBonus = 'Mức thưởng KPI phải là một số hợp lệ.';
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateForm()) return;

    // Create realistic new Staff Member entity
    const generatedId = `ASSET-M${Math.floor(100 + Math.random() * 900)}`;
    const newStaff: StaffMember = {
      id: generatedId,
      name,
      role: roleType === 'manager' ? 'Quản lý Dự án' : roleType === 'specialist' ? `Chuyên viên ${roleTitle}` : 'Cộng tác viên độc lập',
      roleType,
      department,
      email,
      phone,
      joinDate,
      cumulativeCommissions: 0,
      revenueProgress: 0,
      revenueTarget: '10B đ',
      revenueCurrent: '0 đ',
      rating: 5,
      aumManaged: '$0.0M',
      successRate: '100%',
      assetsManaged: allowRealEstate ? [
        { id: 'ED-99', name: 'Bất động sản Nội đô', type: 'Phân hạng cao cấp', status: 'KHỞI TẠO', progress: 0, value: 'Chưa tính' }
      ] : [],
      commissionStructure: {
        maintenanceFee: '1.0%',
        performanceBonus: `${commissionRate}%`,
        kpiOverTarget: '4.0%',
        riskAppetite: roleType === 'manager' ? 'Cân bằng' : 'Thận trọng',
        riskScore: roleType === 'manager' ? 50 : 30
      },
      logs: [
        { date: joinDate, assetName: 'Hệ thống nhân sự', activity: 'Khởi tạo hồ sơ tư vấn mới trên AssetHub', status: 'Hoàn tất', netProfit: '0 đ' }
      ]
    };

    console.log('Xác nhận lưu trữ hồ sơ nhân sự mới:', newStaff);
    onAddStaff(newStaff);
    
    setSuccessMsg(`Hồ sơ nhân sự mang ID ${generatedId} đã được khởi tạo thành công trên hệ thống.`);
    setTimeout(() => {
      navigate('/staff/list');
    }, 2000);
  };

  return (
    <div className="space-y-6 animate-fadeIn transition-colors duration-250">
      
      {/* Sticky layout Header using StickyBar */}
      <StickyBar
        title={
          <div className="flex items-center gap-3">
            <button
              onClick={() => navigate('/staff/list')}
              className="p-2 hover:bg-slate-100 dark:hover:bg-slate-900 text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white rounded-xl transition-all cursor-pointer"
            >
              <ArrowLeft size={16} />
            </button>
            <div className="flex flex-col text-left">
              <span className="text-[10px] uppercase tracking-widest text-[#0097A7] dark:text-teal-400 font-bold font-mono">Quản lý Staff</span>
              <h1 className="text-xl md:text-2xl font-black text-slate-900 dark:text-white tracking-tight">
                THÊM THÀNH VIÊN MỚI
              </h1>
            </div>
          </div>
        }
        subtitle="Khởi tạo hồ sơ chuyên viên hoặc cộng tác viên mới. Thiết lập quyền truy cập và cấu hình hoa hồng mặc định trong một bước duy nhất."
      />

      {successMsg && (
        <div className="p-4 bg-emerald-500/10 border border-emerald-500/35 text-emerald-500 text-xs font-bold rounded-xl flex items-center gap-2.5">
          <Check size={16} className="text-emerald-500 shrink-0" />
          <span>{successMsg}</span>
        </div>
      )}

      {Object.keys(errors).length > 0 && (
        <div className="p-4 bg-rose-500/10 border border-rose-500/35 text-rose-500 text-xs font-semibold rounded-xl flex items-center gap-2.5">
          <AlertCircle size={16} className="text-rose-500 shrink-0" />
          <span>Vui lòng hoàn thiện hoặc sửa chữa các trường thông tin lỗi được ghi nhận bên dưới.</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Section 1: Basic personal file information */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800/80 rounded-3xl p-6 shadow-sm">
          <div className="flex flex-col md:flex-row md:items-start gap-4 mb-6 pb-4 border-b border-slate-100 dark:border-slate-800">
            <div className="w-10 h-10 rounded-xl bg-[#0097A7]/10 flex items-center justify-center text-[#0097A7] shrink-0 border border-[#0097A7]/15">
              <UserSquare2 size={20} />
            </div>
            <div>
              <h3 className="text-sm font-extrabold text-slate-950 dark:text-white tracking-widest uppercase">
                1. Thông tin cơ bản
              </h3>
              <p className="text-slate-400 text-xs mt-0.5 font-semibold">
                Dữ liệu định danh chính thức của nhân sự trong hệ thống AssetHub.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-1.5 text-left">
              <label className="text-[10px] font-black tracking-widest text-slate-400 dark:text-slate-500 uppercase block">Họ và Tên *</label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Nhập họ và tên chuyên viên"
                className={`w-full bg-slate-50 dark:bg-slate-950 border ${
                  errors.name ? 'border-rose-500' : 'border-slate-200 dark:border-slate-800'
                } rounded-xl px-4 py-3 text-slate-900 dark:text-slate-101 text-xs outline-none focus:border-[#0097A7] focus:bg-white dark:focus:bg-slate-900 transition-all font-bold tracking-wide`}
              />
              {errors.name && <p className="text-rose-500 text-[10px] font-bold">{errors.name}</p>}
            </div>

            <div className="space-y-1.5 text-left">
              <label className="text-[10px] font-black tracking-widest text-slate-400 dark:text-slate-500 uppercase block">Địa chỉ Email *</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="email@aesthetiq.vn"
                className={`w-full bg-slate-50 dark:bg-slate-950 border ${
                  errors.email ? 'border-rose-500' : 'border-slate-200 dark:border-slate-800'
                } rounded-xl px-4 py-3 text-slate-900 dark:text-slate-101 text-xs outline-none focus:border-[#0097A7] focus:bg-white dark:focus:bg-slate-900 transition-all font-bold tracking-wide`}
              />
              {errors.email && <p className="text-rose-500 text-[10px] font-bold">{errors.email}</p>}
            </div>

            <div className="space-y-1.5 text-left">
              <label className="text-[10px] font-black tracking-widest text-slate-400 dark:text-slate-500 uppercase block">Số điện thoại *</label>
              <input
                type="text"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+84 000 000 000"
                className={`w-full bg-slate-50 dark:bg-slate-950 border ${
                  errors.phone ? 'border-rose-500' : 'border-slate-200 dark:border-slate-800'
                } rounded-xl px-4 py-3 text-slate-900 dark:text-slate-101 text-xs outline-none focus:border-[#0097A7] focus:bg-white dark:focus:bg-slate-900 transition-all font-bold tracking-wide`}
              />
              {errors.phone && <p className="text-rose-500 text-[10px] font-bold">{errors.phone}</p>}
            </div>

            <div className="space-y-1.5 text-left">
              <label className="text-[10px] font-black tracking-widest text-slate-400 dark:text-slate-500 uppercase block">Ngày gia nhập *</label>
              <input
                type="date"
                value={joinDate}
                onChange={(e) => setJoinDate(e.target.value)}
                className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl px-4 py-3 text-slate-900 dark:text-slate-101 text-xs outline-none focus:border-[#0097A7] focus:bg-white dark:focus:bg-slate-900 transition-all font-bold tracking-wide"
              />
            </div>
          </div>
        </div>

        {/* Section 2: Vị trí công tác (Ảnh 8 design) */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800/80 rounded-3xl p-6 shadow-sm">
          <div className="flex flex-col md:flex-row md:items-start gap-4 mb-6 pb-4 border-b border-slate-100 dark:border-slate-800">
            <div className="w-10 h-10 rounded-xl bg-[#0097A7]/10 flex items-center justify-center text-[#0097A7] shrink-0 border border-[#0097A7]/15">
              <ShieldCheck size={20} />
            </div>
            <div>
              <h3 className="text-sm font-extrabold text-slate-950 dark:text-white tracking-widest uppercase">
                2. Vị trí công tác
              </h3>
              <p className="text-slate-400 text-xs mt-0.5 font-semibold">
                Xác định cấp bậc, định danh mô hình làm việc và phạm vi trách nhiệm quản trị tài sản.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Card 1: Quản lý */}
            <div
              onClick={() => {
                setRoleType('manager');
                setRoleTitle('Project Lead');
              }}
              className={`p-5 rounded-2xl border-2 transition-all cursor-pointer text-left flex flex-col justify-between min-h-[140px] ${
                roleType === 'manager'
                  ? 'border-[#0097A7] bg-[#0097A7]/5'
                  : 'border-slate-150 dark:border-slate-850 bg-slate-50/50 dark:bg-slate-950/35 hover:border-slate-300 dark:hover:border-slate-800'
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="p-2 bg-[#0097A7]/10 text-[#0097A7] rounded-xl">
                  <UserSquare2 size={16} />
                </span>
                {roleType === 'manager' && (
                  <span className="w-5 h-5 rounded-full bg-[#0097A7] flex items-center justify-center text-white text-[10px]">
                    ✓
                  </span>
                )}
              </div>
              <div className="mt-4">
                <h4 className="text-xs font-black text-slate-900 dark:text-white uppercase tracking-wider">Quản lý</h4>
                <p className="text-[10px] text-slate-400 mt-1 font-semibold leading-relaxed">
                  Toàn quyền điều phối nhóm quản lý tài sản, ký phê duyệt chi hoa hồng, định lượng dòng tiền và xử lý VIP.
                </p>
              </div>
            </div>

            {/* Card 2: Chuyên viên */}
            <div
              onClick={() => {
                setRoleType('specialist');
                setRoleTitle('Senior Advisor');
              }}
              className={`p-5 rounded-2xl border-2 transition-all cursor-pointer text-left flex flex-col justify-between min-h-[140px] ${
                roleType === 'specialist'
                  ? 'border-[#0097A7] bg-[#0097A7]/5'
                  : 'border-slate-150 dark:border-slate-850 bg-slate-50/50 dark:bg-slate-950/35 hover:border-slate-300 dark:hover:border-slate-800'
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="p-2 bg-blue-500/10 text-blue-500 rounded-xl">
                  <Check size={16} />
                </span>
                {roleType === 'specialist' && (
                  <span className="w-5 h-5 rounded-full bg-[#0097A7] flex items-center justify-center text-white text-[10px]">
                    ✓
                  </span>
                )}
              </div>
              <div className="mt-4">
                <h4 className="text-xs font-black text-slate-900 dark:text-white uppercase tracking-wider">Chuyên viên</h4>
                <p className="text-[10px] text-slate-400 mt-1 font-semibold leading-relaxed">
                  Nhân sự quản lý trực tiếp, phân bổ quỹ, thực hiện khảo sát dòng tiền & tư vấn kế hoạch danh mục.
                </p>
              </div>
            </div>

            {/* Card 3: Cộng tác viên */}
            <div
              onClick={() => {
                setRoleType('collaborator');
                setRoleTitle('Bản độc lập');
              }}
              className={`p-5 rounded-2xl border-2 transition-all cursor-pointer text-left flex flex-col justify-between min-h-[140px] ${
                roleType === 'collaborator'
                  ? 'border-[#0097A7] bg-[#0097A7]/5'
                  : 'border-slate-150 dark:border-slate-850 bg-slate-50/50 dark:bg-slate-950/35 hover:border-slate-300 dark:hover:border-slate-800'
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="p-2 bg-amber-500/10 text-amber-500 rounded-xl">
                  <Zap size={16} />
                </span>
                {roleType === 'collaborator' && (
                  <span className="w-5 h-5 rounded-full bg-[#0097A7] flex items-center justify-center text-white text-[10px]">
                    ✓
                  </span>
                )}
              </div>
              <div className="mt-4">
                <h4 className="text-xs font-black text-slate-900 dark:text-white uppercase tracking-wider">Cộng tác viên</h4>
                <p className="text-[10px] text-slate-400 mt-1 font-semibold leading-relaxed">
                  Nhân sự liên kết độc lập, hưởng cơ chế dòng tiền theo dự án môi giới ký kết trực tiếp.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Section 3: Phân quyền & Tỷ lệ tài chính */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Left panel: Truy cập thực thể */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800/80 rounded-3xl p-6 shadow-sm">
            <h3 className="text-xs font-extrabold text-slate-950 dark:text-white tracking-widest uppercase mb-4 border-b border-slate-100 dark:border-slate-850 pb-2 text-left">
              3. Quyền truy cập Thực Thể / Tài Sản
            </h3>

            <div className="space-y-4 pt-1">
              <div className="flex items-center justify-between p-3.5 bg-slate-50 dark:bg-slate-950 rounded-2xl border border-slate-150 dark:border-slate-850">
                <div className="text-left">
                  <p className="text-xs font-bold text-slate-850 dark:text-white uppercase tracking-wide">Bất động sản Nội đô</p>
                  <p className="text-[10px] text-slate-400 font-semibold">Tòa Diamond & các cụm biệt thự đô thị gia tộc</p>
                </div>
                {/* Switch style check */}
                <label className="relative inline-flex items-center cursor-pointer">
                  <input 
                    type="checkbox" 
                    checked={allowRealEstate} 
                    onChange={(e) => setAllowRealEstate(e.target.checked)} 
                    className="sr-only peer"
                  />
                  <div className="w-9 h-5 bg-slate-200 dark:bg-slate-800 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all dark:border-slate-600 peer-checked:bg-[#0097A7]" />
                </label>
              </div>

              <div className="flex items-center justify-between p-3.5 bg-slate-50 dark:bg-slate-950 rounded-2xl border border-slate-150 dark:border-slate-850">
                <div className="text-left">
                  <p className="text-xs font-bold text-slate-850 dark:text-white uppercase tracking-wide">Trái phiếu Chính phủ / Doanh nghiệp</p>
                  <p className="text-[10px] text-slate-400 font-semibold">Nhóm tài sản nợ cố định tối mật</p>
                </div>
                <label className="relative inline-flex items-center cursor-pointer">
                  <input 
                    type="checkbox" 
                    checked={allowGovBonds} 
                    onChange={(e) => setAllowGovBonds(e.target.checked)} 
                    className="sr-only peer"
                  />
                  <div className="w-9 h-5 bg-slate-200 dark:bg-slate-800 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all dark:border-slate-600 peer-checked:bg-[#0097A7]" />
                </label>
              </div>
            </div>
          </div>

          {/* Right panel: Cấu hình hoa hồng mặc định */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800/80 rounded-3xl p-6 shadow-sm">
            <h3 className="text-xs font-extrabold text-slate-950 dark:text-white tracking-widest uppercase mb-4 border-b border-slate-150 dark:border-slate-850 pb-2 text-left">
              4. Cấu hình hoa hồng cố định
            </h3>

            <div className="space-y-4 pt-1">
              <div className="space-y-1.5 text-left">
                <div className="flex items-center justify-between">
                  <label className="text-[10px] font-black tracking-widest text-slate-400 dark:text-slate-500 uppercase block">Tỷ lệ hoa hồng thương vụ</label>
                  <span className="text-[9px] font-bold text-emerald-500 bg-emerald-500/10 px-1.5 py-0.5 rounded uppercase">Premium Rate enabled</span>
                </div>
                <div className="relative">
                  <input
                    type="text"
                    value={commissionRate}
                    onChange={(e) => setCommissionRate(e.target.value)}
                    placeholder="12.5"
                    className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl pl-4 pr-10 py-3 text-slate-900 dark:text-white text-xs outline-none focus:border-[#0097A7] font-bold"
                  />
                  <div className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 dark:text-slate-500">
                    <Percent size={14} className="text-[#0097A7]" />
                  </div>
                </div>
              </div>

              <div className="space-y-1.5 text-left">
                <label className="text-[10px] font-black tracking-widest text-slate-400 dark:text-slate-500 uppercase block">Thưởng KPI tháng cố định</label>
                <div className="relative">
                  <input
                    type="text"
                    value={monthlyBonus}
                    onChange={(e) => setMonthlyBonus(e.target.value)}
                    placeholder="2,000,000"
                    className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl pl-4 pr-12 py-3 text-slate-900 dark:text-white text-xs outline-none focus:border-[#0097A7] font-bold"
                  />
                  <div className="absolute right-4 top-1/2 -translate-y-1/2 text-[11px] font-bold text-slate-400 dark:text-slate-500">
                    đ
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Action Panel and terms agreement info */}
        <div className="p-5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800/80 rounded-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-xs">
          <p className="text-slate-500 dark:text-slate-400 font-medium text-left">
             Bằng cách lưu hệ thống, email kích hoạt tài khoản định dạng bảo mật cùng liên kết mật khẩu sẽ được tự động gửi ngay lập tức tới hòm thư nhân sự.
          </p>
          <div className="flex items-center gap-3 shrink-0 self-end sm:self-auto">
            <button
              type="button"
              onClick={() => navigate('/staff/list')}
              className="px-5 py-3 bg-slate-200/50 hover:bg-slate-200 dark:bg-slate-850 dark:hover:bg-slate-800 text-slate-705 dark:text-slate-300 font-bold rounded-xl transition-all cursor-pointer uppercase tracking-wide"
            >
              Hủy bỏ
            </button>
            <button
              type="submit"
              className="px-6 py-3 bg-[#0097A7] text-white hover:bg-[#00838F] font-bold rounded-xl transition-all uppercase tracking-wide shadow-md shadow-[#0097A7]/25 cursor-pointer"
            >
              Xác nhận Thêm Nhân sự
            </button>
          </div>
        </div>
      </form>
    </div>
  );
};
