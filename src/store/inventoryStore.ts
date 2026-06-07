import { create } from 'zustand';
import { InventoryItem } from '../types';
import { inventoryService } from '../services/inventoryService';

interface InventoryState {
  items: InventoryItem[];
  isLoading: boolean;
  error: string | null;

  fetchInventory: () => Promise<void>;
  updateStock: (sku: string, currentStock: number, reorderLevel?: number, supplier?: string) => Promise<void>;
  reorderStock: (sku: string, amount?: number) => Promise<void>;
}

export const useInventoryStore = create<InventoryState>((set) => ({
  items: [],
  isLoading: false,
  error: null,

  fetchInventory: async () => {
    set({ isLoading: true, error: null });
    try {
      const data = await inventoryService.getInventory();
      set({ items: data, isLoading: false });
    } catch (err: any) {
      set({ error: err.message || 'Failed to fetch inventory', isLoading: false });
    }
  },

  updateStock: async (sku, currentStock, reorderLevel, supplier) => {
    set({ isLoading: true, error: null });
    try {
      const updatedItem = await inventoryService.updateStock(sku, currentStock, undefined, reorderLevel, supplier);
      set((state) => ({
        items: state.items.map(item => item.sku === sku ? updatedItem : item),
        isLoading: false
      }));
    } catch (err: any) {
      set({ error: err.message || 'Failed to update stock', isLoading: false });
      throw err;
    }
  },

  reorderStock: async (sku, amount = 100) => {
    set({ isLoading: true, error: null });
    try {
      const updatedItem = await inventoryService.reorderStock(sku, amount);
      set((state) => ({
        items: state.items.map(item => item.sku === sku ? updatedItem : item),
        isLoading: false
      }));
    } catch (err: any) {
      set({ error: err.message || 'Failed to reorder stock', isLoading: false });
      throw err;
    }
  }
}));
