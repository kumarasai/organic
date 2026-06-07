import { USE_REAL_API, apiClient, simulateNetworkLatency } from '../api/apiClient';
import { mockDb } from '../repositories/mockDb';
import { Order, OrderStatus, TimelineEvent } from '../types';

export const orderService = {
  getOrders: async (): Promise<Order[]> => {
    if (USE_REAL_API) {
      const response = await apiClient.get<Order[]>('/orders');
      return response.data;
    } else {
      await simulateNetworkLatency();
      return mockDb.getOrders();
    }
  },

  getOrderById: async (id: string): Promise<Order> => {
    if (USE_REAL_API) {
      const response = await apiClient.get<Order>(`/orders/${id}`);
      return response.data;
    } else {
      await simulateNetworkLatency();
      const orders = mockDb.getOrders();
      const order = orders.find(o => o.id === id);
      if (!order) {
        throw new Error('Order not found.');
      }
      return order;
    }
  },

  placeOrder: async (orderData: Omit<Order, 'id' | 'orderNumber' | 'status' | 'timeline' | 'createdAt'>): Promise<Order> => {
    if (USE_REAL_API) {
      const response = await apiClient.post<Order>('/orders', orderData);
      return response.data;
    } else {
      await simulateNetworkLatency(800); // Higher latency for checkout simulations
      
      const count = mockDb.getOrders().length;
      const orderNumber = `ORG-${1000 + count + 1}`;
      const newOrder: Order = {
        ...orderData,
        id: `ord-${Math.random().toString(36).substring(7)}`,
        orderNumber,
        status: 'pending',
        createdAt: new Date().toISOString(),
        timeline: [
          {
            status: 'pending',
            title: 'Order Placed',
            description: 'Your organic order was successfully submitted.',
            timestamp: new Date().toISOString()
          }
        ]
      };

      // RUN THE INVENTORY SYNCHRONIZATION FLOW TRANSACT-SAFE!
      mockDb.createOrderAndSyncInventory(newOrder);

      return newOrder;
    }
  },

  updateOrderStatus: async (id: string, status: OrderStatus): Promise<Order> => {
    if (USE_REAL_API) {
      const response = await apiClient.put<Order>(`/admin/orders/${id}/status`, { status });
      return response.data;
    } else {
      await simulateNetworkLatency();
      const orders = mockDb.getOrders();
      const orderIndex = orders.findIndex(o => o.id === id);
      if (orderIndex === -1) {
        throw new Error('Order not found.');
      }

      const order = orders[orderIndex];
      order.status = status;

      // Add a corresponding timeline event
      const titles: Record<OrderStatus, string> = {
        pending: 'Order Received',
        processing: 'Order in Process',
        packed: 'Order Sealed & Packed',
        shipped: 'Order in Transit',
        delivered: 'Delivered',
        cancelled: 'Cancelled',
        refunded: 'Payment Refunded'
      };

      const descriptions: Record<OrderStatus, string> = {
        pending: 'Order submitted to dashboard.',
        processing: 'Fulfillment agents are packing the organic products.',
        packed: 'Packed inside eco-friendly recycled cartons.',
        shipped: 'Handed over to zero-carbon carrier. Tracking active.',
        delivered: 'Delivered directly to threshold.',
        cancelled: 'Order cancelled by customer or admin.',
        refunded: 'Refund successfully posted back to the original funding source.'
      };

      const timelineEvent: TimelineEvent = {
        status,
        title: titles[status],
        description: descriptions[status],
        timestamp: new Date().toISOString()
      };

      order.timeline.unshift(timelineEvent);
      orders[orderIndex] = order;
      mockDb.saveOrders(orders);

      // Handle stock return if cancelled
      if (status === 'cancelled') {
        const inventory = mockDb.getInventory();
        const products = mockDb.getProducts();

        order.items.forEach(orderItem => {
          const invItem = inventory.find(inv => inv.sku === orderItem.sku);
          if (invItem) {
            invItem.currentStock += orderItem.quantity;
            invItem.availableStock = Math.max(0, invItem.currentStock - invItem.reservedStock);
            invItem.status = invItem.currentStock > invItem.reorderLevel ? 'in_stock' : invItem.currentStock === 0 ? 'out_of_stock' : 'low_stock';
            invItem.lastUpdated = new Date().toISOString();

            const pEntity = products.find(p => p.sku === orderItem.sku);
            if (pEntity) {
              pEntity.quantity = invItem.currentStock;
            }
          }
        });

        mockDb.saveInventory(inventory);
        mockDb.saveProducts(products);
      }

      return order;
    }
  },

  cancelOrder: async (id: string): Promise<Order> => {
    return await orderService.updateOrderStatus(id, 'cancelled');
  }
};
