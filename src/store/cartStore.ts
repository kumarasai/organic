import { create } from 'zustand';
import { OrderItem, Product } from '../types';

interface Coupon {
  code: string;
  discountPercentage: number;
}

interface CartState {
  items: OrderItem[];
  coupon: Coupon | null;
  shippingCost: number;
  taxRate: number;
  couponError: string | null;

  addToCart: (product: Product, quantity: number) => void;
  removeFromCart: (productId: string) => void;
  updateQuantity: (productId: string, quantity: number) => void;
  applyCoupon: (code: string) => boolean;
  removeCoupon: () => void;
  clearCart: () => void;
  
  // Calculators
  getTotals: () => {
    subtotal: number;
    discount: number;
    tax: number;
    shipping: number;
    total: number;
  };
}

const LOCAL_STORAGE_KEY = 'organic_shop_cart';

const loadCartItems = (): OrderItem[] => {
  const items = localStorage.getItem(LOCAL_STORAGE_KEY);
  return items ? JSON.parse(items) : [];
};

const saveCartItems = (items: OrderItem[]) => {
  localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(items));
};

const VALID_COUPONS: Record<string, number> = {
  'ORGANIC10': 10,
  'FRESH20': 20,
  'ECOFRIENDLY': 15,
};

export const useCartStore = create<CartState>((set, get) => ({
  items: loadCartItems(),
  coupon: null,
  shippingCost: 5.99,
  taxRate: 0.08, // 8% sales tax
  couponError: null,

  addToCart: (product, quantity) => {
    const currentItems = get().items;
    const existingIndex = currentItems.findIndex(i => i.productId === product.id);

    let updatedItems = [...currentItems];

    if (existingIndex !== -1) {
      const newQuantity = updatedItems[existingIndex].quantity + quantity;
      // Cap at product's physical stock
      updatedItems[existingIndex].quantity = Math.min(newQuantity, product.quantity);
    } else {
      updatedItems.push({
        productId: product.id,
        productName: product.name,
        sku: product.sku,
        price: product.discountPrice || product.price,
        quantity: Math.min(quantity, product.quantity),
        image: product.images[0] || 'https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&q=80&w=300'
      });
    }

    saveCartItems(updatedItems);
    set({ items: updatedItems });
  },

  removeFromCart: (productId) => {
    const updatedItems = get().items.filter(i => i.productId !== productId);
    saveCartItems(updatedItems);
    set({ items: updatedItems });
  },

  updateQuantity: (productId, quantity) => {
    if (quantity <= 0) {
      get().removeFromCart(productId);
      return;
    }

    const updatedItems = get().items.map(i => {
      if (i.productId === productId) {
        return { ...i, quantity };
      }
      return i;
    });

    saveCartItems(updatedItems);
    set({ items: updatedItems });
  },

  applyCoupon: (code) => {
    const formattedCode = code.toUpperCase().trim();
    if (VALID_COUPONS[formattedCode] !== undefined) {
      set({ 
        coupon: { code: formattedCode, discountPercentage: VALID_COUPONS[formattedCode] },
        couponError: null
      });
      return true;
    } else {
      set({ couponError: 'Invalid coupon code. Try ORGANIC10 or FRESH20.' });
      return false;
    }
  },

  removeCoupon: () => set({ coupon: null, couponError: null }),

  clearCart: () => {
    saveCartItems([]);
    set({ items: [], coupon: null, couponError: null });
  },

  getTotals: () => {
    const items = get().items;
    const coupon = get().coupon;
    const taxRate = get().taxRate;

    const subtotal = items.reduce((acc, item) => acc + (item.price * item.quantity), 0);
    const discount = coupon ? subtotal * (coupon.discountPercentage / 100) : 0;
    const discountedSubtotal = subtotal - discount;
    const tax = discountedSubtotal * taxRate;
    
    // Free shipping on orders over $50
    const shipping = subtotal > 50 || subtotal === 0 ? 0 : get().shippingCost;
    const total = discountedSubtotal + tax + shipping;

    return {
      subtotal,
      discount,
      tax,
      shipping,
      total
    };
  }
}));
