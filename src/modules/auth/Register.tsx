import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { motion } from 'motion/react';
import { User, Mail, KeyRound, AlertCircle, ArrowLeft, ArrowRight, CheckCircle2 } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

export const Register: React.FC = () => {
  const { register } = useAuth();
  const navigate = useNavigate();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    // Initial input checks
    if (!name.trim() || !email.trim() || !password || !confirmPassword) {
      setError('Vui lòng điền đầy đủ các thông tin được yêu cầu.');
      return;
    }

    if (!email.includes('@')) {
      setError('Định dạng địa chỉ email không hợp lệ.');
      return;
    }

    if (password.length < 6) {
      setError('Mật khẩu quản trị tối thiểu phải dài 6 ký tự.');
      return;
    }

    if (password !== confirmPassword) {
      setError('Mật khẩu xác nhận không khớp với mật khẩu đã nhập.');
      return;
    }

    setIsLoading(true);

    try {
      await register(name.trim(), email.trim(), password);
      setSuccess(true);
      setTimeout(() => {
        navigate(`/verify-email?email=${encodeURIComponent(email.trim())}`);
      }, 2000); // 2000ms transition to OTP verification page
    } catch (err: any) {
      setError(err?.message || 'Có lỗi trong việc khởi tạo tài khoản mới.');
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
        <div className="text-center mb-8">
          <Link to="/login" className="inline-flex items-center gap-1 text-xs font-semibold text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 mb-4 transition-colors">
            <ArrowLeft size={13} />
            Quay lại Đăng nhập
          </Link>
          <h1 className="text-2xl font-black tracking-tight text-slate-900 dark:text-white font-sans">
            TẠO TÀI KHOẢN MỚI
          </h1>
          <p className="text-xs text-slate-400 dark:text-slate-500 font-mono tracking-wider uppercase mt-1">
            Gửi yêu cầu gia nhập mạng lưới PLUTUS
          </p>
        </div>

        <div className="bg-white dark:bg-slate-900 border border-slate-250/60 dark:border-slate-800/80 rounded-3xl p-8 shadow-xl relative overflow-hidden">
          <div className="absolute top-0 left-0 right-0 h-[3px] bg-gradient-to-r from-teal-400 to-[#0097A7]" />

          {success ? (
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="py-10 text-center space-y-4"
            >
              <div className="w-16 h-16 bg-emerald-100 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400 rounded-full mx-auto flex items-center justify-center">
                <CheckCircle2 size={32} />
              </div>
              <div>
                <h3 className="text-lg font-bold text-slate-900 dark:text-white">Đăng Ký Thành Công!</h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-2 leading-relaxed">
                  Hồ sơ tài khoản đã được tạo. Hệ thống đã gửi một email chứa mã xác thực OTP kích hoạt.
                </p>
                <div className="mt-4 px-4 py-2 bg-slate-50 dark:bg-slate-950/60 rounded-xl inline-block max-w-[280px]">
                  <span className="text-[10px] text-slate-400 font-mono">ĐANG CHUYỂN HƯỚNG SANG MÀN HÌNH NHẬP MÃ...</span>
                </div>
              </div>
            </motion.div>
          ) : (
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

              {/* Your Name Field */}
              <div className="space-y-1.5">
                <label className="text-[11px] font-bold text-slate-400 dark:text-slate-500 font-mono uppercase tracking-wider block">
                  Họ và tên của bạn
                </label>
                <div className="relative flex items-center bg-slate-50 dark:bg-slate-950/45 border border-slate-200 dark:border-slate-800 rounded-xl px-3.5 py-2.5 focus-within:border-[#0097A7] focus-within:ring-1 focus-within:ring-[#0097A7]/20 transition-all">
                  <User size={15} className="text-slate-400 mr-2.5" />
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Nguyễn Văn A"
                    className="w-full bg-transparent text-xs text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 outline-none"
                    required
                  />
                </div>
              </div>

              {/* Email Address Field */}
              <div className="space-y-1.5">
                <label className="text-[11px] font-bold text-slate-400 dark:text-slate-500 font-mono uppercase tracking-wider block">
                  Địa chỉ Email doanh nghiệp
                </label>
                <div className="relative flex items-center bg-slate-50 dark:bg-slate-950/45 border border-slate-200 dark:border-slate-800 rounded-xl px-3.5 py-2.5 focus-within:border-[#0097A7] focus-within:ring-1 focus-within:ring-[#0097A7]/20 transition-all">
                  <Mail size={15} className="text-slate-400 mr-2.5" />
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="example@co.com"
                    className="w-full bg-transparent text-xs text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 outline-none"
                    required
                  />
                </div>
              </div>

              {/* Password Setting Fields */}
              <div className="space-y-1.5">
                <label className="text-[11px] font-bold text-slate-400 dark:text-slate-500 font-mono uppercase tracking-wider block">
                  Thiết lập Mật khẩu mới
                </label>
                <div className="relative flex items-center bg-slate-50 dark:bg-slate-950/45 border border-slate-200 dark:border-slate-800 rounded-xl px-3.5 py-2.5 focus-within:border-[#0097A7] focus-within:ring-1 focus-within:ring-[#0097A7]/20 transition-all">
                  <KeyRound size={15} className="text-slate-400 mr-2.5" />
                  <input
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Tối thiểu 6 ký tự"
                    className="w-full bg-transparent text-xs text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 outline-none"
                    required
                  />
                </div>
              </div>

              {/* Confirm Password Verification Field */}
              <div className="space-y-1.5">
                <label className="text-[11px] font-bold text-slate-400 dark:text-slate-500 font-mono uppercase tracking-wider block">
                  Xác nhận lại mật khẩu
                </label>
                <div className="relative flex items-center bg-slate-50 dark:bg-slate-950/45 border border-slate-200 dark:border-slate-800 rounded-xl px-3.5 py-2.5 focus-within:border-[#0097A7] focus-within:ring-1 focus-within:ring-[#0097A7]/20 transition-all">
                  <KeyRound size={15} className="text-slate-400 mr-2.5" />
                  <input
                    type="password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Nhập lại mật khẩu"
                    className="w-full bg-transparent text-xs text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 outline-none"
                    required
                  />
                </div>
              </div>

              <motion.button
                type="submit"
                disabled={isLoading}
                whileTap={{ scale: 0.98 }}
                className="w-full mt-4 py-3 bg-[#0097A7] hover:bg-[#00838F] text-white text-xs font-bold rounded-xl shadow-md transition-colors flex items-center justify-center gap-2 cursor-pointer disabled:opacity-75 disabled:cursor-wait"
              >
                {isLoading ? (
                  <div className="w-4.5 h-4.5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                ) : (
                  <>
                    <span>Đăng Ký Hồ Sơ</span>
                    <ArrowRight size={14} />
                  </>
                )}
              </motion.button>
            </form>
          )}

          {!success && (
            <div className="mt-6 text-center text-xs text-slate-500">
              Đã sở hữu tài khoản quản lý?{' '}
              <Link to="/login" className="text-[#0097A7] font-semibold hover:underline">
                Đăng nhập
              </Link>
            </div>
          )}
        </div>
      </motion.div>
    </div>
  );
};
