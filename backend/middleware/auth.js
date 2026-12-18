const jwt = require('jsonwebtoken');
const { config } = require('../config/env');
const { db } = require('../config/db');
const HttpError = require('../utils/httpError');

async function loadUserFromToken(token) {
  const payload = jwt.verify(token, config.jwtSecret);
  const user = db.prepare(`SELECT u.id, u.full_name, u.email, u.role, u.department, u.phone, u.team_id, u.is_active,
    t.name AS team_name, t.code AS team_code FROM users u LEFT JOIN teams t ON t.id = u.team_id WHERE u.id = ?`)
    .get(payload.sub);

  if (!user || !user.is_active) {
    throw new HttpError(401, 'Authentication failed: user account is inactive or no longer exists.');
  }

  return user;
}

function extractBearerToken(req) {
  const header = req.headers.authorization;
  if (!header || !header.startsWith('Bearer ')) {
    return null;
  }
  return header.slice(7).trim();
}

async function requireAuth(req, res, next) {
  try {
    const token = extractBearerToken(req);
    if (!token) {
      throw new HttpError(401, 'Authentication required. Please log in.');
    }

    req.user = await loadUserFromToken(token);
    next();
  } catch (error) {
    if (error.name === 'JsonWebTokenError' || error.name === 'TokenExpiredError') {
      return next(new HttpError(401, 'Invalid or expired session token. Please log in again.'));
    }
    return next(error);
  }
}

async function optionalAuth(req, res, next) {
  try {
    const token = extractBearerToken(req);
    if (!token) {
      req.user = null;
      return next();
    }

    req.user = await loadUserFromToken(token);
    return next();
  } catch (error) {
    if (error.name === 'JsonWebTokenError' || error.name === 'TokenExpiredError') {
      return next(new HttpError(401, 'Invalid or expired session token. Please log in again.'));
    }
    return next(error);
  }
}

function requireRole(...allowedRoles) {
  return (req, res, next) => {
    if (!req.user) {
      return next(new HttpError(401, 'Authentication required.'));
    }
    if (!allowedRoles.includes(req.user.role)) {
      return next(new HttpError(403, 'You do not have permission to access this resource.'));
    }
    return next();
  };
}

module.exports = {
  requireAuth,
  optionalAuth,
  requireRole,
};
