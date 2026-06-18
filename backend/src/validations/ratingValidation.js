const { body, validationResult } = require('express-validator');

function handleValidation(req, res, next) {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(422).json({ success: false, errors: errors.array().map(e => ({ field: e.param, message: e.msg })) });
  }
  return next();
}

const submitRatingValidator = [
  body('store_id').isInt().withMessage('store_id must be integer'),
  body('rating').isInt({ min: 1, max: 5 }).withMessage('rating must be 1-5'),
  body('comment').optional().isString().isLength({ max: 400 }).withMessage('Comment must be at most 400 characters'),
  handleValidation,
];

module.exports = { submitRatingValidator };
