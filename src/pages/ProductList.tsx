import React, { useState, useMemo, useEffect } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { LayoutGrid, List, Search, Heart, ShoppingCart, SlidersHorizontal, CheckSquare, Square, X, Star } from 'lucide-react';
import { productService } from '../services/productService';
import { categoryService } from '../services/categoryService';
import { useCartStore } from '../store/cartStore';
import { useWishlistStore } from '../store/wishlistStore';
import { Product, Category } from '../types';

export const ProductList: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialCategory = searchParams.get('category') || '';
  const initialSearch = searchParams.get('search') || '';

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
        setProducts(prods);
        setCategories(cats);
      } catch (err) {
        setProducts([]);
        setCategories([]);
      } finally {
        setIsLoading(false);
      }
    };
    fetchData();
  }, []);

  // Filter States
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [searchVal, setSearchVal] = useState(initialSearch);
  const [selectedCategory, setSelectedCategory] = useState(initialCategory);
  const [selectedCerts, setSelectedCerts] = useState<string[]>([]);
  const [maxPrice, setMaxPrice] = useState<number>(40);
  const [minRating, setMinRating] = useState<number>(0);
  const [sortBy, setSortBy] = useState<string>('popular');
  const [showMobileFilters, setShowMobileFilters] = useState(false);

  // Synchronize URL search params
  useEffect(() => {
    setSearchVal(searchParams.get('search') || '');
  }, [searchParams]);

  // Dynamically calculate max price from loaded products
  useEffect(() => {
    if (products.length > 0) {
      const maxPriceInData = Math.ceil(Math.max(...products.map(p => p.discountPrice || p.price)));
      setMaxPrice(Math.max(maxPriceInData, 40));
    }
  }, [products]);

  const uniqueBrands = useMemo(() => {
    return Array.from(new Set(products.map(p => p.brand)));
  }, [products]);

  const allCertifications = ['USDA Organic', 'Non-GMO Verified', 'Fair Trade Certified', '100% Raw', 'Vegan Approved', 'Gluten-Free Certified'];

  const toggleCert = (cert: string) => {
    if (selectedCerts.includes(cert)) {
      setSelectedCerts(selectedCerts.filter(c => c !== cert));
    } else {
      setSelectedCerts([...selectedCerts, cert]);
    }
  };

  const filteredProducts = useMemo(() => {
    return products.filter(p => {
      // 1. Search Query
      if (searchVal.trim() && !p.name.toLowerCase().includes(searchVal.toLowerCase()) && !p.description.toLowerCase().includes(searchVal.toLowerCase())) {
        return false;
      }
      // 2. Category
      if (selectedCategory && p.category !== selectedCategory) {
        return false;
      }
      // 3. Price
      const activePrice = p.discountPrice || p.price;
      if (activePrice > maxPrice) {
        return false;
      }
      // 4. Rating
      if (p.rating < minRating) {
        return false;
      }
      // 5. Certifications
      if (selectedCerts.length > 0 && !selectedCerts.every(cert => p.certifications.includes(cert))) {
        return false;
      }
      return true;
    }).sort((a, b) => {
      // Sorting
      const priceA = a.discountPrice || a.price;
      const priceB = b.discountPrice || b.price;

      if (sortBy === 'price-low') return priceA - priceB;
      if (sortBy === 'price-high') return priceB - priceA;
      if (sortBy === 'rating') return b.rating - a.rating;
      if (sortBy === 'newest') return b.id.localeCompare(a.id); // Simple mock
      return b.rating - a.rating; // default: popular / rated
    });
  }, [products, searchVal, selectedCategory, maxPrice, minRating, selectedCerts, sortBy]);

  const clearFilters = () => {
    setSearchVal('');
    setSelectedCategory('');
    setSelectedCerts([]);
    setMaxPrice(40);
    setMinRating(0);
    setSortBy('popular');
    setSearchParams({});
  };

  return (
    <div className="space-y-8">
      
      {/* Page Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl md:text-4xl font-display font-bold text-organic-forest">Organic Harvest Catalog</h1>
          <p className="text-xs md:text-sm text-organic-forest-light/60 font-medium">Explore premium chemical-free organic groceries directly from verified local growers.</p>
        </div>
        
        {/* Reset button */}
        {(selectedCategory || searchVal || selectedCerts.length > 0 || maxPrice < 40 || minRating > 0) && (
          <button 
            onClick={clearFilters}
            className="text-xs font-bold text-red-500 hover:text-red-600 flex items-center gap-1 self-start md:self-auto border border-red-200 bg-red-50/50 px-3.5 py-2 rounded-full transition-colors"
          >
            <X size={14} /> Clear Active Filters
          </button>
        )}
      </div>

      {/* SEARCH & CONTROLS TOOLBAR */}
      <div className="bg-white border border-organic-beige-dark/40 shadow-soft p-4 rounded-2xl flex flex-col md:flex-row gap-4 items-center justify-between">
        
        {/* Search */}
        <div className="relative w-full md:max-w-md">
          <input
            type="text"
            placeholder="Search within catalog..."
            value={searchVal}
            onChange={(e) => setSearchVal(e.target.value)}
            className="w-full bg-organic-beige-light/50 border border-organic-beige-dark/60 rounded-xl px-4 py-2.5 pl-10 text-xs focus:outline-none focus:border-organic-leaf focus:bg-white transition-all shadow-inner font-medium"
          />
          <Search className="absolute left-3.5 top-3.5 text-organic-forest-light/30" size={14} />
        </div>

        {/* View Mode & Sorters */}
        <div className="flex flex-wrap items-center justify-between md:justify-end gap-3.5 w-full md:w-auto">
          
          <button 
            onClick={() => setShowMobileFilters(true)}
            className="lg:hidden flex items-center gap-1.5 border border-organic-beige-dark/80 px-4 py-2.5 rounded-xl text-xs font-bold text-organic-forest hover:bg-organic-beige-light transition-all"
          >
            <SlidersHorizontal size={14} /> Filters
          </button>

          <div className="flex items-center gap-2 select-none border-r border-organic-beige-dark/50 pr-4 hidden sm:flex">
            <button 
              onClick={() => setViewMode('grid')}
              className={`p-2 rounded-lg transition-colors ${viewMode === 'grid' ? 'bg-organic-leaf text-white' : 'hover:bg-organic-beige-light text-organic-forest-light'}`}
              title="Grid View"
            >
              <LayoutGrid size={16} />
            </button>
            <button 
              onClick={() => setViewMode('list')}
              className={`p-2 rounded-lg transition-colors ${viewMode === 'list' ? 'bg-organic-leaf text-white' : 'hover:bg-organic-beige-light text-organic-forest-light'}`}
              title="List View"
            >
              <List size={16} />
            </button>
          </div>

          <div className="flex items-center gap-1.5 w-full sm:w-auto">
            <span className="text-[10px] uppercase tracking-wider font-bold text-organic-forest-light/60 whitespace-nowrap">Sort By</span>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="bg-white border border-organic-beige-dark rounded-xl px-3 py-2 text-xs font-semibold text-organic-forest-dark focus:outline-none focus:border-organic-leaf"
            >
              <option value="popular">Best Selling / Popular</option>
              <option value="price-low">Price: Low to High</option>
              <option value="price-high">Price: High to Low</option>
              <option value="rating">Highest Rated</option>
              <option value="newest">Newest Arrivals</option>
            </select>
          </div>

        </div>

      </div>

      {/* CATALOG CORE GRID LAYOUT */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8 items-start">
        
        {/* DESKTOP SIDEBAR FILTERS */}
        <aside className="hidden lg:block bg-white border border-organic-beige-dark/40 shadow-soft p-6 rounded-2xl space-y-8 sticky top-28">
          
          {/* Category Filter */}
          <div className="space-y-3">
            <h4 className="text-xs font-bold text-organic-forest-dark uppercase tracking-widest border-b border-organic-beige-dark/40 pb-2">Harvest Categories</h4>
            <div className="space-y-1.5 flex flex-col">
              <button 
                onClick={() => setSelectedCategory('')}
                className={`text-xs font-bold text-left px-3 py-2 rounded-xl transition-all ${!selectedCategory ? 'bg-organic-leaf/10 text-organic-leaf' : 'text-organic-forest-light hover:bg-organic-beige-light'}`}
              >
                All Produce
              </button>
              {categories.map((cat) => (
                <button 
                  key={cat.id}
                  onClick={() => setSelectedCategory(cat.name)}
                  className={`text-xs font-bold text-left px-3 py-2 rounded-xl transition-all ${selectedCategory === cat.name ? 'bg-organic-leaf/10 text-organic-leaf' : 'text-organic-forest-light hover:bg-organic-beige-light'}`}
                >
                  {cat.name}
                </button>
              ))}
            </div>
          </div>

          {/* Price Range Filter */}
          <div className="space-y-3">
            <h4 className="text-xs font-bold text-organic-forest-dark uppercase tracking-widest border-b border-organic-beige-dark/40 pb-2">Price Ceiling</h4>
            <div className="space-y-2">
              <input 
                type="range" 
                min="3" 
                max="40" 
                step="1"
                value={maxPrice}
                onChange={(e) => setMaxPrice(Number(e.target.value))}
                className="w-full accent-organic-leaf"
              />
              <div className="flex justify-between text-xs font-bold text-organic-forest">
                <span>$3.00</span>
                <span className="bg-organic-leaf/10 text-organic-leaf px-2 py-0.5 rounded">Up to ${maxPrice.toFixed(2)}</span>
              </div>
            </div>
          </div>

          {/* Minimum Rating Filter */}
          <div className="space-y-3">
            <h4 className="text-xs font-bold text-organic-forest-dark uppercase tracking-widest border-b border-organic-beige-dark/40 pb-2">Ratings Filter</h4>
            <div className="space-y-1.5 flex flex-col">
              {[0, 4.5, 4.7, 4.8].map((rate) => (
                <button 
                  key={rate}
                  onClick={() => setMinRating(rate)}
                  className={`text-xs font-semibold text-left px-3 py-2 rounded-xl transition-all flex items-center gap-1.5 ${minRating === rate ? 'bg-organic-leaf/10 text-organic-leaf font-bold' : 'text-organic-forest-light hover:bg-organic-beige-light'}`}
                >
                  {rate === 0 ? 'All Ratings' : (
                    <>
                      <div className="flex text-amber-500"><Star size={12} className="fill-current" /></div>
                      <span>{rate} + Stars</span>
                    </>
                  )}
                </button>
              ))}
            </div>
          </div>

          {/* Organic Certifications Filter */}
          <div className="space-y-3">
            <h4 className="text-xs font-bold text-organic-forest-dark uppercase tracking-widest border-b border-organic-beige-dark/40 pb-2">Organic Standards</h4>
            <div className="space-y-2">
              {allCertifications.map((cert) => {
                const checked = selectedCerts.includes(cert);
                return (
                  <button 
                    key={cert}
                    onClick={() => toggleCert(cert)}
                    className="flex items-center gap-2 text-xs font-semibold text-organic-forest-light hover:text-organic-leaf w-full text-left"
                  >
                    {checked ? (
                      <CheckSquare size={16} className="text-organic-leaf" />
                    ) : (
                      <Square size={16} className="text-organic-forest-light/30" />
                    )}
                    <span>{cert}</span>
                  </button>
                );
              })}
            </div>
          </div>

        </aside>

        {/* PRODUCTS LIST GRID */}
        <div className="lg:col-span-3">
          {isLoading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {[...Array(6)].map((_, i) => (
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
          ) : filteredProducts.length === 0 ? (
            <div className="bg-white border border-organic-beige-dark/40 shadow-soft rounded-2xl py-20 px-8 text-center flex flex-col items-center justify-center">
              <SlidersHorizontal size={48} className="text-organic-beige-dark/50 mb-4" />
              <h3 className="font-display font-bold text-xl text-organic-forest mb-1.5">
                {products.length === 0 ? 'No products available' : 'No products match your filters'}
              </h3>
              <p className="text-xs text-organic-forest-light/60 max-w-sm mb-6 leading-relaxed">
                {products.length === 0
                  ? 'No products have been added to the store yet. Check back soon!'
                  : 'Try clearing some certifications, expanding your price range, or searching for alternative crop terms.'}
              </p>
              {products.length > 0 && (
                <button 
                  onClick={clearFilters}
                  className="px-6 py-2.5 bg-organic-leaf hover:bg-organic-leaf-dark text-white text-xs font-bold rounded-full transition-all shadow"
                >
                  Reset Search Filters
                </button>
              )}
            </div>
          ) : (
            <div className={viewMode === 'grid' 
              ? 'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6' 
              : 'space-y-4'
            }>
              {filteredProducts.map((product) => {
                const isFav = isInWishlist(product.id);
                const inStock = product.quantity > 0;
                
                if (viewMode === 'grid') {
                  return (
                    <div key={product.id} className="bg-white rounded-2xl border border-organic-beige-dark/40 shadow-soft overflow-hidden flex flex-col hover-lift group relative">
                      
                      <div className="absolute top-3.5 left-3.5 z-20 flex flex-col gap-1">
                        {product.discountPrice && (
                          <span className="bg-red-500 text-white font-bold text-[9px] uppercase tracking-wider px-2 py-0.5 rounded-full">Sale</span>
                        )}
                        {product.certifications.slice(0, 1).map((cert, idx) => (
                          <span key={idx} className="bg-organic-forest/90 text-white font-bold text-[9px] uppercase tracking-wider px-2 py-0.5 rounded-full border border-white/10">{cert}</span>
                        ))}
                      </div>

                      <button
                        onClick={() => toggleWishlist(product)}
                        className="absolute top-3.5 right-3.5 z-20 p-1.5 rounded-full bg-white/80 border border-organic-beige-dark text-organic-forest hover:text-red-500 shadow-soft transition-colors"
                      >
                        <Heart size={14} className={isFav ? 'fill-red-500 text-red-500' : ''} />
                      </button>

                      <Link to={`/products/${product.id}`} className="aspect-square bg-organic-beige-light/50 relative overflow-hidden block">
                        <img src={product.images[0]} alt={product.name} className="w-full h-full object-cover group-hover:scale-102 transition-transform duration-500" />
                        {!inStock && (
                          <div className="absolute inset-0 bg-white/80 backdrop-blur-xs flex items-center justify-center">
                            <span className="bg-organic-forest text-white font-bold text-xs px-3 py-1 rounded-full uppercase tracking-wider">Out of Stock</span>
                          </div>
                        )}
                      </Link>

                      <div className="p-5 flex-1 flex flex-col justify-between">
                        <div className="space-y-1">
                          <span className="text-[10px] font-bold text-organic-sage-dark uppercase tracking-wider">{product.category}</span>
                          <Link to={`/products/${product.id}`} className="block">
                            <h3 className="font-bold text-sm text-organic-forest hover:text-organic-leaf transition-colors line-clamp-1">{product.name}</h3>
                          </Link>
                          <p className="text-[11px] text-organic-forest-light/60 line-clamp-2 leading-relaxed font-medium">{product.description}</p>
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
                            className={`p-2 rounded-xl text-white transition-all shadow ${inStock ? 'bg-organic-leaf hover:bg-organic-leaf-dark' : 'bg-organic-beige-dark/50 text-organic-forest-light/35 cursor-not-allowed shadow-none'}`}
                          >
                            <ShoppingCart size={16} />
                          </button>
                        </div>
                      </div>

                    </div>
                  );
                } else {
                  // LIST VIEW
                  return (
                    <div key={product.id} className="bg-white rounded-2xl border border-organic-beige-dark/40 shadow-soft overflow-hidden flex flex-col sm:flex-row hover-lift group relative p-4 gap-6 items-center">
                      
                      <button
                        onClick={() => toggleWishlist(product)}
                        className="absolute top-4 right-4 z-20 p-1.5 rounded-full bg-white border border-organic-beige-dark text-organic-forest hover:text-red-500 shadow-soft"
                      >
                        <Heart size={14} className={isFav ? 'fill-red-500 text-red-500' : ''} />
                      </button>

                      <Link to={`/products/${product.id}`} className="w-full sm:w-40 h-40 bg-organic-beige-light/50 relative overflow-hidden rounded-xl shrink-0 block">
                        <img src={product.images[0]} alt={product.name} className="w-full h-full object-cover group-hover:scale-102 transition-transform duration-500" />
                        {!inStock && (
                          <div className="absolute inset-0 bg-white/80 backdrop-blur-xs flex items-center justify-center">
                            <span className="bg-organic-forest text-white font-bold text-xs px-2 py-0.5 rounded-full uppercase tracking-wider">Out of Stock</span>
                          </div>
                        )}
                      </Link>

                      <div className="flex-1 min-w-0 space-y-2">
                        <div className="flex flex-wrap gap-1.5 items-center">
                          <span className="text-[10px] font-bold text-organic-sage-dark uppercase tracking-wider pr-2 border-r border-organic-beige-dark/50">{product.category}</span>
                          {product.certifications.map((cert, idx) => (
                            <span key={idx} className="bg-organic-forest-dark/5 text-organic-forest font-bold text-[8px] uppercase tracking-wider px-2 py-0.5 rounded-full">{cert}</span>
                          ))}
                        </div>
                        
                        <Link to={`/products/${product.id}`} className="block">
                          <h3 className="font-bold text-base text-organic-forest hover:text-organic-leaf transition-colors">{product.name}</h3>
                        </Link>
                        
                        <p className="text-xs text-organic-forest-light/75 leading-relaxed font-medium line-clamp-2">
                          {product.description}
                        </p>

                        <div className="flex items-center gap-1.5 text-xs text-amber-500 font-bold">
                          <Star size={12} className="fill-current" />
                          <span>{product.rating}</span>
                          <span className="text-[10px] text-organic-forest-light/40 font-semibold">({product.reviews.length} customer reviews)</span>
                        </div>
                      </div>

                      <div className="sm:border-l border-organic-beige-dark/30 sm:pl-6 sm:w-40 shrink-0 text-center sm:text-right flex sm:flex-col justify-between items-center sm:items-end w-full sm:h-32">
                        <div className="flex flex-col">
                          {product.discountPrice ? (
                            <>
                              <span className="text-xs text-organic-forest-light/40 line-through font-semibold">${product.price.toFixed(2)}</span>
                              <span className="text-xl font-extrabold text-organic-leaf">${product.discountPrice.toFixed(2)}</span>
                            </>
                          ) : (
                            <span className="text-xl font-extrabold text-organic-forest-dark">${product.price.toFixed(2)}</span>
                          )}
                        </div>
                        
                        <button
                          onClick={() => inStock && addToCart(product, 1)}
                          disabled={!inStock}
                          className={`px-4 py-2.5 rounded-xl font-bold text-xs text-white transition-all shadow flex items-center gap-1.5 ${inStock ? 'bg-organic-leaf hover:bg-organic-leaf-dark' : 'bg-organic-beige-dark/50 text-organic-forest-light/35 cursor-not-allowed shadow-none'}`}
                        >
                          <ShoppingCart size={14} />
                          <span>Add to Cart</span>
                        </button>
                      </div>

                    </div>
                  );
                }
              })}
            </div>
          )}
        </div>

      </div>

      {/* MOBILE FILTER MODAL DRAWER */}
      {showMobileFilters && (
        <div className="fixed inset-0 z-50 overflow-hidden lg:hidden">
          <div onClick={() => setShowMobileFilters(false)} className="absolute inset-0 bg-organic-forest-dark/40 backdrop-blur-xs"></div>
          <div className="pointer-events-none fixed inset-y-0 left-0 flex max-w-full pr-10">
            <div className="pointer-events-auto w-screen max-w-xs transform transition-all duration-300">
              <div className="flex h-full flex-col bg-white shadow-premium border-r border-organic-beige-dark/30 overflow-y-auto p-6 space-y-6">
                
                <div className="flex items-center justify-between border-b border-organic-beige-dark/30 pb-4">
                  <h3 className="font-display font-bold text-lg text-organic-forest">Filter Catalog</h3>
                  <button 
                    onClick={() => setShowMobileFilters(false)}
                    className="p-1 rounded-lg hover:bg-organic-beige-light text-organic-forest-light"
                  >
                    <X size={20} />
                  </button>
                </div>

                {/* Categories */}
                <div className="space-y-3">
                  <h4 className="text-xs font-bold text-organic-forest-dark uppercase tracking-widest">Harvest Categories</h4>
                  <div className="flex flex-col gap-1">
                    <button 
                      onClick={() => { setSelectedCategory(''); setShowMobileFilters(false); }}
                      className={`text-xs font-bold text-left px-3 py-2 rounded-xl ${!selectedCategory ? 'bg-organic-leaf/10 text-organic-leaf' : 'text-organic-forest-light'}`}
                    >
                      All Produce
                    </button>
                    {categories.map((cat) => (
                      <button 
                        key={cat.id}
                        onClick={() => { setSelectedCategory(cat.name); setShowMobileFilters(false); }}
                        className={`text-xs font-bold text-left px-3 py-2 rounded-xl ${selectedCategory === cat.name ? 'bg-organic-leaf/10 text-organic-leaf' : 'text-organic-forest-light'}`}
                      >
                        {cat.name}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Price ceiling */}
                <div className="space-y-3">
                  <h4 className="text-xs font-bold text-organic-forest-dark uppercase tracking-widest">Price Ceiling</h4>
                  <input 
                    type="range" min="3" max="40" step="1"
                    value={maxPrice}
                    onChange={(e) => setMaxPrice(Number(e.target.value))}
                    className="w-full accent-organic-leaf"
                  />
                  <div className="flex justify-between text-xs font-bold text-organic-forest">
                    <span>$3.00</span>
                    <span className="text-organic-leaf font-extrabold">Up to ${maxPrice.toFixed(2)}</span>
                  </div>
                </div>

                {/* Certifications */}
                <div className="space-y-3">
                  <h4 className="text-xs font-bold text-organic-forest-dark uppercase tracking-widest">Organic Standards</h4>
                  <div className="space-y-2">
                    {allCertifications.map((cert) => {
                      const checked = selectedCerts.includes(cert);
                      return (
                        <button 
                          key={cert}
                          onClick={() => toggleCert(cert)}
                          className="flex items-center gap-2 text-xs font-semibold text-organic-forest-light hover:text-organic-leaf w-full text-left"
                        >
                          {checked ? <CheckSquare size={16} className="text-organic-leaf" /> : <Square size={16} className="text-organic-forest-light/30" />}
                          <span>{cert}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

              </div>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};
export default ProductList;
