import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Package, Truck, Calendar, ShoppingBag, XCircle, ChevronDown, ChevronUp, Clock, FileText } from 'lucide-react';
import { useOrderStore } from '../store/orderStore';
import { useAuthStore } from '../store/authStore';
import { Order } from '../types';

export const Orders: React.FC = () => {
  const { orders, fetchOrders, cancelOrder, isLoading } = useOrderStore();
  const { customerUser } = useAuthStore();
  
  const [expandedOrder, setExpandedOrder] = useState<string | null>(null);

  useEffect(() => {
    fetchOrders();
  }, [fetchOrders]);

  // Filter orders matching logged-in customer (default: guest or active account)
  const activeCustomerId = customerUser?.id || 'c-guest';
  const customerOrders = orders.filter(o => o.customerId === activeCustomerId);

  const toggleExpand = (id: string) => {
    setExpandedOrder(expandedOrder === id ? null : id);
  };

  const handleCancelOrder = async (id: string) => {
    if (window.confirm('Are you sure you want to cancel this order? Item stock will be immediately refunded back to store inventory.')) {
      try {
        await cancelOrder(id);
        alert('Order successfully cancelled.');
      } catch (err) {
        alert('Failed to cancel order.');
      }
    }
  };

  if (isLoading) {
    return (
      <div className="py-20 text-center animate-pulse space-y-4 max-w-lg mx-auto">
        <div className="h-6 w-1/4 bg-organic-beige rounded mx-auto skeleton-shimmer"></div>
        <div className="h-[200px] w-full bg-organic-beige rounded-2xl skeleton-shimmer"></div>
      </div>
    );
  }

  return (
    <div className="space-y-8 pb-10">
      
      <div>
        <h1 className="text-2xl md:text-4xl font-display font-bold text-organic-forest">Order History</h1>
        <p className="text-xs md:text-sm text-organic-forest-light/60 font-medium">Track shipping progress, view invoices, or cancel pending deliveries.</p>
      </div>

      {customerOrders.length === 0 ? (
        <div className="py-20 bg-white border border-organic-beige-dark/40 shadow-soft rounded-2xl text-center space-y-6 max-w-md mx-auto">
          <div className="bg-organic-leaf/10 p-6 rounded-full w-24 h-24 flex items-center justify-center mx-auto shadow-inner">
            <Package size={42} className="text-organic-leaf" />
          </div>
          <h2 className="font-display font-bold text-xl text-organic-forest">No orders found</h2>
          <p className="text-xs text-organic-forest-light max-w-xs mx-auto leading-relaxed">
            You haven't placed any organic harvest orders yet. Once you secure an order, it will appear here.
          </p>
          <Link to="/products" className="px-6 py-2.5 bg-organic-leaf hover:bg-organic-leaf-dark text-white text-xs font-bold rounded-full inline-block shadow">
            Start Shopping
          </Link>
        </div>
      ) : (
        <div className="space-y-4 max-w-4xl mx-auto">
          {customerOrders.map((order) => {
            const isExpanded = expandedOrder === order.id;
            const canCancel = order.status === 'pending' || order.status === 'processing';
            
            return (
              <div key={order.id} className="bg-white border border-organic-beige-dark/40 shadow-soft rounded-2xl overflow-hidden">
                
                {/* Header Summary Row */}
                <div 
                  onClick={() => toggleExpand(order.id)}
                  className="p-5 flex flex-wrap items-center justify-between gap-4 cursor-pointer hover:bg-organic-beige-light/20 transition-all select-none"
                >
                  <div className="flex flex-wrap items-center gap-4 text-xs font-bold text-organic-forest">
                    <div className="bg-organic-leaf/10 p-2 rounded-xl text-organic-leaf">
                      <Package size={18} />
                    </div>
                    <div>
                      <span className="text-[10px] text-organic-forest-light/40 uppercase block font-semibold">Ref ID: {order.orderNumber}</span>
                      <span className="text-sm font-extrabold text-organic-forest-dark">Placed on {new Date(order.createdAt).toLocaleDateString()}</span>
                    </div>
                  </div>

                  <div className="flex items-center gap-6 text-xs font-bold text-organic-forest">
                    <div>
                      <span className="text-[10px] text-organic-forest-light/40 uppercase block font-semibold text-right">Total Price</span>
                      <span className="text-sm text-organic-leaf font-extrabold">${order.total.toFixed(2)}</span>
                    </div>
                    
                    <span className={`px-2.5 py-1 rounded text-[9px] uppercase tracking-wider ${
                      order.status === 'delivered' ? 'bg-organic-leaf/10 text-organic-leaf' :
                      order.status === 'cancelled' ? 'bg-red-50 text-red-500' :
                      order.status === 'refunded' ? 'bg-amber-50 text-amber-600' :
                      'bg-organic-forest/10 text-organic-forest'
                    }`}>
                      {order.status}
                    </span>

                    {isExpanded ? <ChevronUp size={16} className="text-organic-forest-light" /> : <ChevronDown size={16} className="text-organic-forest-light" />}
                  </div>
                </div>

                {/* Expanded Details panel */}
                {isExpanded && (
                  <div className="p-6 border-t border-organic-beige-dark/30 bg-organic-beige-light/10 space-y-6 animate-fade-in">
                    
                    {/* Item lines */}
                    <div className="divide-y divide-organic-beige-dark/20 bg-white p-4 rounded-xl border border-organic-beige-dark/35 text-xs font-semibold text-organic-forest-light">
                      <span className="text-[10px] font-bold text-organic-forest-light/40 uppercase block mb-2">Order Items ({order.items.length})</span>
                      {order.items.map(item => (
                        <div key={item.productId} className="flex py-3 first:pt-0 last:pb-0 gap-4 items-center justify-between">
                          <div className="flex gap-3 items-center min-w-0">
                            <img src={item.image} alt={item.productName} className="w-10 h-10 rounded-lg object-cover" />
                            <div className="min-w-0">
                              <p className="text-organic-forest-dark font-extrabold truncate">{item.productName}</p>
                              <p className="text-[10px] text-organic-forest-light/40 font-semibold">SKU: {item.sku}</p>
                            </div>
                          </div>
                          <span className="shrink-0 text-organic-forest-dark font-extrabold">${item.price.toFixed(2)} x {item.quantity}</span>
                        </div>
                      ))}
                    </div>

                    {/* Timeline Tracker */}
                    <div className="bg-white p-5 rounded-xl border border-organic-beige-dark/35 space-y-4">
                      <h4 className="text-xs font-bold text-organic-forest-dark uppercase tracking-wider flex items-center gap-1">
                        <Clock size={14} className="text-organic-leaf" /> Delivery Tracking Logs
                      </h4>
                      
                      <div className="relative pl-6 space-y-6 border-l border-organic-beige-dark/75 ml-2.5 pt-2 text-xs text-organic-forest-light">
                        {order.timeline.map((evt, idx) => (
                          <div key={idx} className="relative">
                            {/* Bullet indicator */}
                            <div className={`absolute -left-[31px] w-4.5 h-4.5 rounded-full border-2 flex items-center justify-center bg-white ${
                              idx === 0 ? 'border-organic-leaf ring-4 ring-organic-leaf/10' : 'border-organic-beige-dark/70'
                            }`}>
                              <div className={`w-1.5 h-1.5 rounded-full ${idx === 0 ? 'bg-organic-leaf' : 'bg-organic-beige-dark'}`}></div>
                            </div>
                            <div className="min-w-0">
                              <span className={`font-bold block ${idx === 0 ? 'text-organic-forest-dark text-xs' : 'text-organic-forest-light/70 text-[11px]'}`}>{evt.title}</span>
                              <p className="text-[11px] text-organic-forest-light/50 font-medium leading-relaxed">{evt.description}</p>
                              <span className="text-[9px] text-organic-forest-light/35 font-bold block mt-0.5">{new Date(evt.timestamp).toLocaleString()}</span>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Footer Actions / Cancel */}
                    <div className="flex flex-wrap items-center justify-between gap-4 border-t border-organic-beige-dark/30 pt-4">
                      <div className="text-[11px] text-organic-forest-light/40 font-bold flex gap-1.5 items-center">
                        <FileText size={14} className="text-organic-leaf" />
                        <span>Receipt / Invoice generation active.</span>
                      </div>
                      
                      <div className="flex gap-2">
                        {canCancel && (
                          <button
                            onClick={() => handleCancelOrder(order.id)}
                            className="px-4 py-2 border border-red-200 bg-red-50 hover:bg-red-100/50 rounded-xl text-xs font-bold text-red-600 transition-colors flex items-center gap-1"
                          >
                            <XCircle size={14} /> Cancel Shipment
                          </button>
                        )}
                        <button 
                          onClick={() => alert(`Simulating Invoice download for order reference ${order.orderNumber}`)}
                          className="px-4 py-2 bg-organic-forest hover:bg-organic-forest-light rounded-xl text-xs font-bold text-white transition-colors"
                        >
                          Download PDF Receipt
                        </button>
                      </div>
                    </div>

                  </div>
                )}

              </div>
            );
          })}
        </div>
      )}

    </div>
  );
};
export default Orders;
