import React, { createContext, useContext, useEffect, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { apiRequest, clearToken, setToken } from '../utils/api';

const AuthContext = createContext();

const USER_KEY = '@sbp_user';

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [mode, setMode] = useState('offline'); // 'offline' | 'api'

  useEffect(() => {
    const loadUser = async () => {
      try {
        const storedUser = await AsyncStorage.getItem(USER_KEY);
        if (storedUser) {
          const parsed = JSON.parse(storedUser);
          setUser(parsed);
          setMode(parsed?.mode || 'offline');
        }
      } catch (e) {
        console.warn('Failed to load user', e);
      } finally {
        setLoading(false);
      }
    };
    loadUser();
  }, []);

  const register = async ({ name, email, password }) => {
    // Try API first; fallback to offline if backend isn't reachable.
    try {
      const data = await apiRequest('/api/auth/register', {
        method: 'POST',
        body: { name, email, password }
      });
      await setToken(data.token);
      const userData = { ...data.user, mode: 'api' };
      await AsyncStorage.setItem(USER_KEY, JSON.stringify(userData));
      setUser(userData);
      setMode('api');
      return;
    } catch (e) {
      const userData = { id: Date.now().toString(), name, email, password, mode: 'offline' };
      await AsyncStorage.setItem(USER_KEY, JSON.stringify(userData));
      setUser(userData);
      setMode('offline');
    }
  };

  const login = async ({ email, password }) => {
    // Try API first; fallback to offline if backend isn't reachable.
    try {
      const data = await apiRequest('/api/auth/login', {
        method: 'POST',
        body: { email, password }
      });
      await setToken(data.token);
      const userData = { ...data.user, mode: 'api' };
      await AsyncStorage.setItem(USER_KEY, JSON.stringify(userData));
      setUser(userData);
      setMode('api');
      return;
    } catch (e) {
      const storedUser = await AsyncStorage.getItem(USER_KEY);
      if (!storedUser) {
        throw new Error('No registered user found. Please register first.');
      }
      const parsed = JSON.parse(storedUser);
      if (parsed.email !== email || parsed.password !== password) {
        throw new Error('Invalid credentials');
      }
      setUser(parsed);
      setMode(parsed?.mode || 'offline');
    }
  };

  const logout = async () => {
    await clearToken();
    await AsyncStorage.removeItem(USER_KEY);
    setUser(null);
    setMode('offline');
  };

  return (
    <AuthContext.Provider value={{ user, loading, register, login, logout, mode }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);

