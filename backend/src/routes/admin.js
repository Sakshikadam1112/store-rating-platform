const express = require('express');
const verifyToken = require('../middleware/auth');
const authorize = require('../middleware/roles');
const analyticsService = require('../services/analyticsService');

const router = express.Router();

router.get('/stats', verifyToken, authorize('admin'), async (req, res, next) => {
  try {
    const stats = await analyticsService.getDashboardStats();
    return res.json({ success: true, data: stats });
  } catch (err) {
    return next(err);
  }
});

module.exports = router;
