const express = require('express');
const verifyToken = require('../middleware/auth');
const RatingsController = require('../controllers/ratings');
const { submitRatingValidator } = require('../validations/ratingValidation');

const router = express.Router();

// Submit or update rating (authenticated users and owners only)
router.post('/', verifyToken, submitRatingValidator, RatingsController.submit);

// Get ratings for a store (public)
router.get('/store/:storeId', RatingsController.getByStore);

// Get my ratings
router.get('/my', verifyToken, RatingsController.myRatings);

module.exports = router;
