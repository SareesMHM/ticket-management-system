/* eslint-disable no-unused-vars */

// 404 handler - reached when no route matched.
function notFoundHandler(req, res, next) {
  res.status(404).json({
    success: false,
    message: `Route not found: ${req.method} ${req.originalUrl}`,
  });
}

// Central error handler. Every controller uses asyncHandler, so any
// thrown/rejected error ends up here with a consistent response shape.
function errorHandler(err, req, res, next) {
  const statusCode = err.statusCode || 500;

  // Don't leak internal error details for unexpected (non-operational) errors.
  const message = err.isOperational
    ? err.message
    : statusCode === 500
    ? 'Internal server error'
    : err.message;

  if (!err.isOperational) {
    // eslint-disable-next-line no-console
    console.error('Unexpected error:', err);
  }

  res.status(statusCode).json({
    success: false,
    message,
  });
}

module.exports = { notFoundHandler, errorHandler };
