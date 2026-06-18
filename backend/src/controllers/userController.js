const asyncHandler = require('../utils/asyncHandler');
const ApiResponse = require('../utils/ApiResponse');
const ApiError = require('../utils/ApiError');
const userService = require('../services/userService');

exports.list = asyncHandler(async (req, res, next) => {
  const { page = 1, limit = 10, search, sortBy, sortOrder } = req.query;
  const result = await userService.getUsers({ page, limit, search, sortBy, sortOrder });
  return res.json(ApiResponse({ success: true, data: result.rows, pagination: { page: parseInt(page, 10), limit: parseInt(limit, 10), total: result.total } }));
});

exports.get = asyncHandler(async (req, res, next) => {
  const id = req.params.id;
  const user = await userService.getUserById(id);
  if (!user) return next(new ApiError(404, 'User not found'));
  return res.json(ApiResponse({ success: true, data: user }));
});

exports.updateProfile = asyncHandler(async (req, res, next) => {
  const userId = req.user.id;
  const updated = await userService.updateProfile(userId, req.body);
  return res.json(ApiResponse({ success: true, message: 'Profile updated', data: updated }));
});

exports.changePassword = asyncHandler(async (req, res, next) => {
  try {
    const userId = req.user.id;
    const { currentPassword, newPassword } = req.body;
    await userService.changePassword(userId, currentPassword, newPassword);
    return res.json(ApiResponse({ success: true, message: 'Password changed' }));
  } catch (err) {
    return next(new ApiError(err.status || 400, err.message));
  }
});

exports.create = asyncHandler(async (req, res, next) => {
  const { name, email, password, address, role } = req.body;
  const created = await userService.createUser({ name, email, password, address, role });
  return res.status(201).json(ApiResponse({ success: true, message: 'User created', data: created }));
});

exports.updateRole = asyncHandler(async (req, res, next) => {
  const id = req.params.id;
  const { role } = req.body;
  const updated = await userService.updateUserRole(id, role);
  return res.json(ApiResponse({ success: true, message: 'Role updated', data: updated }));
});

exports.delete = asyncHandler(async (req, res, next) => {
  const id = req.params.id;
  await userService.deleteUser(id);
  return res.json(ApiResponse({ success: true, message: 'User deleted' }));
});
