const { body, query, param, validationResult } = require('express-validator');

function handleValidation(req, res, next) {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(422).json({ success: false, errors: errors.array().map(e => ({ field: e.param, message: e.msg })) });
  }
  return next();
}

const createStoreValidator = [
  body('name').isLength({ min: 3, max: 100 }).withMessage('Name must be 3-100 characters'),
  body('email').optional().isEmail().withMessage('Invalid email'),
  body('address').optional().isLength({ max: 400 }).withMessage('Address too long'),
  body('owner_id').optional().isInt().withMessage('owner_id must be an integer'),
  handleValidation,
];

const updateStoreValidator = [
  body('name').optional().isLength({ min: 3, max: 100 }).withMessage('Name must be 3-100 characters'),
  body('email').optional().isEmail().withMessage('Invalid email'),
  body('address').optional().isLength({ max: 400 }).withMessage('Address too long'),
  body('owner_id').optional().isInt().withMessage('owner_id must be an integer'),
  handleValidation,
];

const listStoresValidator = [
  query('search').optional().isString().trim(),
  query('minRating').optional().isFloat({ min: 0, max: 5 }).toFloat(),
  query('maxRating').optional().isFloat({ min: 0, max: 5 }).toFloat(),
  query('sortBy').optional().isIn(['name','rating','created_at']).withMessage('Invalid sortBy'),
  query('sortOrder').optional().isIn(['asc','desc']).withMessage('Invalid sortOrder'),
  query('page').optional().isInt({ min: 1 }).toInt(),
  query('limit').optional().isInt({ min: 1, max: 100 }).toInt(),
  handleValidation,
];

module.exports = { createStoreValidator, updateStoreValidator, listStoresValidator };
