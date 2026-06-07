import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ShieldCheck, Truck, CreditCard, ClipboardList, CheckCircle, Leaf, ShoppingBag, ArrowLeft, ArrowRight, Home, AlertCircle } from 'lucide-react';
import { useCartStore } from '../store/cartStore';
import { useOrderStore } from '../store/orderStore';
import { useAuthStore } from '../store/authStore';
import { Address, Order } from '../types';
import { initiateRazorpayPayment, RazorpayOrderOptions } from '../services/paymentService';

export const Checkout: React.FC = () => {
  const navigate = useNavigate();
  const { customerUser } = useAuthStore();
  
  // Redirect to login if not authenticated
  useEffect(() => {
    if (!customerUser) {
      navigate('/login');
    }
  }, [customerUser, navigate]);
  
  const cartItems = useCartStore((state) => state.items);
  const { subtotal, discount, tax, shipping, total } = useCartStore((state) => state.getTotals)();
  const clearCart = useCartStore((state) => state.clearCart);
  
  const { placeOrder } = useOrderStore();

  const [step, setStep] = useState<number>(1);
  const [placedOrder, setPlacedOrder] = useState<Order | null>(null);

  // Form states
  const [address, setAddress] = useState<Address>({
    name: customerUser?.name || '',
    email: customerUser?.email || '',
    phone: customerUser?.phone || '',
    street: '',
    city: '',
    state: '',
    postalCode: '',
    country: 'USA'
  });

  const [deliveryMethod, setDeliveryMethod] = useState<'standard' | 'express'>('standard');
  const [paymentMethod, setPaymentMethod] = useState<'razorpay' | 'upi' | 'cash_on_delivery'>('razorpay');
  const [isProcessing, setIsProcessing] = useState(false);
  const [paymentError, setPaymentError] = useState<string | null>(null);

  const handleAddressChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setAddress({ ...address, [e.target.name]: e.target.value });
  };

  const handleNextStep = () => {
    if (step === 1) {
      if (!address.name || !address.email || !address.phone || !address.street || !address.city || !address.postalCode) {
        alert('Please complete all shipping address fields.');
        return;
      }
    }
    setStep(step + 1);
  };

  const handlePrevStep = () => {
    setStep(step - 1);
  };

  const handlePlaceOrder = async () => {
    setIsProcessing(true);
    setPaymentError(null);
    try {
      const finalTotal = deliveryMethod === 'express' ? total + 3.0 : total;
      const finalShipping = deliveryMethod === 'express' ? shipping + 3.0 : shipping;

      // Construct transaction items
      const transaction = {
        customerId: customerUser?.id || 'c-guest',
        customerName: address.name,
        customerEmail: address.email,
        items: cartItems,
        subtotal,
        tax,
        shipping: finalShipping,
        discount,
        total: finalTotal,
        shippingAddress: address,
        billingAddress: address,
        paymentMethod: paymentMethod,
        deliveryMethod: deliveryMethod,
      };

      if (paymentMethod === 'razorpay') {
        // Initiate Razorpay Payment
        const razorpayOptions: RazorpayOrderOptions = {
          amount: Math.round(finalTotal * 100), // Razorpay expects amount in paise
          currency: 'USD',
          receipt: `order_${Date.now()}`,
          customerName: address.name,
          customerEmail: address.email,
          customerPhone: address.phone,
          description: `Order for ${cartItems.length} items from Organic Farming Store`,
        };

        initiateRazorpayPayment(
          razorpayOptions,
          async (paymentResponse) => {
            // Payment successful - now create the order
            try {
              const order = await placeOrder({
                ...transaction,
                paymentId: paymentResponse.razorpay_payment_id,
              });
              setPlacedOrder(order);
              clearCart();
              setStep(5); // Success step
            } catch (err) {
              setPaymentError('Order creation failed after payment. Please contact support.');
            } finally {
              setIsProcessing(false);
            }
          },
          (error) => {
            setPaymentError(error);
            setIsProcessing(false);
          }
        );
      } else if (paymentMethod === 'cash_on_delivery') {
        // Process Cash on Delivery
        const order = await placeOrder(transaction);
        setPlacedOrder(order);
        clearCart();
        setStep(5); // Success step
        setIsProcessing(false);
      }
    } catch (err: any) {
      setPaymentError(err.message || 'Checkout error. Please try again.');
      setIsProcessing(false);
    }
  };

  // STEP TIMELINE INDICATOR
  const renderTimeline = () => {
    const steps = [
      { num: 1, name: 'Shipping', icon: Truck },
      { num: 2, name: 'Delivery', icon: Truck },
      { num: 3, name: 'Payment', icon: CreditCard },
      { num: 4, name: 'Review', icon: ClipboardList }
    ];

    return (
      <div className="flex justify-between items-center max-w-xl mx-auto mb-10 select-none">
        {steps.map((st, idx) => {
          const Icon = st.icon;
          const isCompleted = step > st.num;
          const isActive = step === st.num;

          return (
            <React.Fragment key={st.num}>
              <div className="flex flex-col items-center relative z-10">
                <div className={`w-10 h-10 rounded-full flex items-center justify-center border font-bold text-xs transition-all ${
                  isCompleted 
                    ? 'bg-organic-leaf border-organic-leaf text-white' 
                    : isActive 
                      ? 'bg-organic-forest border-organic-forest text-white ring-4 ring-organic-leaf/20 shadow-md' 
                      : 'bg-white border-organic-beige-dark text-organic-forest-light'
                }`}>
                  {isCompleted ? '✔' : st.num}
                </div>
                <span className={`text-[10px] font-bold mt-2 ${isActive ? 'text-organic-forest-dark' : 'text-organic-forest-light/60'}`}>{st.name}</span>
              </div>
              {idx < steps.length - 1 && (
                <div className="flex-1 h-0.5 mx-2 bg-organic-beige-dark/50 relative -top-3">
                  <div className="absolute inset-0 bg-organic-leaf transition-all duration-300" style={{ width: isCompleted ? '100%' : '0%' }}></div>
                </div>
              )}
            </React.Fragment>
          );
        })}
      </div>
    );
  };

  // IF BASKET IS EMPTY & NOT IN SUCCESS STEP
  if (cartItems.length === 0 && step !== 5) {
    return (
      <div className="py-20 text-center space-y-4 max-w-sm mx-auto">
        <ShoppingBag size={48} className="text-organic-beige-dark mx-auto" />
        <h3 className="font-display font-bold text-xl text-organic-forest">Your cart is empty</h3>
        <p className="text-xs text-organic-forest-light font-medium">To complete checkout, browse the catalog and add fresh organic produce to your basket first.</p>
        <Link to="/products" className="px-6 py-2.5 bg-organic-leaf hover:bg-organic-leaf-dark text-white font-bold text-xs rounded-full inline-block shadow">
          Start Shopping
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-8 pb-10">
      
      {step < 5 && (
        <div className="text-center">
          <h1 className="text-2xl md:text-4xl font-display font-bold text-organic-forest">Secure Checkout</h1>
          <p className="text-xs md:text-sm text-organic-forest-light/50 font-medium">Complete your order with zero carbon fulfillment.</p>
        </div>
      )}

      {step < 5 && renderTimeline()}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-10 items-start max-w-6xl mx-auto">
        
        {/* CHECKOUT STEP LAYOUT PANELS */}
        <div className="lg:col-span-2">
          
          {/* STEP 1: SHIPPING DETAILS */}
          {step === 1 && (
            <div className="bg-white border border-organic-beige-dark/40 shadow-soft rounded-2xl p-6 space-y-6 animate-fade-in">
              <h3 className="font-display font-bold text-base text-organic-forest border-b border-organic-beige-dark/30 pb-3">Shipping Address</h3>
              
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs font-semibold">
                <div className="space-y-1.5 sm:col-span-2">
                  <label className="text-organic-forest-light">Receiver Full Name *</label>
                  <input type="text" name="name" value={address.name} onChange={handleAddressChange} required className="w-full bg-organic-beige-light/35 border border-organic-beige-dark/75 rounded-xl px-4 py-2.5 focus:outline-none focus:border-organic-leaf font-medium" />
                </div>
                <div className="space-y-1.5">
                  <label className="text-organic-forest-light">Email Address *</label>
                  <input type="email" name="email" value={address.email} onChange={handleAddressChange} required className="w-full bg-organic-beige-light/35 border border-organic-beige-dark/75 rounded-xl px-4 py-2.5 focus:outline-none focus:border-organic-leaf font-medium" />
                </div>
                <div className="space-y-1.5">
                  <label className="text-organic-forest-light">Phone Number *</label>
                  <input type="tel" name="phone" value={address.phone} onChange={handleAddressChange} required className="w-full bg-organic-beige-light/35 border border-organic-beige-dark/75 rounded-xl px-4 py-2.5 focus:outline-none focus:border-organic-leaf font-medium" />
                </div>
                <div className="space-y-1.5 sm:col-span-2">
                  <label className="text-organic-forest-light">Street Address *</label>
                  <input type="text" name="street" placeholder="e.g. 142 Sage Lane" value={address.street} onChange={handleAddressChange} required className="w-full bg-organic-beige-light/35 border border-organic-beige-dark/75 rounded-xl px-4 py-2.5 focus:outline-none focus:border-organic-leaf font-medium" />
                </div>
                <div className="space-y-1.5">
                  <label className="text-organic-forest-light">City *</label>
                  <input type="text" name="city" value={address.city} onChange={handleAddressChange} required className="w-full bg-organic-beige-light/35 border border-organic-beige-dark/75 rounded-xl px-4 py-2.5 focus:outline-none focus:border-organic-leaf font-medium" />
                </div>
                <div className="space-y-1.5">
                  <label className="text-organic-forest-light">State / Province *</label>
                  <input type="text" name="state" placeholder="e.g. CA" value={address.state} onChange={handleAddressChange} required className="w-full bg-organic-beige-light/35 border border-organic-beige-dark/75 rounded-xl px-4 py-2.5 focus:outline-none focus:border-organic-leaf font-medium" />
                </div>
                <div className="space-y-1.5">
                  <label className="text-organic-forest-light">Postal / ZIP Code *</label>
                  <input type="text" name="postalCode" value={address.postalCode} onChange={handleAddressChange} required className="w-full bg-organic-beige-light/35 border border-organic-beige-dark/75 rounded-xl px-4 py-2.5 focus:outline-none focus:border-organic-leaf font-medium" />
                </div>
                <div className="space-y-1.5">
                  <label className="text-organic-forest-light">Country *</label>
                  <input type="text" name="country" value={address.country} disabled className="w-full bg-organic-beige-light/35 border border-organic-beige-dark/75 rounded-xl px-4 py-2.5 font-medium bg-organic-beige-dark/20 text-organic-forest-light/60 cursor-not-allowed" />
                </div>
              </div>

              <div className="flex justify-end pt-4">
                <button 
                  onClick={handleNextStep}
                  className="px-6 py-2.5 bg-organic-leaf hover:bg-organic-leaf-dark text-white font-bold text-xs rounded-xl transition-all shadow flex items-center gap-1"
                >
                  <span>Delivery Method</span> <ArrowRight size={14} />
                </button>
              </div>
            </div>
          )}

          {/* STEP 2: DELIVERY SELECTIONS */}
          {step === 2 && (
            <div className="bg-white border border-organic-beige-dark/40 shadow-soft rounded-2xl p-6 space-y-6 animate-fade-in">
              <h3 className="font-display font-bold text-base text-organic-forest border-b border-organic-beige-dark/30 pb-3">Delivery Preferences</h3>
              
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <button 
                  onClick={() => setDeliveryMethod('standard')}
                  className={`p-5 rounded-2xl border text-left flex gap-3 transition-all ${
                    deliveryMethod === 'standard' 
                      ? 'border-organic-leaf bg-organic-leaf/5 shadow-soft ring-2 ring-organic-leaf/25' 
                      : 'border-organic-beige-dark hover:bg-organic-beige-light'
                  }`}
                >
                  <input type="radio" checked={deliveryMethod === 'standard'} readOnly className="accent-organic-leaf mt-1" />
                  <div className="text-xs min-w-0">
                    <span className="font-bold text-organic-forest-dark block">Zero-Carbon Standard Delivery</span>
                    <p className="text-organic-forest-light/60 leading-relaxed font-medium mt-1">Estimated delivery in 2-3 business days. Sealed inside organic insulated biodegradable coolers.</p>
                    <span className="text-organic-leaf font-extrabold mt-2 block">$5.99 (FREE over $50)</span>
                  </div>
                </button>

                <button 
                  onClick={() => setDeliveryMethod('express')}
                  className={`p-5 rounded-2xl border text-left flex gap-3 transition-all ${
                    deliveryMethod === 'express' 
                      ? 'border-organic-leaf bg-organic-leaf/5 shadow-soft ring-2 ring-organic-leaf/25' 
                      : 'border-organic-beige-dark hover:bg-organic-beige-light'
                  }`}
                >
                  <input type="radio" checked={deliveryMethod === 'express'} readOnly className="accent-organic-leaf mt-1" />
                  <div className="text-xs min-w-0">
                    <span className="font-bold text-organic-forest-dark block">Express Fresh Courier</span>
                    <p className="text-organic-forest-light/60 leading-relaxed font-medium mt-1">Guaranteed next-morning harvest delivery. Temperature controlled logistics directly from our co-op.</p>
                    <span className="text-organic-leaf font-extrabold mt-2 block">+$3.00 premium charge</span>
                  </div>
                </button>
              </div>

              <div className="flex justify-between pt-4">
                <button 
                  onClick={handlePrevStep}
                  className="px-5 py-2.5 border border-organic-beige-dark hover:bg-organic-beige-light rounded-xl text-xs font-bold text-organic-forest-dark transition-all"
                >
                  Back
                </button>
                <button 
                  onClick={handleNextStep}
                  className="px-6 py-2.5 bg-organic-leaf hover:bg-organic-leaf-dark text-white font-bold text-xs rounded-xl transition-all shadow flex items-center gap-1"
                >
                  <span>Select Payment</span> <ArrowRight size={14} />
                </button>
              </div>
            </div>
          )}

          {/* STEP 3: PAYMENT METHOD */}
          {step === 3 && (
            <div className="bg-white border border-organic-beige-dark/40 shadow-soft rounded-2xl p-6 space-y-6 animate-fade-in">
              <h3 className="font-display font-bold text-base text-organic-forest border-b border-organic-beige-dark/30 pb-3">Payment Options</h3>
              
              {paymentError && (
                <div className="p-4 bg-red-50 border border-red-200 rounded-xl flex gap-3 items-start">
                  <AlertCircle size={18} className="text-red-500 shrink-0 mt-0.5" />
                  <div className="text-xs text-red-700 font-semibold">{paymentError}</div>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <button 
                  onClick={() => { setPaymentMethod('razorpay'); setPaymentError(null); }}
                  className={`p-4 rounded-2xl border text-left flex gap-3 items-center transition-all ${
                    paymentMethod === 'razorpay' 
                      ? 'border-organic-leaf bg-organic-leaf/5 shadow-soft ring-2 ring-organic-leaf/25' 
                      : 'border-organic-beige-dark hover:bg-organic-beige-light'
                  }`}
                >
                  <input type="radio" checked={paymentMethod === 'razorpay'} readOnly className="accent-organic-leaf" />
                  <div className="text-xs flex flex-col gap-1">
                    <span className="font-bold text-organic-forest-dark">💳 Razorpay</span>
                    <span className="text-organic-forest-light/60 font-medium">Cards, Wallets, UPI</span>
                  </div>
                </button>

                <button 
                  onClick={() => { setPaymentMethod('upi'); setPaymentError(null); }}
                  className={`p-4 rounded-2xl border text-left flex gap-3 items-center transition-all ${
                    paymentMethod === 'upi' 
                      ? 'border-organic-leaf bg-organic-leaf/5 shadow-soft ring-2 ring-organic-leaf/25' 
                      : 'border-organic-beige-dark hover:bg-organic-beige-light'
                  }`}
                >
                  <input type="radio" checked={paymentMethod === 'upi'} readOnly className="accent-organic-leaf" />
                  <div className="text-xs flex flex-col gap-1">
                    <span className="font-bold text-organic-forest-dark">📱 UPI Payment</span>
                    <span className="text-organic-forest-light/60 font-medium">Google Pay, PhonePe</span>
                  </div>
                </button>

                <button 
                  onClick={() => { setPaymentMethod('cash_on_delivery'); setPaymentError(null); }}
                  className={`p-4 rounded-2xl border text-left flex gap-3 items-center transition-all ${
                    paymentMethod === 'cash_on_delivery' 
                      ? 'border-organic-leaf bg-organic-leaf/5 shadow-soft ring-2 ring-organic-leaf/25' 
                      : 'border-organic-beige-dark hover:bg-organic-beige-light'
                  }`}
                >
                  <input type="radio" checked={paymentMethod === 'cash_on_delivery'} readOnly className="accent-organic-leaf" />
                  <div className="text-xs flex flex-col gap-1">
                    <span className="font-bold text-organic-forest-dark">💵 Cash on Delivery</span>
                    <span className="text-organic-forest-light/60 font-medium">Pay when order arrives</span>
                  </div>
                </button>
              </div>

              {paymentMethod === 'razorpay' && (
                <div className="bg-organic-leaf/10 border border-organic-leaf/20 p-4 rounded-2xl animate-fade-in">
                  <div className="flex gap-3 items-start">
                    <ShieldCheck size={18} className="text-organic-leaf shrink-0 mt-0.5" />
                    <div className="text-xs text-organic-forest-light font-semibold space-y-1">
                      <p className="font-bold text-organic-forest">🔐 Secure Payment Gateway</p>
                      <p>Razorpay will handle your payment securely. You'll be redirected to their payment gateway.</p>
                      <p className="text-organic-leaf font-bold">📝 To add your Razorpay API key:</p>
                      <p className="ml-2">1. Get your key from <span className="font-bold">https://dashboard.razorpay.com/app/keys</span></p>
                      <p className="ml-2">2. Replace <span className="font-mono bg-white/50 px-1.5 py-0.5 rounded">RAZORPAY_KEY_ID</span> in <span className="font-mono bg-white/50 px-1.5 py-0.5 rounded">src/services/paymentService.ts</span></p>
                    </div>
                  </div>
                </div>
              )}

              <div className="flex justify-between pt-4">
                <button 
                  onClick={handlePrevStep}
                  className="px-5 py-2.5 border border-organic-beige-dark hover:bg-organic-beige-light rounded-xl text-xs font-bold text-organic-forest-dark transition-all"
                >
                  Back
                </button>
                <button 
                  onClick={handleNextStep}
                  className="px-6 py-2.5 bg-organic-leaf hover:bg-organic-leaf-dark text-white font-bold text-xs rounded-xl transition-all shadow flex items-center gap-1"
                >
                  <span>Review Order</span> <ArrowRight size={14} />
                </button>
              </div>
            </div>
          )}

          {/* STEP 4: ORDER CONFIRMATION REVIEW */}
          {step === 4 && (
            <div className="bg-white border border-organic-beige-dark/40 shadow-soft rounded-2xl p-6 space-y-6 animate-fade-in">
              <h3 className="font-display font-bold text-base text-organic-forest border-b border-organic-beige-dark/30 pb-3">Final Order Review</h3>
              
              {paymentError && (
                <div className="p-4 bg-red-50 border border-red-200 rounded-xl flex gap-3 items-start">
                  <AlertCircle size={18} className="text-red-500 shrink-0 mt-0.5" />
                  <div className="text-xs text-red-700 font-semibold">{paymentError}</div>
                </div>
              )}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 text-xs text-organic-forest-light font-medium">
                <div>
                  <span className="text-[10px] font-bold text-organic-forest-light/40 uppercase block mb-1">Deliver To:</span>
                  <p className="font-bold text-organic-forest-dark">{address.name}</p>
                  <p>{address.street}</p>
                  <p>{address.city}, {address.state} {address.postalCode}</p>
                  <p>Tel: {address.phone}</p>
                </div>
                <div>
                  <span className="text-[10px] font-bold text-organic-forest-light/40 uppercase block mb-1">Methods selected:</span>
                  <p className="font-bold text-organic-forest-dark">Shipping: {deliveryMethod === 'express' ? 'Express Next-Day' : 'Standard Carbon-Neutral'}</p>
                  <p className="font-bold text-organic-forest-dark">Payment: {paymentMethod === 'razorpay' ? 'Razorpay' : paymentMethod === 'upi' ? 'UPI Payment' : 'Cash on Delivery'}</p>
                </div>
              </div>

              <div className="flex justify-between pt-6 border-t border-organic-beige-dark/30">
                <button 
                  onClick={handlePrevStep}
                  disabled={isProcessing}
                  className="px-5 py-2.5 border border-organic-beige-dark hover:bg-organic-beige-light rounded-xl text-xs font-bold text-organic-forest-dark transition-all disabled:opacity-50"
                >
                  Back
                </button>
                <button 
                  onClick={handlePlaceOrder}
                  disabled={isProcessing}
                  className="px-8 py-3 bg-organic-leaf hover:bg-organic-leaf-dark text-white font-bold text-xs rounded-xl transition-all shadow-md flex items-center gap-1.5 disabled:opacity-75"
                >
                  {isProcessing ? 'Processing Payment...' : paymentMethod === 'razorpay' ? '💳 Pay with Razorpay' : paymentMethod === 'upi' ? '📱 Pay with UPI' : '✓ Confirm Order'}
                </button>
              </div>
            </div>
          )}

          {/* STEP 5: SUCCESS RECEIPT */}
          {step === 5 && placedOrder && (
            <div className="bg-white border border-organic-beige-dark/40 shadow-soft rounded-2xl p-8 space-y-6 text-center max-w-lg mx-auto lg:col-span-3 animate-fade-in">
              <div className="bg-organic-leaf/10 p-4 rounded-full w-16 h-16 flex items-center justify-center mx-auto shadow-inner">
                <CheckCircle size={32} className="text-organic-leaf" />
              </div>
              
              <div className="space-y-1.5">
                <h2 className="font-display font-extrabold text-2xl text-organic-forest">Thank You! Order Submitted</h2>
                <p className="text-xs text-organic-leaf font-bold uppercase tracking-wider">Order Reference: {placedOrder.orderNumber}</p>
                <p className="text-xs text-organic-forest-light font-medium">A copy of your harvest invoice has been dispatched to {placedOrder.customerEmail}.</p>
              </div>

              <div className="border border-organic-beige-dark/50 bg-organic-beige-light/30 rounded-2xl p-5 text-left text-xs font-semibold text-organic-forest-light space-y-4">
                <div className="flex justify-between border-b border-organic-beige-dark/35 pb-2">
                  <span>Standard Shipping Total</span>
                  <span className="font-bold text-organic-forest-dark">${placedOrder.total.toFixed(2)}</span>
                </div>
                
                <div className="space-y-1">
                  <span className="text-[9px] font-bold text-organic-forest-light/40 uppercase block">Shipment Location:</span>
                  <p className="text-organic-forest-dark leading-snug">{placedOrder.shippingAddress.street}, {placedOrder.shippingAddress.city}, {placedOrder.shippingAddress.postalCode}</p>
                </div>

                <div className="bg-organic-leaf/10 border border-organic-leaf/20 p-3 rounded-lg text-[10px] text-organic-leaf font-bold leading-normal">
                  🌱 **Fulfillment Synchronization Check**: Your order was generated dynamically inside Zustand. Physical inventory counts for this crop SKU have been automatically decremented, and are available for inspection in the Admin Dashboard!
                </div>
              </div>

              <div className="flex flex-col sm:flex-row gap-3 justify-center pt-4">
                <Link to="/" className="px-6 py-2.5 bg-organic-forest hover:bg-organic-forest-light text-white font-bold text-xs rounded-xl flex items-center gap-1.5 justify-center">
                  <Home size={14} /> Return Home
                </Link>
                <Link to="/orders" className="px-6 py-2.5 bg-organic-leaf hover:bg-organic-leaf-dark text-white font-bold text-xs rounded-xl flex items-center gap-1.5 justify-center shadow">
                  Track Fulfillment Timeline
                </Link>
              </div>
            </div>
          )}

        </div>

        {/* SIDEBAR BASKET SUMMARY OVERVIEW (Only for Steps 1-4) */}
        {step < 5 && (
          <div className="bg-white border border-organic-beige-dark/40 shadow-soft rounded-2xl p-5 space-y-4">
            <h3 className="font-display font-bold text-xs text-organic-forest border-b border-organic-beige-dark/25 pb-2 uppercase tracking-wider flex items-center gap-1">
              <ShoppingBag size={14} className="text-organic-leaf" /> Basket Items
            </h3>
            
            <div className="divide-y divide-organic-beige-dark/20 max-h-56 overflow-y-auto pr-1">
              {cartItems.map(item => (
                <div key={item.productId} className="flex py-2.5 gap-3 items-center">
                  <img src={item.image} alt={item.productName} className="w-10 h-10 rounded-lg object-cover border" />
                  <div className="flex-1 min-w-0">
                    <span className="text-[10px] font-bold text-organic-forest-dark block truncate">{item.productName}</span>
                    <span className="text-[9px] text-organic-forest-light/50 font-semibold block">Qty: {item.quantity}</span>
                  </div>
                  <span className="text-xs font-bold text-organic-forest-dark shrink-0">${(item.price * item.quantity).toFixed(2)}</span>
                </div>
              ))}
            </div>

            <div className="border-t border-organic-beige-dark/30 pt-3 space-y-2 text-xs font-semibold text-organic-forest-light">
              <div className="flex justify-between">
                <span>Subtotal</span>
                <span className="font-bold text-organic-forest-dark">${subtotal.toFixed(2)}</span>
              </div>
              {discount > 0 && (
                <div className="flex justify-between text-red-500 font-bold">
                  <span>Discount</span>
                  <span>-${discount.toFixed(2)}</span>
                </div>
              )}
              <div className="flex justify-between">
                <span>Tax (8%)</span>
                <span className="font-bold text-organic-forest-dark">${tax.toFixed(2)}</span>
              </div>
              <div className="flex justify-between">
                <span>Eco Shipping</span>
                <span>{deliveryMethod === 'express' ? `$${(shipping + 3.0).toFixed(2)}` : shipping === 0 ? 'FREE' : `$${shipping.toFixed(2)}`}</span>
              </div>
              <div className="border-t border-organic-beige-dark/20 pt-2 flex justify-between font-extrabold text-sm text-organic-forest-dark">
                <span>Total Due</span>
                <span>${deliveryMethod === 'express' ? (total + 3.0).toFixed(2) : total.toFixed(2)}</span>
              </div>
            </div>
          </div>
        )}

      </div>

    </div>
  );
};
export default Checkout;
