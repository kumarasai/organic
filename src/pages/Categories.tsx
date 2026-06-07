import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Leaf } from 'lucide-react';
import { categoryService } from '../services/categoryService';
import { Category } from '../types';

export const Categories: React.FC = () => {
  const [categories, setCategories] = useState<Category[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchCategories = async () => {
      setIsLoading(true);
      try {
        const data = await categoryService.getCategories();
        setCategories(data);
      } catch (err) {
        setCategories([]);
      } finally {
        setIsLoading(false);
      }
    };
    fetchCategories();
  }, []);

  if (isLoading) {
    return (
      <div className="space-y-8 pb-10">
        <div>
          <h1 className="text-2xl md:text-4xl font-display font-bold text-organic-forest">Organic Food Departments</h1>
          <p className="text-xs md:text-sm text-organic-forest-light/60 font-medium">Browse our freshly harvested catalogs by department.</p>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 max-w-5xl mx-auto">
          {[...Array(6)].map((_, i) => (
            <div key={i} className="bg-white rounded-2xl border border-organic-beige-dark/40 shadow-soft overflow-hidden animate-pulse">
              <div className="aspect-[16/9] bg-organic-beige skeleton-shimmer" />
              <div className="p-5 space-y-3">
                <div className="h-4 w-2/3 bg-organic-beige rounded skeleton-shimmer" />
                <div className="h-3 w-full bg-organic-beige rounded skeleton-shimmer" />
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8 pb-10">
      
      <div>
        <h1 className="text-2xl md:text-4xl font-display font-bold text-organic-forest">Organic Food Departments</h1>
        <p className="text-xs md:text-sm text-organic-forest-light/60 font-medium">Browse our freshly harvested catalogs by department.</p>
      </div>

      {categories.length === 0 ? (
        <div className="py-16 bg-white border border-organic-beige-dark/40 shadow-soft rounded-2xl text-center max-w-md mx-auto">
          <p className="text-xs text-organic-forest-light/50 font-medium">No categories available at the moment.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 max-w-5xl mx-auto">
          {categories.map((cat) => (
            <div key={cat.id} className="bg-white rounded-2xl border border-organic-beige-dark/40 shadow-soft overflow-hidden flex flex-col hover-lift group">
              
              <div className="aspect-[16/9] relative overflow-hidden bg-organic-beige-light">
                <img 
                  src={cat.image} 
                  alt={cat.name} 
                  className="w-full h-full object-cover group-hover:scale-103 transition-transform duration-500" 
                />
                <div className="absolute inset-0 bg-gradient-to-t from-organic-forest/40 to-transparent"></div>
              </div>

              <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                <div className="space-y-1.5">
                  <h3 className="font-display font-bold text-base text-organic-forest flex items-center gap-1.5">
                    <Leaf size={16} className="text-organic-leaf" /> {cat.name}
                  </h3>
                  <p className="text-xs text-organic-forest-light/75 leading-relaxed font-medium">
                    {cat.description || 'Pesticide-free certified seasonal groceries harvested at peak nutritional ripeness.'}
                  </p>
                </div>

                <Link 
                  to={`/products?category=${encodeURIComponent(cat.name)}`}
                  className="px-4 py-2 bg-organic-leaf hover:bg-organic-leaf-dark rounded-xl text-xs font-bold text-white text-center flex items-center justify-center gap-1 transition-colors shadow-sm"
                >
                  <span>View Products</span> <ArrowRight size={14} />
                </Link>
              </div>

            </div>
          ))}
        </div>
      )}

    </div>
  );
};
export default Categories;
