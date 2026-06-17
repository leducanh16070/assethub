import React, { useState, useEffect } from 'react';
import { useNavigate, useSearchParams, Link } from 'react-router-dom';
import { motion } from 'motion/react';
import { ShieldCheck, Mail, ArrowLeft, RefreshCw, AlertCircle, CheckCircle2, KeyRound } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

export const VerifyEmail: React.FC = () => {
  const { verifyEmail, resendVerification } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const [email, setEmail] = useState('');
  const [code, setCode] = useState('');
  const [isEditingEmail, setIsEditingEmail] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  
  // SMTP Redelivery Rate Limiting Cooldown (60 seconds)
  const [resendCooldown, setResendCooldown] = useState(0);
  const [resendMessage, setResendMessage] = useState<string | null>(null);

  useEffect(() => {
    const emailParam = searchParams.get('email');
    if (emailParam) {
      setEmail(emailParam);
    } else {
      setIsEditingEmail(true); // default to let them type their email if none provided
    }
  }, [searchParams]);

  // Handle the countdown timer for redelivery
  useEffect(() => {
    if (resendCooldown <= 0) return;
    const interval = setInterval(() => {
      setResendCooldown((prev) => prev - 1);
    }, 1000);
    return () => clearInterval(interval);
  }, [resendCooldown]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setResendMessage(null);

    if (!email.trim()) {
      setError('Vui lòng điền địa chỉ email của bạn.');
      return;
    }

    if (!code.trim() || code.trim().length !== 6) {
      setError('Mã xác thực OTP phải có đúng 6 chữ số.');
      return;
    }

    setIsLoading(true);

    try {
      const isOk = await verifyEmail(email.trim(), code.trim());
      if (isOk) {
        setSuccess(true);
        setTimeout(() => {
          navigate('/'); // Auto-login logs user details and redirects directly to dashboard
        }, 2000);
      }
    } catch (err: any) {
      setError(err?.message || 'Xác thực không thành công. Vui lòng xác minh lại mã OTP.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleResend = async () => {
    if (resendCooldown > 0) return;
    setError(null);
    setResendMessage(null);

    if (!email.trim() || !email.includes('@')) {
      setError('Vui lòng nhập địa chỉ email hợp lệ để nhận mã.');
      return;
    }

    setIsLoading(true);

    try {
      await resendVerification(email.trim());
      setResendCooldown(60); // rate limit 60 seconds
      setResendMessage('Mã OTP mới đã được gửi lại vào email của bạn.');
    } catch (err: any) {
      setError(err?.message || 'Không thể gửi lại mã kích hoạt vào lúc này.');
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
        <div className="text-center mb-8 font-sans">
          <Link to="/login" className="inline-flex items-center gap-1 text-xs font-semibold text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 mb-4 transition-colors">
            <ArrowLeft size={13} />
            Quay lại Đăng nhập
          </Link>
          <h1 className="text-2xl font-black tracking-tight text-slate-900 dark:text-white uppercase">
            KÍCH HOẠT TÀI KHOẢN
          </h1>
          <p className="text-xs text-slate-400 dark:text-slate-500 font-mono tracking-wider uppercase mt-1">
            Chốt bảo mật sở hữu trí tuệ & tài sản AssetHub
          </p>
        </div>

        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800/80 rounded-3xl p-8 shadow-xl relative overflow-hidden">
          <div className="absolute top-0 left-0 right-0 h-[3px] bg-gradient-to-r from-teal-400 to-[#0097A7]" />

          {success ? (
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="py-10 text-center space-y-4 font-sans"
            >
              <div className="w-16 h-16 bg-teal-100 dark:bg-teal-950/40 text-[#0097A7] rounded-full mx-auto flex items-center justify-center">
                <CheckCircle2 size={32} />
              </div>
              <div>
                <h3 className="text-lg font-bold text-slate-900 dark:text-white">Kích Hoạt Thành Công!</h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-2 leading-relaxed">
                  Tài khoản của bạn đã được kích hoạt hoàn tất. Đang chuyển hướng tự động sang Trang tổng quan...
                </p>
              </div>
            </motion.div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-5">
              {error && (
                <motion.div
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="flex items-start gap-2.5 p-3.5 bg-red-50 dark:bg-red-950/20 text-red-600 dark:text-red-400 rounded-xl border border-red-150/40 dark:border-red-900/60 text-xs"
                >
                  <AlertCircle size={15} className="flex-shrink-0 mt-0.5" />
                  <span className="leading-normal">{error}</span>
                </motion.div>
              )}

              {resendMessage && (
                <motion.div
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="flex items-start gap-2.5 p-3.5 bg-emerald-50 dark:bg-emerald-950/20 text-emerald-600 dark:text-emerald-400 rounded-xl border border-emerald-150/40 dark:border-emerald-900/60 text-xs"
                >
                  <CheckCircle2 size={15} className="flex-shrink-0 mt-0.5" />
                  <span className="leading-normal">{resendMessage}</span>
                </motion.div>
              )}

              {/* Recipient Email Address Block */}
              <div className="space-y-1.5 font-sans">
                <div className="flex items-center justify-between">
                  <label className="text-[11px] font-bold text-slate-400 dark:text-slate-500 font-mono uppercase tracking-wider block">
                    ĐỊA CHỈ EMAIL KÍCH HOẠT
                  </label>
                  <button
                    type="button"
                    onClick={() => setIsEditingEmail(!isEditingEmail)}
                    className="text-[10px] text-[#0097A7] hover:underline font-semibold"
                  >
                    {isEditingEmail ? 'Khóa Email' : 'Thay đổi'}
                  </button>
                </div>

                {isEditingEmail ? (
                  <div className="relative flex items-center bg-slate-50 dark:bg-slate-950/45 border border-slate-200 dark:border-slate-800 rounded-xl px-3.5 py-2.5 focus-within:border-[#0097A7] focus-within:ring-1 focus-within:ring-[#0097A7]/20 transition-all">
                    <Mail size={15} className="text-slate-400 mr-2.5" />
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="example@assethub.com"
                      className="w-full bg-transparent text-xs text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 outline-none"
                      required
                    />
                  </div>
                ) : (
                  <div className="flex items-center gap-2 p-3 bg-slate-50 dark:bg-slate-950/60 border border-slate-150 dark:border-slate-800/60 rounded-xl text-slate-700 dark:text-slate-300">
                    <Mail size={14} className="text-slate-400 flex-shrink-0" />
                    <span className="text-xs font-semibold truncate">{email || 'Chưa nhập email'}</span>
                  </div>
                )}
              </div>

              {/* OTP Input Block */}
              <div className="space-y-1.5 font-sans">
                <label className="text-[11px] font-bold text-slate-400 dark:text-slate-500 font-mono uppercase tracking-wider block text-center mb-1">
                  MÃ XÁC THỰC (GỒM 6 SỐ)
                </label>
                <div className="relative flex items-center bg-slate-50 dark:bg-slate-950/45 border border-slate-200 dark:border-slate-800 rounded-xl px-3.5 py-3 focus-within:border-[#0097A7] focus-within:ring-1 focus-within:ring-[#0097A7]/20 transition-all">
                  <KeyRound size={15} className="text-slate-400 mr-3.5" />
                  <input
                    type="text"
                    value={code}
                    onChange={(e) => {
                      // Filter for numbers only, max length 6
                      const val = e.target.value.replace(/[^0-9]/g, '').slice(0, 6);
                      setCode(val);
                    }}
                    placeholder="MÃ OTP SỐ"
                    maxLength={6}
                    className="w-full bg-transparent text-center text-lg font-mono font-bold tracking-[0.5em] text-slate-900 dark:text-white placeholder-slate-300 dark:placeholder-slate-700 outline-none placeholder:text-xs placeholder:font-sans placeholder:tracking-normal"
                    required
                  />
                </div>
                <p className="text-[10px] text-slate-400 dark:text-slate-500 text-center mt-1">
                  Nhập đủ 6 Chữ số kiểm tra nhận được từ email gửi bởi hệ thống
                </p>
              </div>

              {/* Action Buttons Block */}
              <div className="space-y-3 font-sans pt-2">
                <motion.button
                  type="submit"
                  disabled={isLoading}
                  whileTap={{ scale: 0.98 }}
                  className="w-full py-3 bg-[#0097A7] hover:bg-[#00838F] text-white text-xs font-bold rounded-xl shadow-md transition-colors flex items-center justify-center gap-2 cursor-pointer disabled:opacity-75 disabled:cursor-wait"
                >
                  {isLoading ? (
                    <div className="w-4.5 h-4.5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  ) : (
                    <>
                      <ShieldCheck size={15} />
                      <span>XÁC THỰC KÍCH HOẠT</span>
                    </>
                  )}
                </motion.button>

                <button
                  type="button"
                  disabled={isLoading || resendCooldown > 0}
                  onClick={handleResend}
                  className="w-full py-2.5 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 text-xs font-semibold rounded-xl transition-all flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <RefreshCw size={12} className={resendCooldown > 0 ? 'animate-pulse' : ''} />
                  <span>
                    {resendCooldown > 0 ? `Gửi lại mã kích hoạt (${resendCooldown}s)` : 'Gửi lại mã kích hoạt'}
                  </span>
                </button>
              </div>
            </form>
          )}

          {!success && (
            <div className="mt-6 text-center text-xs text-slate-500 font-sans">
              Quay lại trang{' '}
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
