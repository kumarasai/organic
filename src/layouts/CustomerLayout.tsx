import React, { useState } from 'react';
import { Outlet, Link, useNavigate, useLocation } from 'react-router-dom';
import { ShoppingBag, Heart, User, Search, Menu, X, Leaf, LogOut, MessageSquare, Info, ChevronRight, Home } from 'lucide-react';
import { useCartStore } from '../store/cartStore';
import { useWishlistStore } from '../store/wishlistStore';
import { useAuthStore } from '../store/authStore';

export const CustomerLayout: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const cartItems = useCartStore((state) => state.items);
  const wishlistItems = useWishlistStore((state) => state.items);
  const { customerUser, logoutCustomer } = useAuthStore();
  
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [cartDrawerOpen, setCartDrawerOpen] = useState(false);
  
  const cartCount = cartItems.reduce((acc, item) => acc + item.quantity, 0);
  const { subtotal } = useCartStore((state) => state.getTotals)();

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/products?search=${encodeURIComponent(searchQuery)}`);
      setSearchQuery('');
    }
  };

  // Breadcrumb generator
  const getBreadcrumbs = () => {
    const paths = location.pathname.split('/').filter(Boolean);
    if (paths.length === 0) return null;
    
    return (
      <nav className="flex items-center space-x-2 text-xs md:text-sm text-organic-forest-light/60 bg-white/60 backdrop-blur-sm px-4 py-2 rounded-full border border-organic-beige-dark/50 max-w-max mx-auto md:mx-0 shadow-soft">
        <Link to="/" className="hover:text-organic-leaf flex items-center gap-1 transition-colors">
          <Home size={14} />
          <span>Home</span>
        </Link>
        {paths.map((path, idx) => {
          const routeTo = `/${paths.slice(0, idx + 1).join('/')}`;
          const isLast = idx === paths.length - 1;
          const label = path.charAt(0).toUpperCase() + path.slice(1).replace('-', ' ');
          
          return (
            <React.Fragment key={routeTo}>
              <ChevronRight size={12} className="text-organic-forest-light/40" />
              {isLast ? (
                <span className="font-semibold text-organic-forest-dark">{label}</span>
              ) : (
                <Link to={routeTo} className="hover:text-organic-leaf transition-colors">{label}</Link>
              )}
            </React.Fragment>
          );
        })}
      </nav>
    );
  };

  return (
    <div className="min-h-screen flex flex-col bg-organic-beige-light text-organic-forest-dark font-sans selection:bg-organic-sage selection:text-organic-forest-dark">
      
      {/* Dynamic Alert Banner */}
      <div className="bg-organic-forest text-white py-2 px-4 text-center text-xs font-semibold flex items-center justify-center gap-2 relative z-50">
        <Leaf size={14} className="animate-pulse text-organic-sage" />
        <span>Free Shipping on all orders over $50! Use coupon <strong className="text-organic-sage">ORGANIC10</strong> for 10% off.</span>
      </div>

      {/* Main Sticky Header */}
      <header className="sticky top-0 z-40 bg-white/80 backdrop-blur-md border-b border-organic-beige-dark/40 shadow-soft transition-all duration-300">
        <div className="container mx-auto px-4 md:px-6 h-16 md:h-20 flex items-center justify-between gap-4">
          
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2 group shrink-0">
            <div className="bg-organic-leaf/10 p-2 rounded-xl group-hover:bg-organic-leaf/20 transition-all duration-300">
              <Leaf className="text-organic-leaf" size={24} />
            </div>
            <span className="font-display text-lg md:text-2xl font-bold tracking-tight bg-gradient-to-r from-organic-forest to-organic-leaf bg-clip-text text-transparent">
              NaProcs Organic
            </span>
          </Link>

          {/* Desktop Search */}
          <form onSubmit={handleSearchSubmit} className="hidden md:flex items-center flex-1 max-w-md relative">
            <input
              type="text"
              placeholder="Search farm-fresh products..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-organic-beige-light/50 border border-organic-beige-dark px-4 py-2.5 pl-10 rounded-full text-sm focus:outline-none focus:border-organic-leaf focus:bg-white transition-all shadow-inner"
            />
            <Search className="absolute left-3.5 text-organic-forest-light/40" size={16} />
          </form>

          {/* Desktop Navigation */}
          <nav className="hidden lg:flex items-center space-x-6 text-sm font-semibold">
            <Link to="/products" className="text-organic-forest-light hover:text-organic-leaf transition-colors">Shop</Link>
            <Link to="/categories" className="text-organic-forest-light hover:text-organic-leaf transition-colors">Categories</Link>
            <Link to="/about" className="text-organic-forest-light hover:text-organic-leaf transition-colors">Our Story</Link>
            <Link to="/contact" className="text-organic-forest-light hover:text-organic-leaf transition-colors">Contact</Link>
          </nav>

          {/* Action Icons */}
          <div className="flex items-center space-x-2 md:space-x-4 shrink-0">
            
            {/* Wishlist */}
            <Link to="/wishlist" className="p-2 text-organic-forest-light hover:text-organic-leaf relative transition-colors" title="Wishlist">
              <Heart size={20} />
              {wishlistItems.length > 0 && (
                <span className="absolute top-1 right-1 bg-red-500 text-white rounded-full text-[9px] w-4.5 h-4.5 flex items-center justify-center font-bold ring-2 ring-white">
                  {wishlistItems.length}
                </span>
              )}
            </Link>

            {/* Shopping Cart Drawer Toggle */}
            <button 
              onClick={() => setCartDrawerOpen(true)}
              className="p-2 text-organic-forest-light hover:text-organic-leaf relative transition-colors" 
              title="Cart"
            >
              <ShoppingBag size={20} />
              {cartCount > 0 && (
                <span className="absolute top-1 right-1 bg-organic-leaf text-white rounded-full text-[9px] w-4.5 h-4.5 flex items-center justify-center font-bold ring-2 ring-white">
                  {cartCount}
                </span>
              )}
            </button>

            {/* Customer Profile / Login */}
            {customerUser ? (
              <div className="relative group">
                <Link to="/profile" className="flex items-center space-x-1.5 p-1 rounded-full hover:bg-organic-beige-dark/30 transition-all">
                  <img 
                    src={customerUser.profileImage || 'https://api.dicebear.com/7.x/adventurer/svg'} 
                    alt="avatar" 
                    className="w-8 h-8 rounded-full border border-organic-leaf/20"
                  />
                  <span className="hidden md:inline text-xs font-semibold text-organic-forest-dark max-w-[80px] truncate">{customerUser.name}</span>
                </Link>
                <div className="absolute right-0 top-full mt-2 w-48 bg-white rounded-xl shadow-premium border border-organic-beige-dark/50 p-2 invisible group-hover:visible opacity-0 group-hover:opacity-100 transition-all duration-200 z-50">
                  <Link to="/profile" className="flex items-center gap-2 p-2 text-xs font-medium text-organic-forest-dark hover:bg-organic-beige-light rounded-lg">
                    <User size={14} /> My Profile
                  </Link>
                  <Link to="/orders" className="flex items-center gap-2 p-2 text-xs font-medium text-organic-forest-dark hover:bg-organic-beige-light rounded-lg">
                    <ShoppingBag size={14} /> My Orders
                  </Link>
                  <button 
                    onClick={logoutCustomer}
                    className="w-full text-left flex items-center gap-2 p-2 text-xs font-medium text-red-600 hover:bg-red-50 rounded-lg"
                  >
                    <LogOut size={14} /> Log Out
                  </button>
                </div>
              </div>
            ) : (
              <Link to="/login" className="flex items-center gap-1.5 px-4 py-2 text-xs md:text-sm font-semibold bg-organic-leaf text-white hover:bg-organic-leaf-dark rounded-full transition-all shadow-soft hover:shadow-md">
                <User size={16} />
                <span>Login</span>
              </Link>
            )}

            {/* Mobile Menu Button */}
            <button 
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)} 
              className="lg:hidden p-2 text-organic-forest hover:bg-organic-beige-dark/30 rounded-xl transition-all"
            >
              {mobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
        </div>

        {/* Mobile Navigation Panel */}
        {mobileMenuOpen && (
          <div className="lg:hidden border-t border-organic-beige-dark/30 bg-white py-4 px-4 shadow-inner flex flex-col space-y-4 animate-fade-in">
            <form onSubmit={handleSearchSubmit} className="relative w-full">
              <input
                type="text"
                placeholder="Search products..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-organic-beige-light border border-organic-beige-dark px-4 py-2.5 pl-10 rounded-full text-sm"
              />
              <Search className="absolute left-3.5 top-3.5 text-organic-forest-light/40" size={16} />
            </form>
            <nav className="flex flex-col space-y-3 font-semibold text-sm pl-2">
              <Link to="/products" onClick={() => setMobileMenuOpen(false)} className="hover:text-organic-leaf py-1">Shop Catalog</Link>
              <Link to="/categories" onClick={() => setMobileMenuOpen(false)} className="hover:text-organic-leaf py-1">Categories</Link>
              <Link to="/about" onClick={() => setMobileMenuOpen(false)} className="hover:text-organic-leaf py-1">Our Story</Link>
              <Link to="/contact" onClick={() => setMobileMenuOpen(false)} className="hover:text-organic-leaf py-1">Contact Support</Link>
              <Link to="/admin/dashboard" onClick={() => setMobileMenuOpen(false)} className="text-organic-olive hover:text-organic-leaf py-1 border-t border-organic-beige-dark/30 pt-2 flex items-center gap-1.5">
                <Leaf size={14} /> Admin Dashboard Demo
              </Link>
            </nav>
          </div>
        )}
      </header>

      {/* Breadcrumbs Banner */}
      {location.pathname !== '/' && (
        <div className="container mx-auto px-4 md:px-6 pt-4">
          {getBreadcrumbs()}
        </div>
      )}

      {/* Main Content Area */}
      <main className="flex-1 container mx-auto px-4 md:px-6 py-6 md:py-10">
        <Outlet />
      </main>

      {/* Premium Footer */}
      <footer className="bg-organic-forest-dark text-organic-beige-light pt-16 pb-8 border-t border-white/5 relative z-10">
        <div className="container mx-auto px-4 md:px-6 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 mb-12">
          
          <div>
            <div className="flex items-center gap-2 mb-4">
              <Leaf className="text-organic-sage" size={24} />
              <span className="font-display text-xl font-bold tracking-tight text-white">NaProcs Organic</span>
            </div>
            <p className="text-sm text-organic-beige/60 leading-relaxed mb-4">
              We connect local organic farms directly with your table. Fresh, seasonal, 100% certified pesticide-free groceries, hand-picked with care for you and our environment.
            </p>
            <span className="text-xs text-organic-sage/80 block font-semibold border border-organic-sage/20 rounded-full px-3 py-1.5 max-w-max">
              🌱 Carbon Neutral Operations
            </span>
          </div>

          <div>
            <h4 className="text-white font-semibold mb-4 text-base">Quick Shop</h4>
            <ul className="space-y-2.5 text-sm text-organic-beige/60 font-medium">
              <li><Link to="/products" className="hover:text-organic-sage transition-colors">Catalog Products</Link></li>
              <li><Link to="/categories" className="hover:text-organic-sage transition-colors">Browse Categories</Link></li>
              <li><Link to="/wishlist" className="hover:text-organic-sage transition-colors">Wishlist Favorites</Link></li>
              <li><Link to="/cart" className="hover:text-organic-sage transition-colors">Active Cart</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="text-white font-semibold mb-4 text-base">Information</h4>
            <ul className="space-y-2.5 text-sm text-organic-beige/60 font-medium">
              <li><Link to="/about" className="hover:text-organic-sage transition-colors">Our Brand Story</Link></li>
              <li><Link to="/contact" className="hover:text-organic-sage transition-colors">Get Support / Contact</Link></li>
              <li><Link to="/forgot-password" className="hover:text-organic-sage transition-colors">Password Assistance</Link></li>
              <li><Link to="/admin/login" className="hover:text-organic-sage text-organic-sage/80 transition-colors">Admin Panel Portal</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="text-white font-semibold mb-4 text-base">Fresh Farm Updates</h4>
            <p className="text-sm text-organic-beige/60 mb-4 leading-relaxed">
              Join our newsletter for weekly harvest alerts, exclusive discounts, and natural lifestyle tips.
            </p>
            <div className="flex gap-2">
              <input
                type="email"
                placeholder="Your email address"
                className="w-full bg-white/5 border border-white/10 rounded-lg px-3.5 py-2 text-xs text-white focus:outline-none focus:border-organic-sage transition-colors"
              />
              <button className="bg-organic-leaf hover:bg-organic-leaf-light px-4 py-2 rounded-lg text-xs font-semibold text-white transition-all shadow-md">
                Join
              </button>
            </div>
          </div>

        </div>

        <div className="container mx-auto px-4 md:px-6 pt-8 border-t border-white/5 flex flex-col md:flex-row items-center justify-between text-xs text-organic-beige/40">
          <p>© 2026 NaProcs Organic Inc. All rights reserved. Locally sourced from certified biodynamic farms.</p>
          <div className="flex space-x-4 mt-4 md:mt-0">
            <a href="#" className="hover:text-white transition-colors">Privacy Policy</a>
            <a href="#" className="hover:text-white transition-colors">Terms of Service</a>
            <a href="#" className="hover:text-white transition-colors">Fulfillment Standards</a>
          </div>
        </div>
      </footer>

      {/* SHOPPING CART OVERLAY DRAWER */}
      {cartDrawerOpen && (
        <div className="fixed inset-0 z-50 overflow-hidden" aria-labelledby="slide-over-title" role="dialog" aria-modal="true">
          <div className="absolute inset-0 overflow-hidden">
            {/* Backdrop */}
            <div onClick={() => setCartDrawerOpen(false)} className="absolute inset-0 bg-organic-forest-dark/40 backdrop-blur-xs transition-opacity" aria-hidden="true"></div>

            {/* Slide content container */}
            <div className="pointer-events-none fixed inset-y-0 right-0 flex max-w-full pl-10">
              <div className="pointer-events-auto w-screen max-w-md transform transition-all duration-300 ease-in-out">
                <div className="flex h-full flex-col bg-white shadow-premium border-l border-organic-beige-dark/30">
                  <div className="flex items-center justify-between border-b border-organic-beige-dark/40 px-6 py-5">
                    <h2 className="text-lg font-bold text-organic-forest font-display flex items-center gap-1.5">
                      <ShoppingBag size={20} className="text-organic-leaf" />
                      Shopping Basket
                    </h2>
                    <button 
                      onClick={() => setCartDrawerOpen(false)}
                      className="p-1 rounded-lg hover:bg-organic-beige-light text-organic-forest-light"
                    >
                      <X size={20} />
                    </button>
                  </div>

                  <div className="flex-1 overflow-y-auto py-6 px-6 divide-y divide-organic-beige-dark/30">
                    {cartItems.length === 0 ? (
                      <div className="h-full flex flex-col items-center justify-center text-center py-12">
                        <ShoppingBag size={48} className="text-organic-beige-dark/50 mb-3" />
                        <h4 className="font-semibold text-organic-forest text-base mb-1">Your cart is empty</h4>
                        <p className="text-xs text-organic-forest-light/60 max-w-[200px] mb-4">Stock up on pesticide-free organic food today!</p>
                        <Link 
                          to="/products"
                          onClick={() => setCartDrawerOpen(false)}
                          className="px-4 py-2 bg-organic-leaf text-white text-xs font-bold rounded-full hover:bg-organic-leaf-dark shadow-sm"
                        >
                          Start Shopping
                        </Link>
                      </div>
                    ) : (
                      cartItems.map((item) => (
                        <div key={item.productId} className="flex py-4 gap-4 items-center">
                          <img src={item.image} alt={item.productName} className="w-14 h-14 rounded-lg object-cover border border-organic-beige-dark/50 shrink-0" />
                          <div className="flex-1 min-w-0">
                            <h4 className="text-xs font-bold text-organic-forest truncate">{item.productName}</h4>
                            <p className="text-[10px] text-organic-forest-light/50 font-semibold mb-1">SKU: {item.sku}</p>
                            <div className="flex items-center gap-2">
                              <span className="text-xs font-bold text-organic-leaf">${item.price.toFixed(2)}</span>
                              <span className="text-[10px] text-organic-forest-light/40">x{item.quantity}</span>
                            </div>
                          </div>
                          <div className="text-right shrink-0">
                            <span className="text-xs font-bold text-organic-forest-dark block mb-1">
                              ${(item.price * item.quantity).toFixed(2)}
                            </span>
                            <button 
                              onClick={() => useCartStore.getState().removeFromCart(item.productId)}
                              className="text-[10px] font-semibold text-red-500 hover:underline"
                            >
                              Remove
                            </button>
                          </div>
                        </div>
                      ))
                    )}
                  </div>

                  {cartItems.length > 0 && (
                    <div className="border-t border-organic-beige-dark/40 px-6 py-6 bg-organic-beige-light/30">
                      <div className="flex justify-between text-sm font-semibold mb-4 text-organic-forest">
                        <span>Estimated Subtotal</span>
                        <span className="font-bold text-base text-organic-forest-dark">${subtotal.toFixed(2)}</span>
                      </div>
                      <p className="text-[11px] text-organic-forest-light/60 mb-4">
                        Shipping and taxes are calculated at checkout. Orders over $50 qualify for **Free Shipping**!
                      </p>
                      <div className="space-y-2">
                        <Link 
                          to="/cart"
                          onClick={() => setCartDrawerOpen(false)}
                          className="block text-center w-full bg-organic-beige border border-organic-beige-dark hover:bg-organic-beige-dark py-2.5 rounded-xl text-xs font-bold text-organic-forest-dark transition-all"
                        >
                          View Full Shopping Cart
                        </Link>
                        <Link 
                          to="/checkout"
                          onClick={() => setCartDrawerOpen(false)}
                          className="block text-center w-full bg-organic-leaf hover:bg-organic-leaf-dark py-2.5 rounded-xl text-xs font-bold text-white transition-all shadow-md"
                        >
                          Secure Checkout
                        </Link>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};
export default CustomerLayout;
