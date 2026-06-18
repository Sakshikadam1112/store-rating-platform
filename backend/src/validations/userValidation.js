const { body, query, param, validationResult } = require('express-validator');

function handleValidation(req, res, next) {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(422).json({
      success: false,
      errors: errors.array().map((e) => ({ field: e.param, message: e.msg })),
    });
  }
  return next();
}

const passwordRegex = /(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9]).{8,}/;

const createUserValidator = [
  body('name').isLength({ min: 20, max: 60 }).withMessage('Name must be between 20 and 60 characters'),
  body('email').isEmail().withMessage('Invalid email'),
  body('password').matches(passwordRegex).withMessage('Password must be 8+ chars, include uppercase, number and special char'),
  body('address').optional().isLength({ max: 400 }).withMessage('Address too long'),
  body('role').optional().isIn(['admin', 'owner', 'user']).withMessage('Role must be admin, owner, or user'),
  handleValidation,
];

const updateRoleValidator = [
  param('id').isInt().withMessage('Invalid user id'),
  body('role').isIn(['admin', 'owner', 'user']).withMessage('Role must be admin, owner, or user'),
  handleValidation,
];

const updateProfileValidator = [
  body('name').optional().isLength({ min: 20, max: 60 }).withMessage('Name must be 20-60 chars'),
  body('address').optional().isLength({ max: 400 }).withMessage('Address too long'),
  handleValidation,
];

const changePasswordValidator = [
  body('currentPassword').exists().withMessage('Current password required'),
  body('newPassword')
    .matches(passwordRegex)
    .withMessage('New password must be 8+ chars, include uppercase, number and special char'),
  handleValidation,
];

const listUsersValidator = [
  query('page').optional().isInt({ min: 1 }).toInt(),
  query('limit').optional().isInt({ min: 1, max: 100 }).toInt(),
  query('search').optional().isString().trim().isLength({ min: 1 }),
  query('role').optional().isIn(['admin', 'owner', 'user']).withMessage('Invalid role filter'),
  query('sortBy').optional().isIn(['name', 'email', 'created_at']).withMessage('Invalid sortBy'),
  query('sortOrder').optional().isIn(['asc', 'desc']).withMessage('Invalid sortOrder'),
  handleValidation,
];

module.exports = { createUserValidator, updateRoleValidator, updateProfileValidator, changePasswordValidator, listUsersValidator };
