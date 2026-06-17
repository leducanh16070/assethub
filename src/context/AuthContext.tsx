import React, { createContext, useContext, useState, useEffect } from 'react';
import api from '../services/api';

export interface User {
  id: string;
  name: string;
  email: string;
  role: 'admin' | 'hr' | 'project_manager' | 'analyst' | 'viewer';
  token?: string;
  projects: string[];
}

interface AuthContextType {
  user: User | null;
  loading: boolean;
  login: (email: string, passwordConfirm: string) => Promise<boolean>;
  register: (name: string, email: string, passwordConfirm: string) => Promise<boolean>;
  verifyEmail: (email: string, code: string) => Promise<boolean>;
  resendVerification: (email: string) => Promise<boolean>;
  logout: () => void;
  logAction: (action: string, targetType: string, targetId?: string, description?: string) => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  // Load user session on boot
  useEffect(() => {
    const savedUser = localStorage.getItem('auth_user');
    if (savedUser) {
      try {
        setUser(JSON.parse(savedUser));
      } catch (error) {
        console.error('Failed to parse active user session', error);
      }
    }
    setLoading(false);
  }, []);

  const login = async (email: string, passwordConfirm: string): Promise<boolean> => {
    try {
      const response = await api.post('/auth/login', {
        email,
        password: passwordConfirm
      });
      
      const loggedUser: User = response.data;
      if (loggedUser && (loggedUser.token || (response.data as any).access_token || (response.data as any).accessToken)) {
        const tokenVal = loggedUser.token || (response.data as any).access_token || (response.data as any).accessToken;
        const mappedUser = { ...loggedUser, token: tokenVal };
        localStorage.setItem('auth_user', JSON.stringify(mappedUser));
        localStorage.setItem('access_token', tokenVal);
        localStorage.setItem('refresh_token', response.data.refreshToken || response.data.refresh_token || 'mock-refresh-token');
        setUser(mappedUser);
        return true;
      }
      return false;
    } catch (error: any) {
      console.error('Authentication attempt failed:', error.response?.data || error.message);
      if (error.response?.data?.unactivated) {
        const enrichedError = new Error(error.response.data.error || 'Tài khoản chưa được kích hoạt.');
        (enrichedError as any).unactivated = true;
        (enrichedError as any).email = error.response.data.email || email;
        throw enrichedError;
      }
      throw new Error(error.response?.data?.error || 'Tài khoản hoặc mật khẩu không chính xác.');
    }
  };

  const register = async (name: string, email: string, passwordConfirm: string): Promise<boolean> => {
    try {
      const response = await api.post('/auth/register', {
        name,
        email,
        password: passwordConfirm
      });
      return response.status === 201 || response.status === 200;
    } catch (error: any) {
      console.error('Registration attempt failed:', error.response?.data || error.message);
      throw new Error(error.response?.data?.error || 'Có lỗi khi khởi tạo tài khoản mới.');
    }
  };

  const verifyEmail = async (email: string, code: string): Promise<boolean> => {
    try {
      const response = await api.post('/auth/verify-email', { email, code });
      const { success, token, user: loggedUser } = response.data;
      if (success && token && loggedUser) {
        const mappedUser = { ...loggedUser, token };
        localStorage.setItem('auth_user', JSON.stringify(mappedUser));
        localStorage.setItem('access_token', token);
        localStorage.setItem('refresh_token', 'mock-refresh-token');
        setUser(mappedUser);
        return true;
      }
      return false;
    } catch (error: any) {
      console.error('Email verification failed:', error.response?.data || error.message);
      throw new Error(error.response?.data?.error || 'Mã xác thực không đúng, đã dùng hoặc hết hạn.');
    }
  };

  const resendVerification = async (email: string): Promise<boolean> => {
    try {
      const response = await api.post('/auth/resend-verification', { email });
      return response.status === 201 || response.status === 200;
    } catch (error: any) {
      console.error('Resend verification failed:', error.response?.data || error.message);
      throw new Error(error.response?.data?.error || 'Có lỗi khi yêu cầu gửi lại mã kích hoạt.');
    }
  };

  const logout = async () => {
    if (user) {
      // Log logout event to the backend before clearing state
      try {
        await logAction('LOGOUT', 'USER', user.id, `Đăng xuất khỏi tài khoản của ${user.name}`);
      } catch (e) {
        console.warn('Silent fallback logout audit');
      }
    }
    localStorage.removeItem('auth_user');
    localStorage.removeItem('access_token');
    localStorage.removeItem('refresh_token');
    setUser(null);
  };

  const logAction = async (action: string, targetType: string, targetId?: string, description?: string) => {
    if (!user) return;
    try {
      await api.post('/audit-logs/log', {
        userId: user.id,
        action,
        targetType,
        targetId,
        details: {
          description: description || `${user.name} thực hiện ${action} trên ${targetType}`,
          ip: '127.0.0.1', // Mocked or fetched
          userAgent: navigator.userAgent
        }
      });
    } catch (err) {
      console.warn('Failed to record security audit log entry client-side', err);
    }
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, register, verifyEmail, resendVerification, logout, logAction }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
