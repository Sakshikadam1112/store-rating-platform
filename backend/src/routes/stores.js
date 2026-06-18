const express = require('express');
const { param } = require('express-validator');
const verifyToken = require('../middleware/auth');
const authorize = require('../middleware/roles');
const StoresController = require('../controllers/stores');
const { createStoreValidator, updateStoreValidator, listStoresValidator } = require('../validations/storeValidation');

const router = express.Router();

router.get('/', listStoresValidator, StoresController.list);
router.get('/:id', [param('id').isInt().withMessage('Invalid id')], StoresController.get);

// Create store: admin only
router.post('/', verifyToken, authorize('admin'), createStoreValidator, StoresController.create);

// Update: admin or owner (owner check in controller)
router.put('/:id', verifyToken, updateStoreValidator, StoresController.update);

// Delete: admin only
router.delete('/:id', verifyToken, authorize('admin'), StoresController.delete);

module.exports = router;
