const express = require('express');
const router = express.Router();
const { protect, adminOnly } = require('../middleware/auth');
const { getInventory, updateStock, reorderStock } = require('../controllers/inventory.controller');

// All inventory routes are admin-only
// Mounted at /api/v1/admin → these become /api/v1/admin/inventory/...
router.get('/inventory', protect, adminOnly, getInventory);
router.put('/inventory/:sku', protect, adminOnly, updateStock);
router.post('/inventory/:sku/reorder', protect, adminOnly, reorderStock);

module.exports = router;
