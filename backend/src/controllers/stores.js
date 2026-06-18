const ApiError = require('../utils/ApiError');
const paginationMeta = require('../utils/pagination');
const storeService = require('../services/storeService');

exports.list = async (req, res, next) => {
  try {
    const { search, minRating, maxRating, sortBy, sortOrder, page = 1, limit = 10 } = req.query;
    const result = await storeService.getStores({ search, minRating, maxRating, sortBy, sortOrder, page, limit });
    return res.json({ success: true, data: result.rows, pagination: paginationMeta(page, limit, result.total) });
  } catch (err) {
    return next(new ApiError(500, err.message));
  }
};

exports.get = async (req, res, next) => {
  try {
    const id = req.params.id;
    const userId = req.user ? req.user.id : null;
    const store = await storeService.getStoreById(id, userId);
    if (!store) return next(new ApiError(404, 'Store not found'));
    return res.json({ success: true, data: store });
  } catch (err) {
    return next(new ApiError(500, err.message));
  }
};

exports.create = async (req, res, next) => {
  try {
    // Only admin route should reach here per routing
    const { owner_id, name, email, address } = req.body;
    const created = await storeService.createStore({ owner_id, name, email, address });
    return res.status(201).json({ success: true, message: 'Store created', data: created });
  } catch (err) {
    return next(new ApiError(500, err.message));
  }
};

exports.update = async (req, res, next) => {
  try {
    const id = req.params.id;
    const data = req.body;
    // owner check: if owner role, ensure they own the store
    if (req.user.role === 'owner') {
      const store = await storeService.getStoreById(id);
      if (!store) return next(new ApiError(404, 'Store not found'));
      if (store.owner_id !== req.user.id) return next(new ApiError(403, 'Forbidden'));
    }
    const updated = await storeService.updateStore(id, data);
    if (!updated) return next(new ApiError(400, 'No valid fields to update'));
    return res.json({ success: true, message: 'Store updated', data: updated });
  } catch (err) {
    return next(new ApiError(500, err.message));
  }
};

exports.delete = async (req, res, next) => {
  try {
    const id = req.params.id;
    await storeService.deleteStore(id);
    return res.json({ success: true, message: 'Store deleted' });
  } catch (err) {
    return next(new ApiError(500, err.message));
  }
};
