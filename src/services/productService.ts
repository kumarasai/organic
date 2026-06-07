import { USE_REAL_API, apiClient, simulateNetworkLatency } from '../api/apiClient';
import { mockDb } from '../repositories/mockDb';
import { Product } from '../types';

export const productService = {
  getProducts: async (): Promise<Product[]> => {
    if (USE_REAL_API) {
      const response = await apiClient.get<Product[]>('/products');
      return response.data;
    } else {
      await simulateNetworkLatency();
      return mockDb.getProducts();
    }
  },

  getProductById: async (id: string): Promise<Product> => {
    if (USE_REAL_API) {
      const response = await apiClient.get<Product>(`/products/${id}`);
      return response.data;
    } else {
      await simulateNetworkLatency();
      const products = mockDb.getProducts();
      const product = products.find(p => p.id === id);
      if (!product) {
        throw new Error('Product not found.');
      }
      return product;
    }
  },

  createProduct: async (productData: Omit<Product, 'id' | 'rating' | 'reviews'>): Promise<Product> => {
    if (USE_REAL_API) {
      const response = await apiClient.post<Product>('/admin/products', productData);
      return response.data;
    } else {
      await simulateNetworkLatency();
      const products = mockDb.getProducts();
      const newProduct: Product = {
        ...productData,
        id: `p-${Math.random().toString(36).substring(7)}`,
        rating: 5.0,
        reviews: []
      };
      
      products.push(newProduct);
      mockDb.saveProducts(products);

      // Trigger creation of corresponding inventory item
      const inventory = mockDb.getInventory();
      inventory.push({
        id: `inv-${newProduct.id}`,
        productId: newProduct.id,
        productName: newProduct.name,
        sku: newProduct.sku,
        currentStock: newProduct.quantity,
        reservedStock: 0,
        availableStock: newProduct.quantity,
        reorderLevel: 20,
        supplier: newProduct.brand,
        status: newProduct.quantity === 0 ? 'out_of_stock' : newProduct.quantity <= 20 ? 'low_stock' : 'in_stock',
        lastUpdated: new Date().toISOString()
      });
      mockDb.saveInventory(inventory);

      return newProduct;
    }
  },

  updateProduct: async (id: string, productData: Partial<Product>): Promise<Product> => {
    if (USE_REAL_API) {
      const response = await apiClient.put<Product>(`/admin/products/${id}`, productData);
      return response.data;
    } else {
      await simulateNetworkLatency();
      const products = mockDb.getProducts();
      const index = products.findIndex(p => p.id === id);
      if (index === -1) {
        throw new Error('Product not found.');
      }

      const updatedProduct = {
        ...products[index],
        ...productData,
        // Make sure quantity isn't decoupled
      };
      products[index] = updatedProduct;
      mockDb.saveProducts(products);

      // Keep inventory stock in sync if physical quantity was updated directly
      if (productData.quantity !== undefined || productData.name !== undefined || productData.sku !== undefined || productData.brand !== undefined) {
        const inventory = mockDb.getInventory();
        const invIndex = inventory.findIndex(inv => inv.productId === id);
        if (invIndex !== -1) {
          const invItem = inventory[invIndex];
          if (productData.quantity !== undefined) {
            invItem.currentStock = productData.quantity;
            invItem.availableStock = Math.max(0, productData.quantity - invItem.reservedStock);
            invItem.status = invItem.currentStock === 0 ? 'out_of_stock' : invItem.currentStock <= invItem.reorderLevel ? 'low_stock' : 'in_stock';
          }
          if (productData.name !== undefined) invItem.productName = productData.name;
          if (productData.sku !== undefined) invItem.sku = productData.sku;
          if (productData.brand !== undefined) invItem.supplier = productData.brand;
          invItem.lastUpdated = new Date().toISOString();
          mockDb.saveInventory(inventory);
        }
      }

      return updatedProduct;
    }
  },

  deleteProduct: async (id: string): Promise<void> => {
    if (USE_REAL_API) {
      await apiClient.delete(`/admin/products/${id}`);
    } else {
      await simulateNetworkLatency();
      const products = mockDb.getProducts();
      const updatedProducts = products.filter(p => p.id !== id);
      mockDb.saveProducts(updatedProducts);

      // Clean up inventory item
      const inventory = mockDb.getInventory();
      const updatedInventory = inventory.filter(inv => inv.productId !== id);
      mockDb.saveInventory(updatedInventory);
    }
  }
};
