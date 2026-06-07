const Order = require('../models/Order');
const Inventory = require('../models/Inventory');
const Product = require('../models/Product');
const Customer = require('../models/Customer');

// Status timeline metadata
const STATUS_TITLES = {
  pending: 'Order Received',
  processing: 'Order in Process',
  packed: 'Order Sealed & Packed',
  shipped: 'Order in Transit',
  delivered: 'Delivered',
  cancelled: 'Cancelled',
  refunded: 'Payment Refunded'
};

const STATUS_DESCRIPTIONS = {
  pending: 'Order submitted to dashboard.',
  processing: 'Fulfillment agents are packing the organic products.',
  packed: 'Packed inside eco-friendly recycled cartons.',
  shipped: 'Handed over to zero-carbon carrier. Tracking active.',
  delivered: 'Delivered directly to threshold.',
  cancelled: 'Order cancelled by customer or admin.',
  refunded: 'Refund successfully posted back to the original funding source.'
};

// ─────────────────────────────────────────────────────────
// GET /orders
// Admin → all orders | Customer → their orders only
// ─────────────────────────────────────────────────────────
const getOrders = async (req, res, next) => {
  try {
    let query = {};
    if (req.user.role !== 'admin') {
      query.customerId = req.user.id;
    }
    const orders = await Order.find(query).sort({ createdAt: -1 });
    res.json(orders);
  } catch (err) {
    next(err);
  }
};

// ─────────────────────────────────────────────────────────
// GET /orders/:id
// ─────────────────────────────────────────────────────────
const getOrderById = async (req, res, next) => {
  try {
    const order = await Order.findById(req.params.id);
    if (!order) return res.status(404).json({ message: 'Order not found.' });

    // Customers can only view their own orders
    if (req.user.role !== 'admin' && order.customerId !== req.user.id) {
      return res.status(403).json({ message: 'Access denied.' });
    }
    res.json(order);
  } catch (err) {
    next(err);
  }
};

// ─────────────────────────────────────────────────────────
// POST /orders — Place a new order (Customer)
// ─────────────────────────────────────────────────────────
const placeOrder = async (req, res, next) => {
  try {
    const orderData = req.body;

    // Generate sequential order number
    const count = await Order.countDocuments();
    const orderNumber = `ORG-${1001 + count}`;

    const newOrder = await Order.create({
      ...orderData,
      orderNumber,
      status: 'pending',
      createdAt: new Date(),
      timeline: [{
        status: 'pending',
        title: 'Order Placed',
        description: 'Your organic order was successfully submitted.',
        timestamp: new Date()
      }]
    });

    // ── Inventory synchronization (reduce stock per item) ──
    for (const item of newOrder.items) {
      const invItem = await Inventory.findOne({ sku: item.sku });
      if (invItem) {
        invItem.currentStock = Math.max(0, invItem.currentStock - item.quantity);
        invItem.availableStock = Math.max(0, invItem.currentStock - invItem.reservedStock);
        invItem.status = invItem.currentStock === 0
          ? 'out_of_stock'
          : invItem.currentStock <= invItem.reorderLevel
          ? 'low_stock'
          : 'in_stock';
        invItem.lastUpdated = new Date();
        await invItem.save();

        // Keep product quantity in sync
        await Product.findOneAndUpdate({ sku: item.sku }, { quantity: invItem.currentStock });
      }
    }

    // ── Update customer spend & activity ──
    if (orderData.customerId) {
      const customer = await Customer.findById(orderData.customerId).catch(() => null);
      if (customer) {
        customer.ordersCount += 1;
        customer.totalSpent = +(customer.totalSpent + newOrder.total).toFixed(2);
        customer.activityLogs.unshift({
          action: `Successfully placed order #${orderNumber} ($${newOrder.total.toFixed(2)})`,
          timestamp: new Date()
        });
        await customer.save();
      }
    }

    res.status(201).json(newOrder);
  } catch (err) {
    next(err);
  }
};

// ─────────────────────────────────────────────────────────
// PUT /admin/orders/:id/status — Admin only
// ─────────────────────────────────────────────────────────
const updateOrderStatus = async (req, res, next) => {
  try {
    const { status } = req.body;
    if (!status) return res.status(400).json({ message: 'Status is required.' });

    const order = await Order.findById(req.params.id);
    if (!order) return res.status(404).json({ message: 'Order not found.' });

    order.status = status;
    order.timeline.unshift({
      status,
      title: STATUS_TITLES[status] || status,
      description: STATUS_DESCRIPTIONS[status] || '',
      timestamp: new Date()
    });

    // Return stock to inventory on cancellation
    if (status === 'cancelled') {
      for (const item of order.items) {
        const invItem = await Inventory.findOne({ sku: item.sku });
        if (invItem) {
          invItem.currentStock += item.quantity;
          invItem.availableStock = Math.max(0, invItem.currentStock - invItem.reservedStock);
          invItem.status = invItem.currentStock > invItem.reorderLevel
            ? 'in_stock'
            : invItem.currentStock === 0
            ? 'out_of_stock'
            : 'low_stock';
          invItem.lastUpdated = new Date();
          await invItem.save();
          await Product.findOneAndUpdate({ sku: item.sku }, { quantity: invItem.currentStock });
        }
      }
    }

    await order.save();
    res.json(order);
  } catch (err) {
    next(err);
  }
};

module.exports = { getOrders, getOrderById, placeOrder, updateOrderStatus };
