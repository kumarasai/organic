const Query = require('../models/Query');

// POST /queries - Submit a new support query
const createQuery = async (req, res, next) => {
  try {
    const { name, email, subject, message } = req.body;
    if (!name || !email || !subject || !message) {
      return res.status(400).json({ message: 'All fields are required.' });
    }
    const query = await Query.create({ name, email, subject, message });
    res.status(201).json(query);
  } catch (err) {
    next(err);
  }
};

// GET /admin/queries - Get all queries (sorted by newest first)
const getQueries = async (req, res, next) => {
  try {
    const queries = await Query.find().sort({ createdAt: -1 });
    res.json(queries);
  } catch (err) {
    next(err);
  }
};

// PUT /admin/queries/:id - Update query status (resolved, ignored, pending)
const updateQueryStatus = async (req, res, next) => {
  try {
    const { status } = req.body;
    if (!status || !['pending', 'resolved', 'ignored'].includes(status)) {
      return res.status(400).json({ message: 'Invalid status.' });
    }
    const query = await Query.findByIdAndUpdate(
      req.params.id,
      { $set: { status } },
      { new: true, runValidators: true }
    );
    if (!query) {
      return res.status(404).json({ message: 'Query not found.' });
    }
    res.json(query);
  } catch (err) {
    next(err);
  }
};

// DELETE /admin/queries/:id - Delete/dismiss query
const deleteQuery = async (req, res, next) => {
  try {
    const query = await Query.findByIdAndDelete(req.params.id);
    if (!query) {
      return res.status(404).json({ message: 'Query not found.' });
    }
    res.json({ message: 'Query deleted successfully.' });
  } catch (err) {
    next(err);
  }
};

module.exports = {
  createQuery,
  getQueries,
  updateQueryStatus,
  deleteQuery
};
