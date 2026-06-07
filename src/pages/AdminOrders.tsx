import React, { useEffect, useMemo, useState } from 'react';
import { useOrderStore } from '../store/orderStore';
import { Search, Eye, ClipboardList, Clock, RefreshCw, FileText, ChevronDown, ChevronUp } from 'lucide-react';
import { Order, OrderStatus } from '../types';

export const AdminOrders: React.FC = () => {
  const { orders, fetchOrders, updateOrderStatus, isLoading } = useOrderStore();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [expandedOrder, setExpandedOrder] = useState<string | null>(null);

  useEffect(() => {
    fetchOrders();
  }, [fetchOrders]);

  const toggleExpand = (id: string) => {
    setExpandedOrder(expandedOrder === id ? null : id);
  };

  const handleStatusChange = async (orderId: string, status: OrderStatus) => {
    try {
      await updateOrderStatus(orderId, status);
      alert(`Order status updated to ${status.toUpperCase()} successfully.`);
    } catch (err) {
      alert('Status change failed.');
    }
  };

  const filteredOrders = useMemo(() => {
    return orders.filter(o => {
      if (statusFilter !== 'all' && o.status !== statusFilter) return false;
      return (
        o.orderNumber.toLowerCase().includes(search.toLowerCase()) || 
        o.customerName.toLowerCase().includes(search.toLowerCase()) ||
        o.customerEmail.toLowerCase().includes(search.toLowerCase())
      );
    });
  }, [orders, search, statusFilter]);

  if (isLoading && orders.length === 0) {
    return (
      <div className="py-20 text-center animate-pulse space-y-4 max-w-lg mx-auto">
        <div className="h-6 w-1/4 bg-organic-beige rounded mx-auto skeleton-shimmer"></div>
        <div className="h-[200px] w-full bg-organic-beige rounded-2xl skeleton-shimmer"></div>
      </div>
    );
  }

  return (
    <div className="space-y-8 pb-10">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl md:text-3xl font-display font-bold text-organic-forest">Co-op Shipment Board</h1>
          <p className="text-xs text-organic-forest-light/60 font-semibold font-sans">Audit incoming customer basket orders, inspect eco-friendly courier timetables, issue payments refunds, and edit fulfillment stages.</p>
        </div>
        
        <button 
          onClick={() => fetchOrders()}
          className="px-4 py-2.5 border border-organic-beige-dark/80 bg-white hover:bg-organic-beige-light rounded-xl text-xs font-bold text-organic-forest-dark transition-all flex items-center gap-1.5 self-start sm:self-auto shadow-sm"
        >
          <RefreshCw size={14} /> Refresh orders
        </button>
      </div>

      {/* FILTER TOOLBAR */}
      <div className="bg-white border border-organic-beige-dark/40 shadow-soft p-4 rounded-2xl flex flex-col sm:flex-row gap-4 items-center justify-between">
        
        <div className="relative w-full sm:max-w-md">
          <input
            type="text"
            placeholder="Search by order number, buyer name, or email..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full bg-organic-beige-light/50 border border-organic-beige-dark/60 rounded-xl px-4 py-2.5 pl-10 text-xs focus:outline-none focus:border-organic-leaf focus:bg-white font-medium"
          />
          <Search className="absolute left-3.5 top-3.5 text-organic-forest-light/30" size={14} />
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto">
          <span className="text-[10px] uppercase tracking-wider font-bold text-organic-forest-light/60 whitespace-nowrap">Filter Status</span>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="bg-white border border-organic-beige-dark rounded-xl px-3 py-2 text-xs font-semibold text-organic-forest-dark focus:outline-none focus:border-organic-leaf"
          >
            <option value="all">All Deliveries</option>
            <option value="pending">Pending</option>
            <option value="processing">Processing</option>
            <option value="packed">Packed</option>
            <option value="shipped">Shipped</option>
            <option value="delivered">Delivered</option>
            <option value="cancelled">Cancelled</option>
            <option value="refunded">Refunded</option>
          </select>
        </div>

      </div>

      {/* ORDERS BOARD LIST */}
      <div className="space-y-4 max-w-5xl mx-auto">
        {filteredOrders.length === 0 ? (
          <div className="py-20 bg-white border border-organic-beige-dark/40 shadow-soft rounded-2xl text-center text-xs font-semibold text-organic-forest-light/40">
            No customer order transactions match your filters.
          </div>
        ) : (
          filteredOrders.map((order) => {
            const isExpanded = expandedOrder === order.id;
            
            return (
              <div key={order.id} className="bg-white border border-organic-beige-dark/40 shadow-soft rounded-2xl overflow-hidden">
                
                {/* Collapsed Header */}
                <div 
                  onClick={() => toggleExpand(order.id)}
                  className="p-5 flex flex-wrap items-center justify-between gap-4 cursor-pointer hover:bg-organic-beige-light/20 transition-all select-none text-xs font-semibold text-organic-forest-light"
                >
                  <div className="flex flex-wrap items-center gap-4 text-organic-forest">
                    <div className="bg-organic-leaf/10 p-2 rounded-xl text-organic-leaf">
                      <ClipboardList size={18} />
                    </div>
                    <div>
                      <span className="text-[10px] text-organic-forest-light/40 uppercase block">Ref No: {order.orderNumber}</span>
                      <span className="font-extrabold text-organic-forest-dark block text-sm">{order.customerName}</span>
                      <span className="text-[10px] text-organic-forest-light/40 block font-normal">{order.customerEmail}</span>
                    </div>
                  </div>

                  <div className="flex items-center gap-6">
                    <div>
                      <span className="text-[10px] text-organic-forest-light/40 uppercase block text-right">Order Revenue</span>
                      <span className="text-sm font-extrabold text-organic-leaf">${order.total.toFixed(2)}</span>
                    </div>

                    <div>
                      <span className="text-[10px] text-organic-forest-light/40 uppercase block mb-1">Fulfillment Status</span>
                      <span className={`px-2.5 py-0.5 rounded text-[8px] uppercase tracking-wider font-extrabold border ${
                        order.status === 'delivered' ? 'bg-organic-leaf/10 text-organic-leaf border-organic-leaf/20' :
                        order.status === 'cancelled' ? 'bg-red-50 text-red-500 border-red-200' :
                        'bg-organic-forest/10 text-organic-forest border-organic-forest/20'
                      }`}>
                        {order.status}
                      </span>
                    </div>

                    {isExpanded ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                  </div>

                </div>

                {/* Expanded Details Panel */}
                {isExpanded && (
                  <div className="p-6 border-t border-organic-beige-dark/30 bg-organic-beige-light/10 space-y-6 animate-fade-in text-xs font-semibold text-organic-forest-light">
                    
                    {/* Status updater dropdown */}
                    <div className="flex items-center gap-4 bg-white border border-organic-beige-dark/30 p-4 rounded-xl max-w-sm">
                      <span className="text-[10px] uppercase font-bold text-organic-forest-dark whitespace-nowrap">Transition Status:</span>
                      <select
                        value={order.status}
                        onChange={(e) => handleStatusChange(order.id, e.target.value as OrderStatus)}
                        className="bg-organic-beige-light/50 border border-organic-beige-dark rounded-lg px-2.5 py-1.5 font-bold focus:outline-none"
                      >
                        <option value="pending">Pending</option>
                        <option value="processing">Processing</option>
                        <option value="packed">Packed Seals</option>
                        <option value="shipped">Shipped Transit</option>
                        <option value="delivered">Delivered</option>
                        <option value="cancelled">Cancelled (Refund Stock)</option>
                        <option value="refunded">Refunded</option>
                      </select>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      
                      {/* Products */}
                      <div className="divide-y divide-organic-beige-dark/20 bg-white p-4 rounded-xl border border-organic-beige-dark/30">
                        <span className="text-[10px] font-bold text-organic-forest-light/40 uppercase block mb-2">Item Specifications</span>
                        {order.items.map(item => (
                          <div key={item.productId} className="flex py-2.5 first:pt-0 last:pb-0 justify-between items-center">
                            <div className="flex gap-2 items-center min-w-0">
                              <img src={item.image} alt={item.productName} className="w-8 h-8 rounded object-cover" />
                              <span className="font-extrabold text-organic-forest-dark truncate block max-w-[200px]">{item.productName}</span>
                            </div>
                            <span>Qty: {item.quantity} • ${(item.price * item.quantity).toFixed(2)}</span>
                          </div>
                        ))}
                        <div className="pt-2 mt-2 border-t font-extrabold text-organic-forest-dark flex justify-between">
                          <span>Grand Sum</span>
                          <span className="text-organic-leaf">${order.total.toFixed(2)}</span>
                        </div>
                      </div>

                      {/* Timeline */}
                      <div className="bg-white p-4 rounded-xl border border-organic-beige-dark/30 space-y-3">
                        <span className="text-[10px] font-bold text-organic-forest-light/40 uppercase block">Shipment Timeline Events</span>
                        
                        <div className="relative pl-5 space-y-4 border-l border-organic-beige-dark/50 ml-1.5 pt-1">
                          {order.timeline.map((evt, idx) => (
                            <div key={idx} className="relative">
                              <div className="absolute -left-[25px] w-3 h-3 rounded-full border-2 bg-white border-organic-leaf"></div>
                              <span className="font-bold text-organic-forest-dark block leading-none">{evt.title}</span>
                              <span className="text-[9px] text-organic-forest-light/50 font-normal leading-normal">{evt.description}</span>
                              <span className="text-[8px] text-organic-forest-light/35 block font-bold mt-0.5">{new Date(evt.timestamp).toLocaleString()}</span>
                            </div>
                          ))}
                        </div>
                      </div>

                    </div>

                    <div className="flex justify-between items-center border-t pt-4 border-organic-beige-dark/30">
                      <div>
                        <span className="text-[10px] font-bold text-organic-forest-light/40 uppercase block mb-0.5">Shipping Address:</span>
                        <p>{order.shippingAddress.street}, {order.shippingAddress.city}, {order.shippingAddress.state} {order.shippingAddress.postalCode}</p>
                      </div>

                      <button 
                        onClick={() => alert(`Opening Sandbox printable receipt for order ${order.orderNumber}`)}
                        className="px-4 py-2 bg-organic-forest hover:bg-organic-forest-light text-white rounded-lg text-xs font-bold transition-all flex items-center gap-1"
                      >
                        <FileText size={12} /> View PDF Invoice
                      </button>
                    </div>

                  </div>
                )}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};
export default AdminOrders;
