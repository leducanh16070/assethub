import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'motion/react';
import { ShieldAlert, Mail, KeyRound, AlertCircle, Sparkles, UserCheck } from 'lucide-react';
import { staffLoginApi } from '../../services/staffApi';

export const StaffLogin: React.FC = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    // Check if we already have general auth session
    const generalUser = localStorage.getItem('auth_user');
    const generalToken = localStorage.getItem('access_token');
    if (generalUser && generalToken) {
      try {
        const parsed = JSON.parse(generalUser);
        if (parsed && ['admin', 'hr', 'project_manager'].includes(parsed.role)) {
          localStorage.setItem('staff_auth_user', generalUser);
          localStorage.setItem('staff_access_token', generalToken);
          navigate('/staff/dashboard');
        }
      } catch (e) {}
    }
  }, [navigate]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const data = await staffLoginApi(email, password);
      // Save credentials in local storage
      localStorage.setItem('staff_access_token', data.token);
      localStorage.setItem('staff_auth_user', JSON.stringify({
        id: data.id,
        name: data.name,
        email: data.email,
        role: data.role
      }));
      
      // Navigate to dashboard
      navigate('/staff/dashboard');
    } catch (err: any) {
      setError(err.response?.data?.error || 'Sai tài khoản hoặc mật khẩu xác định.');
    } finally {
      setLoading(false);
    }
  };

  const selectDemoStaff = (demoEmail: string) => {
    setEmail(demoEmail);
    setPassword('123456');
  };

  const demoAccounts = [
    { email: 'manager@demo.com', role: 'Project Manager', color: 'border-indigo-500/30 text-indigo-400 bg-indigo-500/5 hover:bg-indigo-500/10' },
    { email: 'analyst@demo.com', role: 'Analyst', color: 'border-teal-500/30 text-teal-400 bg-teal-500/5 hover:bg-teal-500/10' },
    { email: 'compliance@demo.com', role: 'Compliance', color: 'border-amber-500/30 text-amber-400 bg-amber-500/5 hover:bg-amber-500/10' },
    { email: 'hr@demo.com', role: 'HR Manager', color: 'border-pink-500/30 text-pink-400 bg-pink-500/5 hover:bg-pink-500/10' },
    { email: 'viewer@demo.com', role: 'Corporate Viewer', color: 'border-slate-500/30 text-slate-400 bg-slate-500/5 hover:bg-slate-500/10' }
  ];

  return (
    <div className="min-h-screen bg-slate-900 flex flex-col justify-center py-12 sm:px-6 lg:px-8 font-sans" id="staff-login-page">
      <div className="sm:mx-auto sm:w-full sm:max-w-md">
        <div className="flex justify-center items-center gap-2 mb-2 text-indigo-400">
          <ShieldAlert className="w-10 h-10 animate-pulse" />
          <span className="font-mono text-2xl font-bold tracking-widest text-white">ASSET<span className="text-indigo-500">HUB</span></span>
        </div>
        <h2 className="text-center text-3xl font-extrabold tracking-tight text-slate-100">
          STAFF PORTAL
        </h2>
        <p className="mt-2 text-center text-sm text-slate-400">
          Cổng thông tin nhân sự nội bộ & điều phối danh mục đầu tư ủy thác
        </p>
      </div>

      <motion.div 
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="mt-8 sm:mx-auto sm:w-full sm:max-w-md"
      >
        <div className="bg-slate-800/80 backdrop-blur-md py-8 px-4 shadow-xl border border-slate-700/50 rounded-2xl sm:px-10">
          <form className="space-y-5" onSubmit={handleLogin} id="staff-login-form">
            <div>
              <label htmlFor="email" className="block text-sm font-medium text-slate-300">
                Email nhân sự
              </label>
              <div className="mt-1 relative rounded-md shadow-sm">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Mail className="h-5 w-5 text-slate-500" />
                </div>
                <input
                  id="email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="block w-full pl-10 pr-3 py-2.5 bg-slate-950/60 border border-slate-700 rounded-xl text-slate-100 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 text-sm transition-all"
                  placeholder="name@demo.com"
                />
              </div>
            </div>

            <div>
              <label htmlFor="password" className="block text-sm font-medium text-slate-300">
                Mật khẩu
              </label>
              <div className="mt-1 relative rounded-md shadow-sm">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <KeyRound className="h-5 w-5 text-slate-500" />
                </div>
                <input
                  id="password"
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="block w-full pl-10 pr-3 py-2.5 bg-slate-950/60 border border-slate-700 rounded-xl text-slate-100 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 text-sm transition-all"
                  placeholder="••••••••"
                />
              </div>
            </div>

            {error && (
              <motion.div 
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="rounded-xl bg-rose-500/10 border border-rose-500/20 p-3 flex items-start gap-2 text-rose-400 text-xs text-left"
              >
                <AlertCircle className="w-4.5 h-4.5 shrink-0 text-rose-500" />
                <span>{error}</span>
              </motion.div>
            )}

            <div>
              <button
                type="submit"
                disabled={loading}
                className="w-full flex justify-center py-2.5 px-4 rounded-xl border border-transparent text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-500 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                id="staff-login-btn"
              >
                {loading ? 'Đang xác thực nghiệp vụ...' : 'Đăng nhập hệ thống'}
              </button>
            </div>
          </form>

          <div className="mt-8">
            <div className="relative">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-slate-700" />
              </div>
              <div className="relative flex justify-center text-xs">
                <span className="px-2 bg-slate-800 text-slate-400 flex items-center gap-1 font-medium">
                  <Sparkles className="w-3.5 h-3.5 text-indigo-400" />
                  XÁC THỰC NHANH - TÀI KHOẢN MẪU
                </span>
              </div>
            </div>

            <div className="mt-4 grid grid-cols-1 gap-2">
              {demoAccounts.map((account) => (
                <button
                  key={account.email}
                  type="button"
                  onClick={() => selectDemoStaff(account.email)}
                  className={`w-full text-left px-3 py-2 border rounded-xl text-xs flex justify-between items-center transition-all ${account.color}`}
                >
                  <span className="font-medium flex items-center gap-1.5">
                    <UserCheck className="w-3.5 h-3.5" />
                    {account.email}
                  </span>
                  <span className="px-1.5 py-0.5 rounded bg-slate-900 border border-slate-700 font-mono scale-[0.9]">
                    {account.role}
                  </span>
                </button>
              ))}
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  );
};
