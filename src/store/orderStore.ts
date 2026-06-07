import { create } from 'zustand';
import { Order, OrderStatus } from '../types';
import { orderService } from '../services/orderService';

interface OrderState {
  orders: Order[];
  isLoading: boolean;
  error: string | null;

  fetchOrders: () => Promise<void>;
  placeOrder: (orderData: Omit<Order, 'id' | 'orderNumber' | 'status' | 'timeline' | 'createdAt'>) => Promise<Order>;
  updateOrderStatus: (id: string, status: OrderStatus) => Promise<void>;
  cancelOrder: (id: string) => Promise<void>;
}

export const useOrderStore = create<OrderState>((set) => ({
  orders: [],
  isLoading: false,
  error: null,

  fetchOrders: async () => {
    set({ isLoading: true, error: null });
    try {
      const data = await orderService.getOrders();
      set({ orders: data, isLoading: false });
    } catch (err: any) {
      set({ error: err.message || 'Failed to fetch orders', isLoading: false });
    }
  },

  placeOrder: async (orderData) => {
    set({ isLoading: true, error: null });
    try {
      const newOrder = await orderService.placeOrder(orderData);
      set((state) => ({
        orders: [newOrder, ...state.orders],
        isLoading: false
      }));
      return newOrder;
    } catch (err: any) {
      set({ error: err.message || 'Checkout failed', isLoading: false });
      throw err;
    }
  },

  updateOrderStatus: async (id, status) => {
    set({ isLoading: true, error: null });
    try {
      const updatedOrder = await orderService.updateOrderStatus(id, status);
      set((state) => ({
        orders: state.orders.map(o => o.id === id ? updatedOrder : o),
        isLoading: false
      }));
    } catch (err: any) {
      set({ error: err.message || 'Failed to update order status', isLoading: false });
      throw err;
    }
  },

  cancelOrder: async (id) => {
    set({ isLoading: true, error: null });
    try {
      const updatedOrder = await orderService.cancelOrder(id);
      set((state) => ({
        orders: state.orders.map(o => o.id === id ? updatedOrder : o),
        isLoading: false
      }));
    } catch (err: any) {
      set({ error: err.message || 'Failed to cancel order', isLoading: false });
      throw err;
    }
  }
}));
