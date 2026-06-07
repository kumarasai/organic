/**
 * Seed script — populates MongoDB with the exact same data
 * that was previously in the mock localStorage database.
 *
 * Run: node seed/seed.js
 * (from the backend/ directory)
 */

require('dotenv').config({ path: require('path').join(__dirname, '../.env') });
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const Product   = require('../models/Product');
const Category  = require('../models/Category');
const Customer  = require('../models/Customer');
const Order     = require('../models/Order');
const Inventory = require('../models/Inventory');

// ─── SEED DATA (mirrors mockDb.ts exactly) ──────────────────────────────────

const SEED_CATEGORIES = [
  {
    name: 'Fresh Fruits',
    slug: 'fresh-fruits',
    description: 'Freshly harvested, 100% pesticide-free organic fruits.',
    image: 'https://images.unsplash.com/photo-1619546813926-a78fa6372cd2?auto=format&fit=crop&q=80&w=600',
    status: 'active'
  },
  {
    name: 'Vegetables',
    slug: 'vegetables',
    description: 'Crisp, green, organic vegetables grown in certified soils.',
    image: 'https://images.unsplash.com/photo-1597362925123-77861d3fbac7?auto=format&fit=crop&q=80&w=600',
    status: 'active'
  },
  {
    name: 'Pantry & Grains',
    slug: 'pantry-grains',
    description: 'Ancient whole grains, raw seeds, and high-quality organic pantry staples.',
    image: 'https://images.unsplash.com/photo-1626132647523-66f5bf380027?auto=format&fit=crop&q=80&w=600',
    status: 'active'
  },
  {
    name: 'Beverages & Teas',
    slug: 'beverages-teas',
    description: 'Matcha green teas, plant milk, and freshly squeezed organic juices.',
    image: 'https://images.unsplash.com/photo-1597481499750-3e6b22637e12?auto=format&fit=crop&q=80&w=600',
    status: 'active'
  },
  {
    name: 'Oils & Honey',
    slug: 'oils-honey',
    description: 'Cold-pressed virgin olive oil and unpasteurized raw forest honey.',
    image: 'https://images.unsplash.com/photo-1474979266404-7eaacbcd87c5?auto=format&fit=crop&q=80&w=600',
    status: 'active'
  }
];

const SEED_PRODUCTS = [
  {
    sku: 'ORG-AVO-01',
    name: 'Fresh Organic Hass Avocados',
    description: 'Creamy, rich, and harvested from certified organic California orchards. These avocados are rich in heart-healthy monounsaturated fats and make the perfect guacamole or toast spread.',
    category: 'Fresh Fruits',
    brand: 'Cal-Organic Farms',
    price: 6.99,
    discountPrice: 5.49,
    costPrice: 2.20,
    quantity: 85,
    status: 'active',
    images: [
      'https://images.unsplash.com/photo-1523049673857-eb18f1d7b578?auto=format&fit=crop&q=80&w=600',
      'https://images.unsplash.com/photo-1604085792782-8d92f276d7d8?auto=format&fit=crop&q=80&w=600'
    ],
    rating: 4.8,
    reviews: [
      { customerName: 'Emma Watson', rating: 5, comment: 'So buttery and delicious! Will definitely buy weekly.', date: '2026-05-28' },
      { customerName: 'Marcus Aurelius', rating: 4, comment: 'Very fresh. One was slightly bruised, but overall high quality.', date: '2026-05-30' }
    ],
    certifications: ['USDA Organic', 'Non-GMO Verified'],
    tags: ['Fresh', 'Healthy Fats', 'Superfood'],
    benefits: ['Supports cardiovascular health', 'Rich in vitamins E and B6', 'High in dietary fiber'],
    ingredients: ['100% Organic Hass Avocado'],
    origin: 'California, USA',
    expiryDate: '2026-06-15'
  },
  {
    sku: 'ORG-HON-02',
    name: 'Unpasteurized Raw Forest Honey',
    description: '100% raw, cold-filtered forest honey collected from wild bee hives in deep, pesticide-free woodlands. Naturally crystallized, preserving active enzymes, pollen, and natural healing benefits.',
    category: 'Oils & Honey',
    brand: 'Wild Nectar Co.',
    price: 14.50,
    costPrice: 5.50,
    quantity: 40,
    status: 'active',
    images: [
      'https://images.unsplash.com/photo-1587049352846-4a222e784d38?auto=format&fit=crop&q=80&w=600',
      'https://images.unsplash.com/photo-1471947186976-252f20e63e97?auto=format&fit=crop&q=80&w=600'
    ],
    rating: 4.9,
    reviews: [
      { customerName: 'Sophia Loren', rating: 5, comment: 'The flavor depth is outstanding. Absolute medicine!', date: '2026-05-15' }
    ],
    certifications: ['USDA Organic', 'Fair Trade Certified', '100% Raw'],
    tags: ['Sweetener', 'Antioxidant', 'Natural Immunity'],
    benefits: ['Soothes sore throats', 'Provides rich organic prebiotics', 'Excellent natural energy boost'],
    ingredients: ['100% Pure Raw Organic Honey'],
    origin: 'Black Forest, Germany',
    expiryDate: '2028-12-31'
  },
  {
    sku: 'ORG-STR-03',
    name: 'Fresh Sweet Strawberries',
    description: 'Plump, juicy, and sun-ripened organic strawberries. Picked at optimal sweetness and shipped cold-chain. Free from synthetics and artificial ripening agents.',
    category: 'Fresh Fruits',
    brand: 'Green Meadows',
    price: 4.99,
    discountPrice: 3.99,
    costPrice: 1.50,
    quantity: 12,
    status: 'active',
    images: [
      'https://images.unsplash.com/photo-1464965911861-746a04b4bca6?auto=format&fit=crop&q=80&w=600',
      'https://images.unsplash.com/photo-1518635017498-87f514b751ba?auto=format&fit=crop&q=80&w=600'
    ],
    rating: 4.6,
    reviews: [
      { customerName: 'David Attenborough', rating: 5, comment: 'Sweetest organic strawberries I have tasted in years!', date: '2026-05-29' }
    ],
    certifications: ['USDA Organic', 'Eco-Certified'],
    tags: ['Fresh Berry', 'Vitamin C', 'Snack'],
    benefits: ['Powerful cellular antioxidants', 'High in immune-boosting Vitamin C', 'Hydrating and delicious'],
    ingredients: ['100% Organic Strawberries'],
    origin: 'Oregon, USA',
    expiryDate: '2026-06-08'
  },
  {
    sku: 'ORG-OO-04',
    name: 'Cold-Pressed Extra Virgin Olive Oil',
    description: 'Premium, single-variety Italian extra virgin olive oil. Cold-extracted within 4 hours of manual harvest. Boasts a peppery, complex, fresh grass flavor profile.',
    category: 'Oils & Honey',
    brand: 'Tuscan Groves',
    price: 24.99,
    costPrice: 9.80,
    quantity: 60,
    status: 'active',
    images: [
      'https://images.unsplash.com/photo-1474979266404-7eaacbcd87c5?auto=format&fit=crop&q=80&w=600'
    ],
    rating: 4.7,
    reviews: [],
    certifications: ['DOP Certified Organic', 'Non-GMO Verified'],
    tags: ['Cooking', 'Keto Friendly', 'Healthy Fats'],
    benefits: ['Loaded with polyphenols', 'Excellent anti-inflammatory fats', 'Aids nutrient absorption'],
    ingredients: ['100% Extra Virgin Organic Olive Oil'],
    origin: 'Tuscany, Italy',
    expiryDate: '2027-10-30'
  },
  {
    sku: 'ORG-SPN-05',
    name: 'Organic Baby Spinach Salad',
    description: 'Crisp, triple-washed organic baby spinach leaves. Loaded with iron, vitamins, and minerals. Perfect for fresh green smoothies or dinner salads.',
    category: 'Vegetables',
    brand: 'Earthbound Greens',
    price: 3.49,
    costPrice: 0.90,
    quantity: 90,
    status: 'active',
    images: [
      'https://images.unsplash.com/photo-1576045057995-568f588f82fb?auto=format&fit=crop&q=80&w=600'
    ],
    rating: 4.5,
    reviews: [
      { customerName: 'John Doe', rating: 4, comment: 'Always fresh, leaves are tender. Excellent for salads.', date: '2026-05-20' }
    ],
    certifications: ['USDA Organic', 'Certified Soil Quality'],
    tags: ['Leafy Greens', 'Smoothie', 'Iron Rich'],
    benefits: ['Promotes bone health', 'Excellent source of organic iron', 'Supports eye wellness'],
    ingredients: ['100% Organic Baby Spinach'],
    origin: 'California, USA',
    expiryDate: '2026-06-10'
  },
  {
    sku: 'ORG-MAT-06',
    name: 'Ceremonial Grade Matcha Tea',
    description: 'Stone-ground, shade-grown Japanese organic green tea powder. Sourced directly from Uji, Kyoto. Vibrant emerald color and smooth, umami-rich, non-bitter taste.',
    category: 'Beverages & Teas',
    brand: 'Zen Tea Co.',
    price: 29.99,
    costPrice: 12.00,
    quantity: 35,
    status: 'active',
    images: [
      'https://images.unsplash.com/photo-1536256263959-770b48d82b0a?auto=format&fit=crop&q=80&w=600',
      'https://images.unsplash.com/photo-1582793988951-9aed5509eb97?auto=format&fit=crop&q=80&w=600'
    ],
    rating: 4.9,
    reviews: [
      { customerName: 'Jane Smith', rating: 5, comment: 'Stunning emerald color. Tastes sweet and floral. Best matcha!', date: '2026-05-25' }
    ],
    certifications: ['USDA Organic', 'JAS Organic Certified'],
    tags: ['Green Tea', 'Matcha', 'Clean Energy', 'L-Theanine'],
    benefits: ['Jitter-free sustained focus', 'Packed with EGCG antioxidants', 'Revitalizes metabolism'],
    ingredients: ['100% Organic Ceremonial Matcha Green Tea Powder'],
    origin: 'Kyoto, Japan',
    expiryDate: '2027-08-15'
  },
  {
    sku: 'ORG-QUI-07',
    name: 'Tri-Color Organic Quinoa Grains',
    description: 'A premium blend of organic white, red, and black quinoa seeds. Whole-grain plant protein containing all nine essential amino acids. Pre-washed to remove bitter saponin.',
    category: 'Pantry & Grains',
    brand: 'Andean Harvest',
    price: 8.49,
    discountPrice: 6.99,
    costPrice: 2.80,
    quantity: 0,
    status: 'active',
    images: [
      'https://images.unsplash.com/photo-1586201375761-83865001e31c?auto=format&fit=crop&q=80&w=600'
    ],
    rating: 4.8,
    reviews: [],
    certifications: ['USDA Organic', 'Gluten-Free Certified', 'Vegan Approved'],
    tags: ['Grains', 'High Protein', 'Gluten Free'],
    benefits: ['Complete vegan protein', 'Slow release energy (Low GI)', 'Aids digestion with high fiber'],
    ingredients: ['Organic White Quinoa', 'Organic Red Quinoa', 'Organic Black Quinoa'],
    origin: 'Altiplano, Bolivia',
    expiryDate: '2028-04-20'
  }
];

// ─── CONNECT AND SEED ────────────────────────────────────────────────────────

const seed = async () => {
  try {
    const uri = process.env.MONGODB_URI || 'mongodb://localhost:27017/organic_shop';
    console.log(`\n🌿 Connecting to MongoDB: ${uri}`);
    await mongoose.connect(uri);
    console.log('✅ Connected\n');

    // Clear existing data
    console.log('🗑️  Clearing existing collections...');
    await Promise.all([
      Product.deleteMany({}),
      Category.deleteMany({}),
      Customer.deleteMany({}),
      Order.deleteMany({}),
      Inventory.deleteMany({})
    ]);

    // ── Seed Categories ──────────────────────────────────
    console.log('📦 Seeding categories...');
    const categories = await Category.insertMany(SEED_CATEGORIES);
    console.log(`   ✅ ${categories.length} categories inserted`);

    // ── Seed Products ────────────────────────────────────
    console.log('🥦 Seeding products...');
    const products = await Product.insertMany(SEED_PRODUCTS);
    console.log(`   ✅ ${products.length} products inserted`);

    // ── Seed Inventory (auto-derived from products) ──────
    console.log('📊 Seeding inventory...');
    const inventoryItems = products.map(p => {
      const reorderLevel = p.sku === 'ORG-STR-03' ? 15 : 20;
      let status = 'in_stock';
      if (p.quantity === 0) status = 'out_of_stock';
      else if (p.quantity <= reorderLevel) status = 'low_stock';

      return {
        productId: p._id.toString(),
        productName: p.name,
        sku: p.sku,
        currentStock: p.quantity,
        reservedStock: 0,
        availableStock: p.quantity,
        reorderLevel,
        supplier: p.brand,
        status,
        lastUpdated: new Date()
      };
    });
    const inventory = await Inventory.insertMany(inventoryItems);
    console.log(`   ✅ ${inventory.length} inventory items inserted`);

    // ── Seed Customers (with hashed passwords) ───────────
    console.log('👥 Seeding customers...');
    const hashedPassword = await bcrypt.hash('Customer123!', 10);

    const emma = await Customer.create({
      name: 'Emma Watson',
      email: 'emma@organic.com',
      phone: '+1 415-555-2671',
      password: hashedPassword,
      status: 'enabled',
      ordersCount: 2,
      totalSpent: 92.48,
      registeredAt: new Date('2026-01-10T08:30:00Z'),
      addresses: [{
        name: 'Emma Watson',
        email: 'emma@organic.com',
        phone: '+1 415-555-2671',
        street: '142 Sage Lane',
        city: 'San Francisco',
        state: 'CA',
        postalCode: '94102',
        country: 'USA'
      }],
      activityLogs: [
        { action: 'Customer Account Created', timestamp: new Date('2026-01-10T08:30:00Z') },
        { action: 'Logged in successfully', timestamp: new Date('2026-06-02T10:15:00Z') }
      ]
    });

    const marcus = await Customer.create({
      name: 'Marcus Aurelius',
      email: 'marcus@philosophy.com',
      phone: '+1 617-555-9080',
      password: hashedPassword,
      status: 'enabled',
      ordersCount: 1,
      totalSpent: 42.50,
      registeredAt: new Date('2026-03-04T12:00:00Z'),
      addresses: [{
        name: 'Marcus Aurelius',
        email: 'marcus@philosophy.com',
        phone: '+1 617-555-9080',
        street: '10 Stoic Path',
        city: 'Boston',
        state: 'MA',
        postalCode: '02108',
        country: 'USA'
      }],
      activityLogs: [
        { action: 'Customer Account Created', timestamp: new Date('2026-03-04T12:00:00Z') }
      ]
    });
    console.log(`   ✅ 2 customers inserted`);

    // ── Seed Orders ──────────────────────────────────────
    console.log('🛒 Seeding orders...');
    const avo = products.find(p => p.sku === 'ORG-AVO-01');
    const honey = products.find(p => p.sku === 'ORG-HON-02');
    const oliveOil = products.find(p => p.sku === 'ORG-OO-04');

    await Order.insertMany([
      {
        orderNumber: 'ORG-1001',
        customerId: emma._id.toString(),
        customerName: 'Emma Watson',
        customerEmail: 'emma@organic.com',
        items: [
          { productId: avo._id.toString(), productName: 'Fresh Organic Hass Avocados', sku: 'ORG-AVO-01', price: 5.49, quantity: 4, image: 'https://images.unsplash.com/photo-1523049673857-eb18f1d7b578?auto=format&fit=crop&q=80&w=600' },
          { productId: honey._id.toString(), productName: 'Unpasteurized Raw Forest Honey', sku: 'ORG-HON-02', price: 14.50, quantity: 2, image: 'https://images.unsplash.com/photo-1587049352846-4a222e784d38?auto=format&fit=crop&q=80&w=600' }
        ],
        subtotal: 50.96,
        tax: 4.20,
        shipping: 5.99,
        discount: 5.00,
        total: 56.15,
        status: 'delivered',
        shippingAddress: { name: 'Emma Watson', email: 'emma@organic.com', phone: '+1 415-555-2671', street: '142 Sage Lane', city: 'San Francisco', state: 'CA', postalCode: '94102', country: 'USA' },
        billingAddress: { name: 'Emma Watson', email: 'emma@organic.com', phone: '+1 415-555-2671', street: '142 Sage Lane', city: 'San Francisco', state: 'CA', postalCode: '94102', country: 'USA' },
        paymentMethod: 'credit_card',
        deliveryMethod: 'standard',
        createdAt: new Date('2026-05-28T14:22:00Z'),
        timeline: [
          { status: 'pending', title: 'Order Placed', description: 'Order was successfully submitted.', timestamp: new Date('2026-05-28T14:22:00Z') },
          { status: 'processing', title: 'Order Processed', description: 'Order is being verified and prepared.', timestamp: new Date('2026-05-28T15:10:00Z') },
          { status: 'shipped', title: 'Order Dispatched', description: 'Carrier picked up shipment. Tracking info emailed.', timestamp: new Date('2026-05-29T09:30:00Z') },
          { status: 'delivered', title: 'Delivered', description: 'Successfully left on front porch.', timestamp: new Date('2026-05-30T11:45:00Z') }
        ]
      },
      {
        orderNumber: 'ORG-1002',
        customerId: marcus._id.toString(),
        customerName: 'Marcus Aurelius',
        customerEmail: 'marcus@philosophy.com',
        items: [
          { productId: oliveOil._id.toString(), productName: 'Cold-Pressed Extra Virgin Olive Oil', sku: 'ORG-OO-04', price: 24.99, quantity: 1, image: 'https://images.unsplash.com/photo-1474979266404-7eaacbcd87c5?auto=format&fit=crop&q=80&w=600' }
        ],
        subtotal: 24.99,
        tax: 2.05,
        shipping: 8.99,
        discount: 0.00,
        total: 36.03,
        status: 'processing',
        shippingAddress: { name: 'Marcus Aurelius', email: 'marcus@philosophy.com', phone: '+1 617-555-9080', street: '10 Stoic Path', city: 'Boston', state: 'MA', postalCode: '02108', country: 'USA' },
        billingAddress: { name: 'Marcus Aurelius', email: 'marcus@philosophy.com', phone: '+1 617-555-9080', street: '10 Stoic Path', city: 'Boston', state: 'MA', postalCode: '02108', country: 'USA' },
        paymentMethod: 'paypal',
        deliveryMethod: 'express',
        createdAt: new Date('2026-06-01T17:40:00Z'),
        timeline: [
          { status: 'pending', title: 'Order Received', description: 'Order was submitted via PayPal Checkout.', timestamp: new Date('2026-06-01T17:40:00Z') },
          { status: 'processing', title: 'Preparing Package', description: 'Assigned to packing line.', timestamp: new Date('2026-06-02T08:00:00Z') }
        ]
      }
    ]);
    console.log(`   ✅ 2 orders inserted`);

    console.log('\n🎉 Database seeded successfully!');
    console.log('─────────────────────────────────────────');
    console.log('  Admin Login:    admin@organic.com / Admin123!');
    console.log('  Customer Login: emma@organic.com  / Customer123!');
    console.log('  Customer Login: marcus@philosophy.com / Customer123!');
    console.log('─────────────────────────────────────────\n');

    process.exit(0);
  } catch (error) {
    console.error('\n❌ Seed failed:', error.message);
    console.error(error);
    process.exit(1);
  }
};

seed();
