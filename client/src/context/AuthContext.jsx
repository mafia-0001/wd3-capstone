import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { api } from '../api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('moneymaker_token');
    if (!token) {
      setLoading(false);
      return;
    }
    api('/auth/me')
      .then((result) => setUser(result.data.user))
      .catch(() => localStorage.removeItem('moneymaker_token'))
      .finally(() => setLoading(false));
  }, []);

  async function login(email, password) {
    const result = await api('/auth/login', { method: 'POST', body: { email, password } });
    localStorage.setItem('moneymaker_token', result.data.token);
    setUser(result.data.user);
    return result.data.user;
  }

  async function register(values) {
    const result = await api('/auth/register', { method: 'POST', body: values });
    localStorage.setItem('moneymaker_token', result.data.token);
    setUser(result.data.user);
    return result.data.user;
  }

  function logout() {
    localStorage.removeItem('moneymaker_token');
    setUser(null);
  }

  const value = useMemo(() => ({ user, setUser, loading, login, register, logout }), [user, loading]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used inside AuthProvider.');
  return context;
}
