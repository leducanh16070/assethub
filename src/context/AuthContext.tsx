import React, { createContext, useContext, useState, useEffect } from 'react';

export interface User {
  id: string;
  name: string;
  email: string;
  role: 'admin' | 'user';
  token?: string;
}

interface AuthContextType {
  user: User | null;
  loading: boolean;
  login: (email: string, passwordConfirm: string) => Promise<boolean>;
  register: (name: string, email: string, passwordConfirm: string) => Promise<boolean>;
  logout: () => void;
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

    // Insert Default admin@assethub.com mock user if not exists
    const usersJson = localStorage.getItem('app_users');
    let users = usersJson ? JSON.parse(usersJson) : [];
    const adminExists = users.some((u: any) => u.email === 'admin@assethub.com');
    if (!adminExists) {
      users.push({
        id: 'admin-default',
        name: 'Quản trị viên (Admin)',
        email: 'admin@assethub.com',
        password: 'admin123',
        role: 'admin'
      });
      localStorage.setItem('app_users', JSON.stringify(users));
    }

    setLoading(false);
  }, []);

  const login = async (email: string, passwordConfirm: string): Promise<boolean> => {
    const usersJson = localStorage.getItem('app_users');
    const users = usersJson ? JSON.parse(usersJson) : [];
    
    const matched = users.find(
      (u: any) => u.email.toLowerCase() === email.toLowerCase() && u.password === passwordConfirm
    );

    if (matched) {
      const loggedUser: User = {
        id: matched.id,
        name: matched.name,
        email: matched.email,
        role: matched.role,
        token: 'mock-jwt-token-' + Math.random().toString(36).substring(7)
      };
      
      localStorage.setItem('auth_user', JSON.stringify(loggedUser));
      setUser(loggedUser);
      return true;
    }
    return false;
  };

  const register = async (name: string, email: string, passwordConfirm: string): Promise<boolean> => {
    const usersJson = localStorage.getItem('app_users');
    let users = usersJson ? JSON.parse(usersJson) : [];

    const emailTaken = users.some((u: any) => u.email.toLowerCase() === email.toLowerCase());
    if (emailTaken) {
      throw new Error('Email này đã được đăng ký bởi thành viên khác.');
    }

    // First user is Admin, others are standard User
    const role = users.length === 0 ? 'admin' : 'user';
    const newUser = {
      id: 'usr-' + Date.now().toString(36),
      name,
      email,
      password: passwordConfirm,
      role
    };

    users.push(newUser);
    localStorage.setItem('app_users', JSON.stringify(users));
    return true;
  };

  const logout = () => {
    localStorage.removeItem('auth_user');
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout }}>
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
