import { create } from 'zustand';
import { Product } from '../types';

interface WishlistState {
  items: Product[];
  addToWishlist: (product: Product) => void;
  removeFromWishlist: (productId: string) => void;
  toggleWishlist: (product: Product) => void;
  isInWishlist: (productId: string) => boolean;
}

const LOCAL_STORAGE_KEY = 'organic_shop_wishlist';

const loadWishlistItems = (): Product[] => {
  const items = localStorage.getItem(LOCAL_STORAGE_KEY);
  return items ? JSON.parse(items) : [];
};

const saveWishlistItems = (items: Product[]) => {
  localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(items));
};

export const useWishlistStore = create<WishlistState>((set, get) => ({
  items: loadWishlistItems(),

  addToWishlist: (product) => {
    const current = get().items;
    if (current.some(i => i.id === product.id)) return;
    const updated = [...current, product];
    saveWishlistItems(updated);
    set({ items: updated });
  },

  removeFromWishlist: (productId) => {
    const updated = get().items.filter(i => i.id !== productId);
    saveWishlistItems(updated);
    set({ items: updated });
  },

  toggleWishlist: (product) => {
    const isFav = get().isInWishlist(product.id);
    if (isFav) {
      get().removeFromWishlist(product.id);
    } else {
      get().addToWishlist(product);
    }
  },

  isInWishlist: (productId) => {
    return get().items.some(i => i.id === productId);
  }
}));
