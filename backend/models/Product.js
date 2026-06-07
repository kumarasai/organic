const mongoose = require('mongoose');

const reviewSchema = new mongoose.Schema({
  customerName: { type: String, required: true },
  rating: { type: Number, required: true, min: 1, max: 5 },
  comment: { type: String, default: '' },
  date: { type: String, default: () => new Date().toISOString().split('T')[0] }
}, { _id: true });

reviewSchema.set('toJSON', {
  virtuals: true,
  transform: (doc, ret) => {
    ret.id = ret._id.toString();
    delete ret._id;
  }
});

const productSchema = new mongoose.Schema({
  sku: { type: String, required: true, unique: true, trim: true },
  name: { type: String, required: true, trim: true },
  description: { type: String, default: '' },
  category: { type: String, required: true },
  brand: { type: String, default: '' },
  price: { type: Number, required: true, min: 0 },
  discountPrice: { type: Number, min: 0 },
  costPrice: { type: Number, default: 0 },
  quantity: { type: Number, default: 0, min: 0 },
  status: { type: String, enum: ['active', 'draft', 'archived'], default: 'active' },
  images: [{ type: String }],
  rating: { type: Number, default: 5.0, min: 0, max: 5 },
  reviews: [reviewSchema],
  certifications: [{ type: String }],
  tags: [{ type: String }],
  benefits: [{ type: String }],
  ingredients: [{ type: String }],
  origin: { type: String },
  expiryDate: { type: String }
}, {
  timestamps: true,
  toJSON: {
    virtuals: true,
    transform: (doc, ret) => {
      ret.id = ret._id.toString();
      delete ret._id;
      delete ret.__v;
      delete ret.createdAt;
      delete ret.updatedAt;
    }
  }
});

module.exports = mongoose.model('Product', productSchema);
