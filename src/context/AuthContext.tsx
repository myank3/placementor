import React, { createContext, useContext, useEffect, useState } from 'react';
import { api } from '../api/client';

export interface UserInfo {
  id: string;
  email: string;
  name: string;
  role: 'Admin' | 'User' | string;
}

interface AuthContextType {
  user: UserInfo | null;
  loading: boolean;
  loginWithToken: (token: string) => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | null>(null);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<UserInfo | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchMe = async () => {
    const token = localStorage.getItem('pm_access_token');
    if (!token) {
      setUser(null);
      setLoading(false);
      return;
    }
    try {
      const { data } = await api.get<UserInfo>('/api/Auth/me');
      setUser(data);
    } catch {
      localStorage.removeItem('pm_access_token');
      setUser(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMe();
  }, []);

  const loginWithToken = async (token: string) => {
    localStorage.setItem('pm_access_token', token);
    await fetchMe();
  };

  const logout = async () => {
    try {
      await api.post('/api/Auth/logout');
    } catch {}
    localStorage.removeItem('pm_access_token');
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, loading, loginWithToken, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be inside AuthProvider');
  return ctx;
};