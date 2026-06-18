const ApiError = require('../utils/ApiError');
const ratingService = require('../services/ratingService');
const storeService = require('../services/storeService');

exports.submit = async (req, res, next) => {
  try {
    const user = req.user;
    if (!user) return next(new ApiError(401, 'Not authenticated'));
    if (user.role === 'admin') return next(new ApiError(403, 'Admins cannot submit ratings'));
    const { store_id, rating, comment } = req.body;
    // ensure store exists
    const store = await storeService.getStoreById(store_id);
    if (!store) return next(new ApiError(404, 'Store not found'));
    // owners cannot rate their own stores
    if (user.role === 'owner' && store.owner_id === user.id) return next(new ApiError(403, 'Owners cannot rate their own stores'));
    await ratingService.submitRating(user.id, store_id, rating, comment);
    return res.status(201).json({ success: true, message: 'Rating submitted' });
  } catch (err) {
    return next(new ApiError(500, err.message));
  }
};

exports.getByStore = async (req, res, next) => {
  try {
    const storeId = req.params.storeId;
    const rows = await ratingService.getRatingsByStore(storeId);
    return res.json({ success: true, data: rows });
  } catch (err) {
    return next(new ApiError(500, err.message));
  }
};

exports.myRatings = async (req, res, next) => {
  try {
    const user = req.user;
    if (!user) return next(new ApiError(401, 'Not authenticated'));
    const rows = await ratingService.getMyRatings(user.id);
    return res.json({ success: true, data: rows });
  } catch (err) {
    return next(new ApiError(500, err.message));
  }
};
