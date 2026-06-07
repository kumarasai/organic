const express = require('express');
const router = express.Router();
const { protect, adminOnly } = require('../middleware/auth');
const {
  createQuery,
  getQueries,
  updateQueryStatus,
  deleteQuery
} = require('../controllers/query.controller');

// Public
router.post('/queries', createQuery);

// Admin-only
router.get('/admin/queries', protect, adminOnly, getQueries);
router.put('/admin/queries/:id', protect, adminOnly, updateQueryStatus);
router.delete('/admin/queries/:id', protect, adminOnly, deleteQuery);

module.exports = router;
