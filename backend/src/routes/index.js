const express = require('express');
const authRoutes = require('./auth');
const userRoutes = require('./users');
const storeRoutes = require('./stores');
const ratingRoutes = require('./ratings');
const adminRoutes = require('./admin');

const router = express.Router();

router.use('/auth', authRoutes);
router.use('/users', userRoutes);
router.use('/stores', storeRoutes);
router.use('/ratings', ratingRoutes);
router.use('/admin', adminRoutes);

module.exports = router;
