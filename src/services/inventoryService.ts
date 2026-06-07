import { USE_REAL_API, apiClient, simulateNetworkLatency } from '../api/apiClient';
import { mockDb } from '../repositories/mockDb';
import { InventoryItem } from '../types';

export const inventoryService = {
  getInventory: async (): Promise<InventoryItem[]> => {
    if (USE_REAL_API) {
      const response = await apiClient.get<InventoryItem[]>('/admin/inventory');
      return response.data;
    } else {
      await simulateNetworkLatency();
      return mockDb.getInventory();
    }
  },

  updateStock: async (sku: string, currentStock: number, reservedStock?: number, reorderLevel?: number, supplier?: string): Promise<InventoryItem> => {
    if (USE_REAL_API) {
      const response = await apiClient.put<InventoryItem>(`/admin/inventory/${sku}`, { currentStock, reservedStock, reorderLevel, supplier });
      return response.data;
    } else {
      await simulateNetworkLatency();
      const inventory = mockDb.getInventory();
      const itemIndex = inventory.findIndex(inv => inv.sku === sku);
      if (itemIndex === -1) {
        throw new Error('Inventory SKU not found.');
      }

      const invItem = inventory[itemIndex];
      invItem.currentStock = currentStock;
      if (reservedStock !== undefined) invItem.reservedStock = reservedStock;
      if (reorderLevel !== undefined) invItem.reorderLevel = reorderLevel;
      if (supplier !== undefined) invItem.supplier = supplier;

      invItem.availableStock = Math.max(0, invItem.currentStock - invItem.reservedStock);
      
      // Update status
      if (invItem.currentStock === 0) {
        invItem.status = 'out_of_stock';
      } else if (invItem.currentStock <= invItem.reorderLevel) {
        invItem.status = 'low_stock';
      } else {
        invItem.status = 'in_stock';
      }
      invItem.lastUpdated = new Date().toISOString();
      mockDb.saveInventory(inventory);

      // Keep products quantity synchronized
      const products = mockDb.getProducts();
      const prodIndex = products.findIndex(p => p.sku === sku);
      if (prodIndex !== -1) {
        products[prodIndex].quantity = currentStock;
        mockDb.saveProducts(products);
      }

      return invItem;
    }
  },

  reorderStock: async (sku: string, amount = 100): Promise<InventoryItem> => {
    if (USE_REAL_API) {
      const response = await apiClient.post<InventoryItem>(`/admin/inventory/${sku}/reorder`, { amount });
      return response.data;
    } else {
      await simulateNetworkLatency(600);
      const inventory = mockDb.getInventory();
      const item = inventory.find(inv => inv.sku === sku);
      if (!item) {
        throw new Error('Inventory item not found.');
      }

      const newStock = item.currentStock + amount;
      return await inventoryService.updateStock(sku, newStock);
    }
  }
};
