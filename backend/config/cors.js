// Simplified, production-safe CORS configuration
// Exports: corsOptions, getAllowedOrigins, getSocketCorsOrigins

// Normalize FRONTEND_URL (supports comma-separated list of origins)
const envFrontendOrigins = (process.env.FRONTEND_URL || '')
  .split(',')
  .map((item) => item.trim())
  .filter(Boolean)
  .map((raw) => {
    try {
      return new URL(raw).origin;
    } catch (e) {
      return raw.replace(/\/$/, '').replace(/^(https?:\/\/[^\/]+).*/, '$1');
    }
  });

// Allowed origins (explicit list).
const allowedOrigins = [
  'http://localhost:5173',
  'http://localhost:3000'
];

// Return array of allowed origins (used by debug endpoints)
const getAllowedOrigins = () => {
  const set = new Set(allowedOrigins.map((u) => u.replace(/\/$/, '')));
  envFrontendOrigins.forEach((origin) => set.add(origin.replace(/\/$/, '')));
  return Array.from(set);
};

// Socket.IO origin helper
const getSocketCorsOrigins = () => {
  if (process.env.NODE_ENV !== 'production') return true;
  const list = getAllowedOrigins();
  return list.length > 0 ? list : false;
};

// CORS options for express
const corsOptions = {
  origin(origin, callback) {
    // allow requests with no origin (e.g., curl, mobile apps, Postman)
    if (!origin) return callback(null, true);

    const normalized = origin.replace(/\/$/, '');

    // Allow any localhost/127.0.0.1 origin in development
    if (
      process.env.NODE_ENV !== 'production' &&
      /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/i.test(normalized)
    ) {
      return callback(null, true);
    }

    const allowed = getAllowedOrigins();

    if (allowed.includes(normalized)) {
      return callback(null, true);
    }

    console.warn('❌ CORS BLOCKED:', origin);
    return callback(new Error('Not allowed by CORS'));
  },
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS', 'PATCH'],
  allowedHeaders: ['Content-Type', 'Authorization'],
  maxAge: 86400
};

module.exports = {
  corsOptions,
  getAllowedOrigins,
  getSocketCorsOrigins
};
