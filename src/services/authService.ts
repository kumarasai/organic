import { USE_REAL_API, apiClient, simulateNetworkLatency } from '../api/apiClient';
import { mockDb } from '../repositories/mockDb';
import { User, Customer } from '../types';

export const authService = {
  customerLogin: async (email: string, password: string): Promise<User> => {
    if (USE_REAL_API) {
      const response = await apiClient.post<User>('/auth/customer/login', { email, password });
      // Persist session to localStorage so page reloads restore the user
      mockDb.setCurrentCustomer(response.data);
      return response.data;
    } else {
      await simulateNetworkLatency();
      // Look up customer in local mock data
      const customers = mockDb.getCustomers();
      const customer = customers.find(c => c.email.toLowerCase() === email.toLowerCase());
      
      if (!customer) {
        throw new Error('Customer account not found.');
      }
      if (customer.status === 'disabled') {
        throw new Error('Your account has been deactivated. Please contact support.');
      }
      
      const user: User = {
        id: customer.id,
        name: customer.name,
        email: customer.email,
        phone: customer.phone,
        role: 'customer',
        token: `mock-jwt-customer-${customer.id}-${Date.now()}`,
        profileImage: `https://api.dicebear.com/7.x/adventurer/svg?seed=${customer.name}`
      };
      
      mockDb.setCurrentCustomer(user);
      return user;
    }
  },

  customerRegister: async (name: string, email: string, phone: string, password: string): Promise<User> => {
    if (USE_REAL_API) {
      const response = await apiClient.post<User>('/auth/customer/register', { name, email, phone, password });
      mockDb.setCurrentCustomer(response.data);
      return response.data;
    } else {
      await simulateNetworkLatency();
      const customers = mockDb.getCustomers();
      if (customers.some(c => c.email.toLowerCase() === email.toLowerCase())) {
        throw new Error('Email address already registered.');
      }

      const newCustomer: Customer = {
        id: `c-${Math.random().toString(36).substring(7)}`,
        name,
        email,
        phone,
        status: 'enabled',
        ordersCount: 0,
        totalSpent: 0,
        registeredAt: new Date().toISOString(),
        addresses: [],
        activityLogs: [
          { id: `log-${Date.now()}`, action: 'Registered customer account', timestamp: new Date().toISOString() }
        ]
      };

      customers.push(newCustomer);
      mockDb.saveCustomers(customers);

      const user: User = {
        id: newCustomer.id,
        name: newCustomer.name,
        email: newCustomer.email,
        phone: newCustomer.phone,
        role: 'customer',
        token: `mock-jwt-customer-${newCustomer.id}-${Date.now()}`,
        profileImage: `https://api.dicebear.com/7.x/adventurer/svg?seed=${name}`
      };

      mockDb.setCurrentCustomer(user);
      return user;
    }
  },

  adminLogin: async (email: string, password: string): Promise<User> => {
    if (USE_REAL_API) {
      const response = await apiClient.post<User>('/auth/admin/login', { email, password });
      mockDb.setCurrentAdmin(response.data);
      return response.data;
    } else {
      await simulateNetworkLatency();
      // Simulated admin login
      if (email.toLowerCase() === 'admin@organic.com') {
        const user: User = {
          id: 'admin-01',
          name: 'Jane Oak',
          email: 'admin@organic.com',
          role: 'admin',
          token: `mock-jwt-admin-01-${Date.now()}`,
          profileImage: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&q=80&w=300'
        };
        mockDb.setCurrentAdmin(user);
        return user;
      }
      throw new Error('Invalid administrator credentials.');
    }
  },

  logoutCustomer: async (): Promise<void> => {
    if (USE_REAL_API) {
      await apiClient.post('/auth/customer/logout');
      mockDb.setCurrentCustomer(null);
    } else {
      await simulateNetworkLatency(100);
      mockDb.setCurrentCustomer(null);
    }
  },

  logoutAdmin: async (): Promise<void> => {
    if (USE_REAL_API) {
      await apiClient.post('/auth/admin/logout');
      mockDb.setCurrentAdmin(null);
    } else {
      await simulateNetworkLatency(100);
      mockDb.setCurrentAdmin(null);
    }
  },

  forgotPassword: async (email: string): Promise<void> => {
    if (USE_REAL_API) {
      await apiClient.post('/auth/forgot-password', { email });
    } else {
      await simulateNetworkLatency();
      // Simply simulate successfully finding customer and dispatching email instructions
      const customers = mockDb.getCustomers();
      const customer = customers.find(c => c.email.toLowerCase() === email.toLowerCase());
      if (!customer && email.toLowerCase() !== 'admin@organic.com') {
        throw new Error('Email address not registered in our records.');
      }
    }
  }
};
