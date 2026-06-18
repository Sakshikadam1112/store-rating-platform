const express = require('express');
const asyncHandler = require('../utils/asyncHandler');
const { loginLimiter } = require('../middleware/rateLimiter');
const AuthController = require('../controllers/authController');
const UserController = require('../controllers/userController');
const { registerValidator, loginValidator } = require('../validations/authValidation');
const { updateProfileValidator, changePasswordValidator } = require('../validations/userValidation');
const verifyToken = require('../middleware/auth');

const router = express.Router();

router.post('/register', registerValidator, asyncHandler(AuthController.register));

router.post('/login', loginLimiter, loginValidator, asyncHandler(AuthController.login));

router.post('/refresh', asyncHandler(AuthController.refresh));

router.get('/me', verifyToken, asyncHandler(AuthController.getMe));

router.put('/profile', verifyToken, updateProfileValidator, UserController.updateProfile);
router.put('/change-password', verifyToken, changePasswordValidator, UserController.changePassword);

module.exports = router;
