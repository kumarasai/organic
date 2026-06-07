const express = require('express');
const router = express.Router();
const { protect, adminOnly } = require('../middleware/auth');
const { getCustomers, toggleCustomerStatus } = require('../controllers/customer.controller');

// All customer-management routes are admin-only
// Mounted at /api/v1/admin → become /api/v1/admin/customers/...
router.get('/customers', protect, adminOnly, getCustomers);
router.put('/customers/:id/toggle', protect, adminOnly, toggleCustomerStatus);

module.exports = router;
