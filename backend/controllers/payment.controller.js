const crypto = require('crypto');

// ─────────────────────────────────────────────────────────
// POST /payment/razorpay/create-order
// Creates a Razorpay order via backend (secure key usage)
// ─────────────────────────────────────────────────────────
const createRazorpayOrder = async (req, res, next) => {
  try {
    const { amount, currency = 'INR', receipt, description } = req.body;

    if (!amount) {
      return res.status(400).json({ message: 'Amount is required.' });
    }

    // If Razorpay keys are configured, create a real order
    if (
      process.env.RAZORPAY_KEY_ID &&
      process.env.RAZORPAY_KEY_ID !== 'YOUR_RAZORPAY_KEY_ID'
    ) {
      const Razorpay = require('razorpay');
      const razorpay = new Razorpay({
        key_id: process.env.RAZORPAY_KEY_ID,
        key_secret: process.env.RAZORPAY_KEY_SECRET
      });

      const order = await razorpay.orders.create({
        amount,
        currency,
        receipt: receipt || `rcpt_${Date.now()}`,
        notes: { description }
      });

      return res.json({
        orderId: order.id,
        amount: order.amount,
        currency: order.currency,
        keyId: process.env.RAZORPAY_KEY_ID
      });
    }

    // Demo mode: return a mock order ID
    res.json({
      orderId: `order_demo_${Date.now()}`,
      amount,
      currency,
      keyId: process.env.RAZORPAY_KEY_ID || 'demo_key',
      demo: true
    });
  } catch (err) {
    next(err);
  }
};

// ─────────────────────────────────────────────────────────
// POST /payment/razorpay/verify
// Verifies Razorpay payment signature
// ─────────────────────────────────────────────────────────
const verifyRazorpayPayment = async (req, res, next) => {
  try {
    const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body;

    // Demo mode: accept all payments
    if (!process.env.RAZORPAY_KEY_SECRET || process.env.RAZORPAY_KEY_SECRET === 'YOUR_RAZORPAY_KEY_SECRET') {
      return res.json({ verified: true, message: 'Payment verified (demo mode).' });
    }

    // Production: verify HMAC SHA256 signature
    const body = `${razorpay_order_id}|${razorpay_payment_id}`;
    const expectedSignature = crypto
      .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET)
      .update(body)
      .digest('hex');

    if (expectedSignature === razorpay_signature) {
      res.json({ verified: true, message: 'Payment verified successfully.' });
    } else {
      res.status(400).json({ verified: false, message: 'Payment signature mismatch.' });
    }
  } catch (err) {
    next(err);
  }
};

module.exports = { createRazorpayOrder, verifyRazorpayPayment };
