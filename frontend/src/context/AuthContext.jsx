import { createContext, useContext, useEffect, useState } from 'react';
import { api } from '../api.js';

const AuthContext = createContext(null);
export const useAuth = () => useContext(AuthContext);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(!!localStorage.getItem('gharse_token'));

  // Restore the session from a stored token on first load
  useEffect(() => {
    if (!localStorage.getItem('gharse_token')) return;
    api('/auth/me')
      .then(setUser)
      .catch(() => localStorage.removeItem('gharse_token'))
      .finally(() => setLoading(false));
  }, []);

  const login = async (email, password) => {
    const data = await api('/auth/login', { method: 'POST', body: { email, password } });
    localStorage.setItem('gharse_token', data.token);
    setUser(data.user);
    return data.user;
  };

  const register = async (form) => {
    const data = await api('/auth/register', { method: 'POST', body: form });
    localStorage.setItem('gharse_token', data.token);
    setUser(data.user);
    return data.user;
  };

  const logout = () => {
    localStorage.removeItem('gharse_token');
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout, setUser }}>
      {children}
    </AuthContext.Provider>
  );
}
