const Customer = require('../models/Customer');

// ─────────────────────────────────────────────────────────
// GET /admin/customers
// ─────────────────────────────────────────────────────────
const getCustomers = async (req, res, next) => {
  try {
    const customers = await Customer.find().sort({ registeredAt: -1 });
    res.json(customers);
  } catch (err) {
    next(err);
  }
};

// ─────────────────────────────────────────────────────────
// PUT /admin/customers/:id/toggle
// ─────────────────────────────────────────────────────────
const toggleCustomerStatus = async (req, res, next) => {
  try {
    const customer = await Customer.findById(req.params.id);
    if (!customer) return res.status(404).json({ message: 'Customer not found.' });

    customer.status = customer.status === 'enabled' ? 'disabled' : 'enabled';
    customer.activityLogs.unshift({
      action: `Administrator set status to ${customer.status.toUpperCase()}`,
      timestamp: new Date()
    });

    await customer.save();
    res.json(customer);
  } catch (err) {
    next(err);
  }
};

module.exports = { getCustomers, toggleCustomerStatus };
