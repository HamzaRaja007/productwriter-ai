import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { api } from '../services/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [quota, setQuota] = useState(null);
  const [loading, setLoading] = useState(true);

  const loadUser = useCallback(async () => {
    const token = localStorage.getItem('pw_token');
    if (!token) {
      setLoading(false);
      return;
    }
    try {
      const data = await api.getMe();
      setUser(data.user);
      setQuota(data.user.quota);
    } catch {
      localStorage.removeItem('pw_token');
      setUser(null);
      setQuota(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadUser();
  }, [loadUser]);

  const login = async (email, password) => {
    const data = await api.login({ email, password });
    localStorage.setItem('pw_token', data.token);
    setUser(data.user);
    setQuota(data.user.quota);
    return data.user;
  };

  const register = async (name, email, password) => {
    const data = await api.register({ name, email, password });
    localStorage.setItem('pw_token', data.token);
    setUser(data.user);
    setQuota(data.user.quota);
    return data.user;
  };

  const logout = () => {
    localStorage.removeItem('pw_token');
    setUser(null);
    setQuota(null);
  };

  const updateQuota = (newQuota) => {
    if (newQuota) setQuota(newQuota);
  };

  return (
    <AuthContext.Provider
      value={{ user, quota, loading, login, register, logout, updateQuota, refreshUser: loadUser }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
