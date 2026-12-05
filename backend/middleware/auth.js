const jwt = require('jsonwebtoken');
const User = require('../models/User');

// 60s in-memory user cache to avoid a DB round-trip on every API request
const userAuthCache = new Map();
const AUTH_CACHE_TTL_MS = 60000;

const protect = async (req, res, next) => {
  let token;

  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
    try {
      token = req.headers.authorization.split(' ')[1];
      const decoded = jwt.verify(token, process.env.JWT_SECRET);

      const cached = userAuthCache.get(decoded.id);
      if (cached && Date.now() - cached.time < AUTH_CACHE_TTL_MS) {
        req.user = cached.user;
        return next();
      }

      const user = await User.findById(decoded.id);
      if (!user) {
        return res.status(401).json({ success: false, message: 'User not found' });
      }

      if (!user.isActive || user.status === 'Inactive' || user.status === 'Locked') {
        return res.status(401).json({ success: false, message: 'User account is inactive or locked' });
      }

      userAuthCache.set(decoded.id, { time: Date.now(), user });
      req.user = user;
      next();
    } catch (error) {
      console.error(error);
      return res.status(401).json({ success: false, message: 'Not authorized, token failed' });
    }
  }

  if (!token) {
    return res.status(401).json({ success: false, message: 'Not authorized, no token' });
  }
};

const authorize = (...roles) => {
  return (req, res, next) => {
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: `User role '${req.user.role}' is not authorized to access this route`
      });
    }
    next();
  };
};

module.exports = { protect, authorize };
