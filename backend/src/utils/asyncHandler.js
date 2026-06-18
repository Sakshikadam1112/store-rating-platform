/**
 * Async handler to wrap express route handlers and forward errors
 * @param {Function} fn async function(req, res, next)
 */
function asyncHandler(fn) {
  return function asyncUtilWrap(req, res, next) {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
}

module.exports = asyncHandler;
