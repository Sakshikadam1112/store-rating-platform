const express = require('express');
const verifyToken = require('../middleware/auth');
const authorize = require('../middleware/roles');
const UserController = require('../controllers/userController');
const { createUserValidator, updateRoleValidator, updateProfileValidator, changePasswordValidator, listUsersValidator } = require('../validations/userValidation');

const router = express.Router();

// Admin only create and manage users
router.post('/', verifyToken, authorize('admin'), createUserValidator, UserController.create);
router.get('/', verifyToken, authorize('admin'), listUsersValidator, UserController.list);
router.get('/:id', verifyToken, authorize('admin'), UserController.get);
router.put('/:id/role', verifyToken, authorize('admin'), updateRoleValidator, UserController.updateRole);

// Authenticated user update own profile
router.put('/profile', verifyToken, updateProfileValidator, UserController.updateProfile);

// Authenticated change password
router.put('/change-password', verifyToken, changePasswordValidator, UserController.changePassword);

// Admin delete user
router.delete('/:id', verifyToken, authorize('admin'), UserController.delete);

module.exports = router;
