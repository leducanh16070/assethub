import React, { useState } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { motion } from 'motion/react';
import { KeyRound, Mail, AlertCircle, ArrowRight, Eye, EyeOff } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

export const Login: React.FC = () => {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  // Retrieve previous path from state, defaulting to homepage `/`
  const feedbackPath = (location.state as any)?.from?.pathname || '/';

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    // Simplistic input format inspections
    if (!email || !password) {
      setError('Vui lòng điền đầy đủ email và mật khẩu.');
      return;
    }

    if (!email.includes('@')) {
      setError('Định dạng email không phù hợp.');
      return;
    }

    setIsLoading(true);

    try {
      const ok = await login(email, password);
      if (ok) {
        navigate(feedbackPath, { replace: true });
      } else {
        setError('Tài khoản hoặc mật khẩu không chính xác. Thử lại với admin@assethub.com / admin123');
      }
    } catch (err: any) {
      if (err.unactivated) {
        setError(err?.message || 'Tài khoản chưa được kích hoạt. Đang chuyển hướng bạn sang trang nhận OTP...');
        setTimeout(() => {
          navigate(`/verify-email?email=${encodeURIComponent(err.email || email)}`);
        }, 1500);
      } else {
        setError(err?.message || 'Có lỗi bất ngờ xảy ra trong quá trình kết nối.');
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-slate-950 p-6 transition-colors duration-300">
      <motion.div
        initial={{ opacity: 0, y: 30, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ type: 'spring', stiffness: 220, damping: 25 }}
        className="w-full max-w-md"
      >
        {/* Title branding signature info */}
        <div className="text-center mb-8">
          <motion.div
            initial={{ scale: 0.85 }}
            animate={{ scale: 1 }}
            transition={{ delay: 0.1, type: "spring" }}
            className="inline-flex items-center justify-center p-3 rounded-2xl bg-[#0097A7] text-white shadow-lg mx-auto mb-4"
          >
            {/* Visual clean representation matching header concept */}
            <span className="font-sans font-black text-xl tracking-tight uppercase">P</span>
          </motion.div>
          <h1 className="text-2xl font-black tracking-tight text-slate-900 dark:text-white font-sans">
            PLUTUS SYSTEM
          </h1>
          <p className="text-xs text-slate-400 dark:text-slate-500 font-mono tracking-wider uppercase mt-1">
            Phân hệ Quản lý Tài chính Doanh nghiệp
          </p>
        </div>

        {/* Input parameters and Credentials wrapper */}
        <div className="bg-white dark:bg-slate-900 border border-slate-250/60 dark:border-slate-800/80 rounded-3xl p-8 shadow-xl relative overflow-hidden">
          <div className="absolute top-0 left-0 right-0 h-[3px] bg-gradient-to-r from-[#0097A7] to-teal-400" />
          
          <h2 className="text-lg font-extrabold text-slate-900 dark:text-white mb-6">Đăng nhập tài khoản</h2>

          <form onSubmit={handleSubmit} className="space-y-4">
            {error && (
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                className="flex items-start gap-2.5 p-3.5 bg-red-50 dark:bg-red-950/20 text-red-600 dark:text-red-400 rounded-xl border border-red-150/40 dark:border-red-900/60 text-xs"
              >
                <AlertCircle size={15} className="flex-shrink-0 mt-0.5" />
                <span>{error}</span>
              </motion.div>
            )}

            {/* Email Field */}
            <div className="space-y-1.5">
              <label className="text-[11px] font-bold text-slate-400 dark:text-slate-500 font-mono uppercase tracking-wider block">
                Địa chỉ Email
              </label>
              <div className="relative flex items-center bg-slate-50 dark:bg-slate-950/45 border border-slate-200 dark:border-slate-800 rounded-xl px-3.5 py-2.5 focus-within:border-[#0097A7] focus-within:ring-1 focus-within:ring-[#0097A7]/20 transition-all">
                <Mail size={15} className="text-slate-400 mr-2.5" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="admin@assethub.com"
                  className="w-full bg-transparent text-xs text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 outline-none"
                  required
                />
              </div>
            </div>

            {/* Password Field */}
            <div className="space-y-1.5">
              <div className="flex justify-between items-baseline">
                <label className="text-[11px] font-bold text-slate-400 dark:text-slate-500 font-mono uppercase tracking-wider">
                  Mật khẩu đăng nhập
                </label>
              </div>
              <div className="relative flex items-center bg-slate-50 dark:bg-slate-950/45 border border-slate-200 dark:border-slate-800 rounded-xl px-3.5 py-2.5 focus-within:border-[#0097A7] focus-within:ring-1 focus-within:ring-[#0097A7]/20 transition-all">
                <KeyRound size={15} className="text-slate-400 mr-2.5" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full bg-transparent text-xs text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 outline-none"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="p-0.5 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 cursor-pointer transition-colors"
                >
                  {showPassword ? <EyeOff size={14} /> : <Eye size={14} />}
                </button>
              </div>
            </div>

            {/* Submit button with loading feedback */}
            <motion.button
              type="submit"
              disabled={isLoading}
              whileTap={{ scale: 0.98 }}
              className="w-full mt-2 py-3 bg-[#0097A7] hover:bg-[#00838F] text-white text-xs font-bold rounded-xl shadow-md transition-colors flex items-center justify-center gap-2 cursor-pointer disabled:opacity-75 disabled:cursor-wait"
            >
              {isLoading ? (
                <div className="w-4.5 h-4.5 border-2 border-white border-t-transparent rounded-full animate-spin" />
              ) : (
                <>
                  <span>Xác Nhận Đăng Nhập</span>
                  <ArrowRight size={14} />
                </>
              )}
            </motion.button>
          </form>

          {/* Quick Admin accounts hints info banner */}
          <div className="mt-5 p-3.5 bg-slate-50/50 dark:bg-slate-950/30 rounded-xl border border-slate-100 dark:border-slate-850 text-[11px] text-slate-500 dark:text-slate-400 flex flex-col gap-0.5">
            <span className="font-bold text-slate-705 dark:text-slate-300">Tài khoản quản trị viên thử nghiệm:</span>
            <span>⏱️ Email: <strong className="font-mono text-[#0097A7]">admin@assethub.com</strong></span>
            <span>🔑 Mật khẩu: <strong className="font-mono text-[#0097A7]">admin123</strong></span>
          </div>

          <div className="mt-6 text-center text-xs text-slate-500">
            Chưa có tài khoản quản lý?{' '}
            <Link to="/register" className="text-[#0097A7] font-semibold hover:underline">
              Đăng ký mới
            </Link>
          </div>
        </div>
      </motion.div>
    </div>
  );
};
