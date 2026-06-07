const jwt = require('jsonwebtoken');
const Customer = require('../models/Customer');

// Generate JWT token
const generateToken = (user) => {
  return jwt.sign(
    { id: user.id || user._id.toString(), name: user.name, email: user.email, role: user.role || 'customer' },
    process.env.JWT_SECRET || 'fallback_secret',
    { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
  );
};

// ─────────────────────────────────────────────────────────
// POST /auth/customer/login
// ─────────────────────────────────────────────────────────
const customerLogin = async (req, res, next) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ message: 'Email and password are required.' });
    }

    const customer = await Customer.findOne({ email: email.toLowerCase() }).select('+password');
    if (!customer) {
      return res.status(401).json({ message: 'Customer account not found.' });
    }
    if (customer.status === 'disabled') {
      return res.status(403).json({ message: 'Your account has been deactivated. Please contact support.' });
    }

    const isMatch = await customer.matchPassword(password);
    if (!isMatch) {
      return res.status(401).json({ message: 'Incorrect password. Please try again.' });
    }

    // Log activity
    customer.activityLogs.unshift({ action: 'Logged in successfully', timestamp: new Date() });
    await customer.save();

    const token = generateToken({ id: customer._id.toString(), name: customer.name, email: customer.email, role: 'customer' });

    res.json({
      id: customer._id.toString(),
      name: customer.name,
      email: customer.email,
      phone: customer.phone,
      role: 'customer',
      token,
      profileImage: `https://api.dicebear.com/7.x/adventurer/svg?seed=${encodeURIComponent(customer.name)}`
    });
  } catch (err) {
    next(err);
  }
};

// ─────────────────────────────────────────────────────────
// POST /auth/customer/register
// ─────────────────────────────────────────────────────────
const customerRegister = async (req, res, next) => {
  try {
    const { name, email, phone, password } = req.body;
    if (!name || !email || !password) {
      return res.status(400).json({ message: 'Name, email, and password are required.' });
    }

    const existing = await Customer.findOne({ email: email.toLowerCase() });
    if (existing) {
      return res.status(400).json({ message: 'Email address already registered.' });
    }

    const customer = await Customer.create({
      name,
      email,
      phone: phone || '',
      password,
      status: 'enabled',
      registeredAt: new Date(),
      activityLogs: [{ action: 'Registered customer account', timestamp: new Date() }]
    });

    const token = generateToken({ id: customer._id.toString(), name: customer.name, email: customer.email, role: 'customer' });

    res.status(201).json({
      id: customer._id.toString(),
      name: customer.name,
      email: customer.email,
      phone: customer.phone,
      role: 'customer',
      token,
      profileImage: `https://api.dicebear.com/7.x/adventurer/svg?seed=${encodeURIComponent(name)}`
    });
  } catch (err) {
    next(err);
  }
};

// ─────────────────────────────────────────────────────────
// POST /auth/admin/login
// ─────────────────────────────────────────────────────────
const adminLogin = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    // Single hardcoded admin account (seeded)
    const ADMIN_EMAIL = 'admin@organic.com';
    const ADMIN_PASSWORD = 'Admin123!';

    if (
      email.toLowerCase() !== ADMIN_EMAIL ||
      password !== ADMIN_PASSWORD
    ) {
      return res.status(401).json({ message: 'Invalid administrator credentials.' });
    }

    const token = generateToken({ id: 'admin-01', name: 'Jane Oak', email: ADMIN_EMAIL, role: 'admin' });

    res.json({
      id: 'admin-01',
      name: 'Jane Oak',
      email: ADMIN_EMAIL,
      role: 'admin',
      token,
      profileImage: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&q=80&w=300'
    });
  } catch (err) {
    next(err);
  }
};

// ─────────────────────────────────────────────────────────
// POST /auth/customer/logout
// POST /auth/admin/logout
// ─────────────────────────────────────────────────────────
const logout = async (req, res) => {
  // JWT is stateless; client simply discards the token
  res.status(200).json({ message: 'Logged out successfully.' });
};

// ─────────────────────────────────────────────────────────
// POST /auth/forgot-password
// ─────────────────────────────────────────────────────────
const forgotPassword = async (req, res, next) => {
  try {
    const { email } = req.body;
    if (!email) return res.status(400).json({ message: 'Email is required.' });

    const customer = await Customer.findOne({ email: email.toLowerCase() });
    if (!customer && email.toLowerCase() !== 'admin@organic.com') {
      return res.status(404).json({ message: 'Email address not registered in our records.' });
    }

    // In production: send real password reset email
    res.json({ message: 'Password reset instructions sent to your email.' });
  } catch (err) {
    next(err);
  }
};

module.exports = { customerLogin, customerRegister, adminLogin, logout, forgotPassword };
