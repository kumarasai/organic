import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { Heart, ShoppingCart, ShieldCheck, Truck, RotateCcw, Leaf, Star, Sparkles, AlertCircle, ArrowLeft } from 'lucide-react';
import { productService } from '../services/productService';
import { useCartStore } from '../store/cartStore';
import { useWishlistStore } from '../store/wishlistStore';
import { useAuthStore } from '../store/authStore';
import { Product } from '../types';
import LoginModal from '../components/LoginModal';

export const ProductDetails: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const [product, setProduct] = useState<Product | null>(null);
  const [activeImage, setActiveImage] = useState<string>('');
  const [quantity, setQuantity] = useState<number>(1);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [showLoginModal, setShowLoginModal] = useState(false);
  
  const addToCart = useCartStore((state) => state.addToCart);
  const { toggleWishlist, isInWishlist } = useWishlistStore();
  const { customerUser } = useAuthStore();

  useEffect(() => {
    const fetchProduct = async () => {
      setIsLoading(true);
      setError(null);
      try {
        if (id) {
          const prod = await productService.getProductById(id);
          setProduct(prod);
          setActiveImage(prod.images[0] || 'https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&q=80&w=300');
        }
      } catch (err: any) {
        setError(err.message || 'Product not found.');
      } finally {
        setIsLoading(false);
      }
    };
    fetchProduct();
  }, [id]);

  if (isLoading) {
    return (
      <div className="space-y-10 animate-pulse py-10">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-start">
          <div className="w-full h-[350px] bg-organic-beige rounded-3xl skeleton-shimmer"></div>
          <div className="space-y-6">
            <div className="h-6 w-1/4 bg-organic-beige rounded skeleton-shimmer"></div>
            <div className="h-10 w-3/4 bg-organic-beige rounded skeleton-shimmer"></div>
            <div className="h-4 w-full bg-organic-beige rounded skeleton-shimmer"></div>
            <div className="h-4 w-5/6 bg-organic-beige rounded skeleton-shimmer"></div>
            <div className="h-14 w-1/3 bg-organic-beige rounded-2xl skeleton-shimmer"></div>
          </div>
        </div>
      </div>
    );
  }

  if (error || !product) {
    return (
      <div className="py-20 text-center space-y-6">
        <AlertCircle size={48} className="text-red-400 mx-auto" />
        <h3 className="font-display font-bold text-xl text-organic-forest">Orchard Link Broken</h3>
        <p className="text-xs text-organic-forest-light max-w-sm mx-auto leading-relaxed">
          {error || "We couldn't retrieve this organic harvest. It might be out of season or archived."}
        </p>
        <Link to="/products" className="inline-flex items-center gap-1 text-xs font-bold text-organic-leaf hover:underline">
          <ArrowLeft size={14} /> Back to Catalog
        </Link>
      </div>
    );
  }

  const isFav = isInWishlist(product.id);
  const inStock = product.quantity > 0;

  const handleBuyNow = () => {
    if (!customerUser) {
      setShowLoginModal(true);
      return;
    }
    if (inStock) {
      addToCart(product, quantity);
      navigate('/cart');
    }
  };

  const handleAddToCart = () => {
    if (!customerUser) {
      setShowLoginModal(true);
      return;
    }
    if (inStock) {
      addToCart(product, quantity);
    }
  };

  return (
    <div className="space-y-16 pb-10">
      
      {/* Detail Block */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 items-start">
        
        {/* IMAGE SELECTOR WITH HOVER DETAIL */}
        <div className="space-y-4">
          <div className="aspect-square bg-white border border-organic-beige-dark/50 rounded-3xl overflow-hidden relative group shadow-soft">
            <img 
              src={activeImage} 
              alt={product.name} 
              className="w-full h-full object-cover transition-transform duration-500 hover:scale-105"
            />
            {product.discountPrice && (
              <span className="absolute top-4 left-4 bg-red-500 text-white font-bold text-[10px] uppercase tracking-wider px-3 py-1 rounded-full">
                Seasonal Discount
              </span>
            )}
          </div>
          
          {/* Thumbnails */}
          {product.images.length > 1 && (
            <div className="flex gap-3">
              {product.images.map((img, idx) => (
                <button
                  key={idx}
                  onClick={() => setActiveImage(img)}
                  className={`w-20 h-20 rounded-xl overflow-hidden border-2 bg-white ${activeImage === img ? 'border-organic-leaf shadow-soft' : 'border-organic-beige-dark/50'}`}
                >
                  <img src={img} alt="thumb" className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* DETAILS SECTION */}
        <div className="space-y-6">
          <div className="space-y-2">
            <div className="flex flex-wrap gap-1.5 items-center">
              <span className="text-[10px] font-bold text-organic-sage-dark uppercase tracking-widest">{product.category}</span>
              <span>•</span>
              <span className="text-[10px] font-semibold text-organic-forest-light/60">SKU: {product.sku}</span>
            </div>
            
            <h1 className="text-2xl md:text-4xl font-display font-bold text-organic-forest leading-tight">
              {product.name}
            </h1>

            <div className="flex items-center gap-2 text-sm text-amber-500 font-bold">
              <div className="flex">
                {[...Array(5)].map((_, i) => (
                  <Star 
                    key={i} size={14} 
                    className={i < Math.floor(product.rating) ? 'fill-current' : 'text-organic-beige-dark/60'} 
                  />
                ))}
              </div>
              <span>{product.rating}</span>
              <span className="text-xs text-organic-forest-light/50 font-semibold">({product.reviews.length} customer review{product.reviews.length !== 1 ? 's' : ''})</span>
            </div>
          </div>

          <div className="flex items-baseline gap-3 bg-organic-beige-light border border-organic-beige-dark/40 rounded-2xl p-4 max-w-max">
            {product.discountPrice ? (
              <>
                <span className="text-2xl font-extrabold text-organic-leaf">${product.discountPrice.toFixed(2)}</span>
                <span className="text-sm text-organic-forest-light/40 line-through font-semibold">${product.price.toFixed(2)}</span>
              </>
            ) : (
              <span className="text-2xl font-extrabold text-organic-forest-dark">${product.price.toFixed(2)}</span>
            )}
          </div>

          <p className="text-xs md:text-sm text-organic-forest-light/85 font-medium leading-relaxed">
            {product.description}
          </p>

          {/* Organic Badges */}
          <div className="flex flex-wrap gap-2 pt-2">
            {product.certifications.map((cert) => (
              <span key={cert} className="inline-flex items-center gap-1 bg-organic-forest/5 border border-organic-forest/10 rounded-full px-3 py-1 text-[10px] font-bold text-organic-forest">
                <Leaf size={10} className="text-organic-leaf" />
                {cert}
              </span>
            ))}
          </div>

          {/* ADD TO CART ACTION BLOCK */}
          <div className="border-t border-b border-organic-beige-dark/40 py-6 my-6 space-y-4">
            <div className="flex items-center justify-between text-xs">
              <span className="font-bold text-organic-forest-light">Fulfillment Availability:</span>
              {inStock ? (
                <span className={`font-bold uppercase tracking-wider px-2 py-0.5 rounded text-[9px] ${
                  product.quantity <= 15 ? 'bg-amber-50 text-amber-600 border border-amber-200' : 'bg-organic-leaf/10 text-organic-leaf border border-organic-leaf/20'
                }`}>
                  {product.quantity <= 15 ? `Low Stock (${product.quantity} left!)` : 'In Stock & Harvested'}
                </span>
              ) : (
                <span className="bg-red-50 text-red-500 font-bold uppercase tracking-wider px-2 py-0.5 rounded text-[9px] border border-red-200">
                  Sold Out
                </span>
              )}
            </div>

            {inStock && (
              <div className="flex items-center gap-3">
                <div className="flex items-center border border-organic-beige-dark rounded-xl bg-white select-none">
                  <button 
                    onClick={() => setQuantity(Math.max(1, quantity - 1))}
                    className="px-3.5 py-2 font-bold text-organic-forest-light hover:bg-organic-beige-light transition-all rounded-l-xl text-sm"
                  >
                    -
                  </button>
                  <span className="px-4 font-bold text-sm text-organic-forest-dark">{quantity}</span>
                  <button 
                    onClick={() => setQuantity(Math.min(product.quantity, quantity + 1))}
                    className="px-3.5 py-2 font-bold text-organic-forest-light hover:bg-organic-beige-light transition-all rounded-r-xl text-sm"
                  >
                    +
                  </button>
                </div>

                <div className="flex-1 flex gap-2">
                  <button
                    onClick={handleAddToCart}
                    className="flex-1 bg-organic-leaf hover:bg-organic-leaf-dark text-white font-bold text-xs py-3 rounded-xl transition-all shadow flex items-center justify-center gap-1.5"
                  >
                    <ShoppingCart size={14} /> Add to Basket
                  </button>
                  <button
                    onClick={handleBuyNow}
                    className="flex-1 bg-organic-forest hover:bg-organic-forest-light text-white font-bold text-xs py-3 rounded-xl transition-all border border-organic-forest shadow"
                  >
                    Buy Now
                  </button>
                </div>
              </div>
            )}

            <button
              onClick={() => toggleWishlist(product)}
              className={`w-full py-2.5 rounded-xl border text-xs font-bold transition-all flex items-center justify-center gap-1.5 bg-white ${
                isFav 
                  ? 'border-red-200 text-red-500 hover:bg-red-50/20' 
                  : 'border-organic-beige-dark text-organic-forest hover:bg-organic-beige-light'
              }`}
            >
              <Heart size={14} className={isFav ? 'fill-red-500 text-red-500' : ''} />
              <span>{isFav ? 'Saved in Wishlist' : 'Add to Wishlist Favorites'}</span>
            </button>
          </div>

          {/* Delivery & Security Guarantee */}
          <div className="grid grid-cols-3 gap-4 pt-4 text-center">
            <div className="space-y-1 flex flex-col items-center">
              <Truck size={18} className="text-organic-leaf" />
              <span className="text-[10px] font-bold text-organic-forest block">Fresh Shipping</span>
              <p className="text-[9px] text-organic-forest-light/60">Cold chain delivered</p>
            </div>
            <div className="space-y-1 flex flex-col items-center">
              <ShieldCheck size={18} className="text-organic-leaf" />
              <span className="text-[10px] font-bold text-organic-forest block">Purity Guarantee</span>
              <p className="text-[9px] text-organic-forest-light/60">100% Certified</p>
            </div>
            <div className="space-y-1 flex flex-col items-center">
              <RotateCcw size={18} className="text-organic-leaf" />
              <span className="text-[10px] font-bold text-organic-forest block">Easy Returns</span>
              <p className="text-[9px] text-organic-forest-light/60">Freshness assured</p>
            </div>
          </div>

        </div>

      </div>

      {/* ACCORDION/TABS SPECIFICATIONS & BENEFITS */}
      <section className="bg-white border border-organic-beige-dark/40 shadow-soft p-8 rounded-3xl grid grid-cols-1 md:grid-cols-2 gap-10">
        
        {/* Ingredients & Benefits */}
        <div className="space-y-4">
          <h3 className="font-display font-bold text-lg text-organic-forest flex items-center gap-1.5">
            <Sparkles size={16} className="text-organic-leaf" /> Harvest Benefits & Origin
          </h3>
          <ul className="space-y-2.5 text-xs text-organic-forest-light font-medium pl-2">
            {product.benefits.map((b, idx) => (
              <li key={idx} className="flex gap-2 items-start leading-relaxed">
                <span className="text-organic-leaf shrink-0 mt-0.5">✔</span>
                <span>{b}</span>
              </li>
            ))}
          </ul>

          <div className="pt-4 border-t border-organic-beige-dark/30 grid grid-cols-2 gap-4">
            <div>
              <span className="text-[10px] font-bold text-organic-forest-light/50 uppercase block">Product Origin</span>
              <span className="text-xs font-bold text-organic-forest">{product.origin || 'Certified Organic Farms'}</span>
            </div>
            <div>
              <span className="text-[10px] font-bold text-organic-forest-light/50 uppercase block">Ingredients</span>
              <span className="text-xs font-bold text-organic-forest truncate block" title={product.ingredients.join(', ')}>
                {product.ingredients.join(', ')}
              </span>
            </div>
          </div>
        </div>

        {/* Customer Reviews Tab */}
        <div className="space-y-4">
          <h3 className="font-display font-bold text-lg text-organic-forest">
            Customer Reviews ({product.reviews.length})
          </h3>
          
          <div className="space-y-4 divide-y divide-organic-beige-dark/20 max-h-56 overflow-y-auto pr-2">
            {product.reviews.length === 0 ? (
              <div className="py-8 text-center text-xs text-organic-forest-light/50 font-medium">
                No reviews yet. Be the first to share your harvest experience!
              </div>
            ) : (
              product.reviews.map((rev) => (
                <div key={rev.id} className="pt-3 first:pt-0 space-y-1.5">
                  <div className="flex justify-between items-center text-xs">
                    <span className="font-bold text-organic-forest-dark">{rev.customerName}</span>
                    <span className="text-[10px] text-organic-forest-light/40 font-semibold">{rev.date}</span>
                  </div>
                  <div className="flex text-amber-500">
                    {[...Array(5)].map((_, i) => (
                      <Star key={i} size={10} className={i < rev.rating ? 'fill-current' : 'text-organic-beige-dark/60'} />
                    ))}
                  </div>
                  <p className="text-xs text-organic-forest-light leading-relaxed font-medium">
                    {rev.comment}
                  </p>
                </div>
              ))
            )}
          </div>
        </div>

      </section>

      <LoginModal 
        isOpen={showLoginModal} 
        onClose={() => setShowLoginModal(false)}
        actionText="Add to Cart"
      />

    </div>
  );
};
export default ProductDetails;
