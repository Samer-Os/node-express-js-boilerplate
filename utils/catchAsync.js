/**
 * Wraps an async Express route handler to catch rejected promises
 * and forward them to the global error handler.
 *
 * Express 5 handles this natively, but this wrapper provides
 * safety if the project is ever used with Express 4.
 *
 * @param {Function} fn - Async route handler
 * @returns {Function} Express middleware
 */
module.exports = (fn) => (req, res, next) => {
  Promise.resolve(fn(req, res, next)).catch(next);
};
