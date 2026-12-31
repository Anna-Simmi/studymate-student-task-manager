/**
 * Custom error class that attaches an HTTP status code to an error.
 * Used with the centralized error-handling middleware.
 */
class ApiError extends Error {
  constructor(statusCode, message) {
    super(message);
    this.statusCode = statusCode;
    this.name = 'ApiError';
  }
}

module.exports = ApiError;
