require('dotenv').config();
const express = require('express');
const cors = require('cors');
const connectDB = require('./config/db');
const errorHandler = require('./middleware/errorHandler');

// Connect to MongoDB
connectDB();

const app = express();

// ─── MIDDLEWARE ─────────────────────────────────────────────────────────────
app.use(cors({
  origin: [
    'http://localhost:5173',
    'http://localhost:517',
    'http://localhost:3000',
    'http://localhost:4173',
    'http://127.0.0.1:5173'
  ],
  credentials: true
}));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// ─── ROUTES ─────────────────────────────────────────────────────────────────
// Auth routes  → /api/v1/auth/...
app.use('/api/v1/auth', require('./routes/auth.routes'));

// Public product routes → /api/v1/products, /api/v1/products/:id
// Admin product routes  → /api/v1/admin/products, /api/v1/admin/products/:id
app.use('/api/v1', require('./routes/product.routes'));

// Public category routes → /api/v1/categories
// Admin category routes  → /api/v1/admin/categories/:id
app.use('/api/v1', require('./routes/category.routes'));

// Customer & Admin order routes → /api/v1/orders, /api/v1/admin/orders/:id/status
app.use('/api/v1', require('./routes/order.routes'));

// Admin inventory → /api/v1/admin/inventory
app.use('/api/v1/admin', require('./routes/inventory.routes'));

// Admin customers → /api/v1/admin/customers
app.use('/api/v1/admin', require('./routes/customer.routes'));

// Payment routes → /api/v1/payment/...
app.use('/api/v1/payment', require('./routes/payment.routes'));

// Health check
app.get('/api/v1/health', (req, res) => {
  res.json({ status: 'OK', message: '🌿 Organic Shop API is running', timestamp: new Date() });
});

// ─── ERROR HANDLER ───────────────────────────────────────────────────────────
app.use(errorHandler);

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`\n🌿 Organic Shop API is running at http://localhost:${PORT}`);
  console.log(`📊 Health check: http://localhost:${PORT}/api/v1/health\n`);
});
