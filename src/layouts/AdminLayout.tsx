import React, { useState, useEffect } from 'react';
import { Outlet, Link, useNavigate, useLocation } from 'react-router-dom';
import { 
  LayoutDashboard, ShoppingBag, ClipboardList, PackageCheck, Users, 
  Settings, FolderKanban, BarChart3, Bell, LogOut, ChevronLeft, 
  ChevronRight, Leaf, ShieldCheck, UserCircle, Menu, X, ArrowLeft, Home,
  MessageSquare
} from 'lucide-react';
import { useAuthStore } from '../store/authStore';
import { inventoryService } from '../services/inventoryService';
import { orderService } from '../services/orderService';

interface AlertNotification {
  id: string;
  type: 'order' | 'stock' | 'customer';
  message: string;
  time: string;
  read: boolean;
}

export const AdminLayout: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { adminUser, logoutAdmin } = useAuthStore();
  
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [alertsOpen, setAlertsOpen] = useState(false);
  const [notifications, setNotifications] = useState<AlertNotification[]>([]);

  // Route guarding - redirect to admin login if not logged in
  useEffect(() => {
    if (!adminUser) {
      navigate('/admin/login');
    }
  }, [adminUser, navigate]);

  // Load active notifications (low stock triggers + recent orders)
  useEffect(() => {
    if (!adminUser) return;
    
    const loadNotifications = async () => {
      try {
        const [inventory, orders] = await Promise.all([
          inventoryService.getInventory(),
          orderService.getOrders()
        ]);

        const lowStockItems = inventory.filter(item => item.status === 'low_stock' || item.status === 'out_of_stock');
        const initialAlerts: AlertNotification[] = [];
        
        // 1. Low stock alerts
        lowStockItems.forEach(item => {
          initialAlerts.push({
            id: `alert-stock-${item.sku}`,
            type: 'stock',
            message: `Stock Alert: SKU ${item.sku} (${item.productName}) is ${item.status === 'out_of_stock' ? 'Out of Stock' : 'Low Stock (' + item.currentStock + ')'}.`,
            time: 'Just Now',
            read: false
          });
        });

        // 2. Recent order alerts
        orders.slice(0, 2).forEach(ord => {
          initialAlerts.push({
            id: `alert-order-${ord.id}`,
            type: 'order',
            message: `Order Alert: New Order #${ord.orderNumber} placed by ${ord.customerName} for $${ord.total.toFixed(2)}.`,
            time: '1h ago',
            read: false
          });
        });

        setNotifications(initialAlerts);
      } catch (err) {
        // Silently fail — notification panel will just be empty
      }
    };

    loadNotifications();
  }, [adminUser, location.pathname]); // Re-fetch alerts on navigate

  if (!adminUser) return null; // Prevent flash during redirect

  const menuItems = [
    { name: 'Dashboard', path: '/admin/dashboard', icon: LayoutDashboard },
    { name: 'Products', path: '/admin/products', icon: ShoppingBag },
    { name: 'Inventory', path: '/admin/inventory', icon: ClipboardList },
    { name: 'Orders', path: '/admin/orders', icon: PackageCheck },
    { name: 'Customers', path: '/admin/customers', icon: Users },
    { name: 'Categories', path: '/admin/categories', icon: FolderKanban },
    { name: 'Queries', path: '/admin/queries', icon: MessageSquare },
    { name: 'Analytics', path: '/admin/analytics', icon: BarChart3 },
    { name: 'Settings', path: '/admin/settings', icon: Settings },
  ];

  const handleLogout = async () => {
    await logoutAdmin();
    navigate('/admin/login');
  };

  const getBreadcrumbs = () => {
    const paths = location.pathname.split('/').filter(Boolean);
    return (
      <div className="flex items-center space-x-1.5 text-xs text-organic-forest-light/60 font-medium">
        <ShieldCheck size={14} className="text-organic-leaf" />
        <span>Admin Console</span>
        {paths.slice(1).map((path, idx) => {
          const label = path.charAt(0).toUpperCase() + path.slice(1).replace('-', ' ');
          return (
            <React.Fragment key={path}>
              <span>/</span>
              <span className={idx === paths.length - 2 ? 'font-bold text-organic-forest-dark' : ''}>
                {label}
              </span>
            </React.Fragment>
          );
        })}
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-organic-beige-light flex font-sans text-organic-forest-dark antialiased">
      
      {/* SIDEBAR FOR DESKTOP */}
      <aside 
        className={`hidden lg:flex flex-col bg-organic-forest-dark text-organic-beige-light border-r border-white/5 transition-all duration-300 relative z-30 shrink-0 ${
          collapsed ? 'w-20' : 'w-64'
        }`}
      >
        {/* Brand Header */}
        <div className="h-20 flex items-center justify-between px-6 border-b border-white/5 shrink-0">
          <div className="flex items-center gap-2.5 overflow-hidden">
            <div className="bg-organic-leaf p-2 rounded-xl text-white shrink-0">
              <Leaf size={18} />
            </div>
            {!collapsed && (
              <span className="font-display font-bold text-lg text-white tracking-wide truncate">
                NaProcs Admin
              </span>
            )}
          </div>
          
          <button 
            onClick={() => setCollapsed(!collapsed)}
            className="p-1 rounded-lg hover:bg-white/5 text-organic-sage hidden lg:block"
          >
            {collapsed ? <ChevronRight size={16} /> : <ChevronLeft size={16} />}
          </button>
        </div>

        {/* Navigation Items */}
        <nav className="flex-1 px-4 py-6 space-y-1.5 overflow-y-auto">
          {menuItems.map((item) => {
            const isActive = location.pathname === item.path;
            const Icon = item.icon;
            
            return (
              <Link
                key={item.path}
                to={item.path}
                className={`flex items-center gap-3.5 px-4 py-3 rounded-xl text-sm font-semibold transition-all group relative ${
                  isActive 
                    ? 'bg-organic-leaf text-white shadow-md' 
                    : 'hover:bg-white/5 text-organic-beige/70 hover:text-white'
                }`}
              >
                <Icon size={18} className={isActive ? 'text-white' : 'text-organic-sage group-hover:text-white'} />
                {!collapsed && <span className="truncate">{item.name}</span>}
                {collapsed && (
                  <div className="absolute left-full ml-2 px-2.5 py-1 bg-organic-forest text-white text-xs font-bold rounded shadow-lg opacity-0 pointer-events-none group-hover:opacity-100 transition-opacity z-50">
                    {item.name}
                  </div>
                )}
              </Link>
            );
          })}
        </nav>

        {/* Admin Footer & Logout */}
        <div className="p-4 border-t border-white/5 space-y-2 shrink-0">
          <Link
            to="/admin/profile"
            className="flex items-center gap-3 px-3 py-2 rounded-xl text-xs hover:bg-white/5 transition-all text-organic-beige/80 hover:text-white font-medium"
          >
            <UserCircle size={18} className="text-organic-sage" />
            {!collapsed && (
              <div className="text-left min-w-0">
                <p className="font-bold text-white truncate">{adminUser.name}</p>
                <p className="text-[10px] text-organic-sage truncate">{adminUser.email}</p>
              </div>
            )}
          </Link>
          
          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-3.5 px-4 py-3 rounded-xl text-sm font-semibold text-red-400 hover:bg-red-950/20 hover:text-red-300 transition-all text-left"
          >
            <LogOut size={18} />
            {!collapsed && <span>Log Out</span>}
          </button>
        </div>
      </aside>

      {/* MOBILE HEADER/NAVIGATION */}
      <div className="lg:hidden fixed top-0 inset-x-0 h-16 bg-organic-forest-dark text-white flex items-center justify-between px-4 z-40 shadow-md">
        <div className="flex items-center gap-2">
          <button 
            onClick={() => setMobileOpen(!mobileOpen)}
            className="p-1.5 rounded-lg hover:bg-white/5 text-organic-sage"
          >
            {mobileOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
          <span className="font-display font-bold text-sm tracking-wide">NaProcs Admin Console</span>
        </div>
        <Link to="/" className="text-xs font-bold bg-white/10 hover:bg-white/20 text-organic-sage px-3 py-1.5 rounded-full flex items-center gap-1.5 transition-all">
          <ArrowLeft size={12} /> View Shop
        </Link>
      </div>

      {/* MOBILE DRAWER NAV */}
      {mobileOpen && (
        <div className="lg:hidden fixed inset-0 z-30 flex">
          <div onClick={() => setMobileOpen(false)} className="fixed inset-0 bg-black/50 backdrop-blur-xs"></div>
          <div className="relative w-64 max-w-xs bg-organic-forest-dark text-white flex flex-col p-6 animate-fade-in z-40 border-r border-white/5 pt-20">
            <nav className="flex-1 space-y-2">
              {menuItems.map((item) => {
                const isActive = location.pathname === item.path;
                const Icon = item.icon;
                
                return (
                  <Link
                    key={item.path}
                    to={item.path}
                    onClick={() => setMobileOpen(false)}
                    className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold transition-all ${
                      isActive 
                        ? 'bg-organic-leaf text-white shadow-md' 
                        : 'hover:bg-white/5 text-organic-beige/70'
                    }`}
                  >
                    <Icon size={18} />
                    <span>{item.name}</span>
                  </Link>
                );
              })}
            </nav>
            <button
              onClick={handleLogout}
              className="flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold text-red-400 hover:bg-red-950/20 w-full text-left"
            >
              <LogOut size={18} />
              <span>Log Out</span>
            </button>
          </div>
        </div>
      )}

      {/* CORE CONTENT LAYOUT */}
      <div className="flex-1 flex flex-col min-w-0 pt-16 lg:pt-0">
        
        {/* TOP STATUS BAR */}
        <header className="h-16 bg-white border-b border-organic-beige-dark/40 shadow-soft hidden lg:flex items-center justify-between px-8 sticky top-0 z-20">
          
          {/* Breadcrumbs / Status */}
          {getBreadcrumbs()}

          {/* Top Actions */}
          <div className="flex items-center space-x-6">
            
            {/* View Storefront Link */}
            <Link 
              to="/" 
              className="text-xs font-semibold text-organic-leaf hover:text-organic-leaf-dark flex items-center gap-1 bg-organic-leaf/10 hover:bg-organic-leaf/20 px-3 py-1.5 rounded-full transition-all"
            >
              <Home size={14} /> View Storefront Demo
            </Link>

            {/* Notification Bell */}
            <div className="relative">
              <button 
                onClick={() => setAlertsOpen(!alertsOpen)}
                className="p-2 rounded-full hover:bg-organic-beige-dark/30 text-organic-forest-light relative transition-colors"
                title="System Notifications"
              >
                <Bell size={18} />
                {notifications.some(n => !n.read) && (
                  <span className="absolute top-1 right-1 bg-red-500 text-white rounded-full text-[9px] w-4.5 h-4.5 flex items-center justify-center font-bold ring-2 ring-white animate-pulse">
                    {notifications.filter(n => !n.read).length}
                  </span>
                )}
              </button>

              {/* Alerts Dropdown Overlay */}
              {alertsOpen && (
                <div className="absolute right-0 top-full mt-2 w-80 bg-white rounded-xl shadow-premium border border-organic-beige-dark/50 p-2 z-50 animate-fade-in divide-y divide-organic-beige-dark/20">
                  <div className="p-3 text-xs font-bold text-organic-forest flex justify-between items-center">
                    <span>Active System Alerts</span>
                    <span className="text-[10px] bg-red-50 text-red-500 rounded px-1.5 py-0.5">{notifications.length} Alerts</span>
                  </div>
                  <div className="max-h-72 overflow-y-auto py-1">
                    {notifications.length === 0 ? (
                      <div className="py-6 text-center text-xs text-organic-forest-light/50 font-medium">
                        No critical system warnings. Good job!
                      </div>
                    ) : (
                      notifications.map(notif => (
                        <div key={notif.id} className="p-3 hover:bg-organic-beige-light/50 transition-colors text-xs flex gap-2">
                          <div className={`w-2 h-2 rounded-full mt-1 shrink-0 ${notif.type === 'stock' ? 'bg-red-500' : 'bg-organic-leaf'}`}></div>
                          <div className="min-w-0">
                            <p className="text-organic-forest-dark font-medium leading-tight">{notif.message}</p>
                            <span className="text-[10px] text-organic-forest-light/40 mt-1 block">{notif.time}</span>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                  <div className="p-2 text-center">
                    <button 
                      onClick={() => {
                        setNotifications(notifications.map(n => ({ ...n, read: true })));
                        setAlertsOpen(false);
                      }}
                      className="text-[10px] font-bold text-organic-leaf hover:underline"
                    >
                      Dismiss all notifications
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Profile Avatar */}
            <div className="flex items-center gap-2 border-l border-organic-beige-dark/50 pl-6">
              <img 
                src={adminUser.profileImage || 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&q=80&w=150'} 
                alt="admin-avatar" 
                className="w-8 h-8 rounded-full border border-organic-leaf/20"
              />
              <div className="text-left leading-none">
                <span className="text-xs font-bold text-organic-forest-dark block">{adminUser.name}</span>
                <span className="text-[10px] text-organic-sage-dark font-semibold">Store Manager</span>
              </div>
            </div>

          </div>

        </header>

        {/* NESTED CONTENT PAGE */}
        <main className="flex-1 p-6 md:p-8 overflow-y-auto max-w-7xl w-full mx-auto">
          <Outlet />
        </main>

      </div>

    </div>
  );
};
export default AdminLayout;
