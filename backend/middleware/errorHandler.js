const { config } = require('../config/env');

function notFoundHandler(req, res) {
  res.status(404).json({
    success: false,
    message: `Route not found: ${req.method} ${req.originalUrl}`,
  });
}

function errorHandler(err, req, res, _next) {
  let statusCode = err.statusCode || 500;
  let message = err.message || 'An unexpected server error occurred.';

  // Map SQLite constraint/input errors cleanly
  if (err.code === 'SQLITE_CONSTRAINT_UNIQUE' || err.code === 'SQLITE_CONSTRAINT_PRIMARYKEY') {
    statusCode = 409;
    message = 'A record with this unique value already exists.';
  } else if (err.code === 'SQLITE_CONSTRAINT_FOREIGNKEY') {
    statusCode = 400;
    message = 'Referenced record does not exist.';
  } else if (err.code === 'SQLITE_CONSTRAINT_CHECK' || err.code === 'SQLITE_MISMATCH') {
    statusCode = 400;
    message = 'Invalid data value or format provided.';
  }

  if (statusCode >= 500) {
    console.error('Server error:', err);
    if (config.nodeEnv === 'production') {
      message = 'Internal server error.';
    }
  }

  res.status(statusCode).json({
    success: false,
    message,
    ...(err.details ? { details: err.details } : {}),
  });
}

module.exports = {
  notFoundHandler,
  errorHandler,
};
