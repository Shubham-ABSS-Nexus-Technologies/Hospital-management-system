import axios from 'axios';
import { getApiBaseUrl } from '../config/apiConfig';
import { getApiErrorMessage } from '../utils/apiErrors';

const api = axios.create({
  headers: {
    'Content-Type': 'application/json'
  },
  timeout: 30000
});

// Lightweight 60s in-memory + sessionStorage GET cache for instant page loads
const getCache = new Map();
const CACHE_TTL_MS = 60000;
const SESSION_PREFIX = 'hms_cache:';

export const clearApiCache = () => {
  getCache.clear();
  try {
    Object.keys(sessionStorage).forEach((k) => {
      if (k.startsWith(SESSION_PREFIX)) sessionStorage.removeItem(k);
    });
  } catch (e) {}
};

const rawGet = api.get.bind(api);
api.get = (url, config = {}) => {
  if (config.noCache) {
    return rawGet(url, config);
  }
  const token = localStorage.getItem('token') || '';
  const key = `${token.slice(-12)}:${url}:${JSON.stringify(config.params || {})}`;
  const now = Date.now();

  const memCached = getCache.get(key);
  if (memCached && now - memCached.time < CACHE_TTL_MS) {
    return Promise.resolve(memCached.response);
  }

  try {
    const rawSession = sessionStorage.getItem(SESSION_PREFIX + key);
    if (rawSession) {
      const parsed = JSON.parse(rawSession);
      if (now - parsed.time < CACHE_TTL_MS) {
        const response = { data: parsed.data, status: 200 };
        getCache.set(key, { time: parsed.time, response });
        return Promise.resolve(response);
      }
    }
  } catch (e) {}

  return rawGet(url, config).then((response) => {
    getCache.set(key, { time: Date.now(), response });
    try {
      sessionStorage.setItem(
        SESSION_PREFIX + key,
        JSON.stringify({ time: Date.now(), data: response.data })
      );
    } catch (e) {}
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
