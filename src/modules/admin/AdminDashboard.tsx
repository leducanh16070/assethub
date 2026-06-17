import React, { useState, useEffect } from 'react';
import { 
  Users, 
  Briefcase, 
  Database, 
  BarChart3, 
  TrendingUp, 
  AlertTriangle, 
  Settings, 
  ShieldAlert, 
  RefreshCw,
  Building 
} from 'lucide-react';
import { 
  ResponsiveContainer, 
  PieChart, 
  Pie, 
  Cell, 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  Tooltip, 
  Legend 
} from 'recharts';

interface AdminStats {
  totalUsers: number;
  totalClients: number;
  totalAssets: number;
  totalProjects: number;
  monthlyTransactions: number;
  assetDistribution: Array<{ name: string; value: number }>;
  transactionMonthlyData: Array<{ month: string; value: number }>;
  topClients: Array<{ id: string; name: string; email: string; aum: number }>;
  alerts: Array<{ id: number; type: string; message: string }>;
}

export default function AdminDashboard() {
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchStats = async () => {
    try {
      setLoading(true);
      setError('');
      const token = localStorage.getItem('token') || '';
      const res = await fetch('/api/admin/stats', {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      if (!res.ok) {
        throw new Error('Không thể tải dữ liệu thống kê tổng quan quản trị.');
      }
      const data = await res.json();
      setStats(data);
    } catch (err: any) {
      setError(err.message || 'Lỗi bất định khi lấy chỉ số.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStats();
  }, []);

  const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884d8', '#82ca9d'];

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px]" id="admin-dashboard-loading">
        <RefreshCw className="animate-spin text-[#0097A7] mb-3" size={32} />
        <p className="text-sm font-semibold text-slate-500">Đang đồng bộ phân tích tổng hợp hệ thống...</p>
      </div>
    );
  }

  if (error || !stats) {
    return (
      <div className="bg-rose-50 dark:bg-rose-950/20 border border-rose-100 dark:border-rose-900/30 rounded-2xl p-6 text-center" id="admin-dashboard-error">
        <ShieldAlert className="text-rose-500 mx-auto mb-3" size={40} />
        <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-1">Đã xảy ra lỗi đồng bộ</h3>
        <p className="text-sm text-slate-500 mb-4">{error || 'Không nhận được dữ liệu cấu hình.'}</p>
        <button 
          onClick={fetchStats}
          className="px-4 py-2 bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold rounded-lg cursor-pointer transition-colors"
        >
          Thử lại ngay
        </button>
      </div>
    );
  }

  const formatVND = (num: number) => {
    if (num >= 1e12) return (num / 1e12).toFixed(1) + ' nghìn tỷ';
    if (num >= 1e9) return (num / 1e9).toFixed(1) + ' tỷ';
    return num.toLocaleString() + ' ₫';
  };

  return (
    <div className="space-y-6" id="admin-dashboard-root">
      {/* Upper header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black tracking-tight text-slate-900 dark:text-white">
            TỔNG QUAN HỆ THỐNG ADMIN
          </h1>
          <p className="text-xs font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-widest font-mono">
            Bảng chỉ báo vận hành, trạng thái rủi ro & khôi phục thảm họa
          </p>
        </div>
        <button 
          onClick={fetchStats}
          className="flex items-center gap-2 px-4 py-2.5 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 text-xs font-black tracking-wider uppercase rounded-xl border border-slate-200/60 dark:border-slate-750 transition-all cursor-pointer"
        >
          <RefreshCw size={14} />
          Làm mới bảng số liệu
        </button>
      </div>

      {/* Numerical Stats Widgets */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        <div className="bg-white dark:bg-slate-950 p-5 rounded-2xl border border-slate-200/50 dark:border-slate-850 shadow-sm flex items-center gap-4">
          <div className="p-3 bg-blue-50 dark:bg-blue-950/40 text-blue-600 dark:text-blue-400 rounded-xl">
            <Users size={20} />
          </div>
          <div>
            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wide">Người dùng</p>
            <p className="text-xl font-black text-slate-900 dark:text-white leading-tight">{stats.totalUsers}</p>
          </div>
        </div>

        <div className="bg-white dark:bg-slate-950 p-5 rounded-2xl border border-slate-200/50 dark:border-slate-850 shadow-sm flex items-center gap-4">
          <div className="p-3 bg-teal-50 dark:bg-teal-950/40 text-teal-600 dark:text-teal-400 rounded-xl">
            <Building size={20} />
          </div>
          <div>
            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wide">Khách hàng</p>
            <p className="text-xl font-black text-slate-900 dark:text-white leading-tight">{stats.totalClients}</p>
          </div>
        </div>

        <div className="bg-white dark:bg-slate-950 p-5 rounded-2xl border border-slate-200/50 dark:border-slate-850 shadow-sm flex items-center gap-4">
          <div className="p-3 bg-amber-50 dark:bg-amber-950/40 text-amber-600 dark:text-amber-400 rounded-xl">
            <Database size={20} />
          </div>
          <div>
            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wide">Tài sản quản lý</p>
            <p className="text-xl font-black text-slate-900 dark:text-white leading-tight">{stats.totalAssets}</p>
          </div>
        </div>

        <div className="bg-white dark:bg-slate-950 p-5 rounded-2xl border border-slate-200/50 dark:border-slate-850 shadow-sm flex items-center gap-4">
          <div className="p-3 bg-purple-50 dark:bg-purple-950/40 text-purple-600 dark:text-purple-400 rounded-xl">
            <Briefcase size={20} />
          </div>
          <div>
            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wide">Dự án đầu tư</p>
            <p className="text-xl font-black text-slate-900 dark:text-white leading-tight">{stats.totalProjects}</p>
          </div>
        </div>

        <div className="bg-white dark:bg-slate-950 p-5 rounded-2xl border border-slate-200/50 dark:border-slate-850 shadow-sm flex items-center gap-4">
          <div className="p-3 bg-indigo-50 dark:bg-indigo-950/40 text-indigo-600 dark:text-indigo-400 rounded-xl">
            <BarChart3 size={20} />
          </div>
          <div>
            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wide">Giao dịch tháng</p>
            <p className="text-xl font-black text-slate-900 dark:text-white leading-tight">{stats.monthlyTransactions}</p>
          </div>
        </div>
      </div>

      {/* Main Analysis Charting Area */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Asset Distribution */}
        <div className="bg-white dark:bg-slate-950 p-6 rounded-2xl border border-slate-200/50 dark:border-slate-850 shadow-sm flex flex-col h-[350px]">
          <h2 className="text-sm font-black text-slate-900 dark:text-white uppercase tracking-wider mb-4 flex items-center gap-2">
            <TrendingUp size={16} className="text-[#0097A7]" />
            Phân bố Giá trị Tài sản theo Nhóm (Recharts)
          </h2>
          <div className="flex-1 min-h-0">
            {stats.assetDistribution.length === 0 ? (
              <div className="h-full flex items-center justify-center text-xs text-slate-400">
                Chưa ghi nhận biến động giá trị tài sản
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={stats.assetDistribution}
                    innerRadius={55}
                    outerRadius={85}
                    paddingAngle={4}
                    dataKey="value"
                  >
                    {stats.assetDistribution.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip 
                    formatter={(value: any) => [formatVND(Number(value)), 'Tổng Giá trị']} 
                    contentStyle={{ backgroundColor: '#1e293b', border: 'none', borderRadius: '8px', color: '#fff', fontSize: '12px' }}
                  />
                  <Legend verticalAlign="bottom" height={36} iconSize={10} iconType="circle" wrapperStyle={{ fontSize: '11px', fontWeight: 'bold' }} />
                </PieChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>

        {/* Transactions of 12 months */}
        <div className="bg-white dark:bg-slate-950 p-6 rounded-2xl border border-slate-200/50 dark:border-slate-850 shadow-sm flex flex-col h-[350px]">
          <h2 className="text-sm font-black text-slate-900 dark:text-white uppercase tracking-wider mb-4 flex items-center gap-2">
            <BarChart3 size={16} className="text-teal-500" />
            Sản lượng Giao dịch phát sinh (12 tháng gần nhất)
          </h2>
          <div className="flex-1 min-h-0">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={stats.transactionMonthlyData}>
                <XAxis dataKey="month" stroke="#94a3b8" fontSize={10} tickLine={false} axisLine={false} />
                <YAxis stroke="#94a3b8" fontSize={10} tickLine={false} axisLine={false} />
                <Tooltip 
                  cursor={{ fill: 'rgba(148, 163, 184, 0.1)' }}
                  contentStyle={{ backgroundColor: '#1e293b', border: 'none', borderRadius: '8px', color: '#fff', fontSize: '12px' }}
                />
                <Bar dataKey="value" fill="#0097A7" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Top Clients by AUM & Alerts Area */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Top 5 Clients */}
        <div className="bg-white dark:bg-slate-950 p-6 rounded-2xl border border-slate-200/50 dark:border-slate-850 shadow-sm h-full lg:col-span-2 flex flex-col">
          <h2 className="text-sm font-black text-slate-900 dark:text-white uppercase tracking-wider mb-4 flex items-center gap-2">
            <Briefcase size={16} className="text-blue-500" />
            Top 5 Khách hàng có AUM lớn nhất
          </h2>
          <div className="overflow-x-auto flex-1">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-100 dark:border-slate-850">
                  <th className="pb-3 text-[10px] font-black text-slate-400 uppercase tracking-widest font-mono">Tên Khách hàng</th>
                  <th className="pb-3 text-[10px] font-black text-slate-400 uppercase tracking-widest font-mono">Địa chỉ Email</th>
                  <th className="pb-3 text-right text-[10px] font-black text-slate-400 uppercase tracking-widest font-mono">AUM Ước tính</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100/50 dark:divide-slate-850/50">
                {stats.topClients.map((client, idx) => (
                  <tr key={client.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-900/30">
                    <td className="py-3 px-1 text-xs font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2">
                      <span className="w-5 h-5 rounded-full bg-slate-100 dark:bg-slate-800 text-[#0097A7] flex items-center justify-center text-[10px] font-extrabold">
                        {idx + 1}
                      </span>
                      {client.name}
                    </td>
                    <td className="py-3 text-xs text-slate-500 dark:text-slate-400 font-mono">{client.email}</td>
                    <td className="py-3 text-right text-xs font-black text-indigo-600 dark:text-indigo-400 font-mono">
                      {formatVND(client.aum)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* System integrity Alerts */}
        <div className="bg-white dark:bg-slate-950 p-6 rounded-2xl border border-slate-200/50 dark:border-slate-850 shadow-sm flex flex-col gap-4">
          <h2 className="text-sm font-black text-slate-900 dark:text-white uppercase tracking-wider mb-1 flex items-center gap-2">
            <AlertTriangle size={16} className="text-amber-500" />
            Cảnh báo rủi ro & Hạ tầng
          </h2>
          <div className="flex-1 flex flex-col gap-3 justify-center">
            {stats.alerts.map(al => (
              <div 
                key={al.id} 
                className={`p-3.5 rounded-xl border flex items-start gap-3 transition-all ${
                  al.type === 'danger' 
                    ? 'bg-rose-50/70 border-rose-100 text-rose-800 dark:bg-rose-950/20 dark:border-rose-900/20 dark:text-rose-300' 
                    : al.type === 'warning'
                    ? 'bg-amber-50/70 border-amber-100 text-amber-800 dark:bg-amber-950/20 dark:border-amber-900/20 dark:text-amber-300'
                    : 'bg-indigo-50/70 border-indigo-100 text-indigo-800 dark:bg-indigo-950/20 dark:border-indigo-900/20 dark:text-indigo-300'
                }`}
              >
                <div className="mt-0.5">
                  {al.type === 'danger' ? (
                    <ShieldAlert size={14} className="text-rose-500" />
                  ) : al.type === 'warning' ? (
                    <AlertTriangle size={14} className="text-amber-500" />
                  ) : (
                    <Settings size={14} className="text-indigo-500" />
                  )}
                </div>
                <div className="text-[11px] leading-relaxed">
                  <span className="font-bold uppercase mr-1">
                    [{al.type === 'danger' ? 'Nguy cấp' : al.type === 'warning' ? 'Cảnh báo' : 'Hệ thống'}]:
                  </span>
                  {al.message}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
