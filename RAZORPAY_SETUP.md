# Razorpay Payment Integration Guide

## Overview
The checkout system now integrates with **Razorpay**, a leading payment gateway supporting multiple payment methods including credit cards, debit cards, UPI, wallets, and more.

## Setup Instructions

### Step 1: Get Your Razorpay API Key
1. Go to [Razorpay Dashboard](https://dashboard.razorpay.com)
2. Sign up or log in to your account
3. Navigate to **Settings → API Keys**
4. You'll see two keys:
   - **Key ID** (public key) - This is what you'll use in the frontend
   - **Key Secret** (private key) - Never expose this, only use on backend

### Step 2: Add Your Razorpay Key ID
1. Open `src/services/paymentService.ts`
2. Find this line at the top:
   ```typescript
   const RAZORPAY_KEY_ID = 'YOUR_RAZORPAY_KEY_ID'; // Replace with your Razorpay Key ID
   ```
3. Replace `'YOUR_RAZORPAY_KEY_ID'` with your actual Key ID from Razorpay dashboard
   
   Example:
   ```typescript
   const RAZORPAY_KEY_ID = 'rzp_live_abc123xyz789'; // Your actual key
   ```

### Step 3: Test the Integration
1. Go to the checkout page (`/checkout`)
2. Fill in shipping details
3. Select delivery method
4. On the payment step, select **Razorpay**
5. Review the order
6. Click **"💳 Pay with Razorpay"** button
7. The Razorpay payment modal will open

## Payment Methods Supported

Once integrated with your own API key, users can pay via:
- 💳 **Credit/Debit Cards** (Visa, Mastercard, American Express)
- 📱 **UPI** (Google Pay, PhonePe, Paytm, BHIM)
- 💼 **Digital Wallets** (Amazon Pay, Apple Pay, etc.)
- 🏦 **Net Banking** (All major Indian banks)
- 📲 **Mobile Wallets** (PayZapp, Citrus, Mobikwik, etc.)

## Current Payment Options

The checkout now supports:
1. **💳 Razorpay** - Recommended (requires API key)
2. **📱 UPI Payment** - Via Razorpay
3. **💵 Cash on Delivery** - No integration needed, works out of the box

## Backend Integration (Production)

For production use, you should:

1. **Create Backend Order** - Call your backend API to create an order with Razorpay:
   ```typescript
   POST /api/orders/create-razorpay-order
   {
     amount: 10000, // in paise
     currency: "INR",
     receipt: "order_123",
     customer: { name, email, phone }
   }
   ```

2. **Verify Payment Signature** - After payment, verify the signature on your backend:
   ```typescript
   POST /api/orders/verify-payment
   {
     razorpay_order_id: "order_abc123",
     razorpay_payment_id: "pay_xyz789",
     razorpay_signature: "signature_hash"
   }
   ```

3. **Update paymentService.ts** - Modify the service to call your backend endpoints instead of using mock orders.

## File Locations

- **Payment Service**: `src/services/paymentService.ts`
- **Checkout Page**: `src/pages/Checkout.tsx`
- **Type Definitions**: `src/vite-env.d.ts`

## Security Best Practices

🔒 **Important Security Notes:**
- ✅ DO keep your **Key ID** in the frontend (it's safe)
- ❌ DO NOT store your **Key Secret** in the frontend
- ✅ DO verify payment signatures on your backend using the Key Secret
- ❌ DO NOT process orders without verifying signatures
- ✅ DO use HTTPS in production
- ✅ DO implement proper error handling

## Troubleshooting

### Payment Modal Doesn't Open
- Check browser console for errors
- Ensure your Razorpay Key ID is valid
- Verify the script URL is not blocked

### Payment Fails After Clicking Pay
- Check the amount is in correct format (paise, not rupees)
- Verify customer email and phone are valid
- Check your Razorpay account has enough balance/limits

### Test Card Numbers (for testing)
Use these test cards in development/sandbox mode:
- **Visa**: 4111 1111 1111 1111
- **Mastercard**: 5555 5555 5555 4444
- **Amex**: 3782 822463 10005

Use any future expiry date and any CVV.

## Support

For more information, visit:
- [Razorpay Documentation](https://razorpay.com/docs/)
- [Razorpay Integration Guide](https://razorpay.com/docs/payments/integration/web/standard/)
- [API Reference](https://razorpay.com/docs/api/orders/)
