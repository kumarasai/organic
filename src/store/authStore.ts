import { create } from 'zustand';
import { User } from '../types';
import { authService } from '../services/authService';
import { mockDb } from '../repositories/mockDb';

interface AuthState {
  customerUser: User | null;
  adminUser: User | null;
  isLoading: boolean;
  error: string | null;
  
  loginCustomer: (email: string, password: string) => Promise<User>;
  registerCustomer: (name: string, email: string, phone: string, password: string) => Promise<User>;
  logoutCustomer: () => Promise<void>;
  
  loginAdmin: (email: string, password: string) => Promise<User>;
  logoutAdmin: () => Promise<void>;
  
  clearError: () => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  // Seed initial state from stored sessions
  customerUser: mockDb.getCurrentCustomer(),
  adminUser: mockDb.getCurrentAdmin(),
  isLoading: false,
  error: null,

  loginCustomer: async (email, password) => {
    set({ isLoading: true, error: null });
    try {
      const user = await authService.customerLogin(email, password);
      set({ customerUser: user, isLoading: false });
      return user;
    } catch (err: any) {
      set({ error: err.message || 'Login failed', isLoading: false });
      throw err;
    }
  },

  registerCustomer: async (name, email, phone, password) => {
    set({ isLoading: true, error: null });
    try {
      const user = await authService.customerRegister(name, email, phone, password);
      set({ customerUser: user, isLoading: false });
      return user;
    } catch (err: any) {
      set({ error: err.message || 'Registration failed', isLoading: false });
      throw err;
    }
  },

  logoutCustomer: async () => {
    set({ isLoading: true });
    try {
      await authService.logoutCustomer();
      set({ customerUser: null, isLoading: false });
    } catch (err: any) {
      set({ isLoading: false });
    }
  },

  loginAdmin: async (email, password) => {
    set({ isLoading: true, error: null });
    try {
      const user = await authService.adminLogin(email, password);
      set({ adminUser: user, isLoading: false });
      return user;
    } catch (err: any) {
      set({ error: err.message || 'Admin login failed', isLoading: false });
      throw err;
    }
  },

  logoutAdmin: async () => {
    set({ isLoading: true });
    try {
      await authService.logoutAdmin();
      set({ adminUser: null, isLoading: false });
    } catch (err: any) {
      set({ isLoading: false });
    }
  },

  clearError: () => set({ error: null })
}));
