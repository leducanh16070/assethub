import React, { useEffect, useState } from 'react';
import { useOutletContext } from 'react-router-dom';
import { motion } from 'motion/react';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts';
import { 
  TrendingUp, 
  Wallet, 
  Award, 
  CheckCircle2, 
  History, 
  Sparkles,
  ChevronRight,
  ChevronDown,
  Users
} from 'lucide-react';
import { getStaffPerformanceApi } from '../../services/staffApi';

interface CommissionHistoryItem {
  date: string;
  asset: string;
  type: string;
  amount: number;
  status: string;
}

interface TeamMemberPerformance {
  id: string;
  name: string;
  role: string;
  cumulativeCommissions: number;
  commissionOutstanding: number;
  revenueProgress: number;
  revenueCurrent: string;
  revenueTarget: string;
  successRate: string;
  isTeamLead: boolean;
}

interface PerformanceData {
  cumulativeCommissions: number;
  commissionOutstanding: number;
  rating: number;
  successRate: string;
  revenueProgress: number;
  revenueTarget: string;
  revenueCurrent: string;
  isTeamLead?: boolean;
  userRole?: string;
  teamPerformance?: TeamMemberPerformance[];
  commissionHistory: CommissionHistoryItem[];
}

export const StaffPerformance: React.FC = () => {
  const { darkTheme } = useOutletContext<{ darkTheme: boolean }>();
  const [data, setData] = useState<PerformanceData | null>(null);
  const [loading, setLoading] = useState(true);

  // Recharts chart data
  const chartData = [
    { name: 'Tháng 1', value: 85000000 },
    { name: 'Tháng 2', value: 120000000 },
    { name: 'Tháng 3', value: 135000000 },
    { name: 'Tháng 4', value: 95000000 },
    { name: 'Tháng 5', value: 155000000 },
    { name: 'Tháng 6', value: 145000000 }
  ];

  useEffect(() => {
    const fetchPerformance = async () => {
      try {
        const perfData = await getStaffPerformanceApi();
        setData(perfData);
      } catch (err) {
        console.error('Error loading staff performance:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchPerformance();
  }, []);

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(amount);
  };

  if (loading) {
    return (
      <div className="h-96 flex items-center justify-center">
        <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-indigo-500"></div>
      </div>
    );
  }

  return (
    <div className="space-y-8 animate-fade-in" id="staff-performance-page">
      {/* Title block */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h2 className="text-2xl font-extrabold tracking-tight">Báo cáo hiệu suất & Hoa hồng</h2>
          <p className="text-slate-400 text-xs mt-1">Quản lý định biên doanh thu, tiến độ KPI cá nhân và nhật ký thanh khoản</p>
        </div>
        <div className="px-3 py-1 bg-indigo-500/10 text-indigo-400 rounded-lg text-xs font-bold font-mono">
          KỲ ĐÁNG GIÁ: QUÝ II / 2026
        </div>
      </div>

      {/* Stats row */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className={`p-6 rounded-2xl border flex items-center gap-5 shadow-sm ${darkTheme ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'}`}>
          <div className="p-3.5 bg-emerald-500/10 text-emerald-400 rounded-2xl">
            <Wallet className="w-6 h-6" />
          </div>
          <div>
            <span className="text-[10px] uppercase font-bold text-slate-500 tracking-wider">Hoa hồng thực nhận (Lũy kế)</span>
            <h3 className="text-2xl font-black font-mono tracking-tight mt-1 text-emerald-400">
              {data ? formatCurrency(data.cumulativeCommissions) : '0 đ'}
            </h3>
            <span className="text-[10px] text-slate-400 mt-1 block">Toàn bộ doanh số được đối soát tự động</span>
          </div>
        </div>

        <div className={`p-6 rounded-2xl border flex items-center gap-5 shadow-sm ${darkTheme ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'}`}>
          <div className="p-3.5 bg-indigo-500/10 text-indigo-400 rounded-2xl">
            <TrendingUp className="w-6 h-6" />
          </div>
          <div>
            <span className="text-[10px] uppercase font-bold text-slate-500 tracking-wider">Số dư hoa hồng chờ duyệt chi</span>
            <h3 className="text-2xl font-black font-mono tracking-tight mt-1 text-indigo-400">
              {data ? formatCurrency(data.commissionOutstanding) : '0 đ'}
            </h3>
            <span className="text-[10px] text-slate-400 mt-1 block">Giải ngân định kỳ: Ngày 05 hàng tháng</span>
          </div>
        </div>

        <div className={`p-6 rounded-2xl border flex items-center gap-5 shadow-sm ${darkTheme ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'}`}>
          <div className="p-3.5 bg-amber-500/10 text-amber-400 rounded-2xl">
            <Award className="w-6 h-6" />
          </div>
          <div>
            <span className="text-[10px] uppercase font-bold text-slate-500 tracking-wider">Mức độ hoàn thành chỉ tiêu doanh thu</span>
            <h3 className="text-2xl font-black font-mono tracking-tight mt-1">
              {data?.revenueProgress}%
            </h3>
            <span className="text-[10px] text-slate-400 mt-1 block">Chỉ tiêu: <strong className="font-semibold text-slate-300">{data?.revenueTarget}</strong></span>
          </div>
        </div>
      </div>

      {/* Main split: Left Chart, Right KPI Details */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Recharts Bar graph */}
        <div className={`lg:col-span-2 p-6 rounded-2xl border shadow-sm ${darkTheme ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'}`}>
          <h3 className="text-sm font-bold uppercase tracking-wider mb-6 flex items-center gap-1.5 text-indigo-400">
            <Sparkles className="w-4.5 h-4.5" /> Biểu đồ dòng hoa hồng phát sinh qua các tháng (Triệu đ)
          </h3>
          
          <div className="h-72 w-full text-xs">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorValue" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#6366f1" stopOpacity={0.8}/>
                    <stop offset="95%" stopColor="#4f46e5" stopOpacity={0.2}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={darkTheme ? '#334155' : '#e2e8f0'} />
                <XAxis dataKey="name" stroke={darkTheme ? '#94a3b8' : '#64748b'} />
                <YAxis stroke={darkTheme ? '#94a3b8' : '#64748b'} tickFormatter={(v) => `${v / 1000000}M`} />
                <Tooltip 
                  formatter={(value: any) => [formatCurrency(value), 'Thưởng hoa hồng']}
                  contentStyle={{ backgroundColor: darkTheme ? '#0f172a' : '#ffffff', borderColor: '#4f46e5' }}
                />
                <Bar dataKey="value" fill="url(#colorValue)" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Action Gap indicators */}
        <div className={`p-6 rounded-2xl border shadow-sm flex flex-col justify-between ${darkTheme ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'}`}>
          <div>
            <h3 className="text-sm font-bold uppercase tracking-wider mb-5 text-slate-400">Doanh thu phân phối</h3>
            
            <div className="space-y-5">
              <div className="space-y-1">
                <div className="flex justify-between text-xs font-semibold">
                  <span>Mục tiêu gán số</span>
                  <span className="font-mono">{data?.revenueTarget}</span>
                </div>
                <div className="text-[11px] text-slate-500">Mức đóng gói tối thiểu để bảo tồn hoa hồng duy trì (%)</div>
              </div>

              <div className="space-y-1">
                <div className="flex justify-between text-xs font-semibold">
                  <span>Thực đạt ghi nhận</span>
                  <span className="font-mono text-indigo-400">{data?.revenueCurrent}</span>
                </div>
                <div className="h-2 rounded-full w-full bg-slate-950/50 mt-1.5 overflow-hidden">
                  <div 
                    className="bg-indigo-600 h-full rounded-full"
                    style={{ width: `${data?.revenueProgress}%` }}
                  />
                </div>
              </div>

              <div className="space-y-1 pt-4 border-t border-slate-800">
                <h4 className="text-xs font-bold uppercase text-slate-400">Tóm tắt thử thách</h4>
                <div className="grid grid-cols-2 gap-3 mt-2 text-left">
                  <div className="p-3 rounded-xl bg-slate-950/40 text-xs">
                    <span className="text-slate-500 block text-[9px] font-bold">XẾP HẠNG KPI</span>
                    <strong className="text-indigo-400 font-bold block mt-1">XUẤT SẮC (S)</strong>
                  </div>
                  <div className="p-3 rounded-xl bg-slate-950/40 text-xs">
                    <span className="text-slate-500 block text-[9px] font-bold">ƯU TIÊN TUYỂN</span>
                    <strong className="text-emerald-400 font-bold block mt-1">CẤP ĐỘ 2 (RM)</strong>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="mt-6 p-3 rounded-xl bg-slate-950/30 border border-slate-800 text-[11px] leading-relaxed text-slate-400">
            *Lưu ý: Mọi sai sót đối kiểm về số dư doanh số vui lòng tạo Ticket nghiệp vụ trực tiếp cho phòng HR thông qua cổng liên hệ trước ngày 25 hàng tháng.
          </div>
        </div>
      </div>

      {/* Team Commissions Table (Shown for Team Lead, Admin, HR) */}
      {data?.teamPerformance && data.teamPerformance.length > 0 && (
        <div className={`p-6 rounded-2xl border shadow-sm ${darkTheme ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'}`}>
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-6">
            <div className="flex items-center gap-2">
              <Users className="w-5 h-5 text-indigo-500" />
              <h3 className="text-lg font-bold tracking-tight">Bảng tổng hợp hoa hồng & KPI thành viên</h3>
            </div>
            <div className="px-3 py-1 bg-emerald-500/10 text-emerald-400 rounded-lg text-xs font-bold font-mono">
              SỐ LƯỢNG: {data.teamPerformance.length} THÀNH VIÊN
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm" id="team-commissions-table">
              <thead>
                <tr className={`border-b text-xs font-bold uppercase tracking-wider text-slate-500 ${darkTheme ? 'border-slate-800' : 'border-slate-100'}`}>
                  <th className="py-3 px-4">Thành viên</th>
                  <th className="py-3 px-4">Vị trí</th>
                  <th className="py-3 px-4 text-right">Mục tiêu doanh số</th>
                  <th className="py-3 px-4 text-right">Doanh số đạt được</th>
                  <th className="py-3 px-4 text-right">Hoa hồng lũy kế</th>
                  <th className="py-3 px-4 text-right">Hoa hồng chờ chi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/40">
                {data.teamPerformance.map((member) => (
                  <tr 
                    key={member.id}
                    className={`hover:bg-slate-50 dark:hover:bg-slate-850/30 transition-colors ${
                      darkTheme ? 'text-slate-300' : 'text-slate-700'
                    }`}
                  >
                    <td className="py-3.5 px-4 font-bold flex items-center gap-2">
                      <div className="w-7 h-7 rounded-lg bg-indigo-500/10 text-indigo-400 font-mono text-[9px] flex items-center justify-center font-black">
                        {member.name.split(' ').slice(-1)[0][0]}
                      </div>
                      <span className="text-left">{member.name}</span>
                      {member.isTeamLead && (
                        <span className="text-[9px] bg-purple-500/10 text-purple-400 font-black tracking-wider uppercase px-1.5 py-0.5 rounded ml-1">
                          Trưởng nhóm
                        </span>
                      )}
                    </td>
                    <td className="py-3.5 px-4 text-xs text-slate-400 text-left">{member.role}</td>
                    <td className="py-3.5 px-4 text-right font-mono text-xs">{member.revenueTarget}</td>
                    <td className="py-3.5 px-4 text-right font-mono text-xs font-bold text-indigo-400">{member.revenueCurrent}</td>
                    <td className="py-3.5 px-4 text-right font-mono font-bold text-emerald-400">{formatCurrency(member.cumulativeCommissions)}</td>
                    <td className="py-3.5 px-4 text-right font-mono text-slate-400">{formatCurrency(member.commissionOutstanding)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Transaction History Logs */}
      <div className={`p-6 rounded-2xl border shadow-sm ${darkTheme ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'}`}>
        <div className="flex items-center gap-2 mb-6">
          <History className="w-5 h-5 text-indigo-500" />
          <h3 className="text-lg font-bold tracking-tight">Lịch sử giao dịch hoa hồng chi trả</h3>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm" id="commission-logs-table">
            <thead>
              <tr className={`border-b text-xs font-bold uppercase tracking-wider text-slate-500 ${darkTheme ? 'border-slate-800' : 'border-slate-100'}`}>
                <th className="py-3 px-4">Ngày giao dịch</th>
                <th className="py-3 px-4">Tài sản đối chiếu</th>
                <th className="py-3 px-4">Phân mục thưởng</th>
                <th className="py-3 px-4 text-right">Giá trị thực nhận</th>
                <th className="py-3 px-4 text-right">Trạng thái phát chi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/40">
              {data?.commissionHistory.map((item, idx) => (
                <tr 
                  key={idx}
                  className={`hover:bg-slate-50 dark:hover:bg-slate-850/30 transition-colors ${
                    darkTheme ? 'text-slate-300' : 'text-slate-700'
                  }`}
                >
                  <td className="py-3.5 px-4 font-mono text-xs">{item.date}</td>
                  <td className="py-3.5 px-4 font-bold">{item.asset}</td>
                  <td className="py-3.5 px-4 text-xs">{item.type}</td>
                  <td className="py-3.5 px-4 text-right font-mono font-bold text-emerald-400">{formatCurrency(item.amount)}</td>
                  <td className="py-3.5 px-4 text-right">
                    <span className="inline-flex items-center gap-1 text-emerald-500 font-bold bg-emerald-500/10 px-2 py-0.5 rounded-full text-[10px]">
                      <CheckCircle2 className="w-3 h-3" />
                      {item.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
