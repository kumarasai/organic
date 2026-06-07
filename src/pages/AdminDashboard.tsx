import React, { useState, useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { DollarSign, ShoppingBag, Package, Users, AlertTriangle, ArrowUpRight, TrendingUp, Sparkles } from 'lucide-react';
import { productService } from '../services/productService';
import { inventoryService } from '../services/inventoryService';
import { orderService } from '../services/orderService';
import { customerService } from '../services/customerService';
import { Product, InventoryItem, Order, Customer } from '../types';

export const AdminDashboard: React.FC = () => {
  const [products, setProducts] = useState<Product[]>([]);
  const [inventory, setInventory] = useState<InventoryItem[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchAll = async () => {
      setIsLoading(true);
      try {
        const [prods, inv, ords, custs] = await Promise.all([
          productService.getProducts(),
          inventoryService.getInventory(),
          orderService.getOrders(),
          customerService.getCustomers()
        ]);
        setProducts(prods);
        setInventory(inv);
        setOrders(ords);
        setCustomers(custs);
      } catch (err) {
        // Keep empty arrays on error — empty state will show
      } finally {
        setIsLoading(false);
      }
    };
    fetchAll();
  }, []);

  // 1. STATS CALCULATIONS
  const stats = useMemo(() => {
    const fulfilledOrders = orders.filter(o => o.status !== 'cancelled' && o.status !== 'refunded');
    const grossRevenue = fulfilledOrders.reduce((acc, o) => acc + o.total, 0);
    
    // Calculate gross profits based on products' cost price vs sale price
    let grossCost = 0;
    fulfilledOrders.forEach(o => {
      o.items.forEach(item => {
        const prod = products.find(p => p.sku === item.sku);
        if (prod) {
          grossCost += (prod.costPrice * item.quantity);
        }
      });
    });
    const netProfit = Math.max(0, grossRevenue - grossCost);

    const outOfStockCount = inventory.filter(i => i.status === 'out_of_stock').length;
    const lowStockCount = inventory.filter(i => i.status === 'low_stock').length;

    return {
      revenue: grossRevenue,
      profit: netProfit,
      ordersCount: orders.length,
      customersCount: customers.length,
      productsCount: products.length,
      outOfStock: outOfStockCount,
      lowStock: lowStockCount
    };
  }, [products, inventory, orders, customers]);

  if (isLoading) {
    return (
      <div className="space-y-8 pb-10 animate-pulse">
        <div className="h-24 bg-organic-beige rounded-3xl skeleton-shimmer" />
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {[...Array(4)].map((_, i) => <div key={i} className="h-28 bg-organic-beige rounded-2xl skeleton-shimmer" />)}
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 h-72 bg-organic-beige rounded-3xl skeleton-shimmer" />
          <div className="h-72 bg-organic-beige rounded-3xl skeleton-shimmer" />
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8 pb-10">
      
      {/* Dashboard Welcome Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white border border-organic-beige-dark/40 shadow-soft p-6 rounded-3xl">
        <div className="space-y-1">
          <div className="flex items-center gap-1.5 text-organic-leaf">
            <Sparkles size={16} className="animate-pulse" />
            <span className="text-xs font-bold uppercase tracking-wider">Operational Overview</span>
          </div>
          <h1 className="text-2xl md:text-3xl font-display font-bold text-organic-forest">Good Morning, Manager</h1>
          <p className="text-xs text-organic-forest-light/60 font-semibold">Here is the latest snapshot of your zero-carbon organic farming co-op network.</p>
        </div>

        <div className="flex gap-2">
          <Link 
            to="/admin/products"
            className="px-4 py-2 bg-organic-leaf hover:bg-organic-leaf-dark text-white rounded-xl text-xs font-bold transition-all shadow"
          >
            Manage Products
          </Link>
          <Link 
            to="/admin/orders"
            className="px-4 py-2 bg-organic-forest hover:bg-organic-forest-light text-white rounded-xl text-xs font-bold transition-all"
          >
            Fulfill Orders
          </Link>
        </div>
      </div>

      {/* STATISTICS CARDS GRID */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 text-xs font-semibold text-organic-forest-light">
        
        {/* Gross Revenue */}
        <div className="bg-white border border-organic-beige-dark/40 shadow-soft p-5 rounded-2xl flex items-center justify-between">
          <div className="space-y-1">
            <span className="text-[10px] text-organic-forest-light/40 uppercase font-bold">Gross Revenue</span>
            <p className="text-xl font-extrabold text-organic-forest-dark">${stats.revenue.toFixed(2)}</p>
            <span className="text-[9px] text-organic-leaf font-bold flex items-center gap-0.5"><TrendingUp size={10} /> +12.4% MoM</span>
          </div>
          <div className="bg-organic-leaf/10 p-3 rounded-xl text-organic-leaf"><DollarSign size={20} /></div>
        </div>

        {/* Net Profit */}
        <div className="bg-white border border-organic-beige-dark/40 shadow-soft p-5 rounded-2xl flex items-center justify-between">
          <div className="space-y-1">
            <span className="text-[10px] text-organic-forest-light/40 uppercase font-bold">Estimated Profit</span>
            <p className="text-xl font-extrabold text-organic-forest-dark">${stats.profit.toFixed(2)}</p>
            <span className="text-[9px] text-organic-leaf font-bold block">40.5% Gross Margin</span>
          </div>
          <div className="bg-organic-leaf/10 p-3 rounded-xl text-organic-leaf"><DollarSign size={20} /></div>
        </div>

        {/* Total Orders */}
        <div className="bg-white border border-organic-beige-dark/40 shadow-soft p-5 rounded-2xl flex items-center justify-between">
          <div className="space-y-1">
            <span className="text-[10px] text-organic-forest-light/40 uppercase font-bold">Fulfillment Orders</span>
            <p className="text-xl font-extrabold text-organic-forest-dark">{stats.ordersCount}</p>
            <span className="text-[9px] text-organic-forest-light/40 font-semibold block">Average: 4 items/order</span>
          </div>
          <div className="bg-organic-leaf/10 p-3 rounded-xl text-organic-leaf"><ShoppingBag size={20} /></div>
        </div>

        {/* Inventory Warning Alerts */}
        <div className="bg-white border border-organic-beige-dark/40 shadow-soft p-5 rounded-2xl flex items-center justify-between">
          <div className="space-y-1">
            <span className="text-[10px] text-organic-forest-light/40 uppercase font-bold">Warehouse Health</span>
            <p className="text-xl font-extrabold text-organic-forest-dark">{stats.lowStock + stats.outOfStock} Alerts</p>
            <div className="flex gap-1.5 text-[9px] font-bold mt-1">
              {stats.outOfStock > 0 && <span className="text-red-500">{stats.outOfStock} Out of Stock</span>}
              {stats.lowStock > 0 && <span className="text-amber-500">{stats.lowStock} Low Stock</span>}
            </div>
          </div>
          <div className={`p-3 rounded-xl ${stats.outOfStock + stats.lowStock > 0 ? 'bg-red-50 text-red-500 animate-pulse' : 'bg-organic-leaf/10 text-organic-leaf'}`}>
            <AlertTriangle size={20} />
          </div>
        </div>

      </div>

      {/* CHARTS CONTAINER GRID */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* SVG LINE CHART: REVENUE FORECAST */}
        <div className="lg:col-span-2 bg-white border border-organic-beige-dark/40 shadow-soft p-6 rounded-3xl space-y-4">
          <div className="flex justify-between items-center border-b border-organic-beige-dark/30 pb-3">
            <h3 className="font-display font-bold text-sm text-organic-forest">Co-op Net Revenue Streams</h3>
            <span className="text-[10px] uppercase font-bold text-organic-leaf bg-organic-leaf/5 px-2.5 py-1 rounded">Past 6 Months</span>
          </div>
          
          <div className="h-64 relative w-full pt-4">
            {/* Visual SVG chart mock */}
            <svg viewBox="0 0 500 200" className="w-full h-full text-organic-leaf">
              {/* Grid Lines */}
              <line x1="40" y1="20" x2="480" y2="20" stroke="#f3f1eb" strokeWidth="1" />
              <line x1="40" y1="70" x2="480" y2="70" stroke="#f3f1eb" strokeWidth="1" />
              <line x1="40" y1="120" x2="480" y2="120" stroke="#f3f1eb" strokeWidth="1" />
              <line x1="40" y1="170" x2="480" y2="170" stroke="#ebe7dd" strokeWidth="1" />
              
              {/* Y Axis Labels */}
              <text x="5" y="25" fill="#8b5a2b" fontSize="8" fontWeight="bold">$1,000</text>
              <text x="5" y="75" fill="#8b5a2b" fontSize="8" fontWeight="bold">$500</text>
              <text x="5" y="125" fill="#8b5a2b" fontSize="8" fontWeight="bold">$250</text>
              <text x="5" y="175" fill="#8b5a2b" fontSize="8" fontWeight="bold">$0</text>

              {/* Area Under Curve Gradient */}
              <defs>
                <linearGradient id="chartGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#2e7d32" stopOpacity="0.25" />
                  <stop offset="100%" stopColor="#2e7d32" stopOpacity="0.0" />
                </linearGradient>
              </defs>
              <path d="M 40 170 C 80 120, 140 130, 200 80 C 260 90, 320 60, 380 40 C 440 20, 480 30, 480 30 L 480 170 Z" fill="url(#chartGrad)" />

              {/* Curve Line */}
              <path d="M 40 170 C 80 120, 140 130, 200 80 C 260 90, 320 60, 380 40 C 440 20, 480 30, 480 30" fill="none" stroke="#2e7d32" strokeWidth="2.5" strokeLinecap="round" />

              {/* Graph points */}
              <circle cx="200" cy="80" r="3.5" fill="#1c3f24" stroke="#ffffff" strokeWidth="1.5" />
              <circle cx="380" cy="40" r="3.5" fill="#1c3f24" stroke="#ffffff" strokeWidth="1.5" />

              {/* X Axis Labels */}
              <text x="40" y="190" fill="#1c3f24" fontSize="8" fontWeight="bold" textAnchor="middle">Jan</text>
              <text x="120" y="190" fill="#1c3f24" fontSize="8" fontWeight="bold" textAnchor="middle">Feb</text>
              <text x="200" y="190" fill="#1c3f24" fontSize="8" fontWeight="bold" textAnchor="middle">Mar</text>
              <text x="280" y="190" fill="#1c3f24" fontSize="8" fontWeight="bold" textAnchor="middle">Apr</text>
              <text x="360" y="190" fill="#1c3f24" fontSize="8" fontWeight="bold" textAnchor="middle">May</text>
              <text x="440" y="190" fill="#1c3f24" fontSize="8" fontWeight="bold" textAnchor="middle">Jun</text>
            </svg>
          </div>
        </div>

        {/* SVG CIRCLE GRAPH: SALES RATIO */}
        <div className="bg-white border border-organic-beige-dark/40 shadow-soft p-6 rounded-3xl space-y-4">
          <div className="flex justify-between items-center border-b border-organic-beige-dark/30 pb-3">
            <h3 className="font-display font-bold text-sm text-organic-forest">Top Performing Categories</h3>
          </div>
          
          <div className="h-64 flex flex-col items-center justify-center space-y-4">
            <svg viewBox="0 0 100 100" className="w-36 h-36">
              {/* Fruits */}
              <circle cx="50" cy="50" r="40" fill="none" stroke="#1c3f24" strokeWidth="12" strokeDasharray="138 251.2" strokeDashoffset="0" />
              {/* Honey */}
              <circle cx="50" cy="50" r="40" fill="none" stroke="#2e7d32" strokeWidth="12" strokeDasharray="63 251.2" strokeDashoffset="-138" />
              {/* Greens */}
              <circle cx="50" cy="50" r="40" fill="none" stroke="#81c784" strokeWidth="12" strokeDasharray="50 251.2" strokeDashoffset="-201" />
            </svg>
            
            {/* Legend */}
            <div className="grid grid-cols-3 gap-2.5 w-full text-[10px] font-bold text-organic-forest-light text-center">
              <div>
                <span className="inline-block w-2.5 h-2.5 rounded bg-organic-forest mr-1"></span>
                <span>Fruits (55%)</span>
              </div>
              <div>
                <span className="inline-block w-2.5 h-2.5 rounded bg-organic-leaf mr-1"></span>
                <span>Honey (25%)</span>
              </div>
              <div>
                <span className="inline-block w-2.5 h-2.5 rounded bg-organic-sage mr-1"></span>
                <span>Greens (20%)</span>
              </div>
            </div>
          </div>
        </div>

      </div>

      {/* LIST TABLES & ACTIONS */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* RECENT ORDERS TABLE */}
        <div className="lg:col-span-2 bg-white border border-organic-beige-dark/40 shadow-soft p-5 rounded-3xl space-y-4">
          <div className="flex justify-between items-center border-b border-organic-beige-dark/30 pb-3">
            <h3 className="font-display font-bold text-sm text-organic-forest">Recent Customer Transactions</h3>
            <Link to="/admin/orders" className="text-[10px] font-bold text-organic-leaf hover:underline flex items-center gap-0.5">
              Fulfillments <ArrowUpRight size={12} />
            </Link>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs font-semibold text-organic-forest-light min-w-[500px]">
              <thead>
                <tr className="border-b border-organic-beige-dark/40 text-[9px] uppercase tracking-wider text-organic-forest-light/40">
                  <th className="py-2">Order No.</th>
                  <th className="py-2">Customer</th>
                  <th className="py-2">Method</th>
                  <th className="py-2">Total Amount</th>
                  <th className="py-2">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-organic-beige-dark/20 text-organic-forest-dark">
                {orders.slice(0, 4).map(o => (
                  <tr key={o.id} className="hover:bg-organic-beige-light/20">
                    <td className="py-3 font-extrabold text-organic-leaf">{o.orderNumber}</td>
                    <td className="py-3 font-bold">{o.customerName}</td>
                    <td className="py-3 uppercase text-[9px]">{o.paymentMethod.replace('_', ' ')}</td>
                    <td className="py-3 font-extrabold">${o.total.toFixed(2)}</td>
                    <td className="py-3">
                      <span className={`px-2 py-0.5 rounded text-[8px] uppercase tracking-wider ${
                        o.status === 'delivered' ? 'bg-organic-leaf/10 text-organic-leaf' :
                        o.status === 'cancelled' ? 'bg-red-50 text-red-500' :
                        'bg-organic-forest/10 text-organic-forest'
                      }`}>
                        {o.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* WAREHOUSE ALERTS PANEL */}
        <div className="bg-white border border-organic-beige-dark/40 shadow-soft p-5 rounded-3xl space-y-4">
          <div className="flex justify-between items-center border-b border-organic-beige-dark/30 pb-3">
            <h3 className="font-display font-bold text-sm text-organic-forest">Active Inventory Warnings</h3>
            <Link to="/admin/inventory" className="text-[10px] font-bold text-organic-leaf hover:underline flex items-center gap-0.5">
              Stock Manager <ArrowUpRight size={12} />
            </Link>
          </div>

          <div className="space-y-3.5 max-h-64 overflow-y-auto pr-1">
            {inventory.filter(i => i.status === 'low_stock' || i.status === 'out_of_stock').length === 0 ? (
              <div className="py-10 text-center text-xs text-organic-forest-light/40 font-medium">
                All crop stocks healthy. Zero reorder triggers!
              </div>
            ) : (
              inventory.filter(i => i.status === 'low_stock' || i.status === 'out_of_stock').map(item => (
                <div key={item.sku} className="flex justify-between items-center text-xs font-semibold">
                  <div className="min-w-0">
                    <span className="font-bold text-organic-forest-dark block truncate">{item.productName}</span>
                    <span className="text-[9px] text-organic-forest-light/40 block">SKU: {item.sku} • Supplier: {item.supplier}</span>
                  </div>
                  
                  <span className={`px-2.5 py-1 rounded text-[8px] uppercase tracking-widest font-extrabold shrink-0 border ${
                    item.status === 'out_of_stock' 
                      ? 'bg-red-50 text-red-500 border-red-200' 
                      : 'bg-amber-50 text-amber-600 border-amber-200'
                  }`}>
                    {item.status === 'out_of_stock' ? 'Sold Out' : `${item.currentStock} Left`}
                  </span>
                </div>
              ))
            )}
          </div>
        </div>

      </div>

    </div>
  );
};
export default AdminDashboard;
