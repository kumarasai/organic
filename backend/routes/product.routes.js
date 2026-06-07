const express = require('express');
const router = express.Router();
const { protect, adminOnly } = require('../middleware/auth');
const {
  getProducts, getProductById, createProduct, updateProduct, deleteProduct
} = require('../controllers/product.controller');

// Public routes
router.get('/products', getProducts);
router.get('/products/:id', getProductById);

// Admin-only routes
router.post('/admin/products', protect, adminOnly, createProduct);
router.put('/admin/products/:id', protect, adminOnly, updateProduct);
router.delete('/admin/products/:id', protect, adminOnly, deleteProduct);

module.exports = router;
