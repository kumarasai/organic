const express = require('express');
const router = express.Router();
const { protect, adminOnly } = require('../middleware/auth');
const {
  getOrders, getOrderById, placeOrder, updateOrderStatus
} = require('../controllers/order.controller');

// Customer & Admin: get orders (filtered by role inside controller)
router.get('/orders', protect, getOrders);
router.get('/orders/:id', protect, getOrderById);
router.post('/orders', protect, placeOrder);

// Admin only: update order status
router.put('/admin/orders/:id/status', protect, adminOnly, updateOrderStatus);

module.exports = router;
