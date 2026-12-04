import axios from 'axios';
import { getApiBaseUrl } from '../config/apiConfig';
import { getApiErrorMessage } from '../utils/apiErrors';

const api = axios.create({
  headers: {
    'Content-Type': 'application/json'
  },
  timeout: 30000
});

// Lightweight 25s in-memory GET cache to make tab switching instant
const getCache = new Map();
const CACHE_TTL_MS = 25000;

export const clearApiCache = () => {
  getCache.clear();
};

const rawGet = api.get.bind(api);
api.get = (url, config = {}) => {
  if (config.noCache) {
    return rawGet(url, config);
  }
  const token = localStorage.getItem('token') || '';
  const key = `${token.slice(-12)}:${url}:${JSON.stringify(config.params || {})}`;
  const cached = getCache.get(key);
  if (cached && Date.now() - cached.time < CACHE_TTL_MS) {
    return Promise.resolve(cached.response);
  }
  return rawGet(url, config).then((response) => {
    getCache.set(key, { time: Date.now(), response });
    return response;
  });
};

api.interceptors.request.use(
  (config) => {
    config.baseURL = getApiBaseUrl();
    const method = (config.method || 'get').toLowerCase();
    if (['post', 'put', 'patch', 'delete'].includes(method)) {
      getCache.clear();
    }
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const friendlyMessage = getApiErrorMessage(error);

    if (error.response?.status === 401) {
      const isAuthRoute = error.config?.url?.includes('/auth/login')
        || error.config?.url?.includes('/auth/register');

      if (!isAuthRoute) {
        localStorage.removeItem('token');
        localStorage.removeItem('user');

        const publicPaths = ['/login', '/patient-login', '/pharmacy-login', '/register'];
        const isPublicPath = publicPaths.some((path) => window.location.pathname.startsWith(path));

        if (!isPublicPath) {
          window.location.href = '/login';
        }
      }
    }

    return Promise.reject(
      Object.assign(error, { friendlyMessage })
    );
  }
);

export default api;
