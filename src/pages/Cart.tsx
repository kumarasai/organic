import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ShoppingBag, ArrowRight, X, Heart, ShieldCheck, Ticket, Trash2 } from 'lucide-react';
import { useCartStore } from '../store/cartStore';
import { useWishlistStore } from '../store/wishlistStore';
import { useAuthStore } from '../store/authStore';
import { productService } from '../services/productService';
import LoginModal from '../components/LoginModal';
import { Product } from '../types';

export const Cart: React.FC = () => {
  const navigate = useNavigate();
  const { items, updateQuantity, removeFromCart, getTotals, applyCoupon, removeCoupon, coupon, couponError } = useCartStore();
  const { addToWishlist } = useWishlistStore();
  const { customerUser } = useAuthStore();
  const [couponCode, setCouponCode] = useState('');
  const [showLoginModal, setShowLoginModal] = useState(false);

  const { subtotal, discount, tax, shipping, total } = getTotals();

  // Fetch products from backend to know stock limits for quantity controls
  const [products, setProducts] = useState<Product[]>([]);
  useEffect(() => {
    productService.getProducts().then(setProducts).catch(() => setProducts([]));
  }, []);

  const handleCheckoutClick = () => {
    if (!customerUser) {
      setShowLoginModal(true);
      return;
    }
    navigate('/checkout');
  };

  const handleApplyCoupon = (e: React.FormEvent) => {
    e.preventDefault();
    if (couponCode.trim()) {
      applyCoupon(couponCode);
      setCouponCode('');
    }
  };

  const moveToWishlist = (productId: string) => {
    const item = items.find(i => i.productId === productId);
    if (item) {
      const prod = products.find(p => p.id === productId);
      if (prod) {
        addToWishlist(prod);
        removeFromCart(productId);
      }
    }
  };

  if (items.length === 0) {
    return (
      <div className="py-20 text-center space-y-6 max-w-md mx-auto">
        <div className="bg-organic-leaf/10 p-6 rounded-full w-24 h-24 flex items-center justify-center mx-auto shadow-inner">
          <ShoppingBag size={42} className="text-organic-leaf" />
        </div>
        <h2 className="font-display font-bold text-2xl text-organic-forest">Your basket is empty</h2>
        <p className="text-xs text-organic-forest-light leading-relaxed font-medium">
          Looks like you haven't added any fresh crops to your basket yet. Fill it up with local organic produce today!
        </p>
        <Link 
          to="/products"
          className="px-8 py-3 bg-organic-leaf hover:bg-organic-leaf-dark text-white text-xs font-bold rounded-full transition-all shadow-md inline-block"
        >
          Explore In-Season Catalog
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-8 pb-10">
      
      <div>
        <h1 className="text-2xl md:text-4xl font-display font-bold text-organic-forest">Shopping Basket</h1>
        <p className="text-xs md:text-sm text-organic-forest-light/60 font-medium">Review, adjust, or save items before secure checkout.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-10 items-start">
        
        {/* BASKET ITEMS LIST */}
        <div className="lg:col-span-2 bg-white border border-organic-beige-dark/40 shadow-soft rounded-2xl p-6 divide-y divide-organic-beige-dark/20">
          {items.map((item) => {
            const prodEntity = products.find(p => p.id === item.productId);
            const stockLimit = prodEntity ? prodEntity.quantity : 10;
            
            return (
              <div key={item.productId} className="flex py-6 first:pt-0 last:pb-0 gap-4 md:gap-6 items-center flex-col sm:flex-row text-center sm:text-left">
                
                {/* Product thumbnail */}
                <Link to={`/products/${item.productId}`} className="w-20 h-20 bg-organic-beige-light/50 rounded-xl overflow-hidden shrink-0 border border-organic-beige-dark/40">
                  <img src={item.image} alt={item.productName} className="w-full h-full object-cover" />
                </Link>

                {/* Details */}
                <div className="flex-1 min-w-0 space-y-1">
                  <span className="text-[9px] font-bold text-organic-sage-dark uppercase tracking-widest">{item.sku}</span>
                  <Link to={`/products/${item.productId}`} className="block">
                    <h3 className="font-bold text-sm text-organic-forest hover:text-organic-leaf transition-colors truncate">{item.productName}</h3>
                  </Link>
                  <div className="flex flex-wrap items-center justify-center sm:justify-start gap-3 pt-1 text-xs">
                    <button 
                      onClick={() => moveToWishlist(item.productId)}
                      className="text-organic-forest-light/45 hover:text-red-500 font-semibold transition-colors flex items-center gap-1"
                    >
                      <Heart size={12} /> Save to wishlist
                    </button>
                    <span className="text-organic-beige-dark">|</span>
                    <button 
                      onClick={() => removeFromCart(item.productId)}
                      className="text-organic-forest-light/45 hover:text-red-500 font-semibold transition-colors flex items-center gap-1"
                    >
                      <Trash2 size={12} /> Remove
                    </button>
                  </div>
                </div>

                {/* Quantity and Price */}
                <div className="flex sm:flex-col items-center justify-between sm:justify-center gap-6 sm:gap-2 shrink-0 w-full sm:w-auto border-t sm:border-t-0 pt-4 sm:pt-0">
                  
                  {/* Quantity selector */}
                  <div className="flex items-center border border-organic-beige-dark rounded-lg select-none bg-white scale-90">
                    <button 
                      onClick={() => updateQuantity(item.productId, item.quantity - 1)}
                      className="px-2.5 py-1 text-organic-forest-light hover:bg-organic-beige-light transition-all rounded-l-lg font-bold"
                    >
                      -
                    </button>
                    <span className="px-3 font-bold text-xs text-organic-forest-dark">{item.quantity}</span>
                    <button 
                      onClick={() => updateQuantity(item.productId, Math.min(stockLimit, item.quantity + 1))}
                      className="px-2.5 py-1 text-organic-forest-light hover:bg-organic-beige-light transition-all rounded-r-lg font-bold"
                    >
                      +
                    </button>
                  </div>

                  <div className="text-right">
                    <span className="text-xs text-organic-forest-light/40 font-semibold block">${item.price.toFixed(2)} each</span>
                    <span className="text-sm font-extrabold text-organic-forest-dark">${(item.price * item.quantity).toFixed(2)}</span>
                  </div>

                </div>

              </div>
            );
          })}
        </div>

        {/* ORDER SUMMARY PANEL */}
        <div className="space-y-6">
          
          <div className="bg-white border border-organic-beige-dark/40 shadow-soft rounded-2xl p-6 space-y-6">
            <h3 className="font-display font-bold text-base text-organic-forest border-b border-organic-beige-dark/30 pb-3">Basket Summary</h3>
            
            {/* Calculation details */}
            <div className="space-y-3.5 text-xs text-organic-forest-light font-medium">
              
              <div className="flex justify-between">
                <span>Subtotal</span>
                <span className="font-bold text-organic-forest-dark">${subtotal.toFixed(2)}</span>
              </div>

              {coupon && (
                <div className="flex justify-between text-red-500 font-bold bg-red-50 border border-red-100 rounded px-2.5 py-1">
                  <span className="flex items-center gap-1"><Ticket size={12} /> Coupon ({coupon.code})</span>
                  <span>-${discount.toFixed(2)}</span>
                </div>
              )}

              <div className="flex justify-between">
                <span>Estimated Tax (8%)</span>
                <span className="font-bold text-organic-forest-dark">${tax.toFixed(2)}</span>
              </div>

              <div className="flex justify-between">
                <span>Eco-Friendly Shipping</span>
                {shipping === 0 ? (
                  <span className="text-organic-leaf font-bold">FREE</span>
                ) : (
                  <span className="font-bold text-organic-forest-dark">${shipping.toFixed(2)}</span>
                )}
              </div>

              <div className="border-t border-organic-beige-dark/30 pt-4 flex justify-between text-sm font-bold text-organic-forest">
                <span>Order Total</span>
                <span className="font-extrabold text-base text-organic-forest-dark">${total.toFixed(2)}</span>
              </div>

            </div>

            {/* Checkout CTA */}
            <button 
              onClick={handleCheckoutClick}
              className="w-full text-center bg-organic-leaf hover:bg-organic-leaf-dark py-3 rounded-xl text-xs font-bold text-white transition-all shadow-md flex items-center justify-center gap-1.5"
            >
              <span>Secure Multi-Step Checkout</span>
              <ArrowRight size={14} />
            </button>

            {/* Safe Seal */}
            <div className="flex items-center gap-2 justify-center text-[10px] text-organic-forest-light/50 font-bold border-t border-organic-beige-dark/20 pt-4">
              <ShieldCheck size={14} className="text-organic-leaf" />
              <span>SSL SECURE ENCRYPTED GATEWAY</span>
            </div>

          </div>

          {/* COUPON REDEEM BOX */}
          <div className="bg-white border border-organic-beige-dark/40 shadow-soft rounded-2xl p-5 space-y-4">
            <h4 className="text-xs font-bold text-organic-forest-dark uppercase tracking-wider flex items-center gap-1">
              <Ticket size={14} className="text-organic-leaf" /> Apply Promo Code
            </h4>
            
            {coupon ? (
              <div className="flex items-center justify-between bg-organic-leaf/5 border border-organic-leaf/20 rounded-xl p-2.5 text-xs text-organic-leaf font-bold">
                <span>Active: {coupon.code} (-{coupon.discountPercentage}%)</span>
                <button onClick={removeCoupon} className="text-red-500 font-extrabold hover:underline">Remove</button>
              </div>
            ) : (
              <form onSubmit={handleApplyCoupon} className="flex gap-2">
                <input
                  type="text"
                  placeholder="e.g. ORGANIC10"
                  value={couponCode}
                  onChange={(e) => setCouponCode(e.target.value)}
                  className="w-full bg-organic-beige-light/50 border border-organic-beige-dark/60 rounded-xl px-3.5 py-2 text-xs focus:outline-none focus:border-organic-leaf focus:bg-white font-semibold uppercase"
                />
                <button 
                  type="submit"
                  className="bg-organic-forest hover:bg-organic-forest-light px-4 rounded-xl text-xs font-bold text-white transition-colors"
                >
                  Apply
                </button>
              </form>
            )}
            
            {couponError && <p className="text-[10px] text-red-500 font-semibold">{couponError}</p>}
          </div>

        </div>

      </div>

      <LoginModal 
        isOpen={showLoginModal}
        onClose={() => setShowLoginModal(false)}
        actionText="Proceed to Checkout"
      />

    </div>
  );
};
export default Cart;
