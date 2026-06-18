const ApiError = require('../utils/ApiError');
const ApiResponse = require('../utils/ApiResponse');
const env = require('../config/env');

/**
 * Global error handler for express
 */
function errorHandler(err, req, res, next) { // eslint-disable-line no-unused-vars
  if (err instanceof ApiError) {
    const payload = ApiResponse({ success: false, message: err.message });
    return res.status(err.statusCode).json(payload);
  }

  // Unknown error
  console.error(err);
  const message = env.NODE_ENV === 'development' ? err.stack || err.message : 'Internal Server Error';
  const payload = ApiResponse({ success: false, message });
  return res.status(500).json(payload);
}

module.exports = errorHandler;
