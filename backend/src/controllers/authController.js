const asyncHandler = require('../utils/asyncHandler');
const ApiResponse = require('../utils/ApiResponse');
const ApiError = require('../utils/ApiError');
const authService = require('../services/authService');

/**
 * Register controller
 */
exports.register = asyncHandler(async (req, res, next) => {
  try {
    const { user, token, refreshToken } = await authService.register(req.body);
    res.cookie('token', token, { httpOnly: true, secure: req.app.get('env') === 'production', sameSite: 'lax' });
    res.cookie('refresh_token', refreshToken, { httpOnly: true, secure: req.app.get('env') === 'production', sameSite: 'lax' });
    return res.status(201).json(ApiResponse({ success: true, message: 'User registered', data: { user, token } }));
  } catch (err) {
    const status = err.status || 500;
    return next(new ApiError(status, err.message || 'Registration failed'));
  }
});

/**
 * Login controller
 */
exports.login = asyncHandler(async (req, res, next) => {
  try {
    const { email, password } = req.body;
    const { token, refreshToken, user } = await authService.login(email, password);
    res.cookie('token', token, { httpOnly: true, secure: req.app.get('env') === 'production', sameSite: 'lax' });
    res.cookie('refresh_token', refreshToken, { httpOnly: true, secure: req.app.get('env') === 'production', sameSite: 'lax' });
    return res.json(ApiResponse({ success: true, message: 'Logged in', data: { token, user } }));
  } catch (err) {
    const status = err.status || 500;
    return next(new ApiError(status, err.message || 'Login failed'));
  }
});

exports.refresh = asyncHandler(async (req, res, next) => {
  try {
    const token = req.cookies && req.cookies.refresh_token;
    if (!token) return next(new ApiError(401, 'Refresh token missing'));
    const newToken = await authService.refreshToken(token);
    res.cookie('token', newToken, { httpOnly: true, secure: req.app.get('env') === 'production', sameSite: 'lax' });
    return res.json(ApiResponse({ success: true, message: 'Token refreshed', data: { token: newToken } }));
  } catch (err) {
    return next(new ApiError(err.status || 401, err.message || 'Refresh failed'));
  }
});

/**
 * Get current user
 */
exports.getMe = asyncHandler(async (req, res, next) => {
  try {
    const userId = req.user.id;
    const user = await authService.getMe(userId);
    if (!user) return next(new ApiError(404, 'User not found'));
    return res.json(ApiResponse({ success: true, data: user }));
  } catch (err) {
    return next(new ApiError(500, err.message || 'Failed to fetch user'));
  }
});
