import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { StaffMember, AssetManaged } from '../../mock/staffData';
import { StickyBar } from '../../components/StickyBar';
import { 
  ArrowLeft, 
  Mail, 
  Phone, 
  MapPin, 
  Calendar, 
  DollarSign, 
  Award, 
  CheckCircle2, 
  Clock, 
  FileText, 
  Download,
  Percent,
  TrendingUp,
  Briefcase,
  AlertTriangle
} from 'lucide-react';

interface StaffDetailProps {
  staffList: StaffMember[];
}

export const StaffDetail: React.FC<StaffDetailProps> = ({ staffList }) => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  
  // Find member state
  const member = staffList.find(m => m.id === id);
  const [activeTab, setActiveTab] = useState<'general' | 'assets' | 'logs' | 'docs'>('general');

  if (!member) {
    return (
      <div className="p-12 text-center bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl min-h-[450px] flex flex-col items-center justify-center space-y-4">
        <AlertTriangle className="text-amber-500 w-16 h-16 animate-bounce" />
        <h3 className="text-xl font-bold text-slate-900 dark:text-white uppercase tracking-wide">Không Tìm Thấy Hồ Sơ</h3>
        <p className="text-slate-500 dark:text-slate-400 text-sm max-w-sm">
          Không phát hiện thực thể nhân sự hoặc tệp định danh mang ID "{id}". Vui lòng kiểm tra lại.
        </p>
        <button
          onClick={() => navigate('/staff/list')}
          className="px-5 py-2.5 bg-[#0097A7] text-white hover:bg-[#00838F] font-bold text-xs rounded-xl tracking-wide uppercase transition-all flex items-center gap-2 cursor-pointer"
        >
          <ArrowLeft size={14} />
          <span>Quay lại danh sách</span>
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-fadeIn transition-colors duration-250">
      
      {/* Sticky Top Header using custom StickyBar */}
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
              <span className="text-[10px] uppercase tracking-widest text-[#0097A7] dark:text-teal-400 font-bold font-mono">Thông tin chi tiết</span>
              <h1 className="text-xl md:text-2xl font-black text-slate-900 dark:text-white tracking-tight uppercase">
                Hồ Sơ: {member.name}
              </h1>
            </div>
          </div>
        }
        subtitle={`Mã nhân sự: ${member.id} • Hoạt động từ ${member.joinDate}`}
        badgeLabel={member.roleType.toUpperCase()}
        badgeColor={member.roleType === 'manager' ? 'emerald' : member.roleType === 'specialist' ? 'blue' : 'amber'}
        actionsSlot={
          <div className="flex border border-slate-200 dark:border-slate-800 p-1 bg-slate-100/50 dark:bg-slate-950/50 rounded-xl">
            {(['general', 'assets', 'logs', 'docs'] as const).map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`px-4 py-2 text-xs font-bold rounded-lg uppercase tracking-wider transition-all cursor-pointer ${
                  activeTab === tab
                    ? 'bg-[#0097A7] text-white shadow'
                    : 'text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
                }`}
              >
                {tab === 'general' ? 'Thông tin chung' : tab === 'assets' ? 'Hoa hồng & Dự án' : tab === 'logs' ? 'Khai thác' : 'Tài liệu'}
              </button>
            ))}
          </div>
        }
      />

      {/* Profile Overview Banner */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left Side: Employee Main Profile */}
        <div className="lg:col-span-1 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800/80 rounded-3xl p-6 shadow-sm flex flex-col items-center text-center">
          <div className="relative">
            <div className="w-28 h-28 rounded-3xl bg-slate-100 dark:bg-slate-850 border-2 border-[#0097A7]/25 dark:border-teal-500/20 overflow-hidden flex items-center justify-center">
              <svg viewBox="0 0 100 100" className="w-full h-full text-slate-400 dark:text-slate-600">
                <rect width="100" height="100" fill="#0f172a" />
                <circle cx="50" cy="40" r="22" fill="#1e293b" />
                <path d="M15 90 C 20 62, 80 62, 85 90 Z" fill="#334155" />
              </svg>
            </div>
            <span className="absolute bottom-1 right-1 w-5 h-5 bg-emerald-500 border-4 border-white dark:border-slate-900 rounded-full" />
          </div>

          <h2 className="text-xl font-extrabold text-slate-900 dark:text-white tracking-tight mt-4 uppercase">
            {member.name}
          </h2>
          <p className="text-[#0097A7] dark:text-teal-400 text-xs font-bold tracking-widest uppercase mt-1">
            {member.role}
          </p>
          <p className="text-slate-400 dark:text-slate-500 text-[10px] font-bold uppercase mt-1">
            {member.department}
          </p>

          {/* Quick Metrics */}
          <div className="grid grid-cols-2 gap-4 w-full mt-6 pt-6 border-t border-slate-100 dark:border-slate-800/60">
            <div className="text-left bg-slate-50 dark:bg-slate-950 p-3.5 rounded-2xl border border-slate-100 dark:border-slate-850">
              <span className="text-slate-400 dark:text-slate-500 text-[9px] font-bold tracking-wider uppercase block">Quản lý AUM</span>
              <strong className="text-sm font-black text-slate-850 dark:text-white block mt-0.5 font-mono">
                {member.aumManaged || '$12.4M'}
              </strong>
            </div>
            <div className="text-left bg-slate-50 dark:bg-slate-950 p-3.5 rounded-2xl border border-slate-100 dark:border-slate-850">
              <span className="text-slate-400 dark:text-slate-500 text-[9px] font-bold tracking-wider uppercase block">Tỷ lệ thành công</span>
              <strong className="text-sm font-black text-emerald-500 block mt-0.5 font-mono">
                {member.successRate || '95.0%'}
              </strong>
            </div>
          </div>

          {/* Contact Directory info table */}
          <div className="w-full mt-6 space-y-3.5 text-xs font-medium text-slate-600 dark:text-slate-400 text-left pt-6 border-t border-slate-100 dark:border-slate-800/60">
            <div className="flex items-center gap-3">
              <div className="p-1.5 bg-slate-100 dark:bg-slate-800 text-slate-400 dark:text-slate-500 rounded-lg shrink-0">
                <Mail size={14} />
              </div>
              <span className="truncate hover:text-[#0097A7] transition-all cursor-pointer">{member.email}</span>
            </div>
            <div className="flex items-center gap-3">
              <div className="p-1.5 bg-slate-100 dark:bg-slate-800 text-slate-400 dark:text-slate-500 rounded-lg shrink-0">
                <Phone size={14} />
              </div>
              <span>{member.phone}</span>
            </div>
            <div className="flex items-center gap-3">
              <div className="p-1.5 bg-slate-100 dark:bg-slate-800 text-slate-400 dark:text-slate-500 rounded-lg shrink-0">
                <MapPin size={14} />
              </div>
              <span>Trụ sở Quận 1, TP. HCM</span>
            </div>
            <div className="flex items-center gap-3">
              <div className="p-1.5 bg-slate-100 dark:bg-slate-800 text-slate-400 dark:text-slate-500 rounded-lg shrink-0">
                <Calendar size={14} />
              </div>
              <span>Ngày gia nhập: {member.joinDate}</span>
            </div>
          </div>
        </div>

        {/* Right Side: Tab Contents Grid Details */}
        <div className="lg:col-span-2 space-y-6">
          
          {/* 1. General Info Tab view */}
          {activeTab === 'general' && (
            <div className="space-y-6 animate-fadeIn">
              <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800/80 rounded-3xl p-6 shadow-sm">
                <h3 className="text-sm font-extrabold text-slate-950 dark:text-white tracking-widest uppercase mb-4 border-b border-slate-100 dark:border-slate-800 pb-2">
                  Chỉ số năng lực chuyên môn
                </h3>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="p-4 bg-slate-50 dark:bg-slate-950/40 rounded-2xl border border-slate-100 dark:border-slate-850">
                    <span className="text-[10px] font-black tracking-wider text-slate-400 dark:text-slate-550 uppercase">Phòng ban vận hành</span>
                    <p className="text-slate-800 dark:text-slate-200 text-sm font-bold mt-1 uppercase tracking-wide">
                      {member.department}
                    </p>
                  </div>
                  <div className="p-4 bg-slate-50 dark:bg-slate-950/40 rounded-2xl border border-slate-100 dark:border-slate-850">
                    <span className="text-[10px] font-black tracking-wider text-slate-400 dark:text-slate-550 uppercase">Hạng mức tín nhiệm nội dung</span>
                    <p className="text-emerald-500 dark:text-emerald-400 text-sm font-extrabold mt-1 flex items-center gap-1">
                      <Award size={15} />
                      Class-A Advisor (Vip Level)
                    </p>
                  </div>
                </div>

                <div className="mt-5 space-y-4">
                  <div className="space-y-2">
                    <div className="flex justify-between text-xs font-bold text-slate-500">
                      <span className="uppercase tracking-wider">Tiến độ hạn mức doanh thu trong kỳ</span>
                      <span className="font-mono text-[#0097A7] dark:text-teal-400">{member.revenueProgress}% hoàn tất</span>
                    </div>
                    {/* Progress visual bar */}
                    <div className="w-full bg-slate-100 dark:bg-slate-850 h-3 rounded-full overflow-hidden border border-slate-200/50 dark:border-slate-800">
                      <div 
                        className="bg-gradient-to-r from-teal-500 to-[#0097A7] h-full rounded-full transition-all duration-500"
                        style={{ width: `${member.revenueProgress}%` }}
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-3 gap-1 pt-2 text-center text-xs">
                    <div className="py-2.5 bg-slate-101 dark:bg-slate-950/20 rounded-xl border border-slate-100/50 dark:border-slate-900">
                      <span className="text-slate-400 dark:text-slate-500 text-[9px] uppercase tracking-wider block">Mục tiêu</span>
                      <strong className="text-slate-800 dark:text-slate-200 block text-xs mt-0.5 font-mono">{member.revenueTarget}</strong>
                    </div>
                    <div className="py-2.5 bg-[#0097A7]/5 rounded-xl border border-[#0097A7]/10">
                      <span className="text-[#0097A7] dark:text-teal-400 text-[9px] uppercase tracking-wider block">Doanh thu đạt</span>
                      <strong className="text-slate-900 dark:text-teal-400 block text-xs mt-0.5 font-mono font-black">{member.revenueCurrent}</strong>
                    </div>
                    <div className="py-2.5 bg-slate-101 dark:bg-slate-950/20 rounded-xl border border-slate-101/50 dark:border-slate-900">
                      <span className="text-slate-400 dark:text-slate-500 text-[9px] uppercase tracking-wider block">Sai lệch dự kiến</span>
                      <strong className="text-amber-500 block text-xs mt-0.5 font-mono">{(100 - member.revenueProgress)}% còn lại</strong>
                    </div>
                  </div>
                </div>
              </div>

              {/* Personal Policy and compliance conditions */}
              <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800/80 rounded-3xl p-6 shadow-sm">
                <h3 className="text-sm font-extrabold text-slate-950 dark:text-white tracking-widest uppercase mb-4 border-b border-slate-100 dark:border-slate-800 pb-2">
                  Cấu hình hoa hồng cá nhân
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="p-4 bg-slate-50 dark:bg-slate-950/40 rounded-2xl border border-slate-100 dark:border-slate-850">
                    <span className="text-[9px] font-extrabold tracking-widest text-slate-400 dark:text-slate-500 uppercase block">Phí quản lý tài sản</span>
                    <strong className="text-lg font-black text-slate-900 dark:text-white block mt-1 font-mono">
                      {member.commissionStructure.maintenanceFee}
                    </strong>
                    <span className="text-[10px] text-slate-400 mt-1 block font-medium">Monthly fee rate</span>
                  </div>

                  <div className="p-4 bg-slate-50 dark:bg-slate-950/40 rounded-2xl border border-slate-100 dark:border-slate-850">
                    <span className="text-[9px] font-extrabold tracking-widest text-slate-400 dark:text-slate-500 uppercase block">Thưởng thương vụ</span>
                    <strong className="text-lg font-black text-[#0097A7] block mt-1 font-mono">
                      {member.commissionStructure.performanceBonus}
                    </strong>
                    <span className="text-[10px] text-slate-400 mt-1 block font-medium">Bán lẻ & Môi giới sơ cấp</span>
                  </div>

                  <div className="p-4 bg-slate-50 dark:bg-slate-950/40 rounded-2xl border border-slate-100 dark:border-slate-850">
                    <span className="text-[9px] font-extrabold tracking-widest text-slate-400 dark:text-slate-500 uppercase block">Thưởng Over-target</span>
                    <strong className="text-lg font-black text-emerald-500 block mt-1 font-mono">
                      {member.commissionStructure.kpiOverTarget}
                    </strong>
                    <span className="text-[10px] text-slate-400 mt-1 block font-medium">Vượt chỉ tiêu định kỳ</span>
                  </div>
                </div>

                {/* Risk Appetite bar inspired by screenshot */}
                <div className="mt-5 p-4 bg-slate-50/50 dark:bg-slate-950/30 border border-slate-150 dark:border-slate-850 rounded-2xl">
                  <span className="text-[9px] font-black tracking-widest text-slate-400 dark:text-slate-500 uppercase block">Khẩu vị rủi ro quản lý tài sản</span>
                  <div className="flex items-center justify-between text-xs mt-2 mb-1.5 font-bold">
                    <span className="text-emerald-500">Bền vững</span>
                    <span className="text-slate-800 dark:text-slate-200 uppercase font-bold text-[11px]">{member.commissionStructure.riskAppetite}</span>
                    <span className="text-rose-500">Mạo hiểm</span>
                  </div>
                  {/* Gauge bar with Slider indicator */}
                  <div className="w-full h-1.5 bg-gradient-to-r from-emerald-500 via-amber-400 to-rose-600 rounded-full relative">
                    <div 
                      className="w-4.5 h-4.5 rounded-full bg-slate-950 dark:bg-white border-2 border-[#0097A7] absolute -top-1.5 -translate-x-1/2 flex items-center justify-center transition-all shadow"
                      style={{ left: `${member.commissionStructure.riskScore}%` }}
                    >
                      <div className="w-1.5 h-1.5 rounded-full bg-[#0097A7]" />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* 2. Assets & Comm list Tab view */}
          {activeTab === 'assets' && (
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800/80 rounded-3xl p-6 shadow-sm animate-fadeIn space-y-6">
              <div>
                <h3 className="text-sm font-extrabold text-slate-950 dark:text-white tracking-widest uppercase mb-1">
                  Danh sách tài sản đang quản lý
                </h3>
                <p className="text-slate-400 text-xs font-semibold lowercase">
                  Active Real Estate Properties, Securities portfolios, and Private placements.
                </p>
              </div>

              <div className="space-y-4">
                {member.assetsManaged.map((asset) => (
                  <div 
                    key={asset.id} 
                    className="p-5 bg-slate-50 dark:bg-slate-950/50 rounded-2xl border border-slate-150 dark:border-slate-850/80 flex flex-col md:flex-row md:items-center justify-between gap-4 hover:border-slate-300 dark:hover:border-slate-800 transition-colors"
                  >
                    {/* Visual Asset icon identifier */}
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 rounded-xl bg-[#0097A7]/10 dark:bg-teal-500/10 text-[#0097A7] border border-[#0097A7]/15 flex items-center justify-center shrink-0">
                        <Briefcase size={22} />
                      </div>
                      <div className="space-y-0.5 text-left">
                        <span className="text-[10px] text-slate-400 dark:text-slate-500 font-mono font-bold tracking-wider">{asset.id}</span>
                        <h4 className="text-sm font-extrabold text-slate-900 dark:text-white tracking-tight uppercase">{asset.name}</h4>
                        <p className="text-slate-400 text-xs font-semibold">{asset.type}</p>
                      </div>
                    </div>

                    {/* Progress indicators */}
                    {asset.progress !== undefined && (
                      <div className="md:w-36 lg:w-44 shrink-0 text-left space-y-1.5">
                        <div className="flex items-center justify-between text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase font-mono">
                          <span>Hiệu Suất Vận Hành</span>
                          <span className="text-[#0097A7]">{asset.progress}%</span>
                        </div>
                        <div className="w-full bg-slate-200 dark:bg-slate-800 h-1.5 rounded-full overflow-hidden">
                          <div className="bg-[#0097A7] h-full rounded-full-l" style={{ width: `${asset.progress}%` }} />
                        </div>
                      </div>
                    )}

                    {/* Quick values status block */}
                    <div className="text-left md:text-right shrink-0">
                      <span className="text-[10px] font-black tracking-widest text-[#0097A7] bg-[#0097A7]/10 px-2 py-0.5 rounded-md uppercase font-mono">
                        {asset.status}
                      </span>
                      <strong className="block text-sm font-black text-slate-900 dark:text-white mt-1.5 font-mono">{asset.value}</strong>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* 3. Exploitation Logs Tab View */}
          {activeTab === 'logs' && (
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800/80 rounded-3xl p-6 shadow-sm animate-fadeIn space-y-6">
              <div>
                <h3 className="text-sm font-extrabold text-slate-950 dark:text-white tracking-widest uppercase mb-1">
                  Nhật ký khai thác & Vận hành tài sản
                </h3>
                <p className="text-slate-400 text-xs font-semibold">
                  Tất cả các hành động đại diện giao tộc, gia tăng giá trị và xử lý nghiệp vụ tại thực thể đầu tư.
                </p>
              </div>

              {/* Table rendering logs logs */}
              <div className="overflow-x-auto rounded-2xl border border-slate-150 dark:border-slate-850">
                <table className="w-full border-collapse text-left text-xs bg-white dark:bg-slate-900">
                  <thead>
                    <tr className="bg-slate-50 dark:bg-slate-950 border-b border-slate-200 dark:border-slate-800 text-slate-400 dark:text-slate-500 font-bold uppercase tracking-wider text-[10px]">
                      <th className="py-3 px-4">Thời gian</th>
                      <th className="py-3 px-4">Tài sản / Dự án</th>
                      <th className="py-3 px-4">Hoạt động</th>
                      <th className="py-3 px-4 text-center">Tình trạng</th>
                      <th className="py-3 px-4 text-right">Lợi nhuận ròng</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-850 text-slate-700 dark:text-slate-300 font-medium">
                    {member.logs.map((log, index) => (
                      <tr key={index} className="hover:bg-slate-50/50 dark:hover:bg-slate-950/20 transition-colors">
                        <td className="py-3.5 px-4 font-mono font-medium text-slate-400">{log.date}</td>
                        <td className="py-3.5 px-4 font-extrabold uppercase text-slate-855 dark:text-slate-200">{log.assetName}</td>
                        <td className="py-3.5 px-4 text-slate-500 text-xs">{log.activity}</td>
                        <td className="py-3.5 px-4 text-center">
                          <span className={`text-[9px] font-black tracking-wider uppercase px-2 py-0.5 rounded-md ${
                            log.status === 'Hoàn tất' 
                              ? 'text-emerald-500 bg-emerald-500/10' 
                              : 'text-amber-500 bg-amber-500/10'
                          }`}>
                            {log.status}
                          </span>
                        </td>
                        <td className={`py-3.5 px-4 text-right font-bold font-mono ${
                          log.netProfit.startsWith('+') ? 'text-emerald-500' : 'text-slate-500'
                        }`}>
                          {log.netProfit}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* 4. Documents & Attachments Tab View */}
          {activeTab === 'docs' && (
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800/80 rounded-3xl p-6 shadow-sm animate-fadeIn space-y-6">
              <div>
                <h3 className="text-sm font-extrabold text-slate-950 dark:text-white tracking-widest uppercase mb-1">
                  Kho văn bản & tài liệu pháp lý
                </h3>
                <p className="text-slate-400 text-xs font-semibold">
                  Tài liệu ký kết bảo mật NDA, hồ sơ năng lực tư vấn tài sản và hợp đồng tuyển dụng liên kết.
                </p>
              </div>

              {member.documents && member.documents.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {member.documents.map((doc, index) => (
                    <div 
                      key={index}
                      className="p-4 bg-slate-50 dark:bg-slate-950 rounded-2xl border border-slate-150 dark:border-slate-850 flex items-center justify-between group hover:border-[#0097A7] transition-all"
                    >
                      <div className="flex items-center gap-3.5 min-w-0">
                        <div className="p-2 bg-rose-500/15 text-rose-500 rounded-xl shrink-0">
                          <FileText size={20} />
                        </div>
                        <div className="text-left min-w-0">
                          <h4 className="text-xs font-extrabold text-slate-850 dark:text-slate-200 truncate pr-2 group-hover:text-[#0097A7] transition-all">
                            {doc.name}
                          </h4>
                          <p className="text-[10px] text-slate-400 font-semibold mt-0.5">
                            {doc.type} • <span className="font-mono">{doc.size}</span>
                          </p>
                        </div>
                      </div>

                      <button className="p-2 text-slate-400 dark:text-slate-500 hover:text-[#0097A7] dark:hover:text-teal-400 hover:bg-slate-100 dark:hover:bg-slate-900 rounded-xl transition-all cursor-pointer">
                        <Download size={15} />
                      </button>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="p-12 text-center bg-slate-50 dark:bg-slate-950 rounded-2xl border border-slate-100 dark:border-slate-900">
                  <p className="text-slate-500 text-xs">Phân mục hồ sơ tài liệu chưa được cấp phép lưu trữ trực tuyến.</p>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
