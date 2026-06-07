const express = require('express');
const router = express.Router();
const { protect, adminOnly } = require('../middleware/auth');
const {
  getCategories, createCategory, updateCategory, deleteCategory
} = require('../controllers/category.controller');

// Public
router.get('/categories', getCategories);

// Admin-only
router.post('/admin/categories', protect, adminOnly, createCategory);
router.put('/admin/categories/:id', protect, adminOnly, updateCategory);
router.delete('/admin/categories/:id', protect, adminOnly, deleteCategory);

module.exports = router;
