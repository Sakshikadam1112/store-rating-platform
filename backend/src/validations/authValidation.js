const { body, validationResult } = require('express-validator');

const passwordRegex = /(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9]).{8,}/;

/**
 * Validation result handler - returns 422 with field errors
 */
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

const registerValidator = [
  body('name')
    .isLength({ min: 20, max: 60 })
    .withMessage('Name must be between 20 and 60 characters'),
  body('email').isEmail().withMessage('Invalid email'),
  body('password')
    .matches(passwordRegex)
    .withMessage('Password must be 8+ chars, include uppercase, number and special char'),
  body('address').optional().isLength({ max: 400 }).withMessage('Address too long'),
  handleValidation,
];

const loginValidator = [
  body('email').isEmail().withMessage('Invalid email'),
  body('password').exists().withMessage('Password is required'),
  handleValidation,
];

module.exports = { registerValidator, loginValidator };
