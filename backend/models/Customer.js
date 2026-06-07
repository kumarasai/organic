const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const addressSchema = new mongoose.Schema({
  name: { type: String, default: '' },
  email: { type: String, default: '' },
  phone: { type: String, default: '' },
  street: { type: String, default: '' },
  city: { type: String, default: '' },
  state: { type: String, default: '' },
  postalCode: { type: String, default: '' },
  country: { type: String, default: '' }
}, { _id: false });

const activityLogSchema = new mongoose.Schema({
  action: { type: String, required: true },
  timestamp: { type: Date, default: Date.now },
  ipAddress: { type: String }
}, { _id: true });

activityLogSchema.set('toJSON', {
  virtuals: true,
  transform: (doc, ret) => {
    ret.id = ret._id.toString();
    ret.timestamp = ret.timestamp instanceof Date ? ret.timestamp.toISOString() : ret.timestamp;
    delete ret._id;
  }
});

const customerSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  phone: { type: String, default: '' },
  password: { type: String, required: true, minlength: 6 },
  status: { type: String, enum: ['enabled', 'disabled'], default: 'enabled' },
  ordersCount: { type: Number, default: 0 },
  totalSpent: { type: Number, default: 0 },
  registeredAt: { type: Date, default: Date.now },
  addresses: [addressSchema],
  activityLogs: [activityLogSchema]
}, {
  toJSON: {
    virtuals: true,
    transform: (doc, ret) => {
      ret.id = ret._id.toString();
      ret.registeredAt = ret.registeredAt instanceof Date
        ? ret.registeredAt.toISOString()
        : ret.registeredAt;
      delete ret._id;
      delete ret.__v;
      delete ret.password; // Never expose password
    }
  }
});

// Hash password before saving
customerSchema.pre('save', async function (next) {
  if (!this.isModified('password')) return next();
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

// Method to compare password
customerSchema.methods.matchPassword = async function (enteredPassword) {
  return await bcrypt.compare(enteredPassword, this.password);
};

module.exports = mongoose.model('Customer', customerSchema);
