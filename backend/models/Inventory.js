const mongoose = require('mongoose');

const inventorySchema = new mongoose.Schema({
  productId: { type: String, required: true },
  productName: { type: String, required: true },
  sku: { type: String, required: true, unique: true, trim: true },
  currentStock: { type: Number, default: 0, min: 0 },
  reservedStock: { type: Number, default: 0, min: 0 },
  availableStock: { type: Number, default: 0, min: 0 },
  reorderLevel: { type: Number, default: 20 },
  supplier: { type: String, default: '' },
  status: {
    type: String,
    enum: ['in_stock', 'low_stock', 'out_of_stock'],
    default: 'in_stock'
  },
  lastUpdated: { type: Date, default: Date.now }
}, {
  toJSON: {
    virtuals: true,
    transform: (doc, ret) => {
      ret.id = ret._id.toString();
      ret.lastUpdated = ret.lastUpdated instanceof Date ? ret.lastUpdated.toISOString() : ret.lastUpdated;
      delete ret._id;
      delete ret.__v;
    }
  }
});

module.exports = mongoose.model('Inventory', inventorySchema);
