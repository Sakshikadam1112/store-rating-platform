const ApiError = require('../utils/ApiError');

/**
 * Factory to authorize roles
 * @param  {...string} roles allowed roles
 */
function authorize(...roles) {
  return function (req, res, next) {
    const user = req.user;
    if (!user) return next(new ApiError(401, 'Not authenticated'));
    if (!roles.includes(user.role)) return next(new ApiError(403, 'Forbidden'));
    return next();
  };
}

module.exports = authorize;
