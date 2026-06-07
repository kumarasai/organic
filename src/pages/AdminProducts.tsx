import React, { useState, useEffect, useMemo } from 'react';
import { Plus, Edit2, Trash2, Archive, CheckCircle, X, Search, Image } from 'lucide-react';
import { productService } from '../services/productService';
import { categoryService } from '../services/categoryService';
import { Product } from '../types';

export const AdminProducts: React.FC = () => {
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<any[]>([]);
  const [search, setSearch] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  
  // Form modal triggers
  const [modalOpen, setModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);

  // Form Fields
  const [formData, setFormData] = useState({
    sku: '',
    name: '',
    description: '',
    category: 'Fresh Fruits',
    brand: '',
    price: 0,
    costPrice: 0,
    quantity: 100,
    status: 'active' as 'active' | 'draft' | 'archived',
    images: ['https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&q=80&w=300'],
    certifications: ['USDA Organic'],
    tags: ['Fresh'],
    benefits: ['Rich in natural nutrients'],
    ingredients: ['100% Certified Organic']
  });

  const loadData = async () => {
    setIsLoading(true);
    try {
      const prods = await productService.getProducts();
      setProducts(prods);
      const cats = await categoryService.getCategories();
      setCategories(cats);
    } catch (err) {
      alert('Error fetching products.');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData({
      ...formData,
      [name]: name === 'price' || name === 'costPrice' || name === 'quantity' ? Number(value) : value
    });
  };

  const handleOpenAdd = () => {
    setEditingProduct(null);
    setFormData({
      sku: `ORG-${Math.random().toString(36).substring(3, 8).toUpperCase()}`,
      name: '',
      description: '',
      category: categories.length > 0 ? categories[0].name : '',
      brand: '',
      price: 5.99,
      costPrice: 2.00,
      quantity: 50,
      status: 'active',
      images: ['https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&q=80&w=300'],
      certifications: ['USDA Organic'],
      tags: ['Fresh', 'Healthy'],
      benefits: ['Supports cellular immunity'],
      ingredients: ['100% Biodynamic Harvest']
    });
    setModalOpen(true);
  };

  const handleOpenEdit = (product: Product) => {
    setEditingProduct(product);
    setFormData({
      sku: product.sku,
      name: product.name,
      description: product.description,
      category: product.category,
      brand: product.brand,
      price: product.price,
      costPrice: product.costPrice,
      quantity: product.quantity,
      status: product.status,
      images: product.images,
      certifications: product.certifications,
      tags: product.tags,
      benefits: product.benefits,
      ingredients: product.ingredients
    });
    setModalOpen(true);
  };

  const handleDelete = async (id: string) => {
    if (window.confirm('Are you sure you want to permanently delete this product and its corresponding warehouse inventory record?')) {
      try {
        await productService.deleteProduct(id);
        alert('Product deleted.');
        loadData();
      } catch (err) {
        alert('Deletion failed.');
      }
    }
  };

  const handleArchive = async (product: Product) => {
    const nextStatus = product.status === 'archived' ? 'active' : 'archived';
    try {
      await productService.updateProduct(product.id, { status: nextStatus });
      alert(`Product successfully ${nextStatus === 'archived' ? 'archived' : 'activated'}.`);
      loadData();
    } catch (err) {
      alert('Status change failed.');
    }
  };

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editingProduct) {
        await productService.updateProduct(editingProduct.id, formData);
        alert('Product updated successfully.');
      } else {
        await productService.createProduct(formData);
        alert('Product created and stock inventory registered successfully.');
      }
      setModalOpen(false);
      loadData();
    } catch (err) {
      alert('Operation failed. Check input parameters.');
    }
  };

  const filteredProducts = useMemo(() => {
    return products.filter(p => 
      p.name.toLowerCase().includes(search.toLowerCase()) || 
      p.sku.toLowerCase().includes(search.toLowerCase()) ||
      p.category.toLowerCase().includes(search.toLowerCase())
    );
  }, [products, search]);

  if (isLoading) {
    return (
      <div className="py-20 text-center animate-pulse space-y-4 max-w-lg mx-auto">
        <div className="h-6 w-1/4 bg-organic-beige rounded mx-auto skeleton-shimmer"></div>
        <div className="h-[200px] w-full bg-organic-beige rounded-2xl skeleton-shimmer"></div>
      </div>
    );
  }

  return (
    <div className="space-y-8 pb-10">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl md:text-3xl font-display font-bold text-organic-forest">Co-op Product Catalog</h1>
          <p className="text-xs text-organic-forest-light/60 font-semibold font-sans">Review catalog lists, create new entries, edit price matrices, and audit product status.</p>
        </div>
        
        <button 
          onClick={handleOpenAdd}
          className="px-4 py-2.5 bg-organic-leaf hover:bg-organic-leaf-dark text-white rounded-xl text-xs font-bold transition-all shadow flex items-center gap-1.5 self-start sm:self-auto"
        >
          <Plus size={16} /> Add New Crop Product
        </button>
      </div>

      {/* SEARCH BAR */}
      <div className="bg-white border border-organic-beige-dark/40 shadow-soft p-4 rounded-2xl flex items-center max-w-md relative">
        <input
          type="text"
          placeholder="Search by name, SKU, or department..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full bg-organic-beige-light/50 border border-organic-beige-dark/60 rounded-xl px-4 py-2.5 pl-10 text-xs focus:outline-none focus:border-organic-leaf focus:bg-white font-medium"
        />
        <Search className="absolute left-7 top-7 text-organic-forest-light/30" size={14} />
      </div>

      {/* PRODUCTS TABLE */}
      <div className="bg-white border border-organic-beige-dark/40 shadow-soft rounded-2xl overflow-hidden p-5">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs font-semibold text-organic-forest-light min-w-[700px]">
            <thead>
              <tr className="border-b border-organic-beige-dark/40 text-[9px] uppercase tracking-wider text-organic-forest-light/40">
                <th className="py-2">Image</th>
                <th className="py-2">SKU / Crop Name</th>
                <th className="py-2">Department</th>
                <th className="py-2">Price Matrix</th>
                <th className="py-2">Fulfillment Quantity</th>
                <th className="py-2">Status</th>
                <th className="py-2 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-organic-beige-dark/20 text-organic-forest-dark">
              {filteredProducts.map((p) => (
                <tr key={p.id} className="hover:bg-organic-beige-light/20">
                  <td className="py-3">
                    <img src={p.images[0]} alt={p.name} className="w-10 h-10 rounded-lg object-cover border" />
                  </td>
                  <td className="py-3">
                    <span className="text-[10px] text-organic-forest-light/40 uppercase block font-semibold">SKU: {p.sku}</span>
                    <span className="font-extrabold text-organic-forest-dark block">{p.name}</span>
                  </td>
                  <td className="py-3 font-semibold">{p.category}</td>
                  <td className="py-3 font-semibold">
                    <span className="block text-organic-leaf font-bold">Sell: ${p.price.toFixed(2)}</span>
                    <span className="block text-[10px] text-organic-forest-light/40">Cost: ${p.costPrice.toFixed(2)}</span>
                  </td>
                  <td className="py-3 font-bold">{p.quantity} Units</td>
                  <td className="py-3">
                    <span className={`px-2 py-0.5 rounded text-[8px] uppercase tracking-wider ${
                      p.status === 'active' ? 'bg-organic-leaf/10 text-organic-leaf' :
                      p.status === 'archived' ? 'bg-red-50 text-red-500' :
                      'bg-organic-forest/10 text-organic-forest'
                    }`}>
                      {p.status}
                    </span>
                  </td>
                  <td className="py-3 text-right space-x-2">
                    <button 
                      onClick={() => handleOpenEdit(p)}
                      className="p-1.5 bg-organic-beige hover:bg-organic-beige-dark/40 rounded text-organic-forest hover:text-organic-leaf transition-colors"
                      title="Edit Product"
                    >
                      <Edit2 size={12} />
                    </button>
                    <button 
                      onClick={() => handleArchive(p)}
                      className="p-1.5 bg-organic-beige hover:bg-organic-beige-dark/40 rounded text-organic-forest hover:text-amber-600 transition-colors"
                      title={p.status === 'archived' ? 'Activate Product' : 'Archive Product'}
                    >
                      <Archive size={12} />
                    </button>
                    <button 
                      onClick={() => handleDelete(p.id)}
                      className="p-1.5 bg-red-50 hover:bg-red-100 rounded text-red-500 transition-colors"
                      title="Delete Product"
                    >
                      <Trash2 size={12} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* CRUD MODAL DRAWER OVERLAY */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 overflow-hidden">
          <div onClick={() => setModalOpen(false)} className="absolute inset-0 bg-black/40 backdrop-blur-xs"></div>
          <div className="pointer-events-none fixed inset-y-0 right-0 flex max-w-full pl-10">
            <div className="pointer-events-auto w-screen max-w-lg transform transition-all duration-300">
              <div className="flex h-full flex-col bg-white shadow-premium border-l overflow-y-auto p-6 space-y-6">
                
                <div className="flex items-center justify-between border-b pb-4 border-organic-beige-dark/30">
                  <h3 className="font-display font-extrabold text-base text-organic-forest">
                    {editingProduct ? `Edit SKU ${editingProduct.sku}` : 'Add New Co-op Crop'}
                  </h3>
                  <button 
                    onClick={() => setModalOpen(false)}
                    className="p-1 rounded-lg hover:bg-organic-beige text-organic-forest-light"
                  >
                    <X size={20} />
                  </button>
                </div>

                <form onSubmit={handleFormSubmit} className="space-y-4 text-xs font-semibold text-organic-forest-light">
                  
                  <div className="grid grid-cols-2 gap-4">
                    
                    <div className="space-y-1.5">
                      <label className="text-organic-forest-light">Crop Name *</label>
                      <input type="text" name="name" required value={formData.name} onChange={handleInputChange} className="w-full bg-organic-beige-light/35 border border-organic-beige-dark rounded-xl px-4 py-2 focus:outline-none focus:border-organic-leaf font-medium" />
                    </div>

                    <div className="space-y-1.5">
                      <label className="text-organic-forest-light">SKU Reference *</label>
                      <input type="text" name="sku" required value={formData.sku} onChange={handleInputChange} className="w-full bg-organic-beige-light/35 border border-organic-beige-dark rounded-xl px-4 py-2 focus:outline-none focus:border-organic-leaf font-medium" />
                    </div>

                    <div className="space-y-1.5">
                      <label className="text-organic-forest-light">Co-op Brand / Supplier *</label>
                      <input type="text" name="brand" required placeholder="e.g. Green Groves Co." value={formData.brand} onChange={handleInputChange} className="w-full bg-organic-beige-light/35 border border-organic-beige-dark rounded-xl px-4 py-2 focus:outline-none focus:border-organic-leaf font-medium" />
                    </div>

                    <div className="space-y-1.5">
                      <label className="text-organic-forest-light">Catalog Department *</label>
                      <select name="category" value={formData.category} onChange={handleInputChange} className="w-full bg-white border border-organic-beige-dark rounded-xl px-3 py-2.5 focus:outline-none focus:border-organic-leaf" required>
                        <option value="">-- Select Department --</option>
                        {categories.map(c => <option key={c.id} value={c.name}>{c.name}</option>)}
                      </select>
                    </div>

                    <div className="space-y-1.5">
                      <label className="text-organic-forest-light">Selling Price ($) *</label>
                      <input type="number" step="0.01" name="price" required value={formData.price} onChange={handleInputChange} className="w-full bg-organic-beige-light/35 border border-organic-beige-dark rounded-xl px-4 py-2 focus:outline-none focus:border-organic-leaf font-medium" />
                    </div>

                    <div className="space-y-1.5">
                      <label className="text-organic-forest-light">Cost Price ($) *</label>
                      <input type="number" step="0.01" name="costPrice" required value={formData.costPrice} onChange={handleInputChange} className="w-full bg-organic-beige-light/35 border border-organic-beige-dark rounded-xl px-4 py-2 focus:outline-none focus:border-organic-leaf font-medium" />
                    </div>

                    <div className="space-y-1.5">
                      <label className="text-organic-forest-light">Fulfillment Stock Qty *</label>
                      <input type="number" name="quantity" required value={formData.quantity} onChange={handleInputChange} className="w-full bg-organic-beige-light/35 border border-organic-beige-dark rounded-xl px-4 py-2 focus:outline-none focus:border-organic-leaf font-medium" />
                    </div>

                    <div className="space-y-1.5">
                      <label className="text-organic-forest-light">Product Status *</label>
                      <select name="status" value={formData.status} onChange={handleInputChange} className="w-full bg-white border border-organic-beige-dark rounded-xl px-3 py-2.5 focus:outline-none">
                        <option value="active">Active (Visible)</option>
                        <option value="draft">Draft (Private)</option>
                        <option value="archived">Archived (Deactivated)</option>
                      </select>
                    </div>

                  </div>

                  <div className="space-y-1.5">
                    <label className="text-organic-forest-light">Detailed Crop Description</label>
                    <textarea name="description" rows={3} required value={formData.description} onChange={handleInputChange} className="w-full bg-organic-beige-light/35 border border-organic-beige-dark rounded-xl px-4 py-2 focus:outline-none focus:border-organic-leaf font-medium resize-none" />
                  </div>

                  <button
                    type="submit"
                    className="w-full bg-organic-leaf hover:bg-organic-leaf-dark text-white font-bold py-3 rounded-xl transition-all shadow-md mt-2 flex items-center justify-center gap-1.5"
                  >
                    <CheckCircle size={16} /> Save Product Specs
                  </button>

                </form>

              </div>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};
export default AdminProducts;
