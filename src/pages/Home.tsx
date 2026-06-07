import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight, Leaf, ShieldCheck, Heart, ShoppingCart, Award, Sparkles, Star } from 'lucide-react';
import { productService } from '../services/productService';
import { categoryService } from '../services/categoryService';
import { useCartStore } from '../store/cartStore';
import { useWishlistStore } from '../store/wishlistStore';
import { Product, Category } from '../types';

export const Home: React.FC = () => {
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const addToCart = useCartStore((state) => state.addToCart);
  const { toggleWishlist, isInWishlist } = useWishlistStore();

  useEffect(() => {
    const fetchData = async () => {
      setIsLoading(true);
      try {
        const [prods, cats] = await Promise.all([
          productService.getProducts(),
          categoryService.getCategories()
        ]);
        setProducts(prods.slice(0, 4));
        setCategories(cats.slice(0, 4));
      } catch (err) {
        // On error, keep empty arrays — empty state is shown
        setProducts([]);
        setCategories([]);
      } finally {
        setIsLoading(false);
      }
    };
    fetchData();
  }, []);

  const brandValues = [
    { icon: Leaf, title: '100% Organic', desc: 'Certified soil-grown, non-GMO produce directly from local farms.' },
    { icon: ShieldCheck, title: 'No Synthetics', desc: 'Zero artificial preservatives, harmful pesticides, or chemical sprays.' },
    { icon: Award, title: 'Eco-Packaging', desc: 'Shipped in biodegradable, FSC-certified compostable containers.' },
    { icon: Sparkles, title: 'Fresh Harvested', desc: 'Harvested at dawn and shipped under temperature-controlled logistics.' }
  ];

  return (
    <div className="space-y-20 pb-10">
      
      {/* HERO SECTION */}
      <section className="relative rounded-3xl overflow-hidden shadow-premium bg-organic-forest text-white">
        {/* Decorative Background */}
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(129,199,132,0.15),transparent_60%)]"></div>
        <div className="absolute -bottom-24 -left-24 w-96 h-96 rounded-full bg-organic-leaf/10 blur-3xl"></div>
        
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center px-6 py-16 md:px-12 md:py-24 relative z-10">
          <motion.div 
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="space-y-6 text-center lg:text-left"
          >
            <span className="inline-flex items-center gap-1.5 px-4 py-1.5 bg-white/10 rounded-full text-xs font-bold text-organic-sage-light tracking-wide uppercase">
              🌱 Direct Farm-to-Table Grocery
            </span>
            <h1 className="text-4xl md:text-6xl font-display font-bold leading-tight">
              Pure Organic Food <br />
              For Healthy Life.
            </h1>
            <p className="text-sm md:text-base text-organic-beige/80 max-w-lg mx-auto lg:mx-0 leading-relaxed font-medium">
              Sustainably cultivated, chemical-free, nutrient-dense organic foods harvested by local partners. Experience premium flavor straight from mother earth.
            </p>
            <div className="flex flex-wrap items-center justify-center lg:justify-start gap-4">
              <Link 
                to="/products" 
                className="px-8 py-3.5 bg-organic-leaf hover:bg-organic-leaf-light text-white font-bold rounded-full transition-all shadow-lg hover:-translate-y-0.5 flex items-center gap-2 group"
              >
                <span>Shop Fresh Catalog</span>
                <ArrowRight size={16} className="group-hover:translate-x-1 transition-transform" />
              </Link>
              <Link 
                to="/about" 
                className="px-6 py-3.5 bg-white/10 hover:bg-white/15 text-white font-bold rounded-full transition-all border border-white/10"
              >
                Our Farm Philosophy
              </Link>
            </div>
          </motion.div>

          <motion.div 
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.8 }}
            className="relative flex justify-center"
          >
            <img 
              src="https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&q=80&w=800" 
              alt="Organic Basket" 
              className="w-full max-w-[450px] rounded-2xl shadow-premium border-4 border-white/5 object-cover transform hover:rotate-1 transition-transform duration-500"
            />
          </motion.div>
        </div>
      </section>

      {/* CORE BRAND VALUES */}
      <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
        {brandValues.map((val, idx) => {
          const Icon = val.icon;
          return (
            <div key={idx} className="bg-white p-6 rounded-2xl border border-organic-beige-dark/40 shadow-soft hover-lift">
              <div className="bg-organic-leaf/10 p-3 rounded-xl max-w-max mb-4">
                <Icon className="text-organic-leaf" size={24} />
              </div>
              <h3 className="text-base font-bold text-organic-forest mb-1.5">{val.title}</h3>
              <p className="text-xs text-organic-forest-light/70 leading-relaxed font-medium">{val.desc}</p>
            </div>
          );
        })}
      </section>

      {/* DYNAMIC CATEGORY FOCUS */}
      <section className="space-y-8">
        <div className="flex justify-between items-end">
          <div className="space-y-1">
            <span className="text-xs font-bold text-organic-leaf uppercase tracking-wider block">Harvest Categories</span>
            <h2 className="text-2xl md:text-3xl font-display font-bold text-organic-forest">Shop by Natural Selection</h2>
          </div>
          <Link to="/categories" className="text-xs font-bold text-organic-leaf hover:underline flex items-center gap-1">
            Browse All <ArrowRight size={14} />
          </Link>
        </div>

        {isLoading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="rounded-2xl overflow-hidden aspect-[4/3] bg-organic-beige skeleton-shimmer animate-pulse" />
            ))}
          </div>
        ) : categories.length === 0 ? (
          <div className="py-12 bg-white border border-organic-beige-dark/40 shadow-soft rounded-2xl text-center">
            <p className="text-xs text-organic-forest-light/50 font-medium">No categories available at the moment.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {categories.map((cat) => (
              <Link 
                key={cat.id} 
                to={`/products?category=${encodeURIComponent(cat.name)}`}
                className="group relative rounded-2xl overflow-hidden shadow-soft aspect-[4/3] flex items-end p-6 border border-organic-beige-dark/30 hover-lift"
              >
                {/* Overlay background */}
                <div className="absolute inset-0 bg-gradient-to-t from-organic-forest/90 via-organic-forest/30 to-transparent z-10"></div>
                <img 
                  src={cat.image} 
                  alt={cat.name} 
                  className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" 
                />
                <div className="relative z-20 text-white space-y-1">
                  <h3 className="font-display font-bold text-lg">{cat.name}</h3>
                  <p className="text-[10px] text-organic-sage-light font-semibold opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                    Explore Fresh Produce →
                  </p>
                </div>
              </Link>
            ))}
          </div>
        )}
      </section>

      {/* FEATURED PRODUCTS CARDS */}
      <section className="space-y-8">
        <div className="flex justify-between items-end">
          <div className="space-y-1">
            <span className="text-xs font-bold text-organic-leaf uppercase tracking-wider block">Weekly Picks</span>
            <h2 className="text-2xl md:text-3xl font-display font-bold text-organic-forest">Fresh & In-Season Harvest</h2>
          </div>
          <Link to="/products" className="text-xs font-bold text-organic-leaf hover:underline flex items-center gap-1">
            See Catalog <ArrowRight size={14} />
          </Link>
        </div>

        {isLoading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="bg-white rounded-2xl border border-organic-beige-dark/40 shadow-soft overflow-hidden animate-pulse">
                <div className="aspect-square bg-organic-beige skeleton-shimmer" />
                <div className="p-5 space-y-3">
                  <div className="h-3 w-1/3 bg-organic-beige rounded skeleton-shimmer" />
                  <div className="h-4 w-2/3 bg-organic-beige rounded skeleton-shimmer" />
                  <div className="h-3 w-full bg-organic-beige rounded skeleton-shimmer" />
                </div>
              </div>
            ))}
          </div>
        ) : products.length === 0 ? (
          <div className="py-12 bg-white border border-organic-beige-dark/40 shadow-soft rounded-2xl text-center">
            <p className="text-xs text-organic-forest-light/50 font-medium">No products available at the moment.</p>
            <Link to="/products" className="mt-3 inline-block text-xs font-bold text-organic-leaf hover:underline">View full catalog →</Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {products.map((product) => {
              const isFav = isInWishlist(product.id);
              const inStock = product.quantity > 0;
              
              return (
                <div key={product.id} className="bg-white rounded-2xl border border-organic-beige-dark/40 shadow-soft overflow-hidden flex flex-col hover-lift group relative">
                  
                  {/* Badge tags */}
                  <div className="absolute top-3.5 left-3.5 z-20 flex flex-col gap-1.5">
                    {product.discountPrice && (
                      <span className="bg-red-500 text-white font-bold text-[9px] uppercase tracking-wider px-2 py-0.5 rounded-full">
                        Sale
                      </span>
                    )}
                    {product.certifications.slice(0, 1).map((cert, idx) => (
                      <span key={idx} className="bg-organic-forest/90 text-white font-bold text-[9px] uppercase tracking-wider px-2 py-0.5 rounded-full border border-white/10">
                        {cert}
                      </span>
                    ))}
                  </div>

                  {/* Wishlist button */}
                  <button
                    onClick={() => toggleWishlist(product)}
                    className="absolute top-3.5 right-3.5 z-20 p-1.5 rounded-full bg-white/80 backdrop-blur-xs border border-organic-beige-dark text-organic-forest hover:text-red-500 hover:bg-white shadow-soft transition-colors"
                    title="Add to wishlist"
                  >
                    <Heart size={14} className={isFav ? 'fill-red-500 text-red-500' : ''} />
                  </button>

                  {/* Product Image Link */}
                  <Link to={`/products/${product.id}`} className="aspect-square bg-organic-beige-light/50 relative overflow-hidden block">
                    <img 
                      src={product.images[0]} 
                      alt={product.name} 
                      className="w-full h-full object-cover group-hover:scale-102 transition-transform duration-500" 
                    />
                    {!inStock && (
                      <div className="absolute inset-0 bg-white/80 backdrop-blur-xs flex items-center justify-center">
                        <span className="bg-organic-forest text-white font-bold text-xs px-3 py-1 rounded-full uppercase tracking-wider">
                          Out of Stock
                        </span>
                      </div>
                    )}
                  </Link>

                  {/* Card Details */}
                  <div className="p-5 flex-1 flex flex-col justify-between">
                    <div className="space-y-1.5">
                      <span className="text-[10px] font-bold text-organic-sage-dark uppercase tracking-wider">
                        {product.category}
                      </span>
                      <Link to={`/products/${product.id}`} className="block">
                        <h3 className="font-bold text-sm text-organic-forest hover:text-organic-leaf transition-colors line-clamp-1">
                          {product.name}
                        </h3>
                      </Link>
                      <p className="text-[11px] text-organic-forest-light/60 line-clamp-2 leading-relaxed font-medium">
                        {product.description}
                      </p>
                    </div>

                    <div className="flex items-center justify-between pt-4 mt-4 border-t border-organic-beige-dark/20">
                      <div className="flex flex-col">
                        {product.discountPrice ? (
                          <>
                            <span className="text-xs text-organic-forest-light/40 line-through font-semibold">${product.price.toFixed(2)}</span>
                            <span className="text-base font-extrabold text-organic-leaf">${product.discountPrice.toFixed(2)}</span>
                          </>
                        ) : (
                          <span className="text-base font-extrabold text-organic-forest-dark">${product.price.toFixed(2)}</span>
                        )}
                      </div>
                      
                      <button
                        onClick={() => inStock && addToCart(product, 1)}
                        disabled={!inStock}
                        className={`p-2 rounded-xl text-white transition-all shadow-md ${
                          inStock 
                            ? 'bg-organic-leaf hover:bg-organic-leaf-dark' 
                            : 'bg-organic-beige-dark/50 text-organic-forest-light/30 cursor-not-allowed shadow-none'
                        }`}
                        title="Add to cart"
                      >
                        <ShoppingCart size={16} />
                      </button>
                    </div>
                  </div>

                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* PROMOTIONAL VALUE BLOCK */}
      <section className="rounded-3xl overflow-hidden shadow-premium organic-gradient-banner h-64 md:h-80 flex items-center">
        <div className="px-6 py-8 md:px-16 md:py-12 bg-organic-forest/40 backdrop-blur-xs w-full h-full flex flex-col justify-center space-y-4 text-white">
          <span className="text-organic-sage font-bold text-xs uppercase tracking-widest">Seasonal Promo Offer</span>
          <h2 className="text-2xl md:text-4xl font-display font-bold max-w-md leading-tight">
            Get 20% Off Fresh Orchard Strawberries
          </h2>
          <p className="text-xs md:text-sm text-organic-beige/80 max-w-sm font-medium">
            Sweetest natural crop picked this morning. Use coupon code <strong className="text-white bg-white/20 px-2 py-0.5 rounded">FRESH20</strong> during secure checkout.
          </p>
          <Link 
            to="/products"
            className="px-5 py-2 bg-organic-leaf hover:bg-organic-leaf-light rounded-full text-xs font-bold text-white max-w-max transition-all shadow"
          >
            Shop Strawberries Now
          </Link>
        </div>
      </section>

      {/* CUSTOMER TESTIMONIALS */}
      <section className="space-y-8 bg-white border border-organic-beige-dark/40 shadow-soft p-8 md:p-12 rounded-3xl">
        <div className="text-center space-y-2">
          <span className="text-xs font-bold text-organic-leaf uppercase tracking-wider block">Harvest Reviews</span>
          <h2 className="text-2xl md:text-3xl font-display font-bold text-organic-forest">Trusted by Organic Lovers</h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 pt-4">
          <div className="space-y-4 p-6 bg-organic-beige-light/40 border border-organic-beige-dark/20 rounded-2xl">
            <div className="flex text-amber-500">
              {[...Array(5)].map((_, i) => <Star key={i} size={14} className="fill-current" />)}
            </div>
            <p className="text-xs text-organic-forest-light leading-relaxed font-medium italic">
              "The Hass Avocados arrived green and ripened perfectly within two days. Unbelievably creamy, unlike store-bought ones. Highly recommended!"
            </p>
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-full bg-organic-leaf/10 flex items-center justify-center font-bold text-xs text-organic-leaf">EW</div>
              <div>
                <h4 className="text-xs font-bold text-organic-forest-dark">Emma Watson</h4>
                <span className="text-[10px] text-organic-sage-dark font-semibold">Verified Buyer</span>
              </div>
            </div>
          </div>

          <div className="space-y-4 p-6 bg-organic-beige-light/40 border border-organic-beige-dark/20 rounded-2xl">
            <div className="flex text-amber-500">
              {[...Array(5)].map((_, i) => <Star key={i} size={14} className="fill-current" />)}
            </div>
            <p className="text-xs text-organic-forest-light leading-relaxed font-medium italic">
              "Their unpasteurized raw forest honey is medicinal. The texture, floral depth, and crystallization shows absolute purity. Truly premium."
            </p>
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-full bg-organic-leaf/10 flex items-center justify-center font-bold text-xs text-organic-leaf">SL</div>
              <div>
                <h4 className="text-xs font-bold text-organic-forest-dark">Sophia Loren</h4>
                <span className="text-[10px] text-organic-sage-dark font-semibold">Verified Foodie</span>
              </div>
            </div>
          </div>

          <div className="space-y-4 p-6 bg-organic-beige-light/40 border border-organic-beige-dark/20 rounded-2xl">
            <div className="flex text-amber-500">
              {[...Array(5)].map((_, i) => <Star key={i} size={14} className="fill-current" />)}
            </div>
            <p className="text-xs text-organic-forest-light leading-relaxed font-medium italic">
              "Prompt delivery, beautiful zero-plastic cartons, and exceptionally clean greens. Their organic spinach is a staple in my daily detox shakes."
            </p>
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-full bg-organic-leaf/10 flex items-center justify-center font-bold text-xs text-organic-leaf">MA</div>
              <div>
                <h4 className="text-xs font-bold text-organic-forest-dark">Marcus Aurelius</h4>
                <span className="text-[10px] text-organic-sage-dark font-semibold">Verified Scholar</span>
              </div>
            </div>
          </div>
        </div>
      </section>

    </div>
  );
};
export default Home;
