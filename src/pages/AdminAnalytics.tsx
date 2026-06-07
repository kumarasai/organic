import React, { useState, useEffect, useMemo } from 'react';
import { BarChart3, TrendingUp, DollarSign, Percent, Star, ShieldAlert } from 'lucide-react';
import { orderService } from '../services/orderService';
import { Order } from '../types';

export const AdminAnalytics: React.FC = () => {
  const [orders, setOrders] = useState<Order[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchOrders = async () => {
      setIsLoading(true);
      try {
        const data = await orderService.getOrders();
        setOrders(data);
      } catch (err) {
        setOrders([]);
      } finally {
        setIsLoading(false);
      }
    };
    fetchOrders();
  }, []);

  const stats = useMemo(() => {
    const gross = orders.reduce((acc, o) => acc + o.total, 0);
    const avg = orders.length > 0 ? gross / orders.length : 0;
    
    return {
      revenue: gross,
      avgOrder: avg,
      conversion: 3.82, // Mock conversion rate
      ordersCount: orders.length
    };
  }, [orders]);

  return (
    <div className="space-y-8 pb-10">
      
      {/* Header */}
      <div>
        <h1 className="text-2xl md:text-3xl font-display font-bold text-organic-forest">Analytics & Financial Reports</h1>
        <p className="text-xs text-organic-forest-light/60 font-semibold font-sans">Evaluate harvest sales velocity, check storefront conversion rates, and review revenue margins.</p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 text-xs font-semibold text-organic-forest-light">
        <div className="bg-white border border-organic-beige-dark/40 shadow-soft p-5 rounded-2xl flex items-center justify-between">
          <div className="space-y-1">
            <span className="text-[10px] text-organic-forest-light/40 uppercase font-bold">Gross Sales</span>
            <p className="text-xl font-extrabold text-organic-forest-dark">${stats.revenue.toFixed(2)}</p>
          </div>
          <div className="bg-organic-leaf/10 p-3 rounded-xl text-organic-leaf"><DollarSign size={20} /></div>
        </div>

        <div className="bg-white border border-organic-beige-dark/40 shadow-soft p-5 rounded-2xl flex items-center justify-between">
          <div className="space-y-1">
            <span className="text-[10px] text-organic-forest-light/40 uppercase font-bold">Average Ticket Value</span>
            <p className="text-xl font-extrabold text-organic-forest-dark">${stats.avgOrder.toFixed(2)}</p>
          </div>
          <div className="bg-organic-leaf/10 p-3 rounded-xl text-organic-leaf"><TrendingUp size={20} /></div>
        </div>

        <div className="bg-white border border-organic-beige-dark/40 shadow-soft p-5 rounded-2xl flex items-center justify-between">
          <div className="space-y-1">
            <span className="text-[10px] text-organic-forest-light/40 uppercase font-bold">Store Conversion Rate</span>
            <p className="text-xl font-extrabold text-organic-forest-dark">{stats.conversion}%</p>
          </div>
          <div className="bg-organic-leaf/10 p-3 rounded-xl text-organic-leaf"><Percent size={20} /></div>
        </div>

        <div className="bg-white border border-organic-beige-dark/40 shadow-soft p-5 rounded-2xl flex items-center justify-between">
          <div className="space-y-1">
            <span className="text-[10px] text-organic-forest-light/40 uppercase font-bold">Total Operations</span>
            <p className="text-xl font-extrabold text-organic-forest-dark">{stats.ordersCount} Orders</p>
          </div>
          <div className="bg-organic-leaf/10 p-3 rounded-xl text-organic-leaf"><BarChart3 size={20} /></div>
        </div>
      </div>

      {/* DETAILED METRICS GRID */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        
        {/* SVG Sales over time */}
        <div className="bg-white border border-organic-beige-dark/40 shadow-soft p-6 rounded-3xl space-y-4">
          <h3 className="font-display font-bold text-sm text-organic-forest border-b border-organic-beige-dark/30 pb-3">Monthly Sales Growth</h3>
          
          <div className="h-64 pt-4">
            <svg viewBox="0 0 500 200" className="w-full h-full text-organic-leaf">
              <line x1="40" y1="20" x2="480" y2="20" stroke="#f3f1eb" strokeWidth="1" />
              <line x1="40" y1="70" x2="480" y2="70" stroke="#f3f1eb" strokeWidth="1" />
              <line x1="40" y1="120" x2="480" y2="120" stroke="#f3f1eb" strokeWidth="1" />
              <line x1="40" y1="170" x2="480" y2="170" stroke="#ebe7dd" strokeWidth="1" />

              {/* Bar 1 */}
              <rect x="70" y="100" width="30" height="70" rx="3" fill="#81c784" />
              <text x="85" y="90" fill="#1c3f24" fontSize="8" fontWeight="bold" textAnchor="middle">Q1</text>
              
              {/* Bar 2 */}
              <rect x="190" y="60" width="30" height="110" rx="3" fill="#2e7d32" />
              <text x="205" y="50" fill="#1c3f24" fontSize="8" fontWeight="bold" textAnchor="middle">Q2</text>

              {/* Bar 3 */}
              <rect x="310" y="30" width="30" height="140" rx="3" fill="#1c3f24" />
              <text x="325" y="20" fill="#1c3f24" fontSize="8" fontWeight="bold" textAnchor="middle">Q3 (Peak)</text>
              
              <line x1="40" y1="170" x2="480" y2="170" stroke="#1c3f24" strokeWidth="1.5" />
            </svg>
          </div>
        </div>

        {/* Top-Selling Products list */}
        <div className="bg-white border border-organic-beige-dark/40 shadow-soft p-6 rounded-3xl space-y-4">
          <h3 className="font-display font-bold text-sm text-organic-forest border-b border-organic-beige-dark/30 pb-3">Best-Selling Harvest Items</h3>
          
          <div className="space-y-4 divide-y divide-organic-beige-dark/20 text-xs font-semibold text-organic-forest-light">
            <div className="flex justify-between items-center py-2">
              <span className="font-extrabold text-organic-forest-dark">Fresh Organic Hass Avocados</span>
              <span className="text-organic-leaf font-bold">120 units sold</span>
            </div>
            <div className="flex justify-between items-center py-3">
              <span className="font-extrabold text-organic-forest-dark">Unpasteurized Raw Forest Honey</span>
              <span className="text-organic-leaf font-bold">85 units sold</span>
            </div>
            <div className="flex justify-between items-center py-3">
              <span className="font-extrabold text-organic-forest-dark">Fresh Sweet Strawberries</span>
              <span className="text-organic-leaf font-bold">54 units sold</span>
            </div>
          </div>
        </div>

      </div>

    </div>
  );
};
export default AdminAnalytics;
