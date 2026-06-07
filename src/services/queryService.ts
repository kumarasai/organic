import { USE_REAL_API, apiClient, simulateNetworkLatency } from '../api/apiClient';
import { mockDb } from '../repositories/mockDb';
import { SupportQuery } from '../types';

export const queryService = {
  submitQuery: async (queryData: Omit<SupportQuery, 'id' | 'status' | 'createdAt' | 'updatedAt'>): Promise<SupportQuery> => {
    if (USE_REAL_API) {
      const response = await apiClient.post<SupportQuery>('/queries', queryData);
      return response.data;
    } else {
      await simulateNetworkLatency();
      const queries = mockDb.getQueries();
      const newQuery: SupportQuery = {
        ...queryData,
        id: `q-${Math.random().toString(36).substring(7)}`,
        status: 'pending',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };
      queries.unshift(newQuery);
      mockDb.saveQueries(queries);
      return newQuery;
    }
  },

  getQueries: async (): Promise<SupportQuery[]> => {
    if (USE_REAL_API) {
      const response = await apiClient.get<SupportQuery[]>('/admin/queries');
      return response.data;
    } else {
      await simulateNetworkLatency();
      return mockDb.getQueries();
    }
  },

  updateQueryStatus: async (id: string, status: 'pending' | 'resolved' | 'ignored'): Promise<SupportQuery> => {
    if (USE_REAL_API) {
      const response = await apiClient.put<SupportQuery>(`/admin/queries/${id}`, { status });
      return response.data;
    } else {
      await simulateNetworkLatency();
      const queries = mockDb.getQueries();
      const index = queries.findIndex(q => q.id === id);
      if (index === -1) {
        throw new Error('Query not found.');
      }
      queries[index].status = status;
      queries[index].updatedAt = new Date().toISOString();
      mockDb.saveQueries(queries);
      return queries[index];
    }
  },

  deleteQuery: async (id: string): Promise<void> => {
    if (USE_REAL_API) {
      await apiClient.delete(`/admin/queries/${id}`);
    } else {
      await simulateNetworkLatency();
      const queries = mockDb.getQueries();
      const updatedQueries = queries.filter(q => q.id !== id);
      mockDb.saveQueries(updatedQueries);
    }
  }
};
