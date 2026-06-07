import { USE_REAL_API, apiClient, simulateNetworkLatency } from '../api/apiClient';
import { mockDb } from '../repositories/mockDb';
import { Customer } from '../types';

export const customerService = {
  getCustomers: async (): Promise<Customer[]> => {
    if (USE_REAL_API) {
      const response = await apiClient.get<Customer[]>('/admin/customers');
      return response.data;
    } else {
      await simulateNetworkLatency();
      return mockDb.getCustomers();
    }
  },

  toggleCustomerStatus: async (id: string): Promise<Customer> => {
    if (USE_REAL_API) {
      const response = await apiClient.put<Customer>(`/admin/customers/${id}/toggle`);
      return response.data;
    } else {
      await simulateNetworkLatency();
      const customers = mockDb.getCustomers();
      const index = customers.findIndex(c => c.id === id);
      if (index === -1) {
        throw new Error('Customer not found.');
      }

      const customer = customers[index];
      customer.status = customer.status === 'enabled' ? 'disabled' : 'enabled';
      
      customer.activityLogs.unshift({
        id: `act-${Math.random().toString(36).substring(7)}`,
        action: `Administrator set status to ${customer.status.toUpperCase()}`,
        timestamp: new Date().toISOString()
      });

      customers[index] = customer;
      mockDb.saveCustomers(customers);
      return customer;
    }
  }
};
