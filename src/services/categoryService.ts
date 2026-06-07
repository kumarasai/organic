import { USE_REAL_API, apiClient, simulateNetworkLatency } from '../api/apiClient';
import { mockDb } from '../repositories/mockDb';
import { Category } from '../types';

export const categoryService = {
  getCategories: async (): Promise<Category[]> => {
    if (USE_REAL_API) {
      const response = await apiClient.get<Category[]>('/categories');
      return response.data;
    } else {
      await simulateNetworkLatency(300);
      return mockDb.getCategories();
    }
  },

  createCategory: async (categoryData: Omit<Category, 'id'>): Promise<Category> => {
    if (USE_REAL_API) {
      const response = await apiClient.post<Category>('/admin/categories', categoryData);
      return response.data;
    } else {
      await simulateNetworkLatency();
      const categories = mockDb.getCategories();
      const newCategory: Category = {
        ...categoryData,
        id: `cat-${Math.random().toString(36).substring(7)}`,
      };

      categories.push(newCategory);
      mockDb.saveCategories(categories);
      return newCategory;
    }
  },

  updateCategory: async (id: string, categoryData: Partial<Category>): Promise<Category> => {
    if (USE_REAL_API) {
      const response = await apiClient.put<Category>(`/admin/categories/${id}`, categoryData);
      return response.data;
    } else {
      await simulateNetworkLatency();
      const categories = mockDb.getCategories();
      const index = categories.findIndex(cat => cat.id === id);
      if (index === -1) {
        throw new Error('Category not found.');
      }

      const updatedCategory = {
        ...categories[index],
        ...categoryData
      };
      categories[index] = updatedCategory;
      mockDb.saveCategories(categories);
      return updatedCategory;
    }
  },

  deleteCategory: async (id: string): Promise<void> => {
    if (USE_REAL_API) {
      await apiClient.delete(`/admin/categories/${id}`);
    } else {
      await simulateNetworkLatency();
      const categories = mockDb.getCategories();
      const updatedCategories = categories.filter(cat => cat.id !== id);
      mockDb.saveCategories(updatedCategories);
    }
  }
};
