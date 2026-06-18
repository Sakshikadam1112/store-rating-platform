/**
 * Custom ApiError class for operational errors
 */
class ApiError extends Error {
  /**
   * Create an ApiError
   * @param {number} statusCode HTTP status code
   * @param {string} message Error message
   * @param {boolean} isOperational Whether error is operational (trusted)
   */
  constructor(statusCode, message, isOperational = true) {
    super(message);
    this.name = 'ApiError';
    this.statusCode = statusCode || 500;
    this.isOperational = isOperational;
    Error.captureStackTrace(this, this.constructor);
  }
}

module.exports = ApiError;
