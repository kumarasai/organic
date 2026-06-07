/// <reference types="vite/client" />

interface RazorpayCheckoutOptions {
  key: string;
  amount: number;
  currency: string;
  name: string;
  description: string;
  order_id: string;
  receipt: string;
  prefill: {
    name: string;
    email: string;
    contact: string;
  };
  theme: {
    color: string;
  };
  handler: (response: any) => void;
  modal: {
    ondismiss: () => void;
  };
}

interface Window {
  Razorpay: new (options: RazorpayCheckoutOptions) => {
    open: () => void;
    close: () => void;
  };
}
