import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

interface PrivateRouteProps {
  children: React.ReactNode;
  allowedRoles?: Array<'admin' | 'hr' | 'project_manager' | 'analyst' | 'viewer'>;
}

export const PrivateRoute: React.FC<PrivateRouteProps> = ({ children, allowedRoles }) => {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-slate-950">
        <div className="flex flex-col items-center gap-3">
          <div className="w-10 h-10 border-4 border-[#0097A7] border-t-transparent rounded-full animate-spin" />
          <span className="text-xs text-slate-500 font-mono tracking-widest uppercase">Đang tải cấu hình...</span>
        </div>
      </div>
    );
  }

  if (!user) {
    // Save previous path location to easily redirect after logging in
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-slate-50 dark:bg-slate-950 p-6">
        <div className="max-w-md w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-8 text-center space-y-4">
          <div className="w-16 h-16 bg-red-100 dark:bg-red-950/40 text-red-600 dark:text-red-400 rounded-2xl mx-auto flex items-center justify-center font-bold text-2xl">!</div>
          <h2 className="text-lg font-extrabold text-slate-900 dark:text-white">Quyền Truy Cập Bị Từ Chối</h2>
          <p className="text-xs text-slate-500 leading-relaxed">
            Bạn không có đủ vai trò đặc quyền để xem phân hệ này. Vui lòng liên hệ Người quản trị hệ thống hoặc chuyển đổi tài khoản.
          </p>
          <button 
            onClick={() => window.location.href = '/'}
            className="px-6 py-2.5 bg-[#0097A7] hover:bg-[#00838F] text-white rounded-xl text-xs font-bold transition-all w-full cursor-pointer"
          >
            Về Trang Chủ
          </button>
        </div>
      </div>
    );
  }

  return <>{children}</>;
};
