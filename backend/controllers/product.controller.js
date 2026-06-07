const Product = require('../models/Product');
const Inventory = require('../models/Inventory');

// ─────────────────────────────────────────────────────────
// GET /products — Public
// ─────────────────────────────────────────────────────────
const getProducts = async (req, res, next) => {
  try {
    const products = await Product.find().sort({ createdAt: -1 });
    res.json(products);
  } catch (err) {
    next(err);
  }
};

// ─────────────────────────────────────────────────────────
// GET /products/:id — Public
// ─────────────────────────────────────────────────────────
const getProductById = async (req, res, next) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) return res.status(404).json({ message: 'Product not found.' });
    res.json(product);
  } catch (err) {
    next(err);
  }
};

// ─────────────────────────────────────────────────────────
// POST /admin/products — Admin only
// ─────────────────────────────────────────────────────────
const createProduct = async (req, res, next) => {
  try {
    const productData = { ...req.body, rating: 5.0, reviews: [] };
    const product = await Product.create(productData);

    // Auto-create corresponding inventory entry
    await Inventory.create({
      productId: product._id.toString(),
      productName: product.name,
      sku: product.sku,
      currentStock: product.quantity,
      reservedStock: 0,
      availableStock: product.quantity,
      reorderLevel: 20,
      supplier: product.brand,
      status: product.quantity === 0
        ? 'out_of_stock'
        : product.quantity <= 20
        ? 'low_stock'
        : 'in_stock',
      lastUpdated: new Date()
    });

    res.status(201).json(product);
  } catch (err) {
    next(err);
  }
};

// ─────────────────────────────────────────────────────────
// PUT /admin/products/:id — Admin only
// ─────────────────────────────────────────────────────────
const updateProduct = async (req, res, next) => {
  try {
    const product = await Product.findByIdAndUpdate(
      req.params.id,
      { $set: req.body },
      { new: true, runValidators: true }
    );
    if (!product) return res.status(404).json({ message: 'Product not found.' });

    // Sync inventory if stock-related fields changed
    const { quantity, name, sku, brand } = req.body;
    if (quantity !== undefined || name || sku || brand) {
      const invItem = await Inventory.findOne({ productId: product._id.toString() });
      if (invItem) {
        if (quantity !== undefined) {
          invItem.currentStock = quantity;
          invItem.availableStock = Math.max(0, quantity - invItem.reservedStock);
          invItem.status = quantity === 0
            ? 'out_of_stock'
            : quantity <= invItem.reorderLevel
            ? 'low_stock'
            : 'in_stock';
        }
        if (name) invItem.productName = name;
        if (sku) invItem.sku = sku;
        if (brand) invItem.supplier = brand;
        invItem.lastUpdated = new Date();
        await invItem.save();
      }
    }

    res.json(product);
  } catch (err) {
    next(err);
  }
};

// ─────────────────────────────────────────────────────────
// DELETE /admin/products/:id — Admin only
// ─────────────────────────────────────────────────────────
const deleteProduct = async (req, res, next) => {
  try {
    const product = await Product.findByIdAndDelete(req.params.id);
    if (!product) return res.status(404).json({ message: 'Product not found.' });

    // Remove associated inventory entry
    await Inventory.findOneAndDelete({ productId: product._id.toString() });

    res.json({ message: 'Product deleted successfully.' });
  } catch (err) {
    next(err);
  }
};

module.exports = { getProducts, getProductById, createProduct, updateProduct, deleteProduct };
