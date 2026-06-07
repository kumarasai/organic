import React from 'react';
import { Link } from 'react-router-dom';
import { Heart, ShoppingCart, Trash2, ArrowLeft } from 'lucide-react';
import { useWishlistStore } from '../store/wishlistStore';
import { useCartStore } from '../store/cartStore';

export const Wishlist: React.FC = () => {
  const { items, removeFromWishlist } = useWishlistStore();
  const addToCart = useCartStore((state) => state.addToCart);

  const handleMoveToCart = (product: any) => {
    addToCart(product, 1);
    removeFromWishlist(product.id);
  };

  if (items.length === 0) {
    return (
      <div className="py-20 text-center space-y-6 max-w-md mx-auto">
        <div className="bg-red-50 p-6 rounded-full w-24 h-24 flex items-center justify-center mx-auto shadow-inner">
          <Heart size={42} className="text-red-400" />
        </div>
        <h2 className="font-display font-bold text-2xl text-organic-forest">Your wishlist is empty</h2>
        <p className="text-xs text-organic-forest-light leading-relaxed font-medium">
          Save your favorite fresh fruits, leafy vegetables, organic honey, and matcha tea here as you browse the harvest!
        </p>
        <Link 
          to="/products"
          className="px-8 py-3 bg-organic-leaf hover:bg-organic-leaf-dark text-white text-xs font-bold rounded-full transition-all shadow-md inline-block"
        >
          Browse Fresh Harvest
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-8 pb-10">
      
      <div>
        <h1 className="text-2xl md:text-4xl font-display font-bold text-organic-forest">Saved Wishlist</h1>
        <p className="text-xs md:text-sm text-organic-forest-light/60 font-medium">Keep track of your favorite organic groceries.</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {items.map((product) => {
          const inStock = product.quantity > 0;
          return (
            <div key={product.id} className="bg-white rounded-2xl border border-organic-beige-dark/40 shadow-soft overflow-hidden flex flex-col hover-lift group relative p-4 gap-4 items-center text-center sm:text-left sm:flex-row">
              
              <Link to={`/products/${product.id}`} className="w-24 h-24 bg-organic-beige-light/50 rounded-xl overflow-hidden shrink-0 border border-organic-beige-dark/30 block">
                <img src={product.images[0]} alt={product.name} className="w-full h-full object-cover" />
              </Link>

              <div className="flex-1 min-w-0 space-y-1">
                <span className="text-[9px] font-bold text-organic-sage-dark uppercase tracking-widest">{product.category}</span>
                <Link to={`/products/${product.id}`} className="block">
                  <h3 className="font-bold text-xs text-organic-forest hover:text-organic-leaf transition-colors truncate">{product.name}</h3>
                </Link>
                <span className="text-xs font-extrabold text-organic-forest-dark block">
                  ${(product.discountPrice || product.price).toFixed(2)}
                </span>
                
                <span className={`inline-block text-[9px] font-bold uppercase tracking-wider ${inStock ? 'text-organic-leaf' : 'text-red-500'}`}>
                  {inStock ? 'In Stock' : 'Out of season'}
                </span>
              </div>

              <div className="flex sm:flex-col gap-2 shrink-0 border-t sm:border-t-0 pt-3 sm:pt-0 w-full sm:w-auto justify-center">
                <button
                  onClick={() => inStock && handleMoveToCart(product)}
                  disabled={!inStock}
                  className={`p-2 rounded-xl text-white transition-all shadow flex items-center justify-center gap-1.5 ${
                    inStock ? 'bg-organic-leaf hover:bg-organic-leaf-dark' : 'bg-organic-beige-dark/50 text-organic-forest-light/35 cursor-not-allowed shadow-none'
                  }`}
                  title="Move to basket"
                >
                  <ShoppingCart size={14} />
                  <span className="text-[10px] font-bold sm:hidden">Move to basket</span>
                </button>
                <button
                  onClick={() => removeFromWishlist(product.id)}
                  className="p-2 rounded-xl border border-organic-beige-dark hover:bg-red-50 text-organic-forest-light hover:text-red-500 transition-colors flex items-center justify-center"
                  title="Remove from favorites"
                >
                  <Trash2 size={14} />
                  <span className="text-[10px] font-bold sm:hidden ml-1">Remove</span>
                </button>
              </div>

            </div>
          );
        })}
      </div>

    </div>
  );
};
export default Wishlist;
