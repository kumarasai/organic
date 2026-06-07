const Inventory = require('../models/Inventory');
const Product = require('../models/Product');

// Helper to recalculate and set inventory status
const recalcStatus = (item) => {
  if (item.currentStock === 0) item.status = 'out_of_stock';
  else if (item.currentStock <= item.reorderLevel) item.status = 'low_stock';
  else item.status = 'in_stock';
};

// ─────────────────────────────────────────────────────────
// GET /admin/inventory
// ─────────────────────────────────────────────────────────
const getInventory = async (req, res, next) => {
  try {
    const inventory = await Inventory.find().sort({ productName: 1 });
    res.json(inventory);
  } catch (err) {
    next(err);
  }
};

// ─────────────────────────────────────────────────────────
// PUT /admin/inventory/:sku
// ─────────────────────────────────────────────────────────
const updateStock = async (req, res, next) => {
  try {
    const { currentStock, reservedStock, reorderLevel, supplier } = req.body;

    const invItem = await Inventory.findOne({ sku: req.params.sku });
    if (!invItem) return res.status(404).json({ message: 'Inventory SKU not found.' });

    if (currentStock !== undefined) invItem.currentStock = currentStock;
    if (reservedStock !== undefined) invItem.reservedStock = reservedStock;
    if (reorderLevel !== undefined) invItem.reorderLevel = reorderLevel;
    if (supplier !== undefined) invItem.supplier = supplier;

    invItem.availableStock = Math.max(0, invItem.currentStock - invItem.reservedStock);
    recalcStatus(invItem);
    invItem.lastUpdated = new Date();
    await invItem.save();

    // Keep product quantity in sync
    if (currentStock !== undefined) {
      await Product.findOneAndUpdate({ sku: req.params.sku }, { quantity: currentStock });
    }

    res.json(invItem);
  } catch (err) {
    next(err);
  }
};

// ─────────────────────────────────────────────────────────
// POST /admin/inventory/:sku/reorder
// ─────────────────────────────────────────────────────────
const reorderStock = async (req, res, next) => {
  try {
    const amount = req.body.amount || 100;

    const invItem = await Inventory.findOne({ sku: req.params.sku });
    if (!invItem) return res.status(404).json({ message: 'Inventory item not found.' });

    const newStock = invItem.currentStock + amount;
    invItem.currentStock = newStock;
    invItem.availableStock = Math.max(0, newStock - invItem.reservedStock);
    recalcStatus(invItem);
    invItem.lastUpdated = new Date();
    await invItem.save();

    // Sync product
    await Product.findOneAndUpdate({ sku: req.params.sku }, { quantity: newStock });

    res.json(invItem);
  } catch (err) {
    next(err);
  }
};

module.exports = { getInventory, updateStock, reorderStock };
