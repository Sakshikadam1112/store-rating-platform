import React, { createContext, useContext, useEffect, useState } from 'react';
import * as api from '../api/endpoints';

/**
 * AuthContext
 * @typedef {Object} User
 * @property {number} id
 * @property {string} email
 * @property {string} role
 */

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try {
      const raw = localStorage.getItem('user');
      return raw ? JSON.parse(raw) : null;
    } catch (e) {
      return null;
    }
  });
  const [token, setToken] = useState(() => localStorage.getItem('token') || null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    async function rehydrate() {
      if (!token) return;
      setLoading(true);
      try {
        const res = await api.getMe();
        setUser(res.data || res);
        localStorage.setItem('user', JSON.stringify(res.data || res));
      } catch (err) {
        setUser(null);
        setToken(null);
        localStorage.removeItem('token');
        localStorage.removeItem('user');
      } finally {
        setLoading(false);
      }
    }
    rehydrate();
  }, [token]);

  async function login(credentials) {
    setLoading(true);
    const res = await api.login(credentials.email, credentials.password);
    const tokenValue = res.data.token || res.token || (res.data && res.data.token);
    const userValue = res.data.user || res.user || (res.data && res.data.user) || res.data;
    if (tokenValue) {
      setToken(tokenValue);
      localStorage.setItem('token', tokenValue);
    }
    if (userValue) {
      setUser(userValue);
      localStorage.setItem('user', JSON.stringify(userValue));
    }
    setLoading(false);
    return { token: tokenValue, user: userValue };
  }

  function logout() {
    setUser(null);
    setToken(null);
    try {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
    } catch (e) {}
    window.location.href = '/login';
  }

  async function register(data) {
    setLoading(true);
    const res = await api.register(data);
    setLoading(false);
    const tokenValue = res.data?.token || res.token || (res.data && res.data.token);
    const userValue = res.data?.user || res.user || (res.data && res.data.user) || res.data;
    if (tokenValue) {
      setToken(tokenValue);
      localStorage.setItem('token', tokenValue);
    }
    if (userValue) {
      setUser(userValue);
      localStorage.setItem('user', JSON.stringify(userValue));
    }
    return res;
  }

  function updateUser(partial) {
    const updated = { ...(user || {}), ...partial };
    setUser(updated);
    try { localStorage.setItem('user', JSON.stringify(updated)); } catch (e) {}
  }

  return (
    <AuthContext.Provider value={{ user, token, loading, login, logout, register, updateUser }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}

export default AuthProvider;
