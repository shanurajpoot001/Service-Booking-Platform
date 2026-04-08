import { Platform } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

const TOKEN_KEY = '@sbp_token';

// For Android emulator: use 10.0.2.2 to reach host machine.
// For physical device: set this to your PC LAN IP, e.g. http://192.168.1.10:5001
const DEFAULT_API_BASE =
  Platform.OS === 'android'
    ? 'http://10.229.233.176:5001'
    : 'http://localhost:5001';

export const getApiBaseUrl = async () => {
  const override = await AsyncStorage.getItem('@sbp_api_base');
  return override || DEFAULT_API_BASE;
};

export const setApiBaseUrl = async (url) => {
  await AsyncStorage.setItem('@sbp_api_base', url);
};

export const getToken = async () => AsyncStorage.getItem(TOKEN_KEY);
export const setToken = async (token) => AsyncStorage.setItem(TOKEN_KEY, token);
export const clearToken = async () => AsyncStorage.removeItem(TOKEN_KEY);

export async function apiRequest(path, { method = 'GET', body, auth = false } = {}) {
  const base = await getApiBaseUrl();
  const headers = { 'Content-Type': 'application/json' };
  if (auth) {
    const token = await getToken();
    if (token) headers.Authorization = `Bearer ${token}`;
  }

  const res = await fetch(`${base}${path}`, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined
  });

  const text = await res.text();
  const data = text ? JSON.parse(text) : null;
  if (!res.ok) {
    const message = data?.message || `Request failed (${res.status})`;
    const err = new Error(message);
    err.status = res.status;
    throw err;
  }
  return data;
}

