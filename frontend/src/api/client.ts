import axios from 'axios';

const TOKEN_KEY = 'streamops_jwt';
const USER_KEY = 'streamops_user';

export const getStoredToken = (): string | null => localStorage.getItem(TOKEN_KEY);

export const setAuthSession = (token: string, user: { username: string; fullName: string; role: string }) => {
  localStorage.setItem(TOKEN_KEY, token);
  localStorage.setItem(USER_KEY, JSON.stringify(user));
};

export const getStoredUser = (): { username: string; fullName: string; role: string } | null => {
  const raw = localStorage.getItem(USER_KEY);
  if (!raw) return null;
  try {
    return JSON.parse(raw);
  } catch {
    return null;
  }
};

export const clearAuthSession = () => {
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(USER_KEY);
};

export const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:8080/api',
  headers: {
    'Content-Type': 'application/json',
  },
});

api.interceptors.request.use((config) => {
  const token = getStoredToken();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401 || err.response?.status === 403) {
      const isAuthRoute = err.config?.url?.includes('/auth/');
      if (!isAuthRoute) {
        clearAuthSession();
        window.dispatchEvent(new Event('streamops:unauthorized'));
      }
    }
    return Promise.reject(err);
  }
);

export const extractErrorMessage = (err: unknown): string => {
  if (axios.isAxiosError(err)) {
    const data = err.response?.data as { message?: string; details?: Record<string, string> } | undefined;
    if (data?.details) {
      return Object.values(data.details).join(' · ');
    }
    if (data?.message) return data.message;
    if (err.code === 'ERR_NETWORK') {
      return 'No se pudo conectar con el servidor backend (http://localhost:8080)';
    }
  }
  return 'Ocurrió un error inesperado';
};
