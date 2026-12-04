import axios from 'axios';

const API_BASE = import.meta.env.VITE_API_URL || 'https://localhost:7148';

export const api = axios.create({
  baseURL: API_BASE,
  withCredentials: true,
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('pm_access_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (res) => res,
  async (err) => {
    const original = err.config;
    if (err.response?.status === 401 && !original._retry && !original.url?.includes('/api/Auth/')) {
      original._retry = true;
      try {
        const { data } = await axios.post(`${API_BASE}/api/Auth/refresh`, {}, { withCredentials: true });
        localStorage.setItem('pm_access_token', data.accessToken);
        original.headers.Authorization = `Bearer ${data.accessToken}`;
        return api(original);
      } catch {
        localStorage.removeItem('pm_access_token');
      }
    }
    return Promise.reject(err);
  }
);