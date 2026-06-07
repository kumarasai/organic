// Razorpay Payment Service Integration
// Replace RAZORPAY_KEY_ID with your actual Razorpay key from: https://dashboard.razorpay.com/app/keys

const RAZORPAY_KEY_ID = 'YOUR_RAZORPAY_KEY_ID'; // Replace with your Razorpay Key ID
const RAZORPAY_SCRIPT_URL = 'https://checkout.razorpay.com/v1/checkout.js';

export interface RazorpayOrderOptions {
  amount: number; // Amount in paise (e.g., 100 paise = 1 rupee or $0.01)
  currency: string;
  receipt: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  description: string;
}

export interface RazorpayPaymentResponse {
  razorpay_payment_id: string;
  razorpay_order_id: string;
  razorpay_signature: string;
}

// Load Razorpay script dynamically
export const loadRazorpayScript = (): Promise<boolean> => {
  return new Promise((resolve) => {
    if (window.Razorpay) {
      resolve(true);
      return;
    }

    const script = document.createElement('script');
    script.src = RAZORPAY_SCRIPT_URL;
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
};

// Initialize Razorpay payment
export const initiateRazorpayPayment = async (
  orderOptions: RazorpayOrderOptions,
  onSuccess: (response: RazorpayPaymentResponse) => void,
  onError: (error: string) => void
) => {
  try {
    // Load Razorpay script
    const scriptLoaded = await loadRazorpayScript();
    if (!scriptLoaded) {
      onError('Failed to load Razorpay. Please try again.');
      return;
    }

    // Create order on backend (for production, this should be your API endpoint)
    // For demo, we're creating a mock order ID
    const mockOrderId = `order_${Date.now()}`;

    const options = {
      key: RAZORPAY_KEY_ID,
      amount: orderOptions.amount,
      currency: orderOptions.currency,
      name: 'Organic Farming Store',
      description: orderOptions.description,
      order_id: mockOrderId,
      receipt: orderOptions.receipt,
      prefill: {
        name: orderOptions.customerName,
        email: orderOptions.customerEmail,
        contact: orderOptions.customerPhone,
      },
      theme: {
        color: '#3B8C3B', // Organic leaf color
      },
      handler: async (response: RazorpayPaymentResponse) => {
        onSuccess(response);
      },
      modal: {
        ondismiss: () => {
          onError('Payment window closed. Please try again.');
        },
      },
    };

    // @ts-ignore - Razorpay types
    const razorpay = new window.Razorpay(options);
    razorpay.open();
  } catch (error: any) {
    onError(error.message || 'Payment initialization failed');
  }
};

// Verify payment signature (should be done on backend in production)
export const verifyPaymentSignature = (
  orderId: string,
  paymentId: string,
  signature: string,
  secret: string
): boolean => {
  // In production, this should be verified on your backend
  // For demo purposes, we'll accept all payments
  console.log('Payment signature:', { orderId, paymentId, signature });
  return true;
};

// Get payment status
export const getPaymentStatus = async (
  paymentId: string
): Promise<{ status: string; method: string; amount: number }> => {
  try {
    // In production, call your backend API
    // Mock response for demo
    return {
      status: 'captured',
      method: 'card',
      amount: 0,
    };
  } catch (error) {
    throw new Error('Failed to fetch payment status');
  }
};
