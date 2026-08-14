/**
 * Custom error class for expected, "operational" errors (bad input,
 * not found, conflicts, etc). The central error-handling middleware
 * uses `statusCode` to build the correct HTTP response.
 */
class AppError extends Error {
  constructor(message, statusCode = 500) {
    super(message);
    this.statusCode = statusCode;
    this.isOperational = true;
    Error.captureStackTrace(this, this.constructor);
  }
}

module.exports = AppError;
