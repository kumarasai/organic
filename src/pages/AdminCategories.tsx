import React, { useState, useEffect, useMemo } from 'react';
import { Plus, Edit2, Trash2, CheckCircle, X, Search, FolderKanban } from 'lucide-react';
import { categoryService } from '../services/categoryService';
import { Category } from '../types';

export const AdminCategories: React.FC = () => {
  const [categories, setCategories] = useState<Category[]>([]);
  const [search, setSearch] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);

  // Form Fields
  const [formData, setFormData] = useState({
    name: '',
    slug: '',
    description: '',
    image: 'https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&q=80&w=300',
    parentId: '',
    status: 'active' as 'active' | 'inactive'
  });

  const loadCategories = async () => {
    setIsLoading(true);
    try {
      const data = await categoryService.getCategories();
      setCategories(data);
    } catch (err) {
      alert('Error fetching categories.');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadCategories();
  }, []);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData({
      ...formData,
      [name]: value,
      slug: name === 'name' ? value.toLowerCase().replace(/[^a-z0-9]+/g, '-') : formData.slug
    });
  };

  const handleOpenAdd = () => {
    setEditingCategory(null);
    setFormData({
      name: '',
      slug: '',
      description: '',
      image: 'https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&q=80&w=300',
      parentId: '',
      status: 'active'
    });
    setModalOpen(true);
  };

  const handleOpenEdit = (cat: Category) => {
    setEditingCategory(cat);
    setFormData({
      name: cat.name,
      slug: cat.slug,
      description: cat.description || '',
      image: cat.image || '',
      parentId: cat.parentId || '',
      status: cat.status
    });
    setModalOpen(true);
  };

  const handleDelete = async (id: string) => {
    if (window.confirm('Are you sure you want to permanently delete this organic product department? Any linked products will lose their category tag.')) {
      try {
        await categoryService.deleteCategory(id);
        alert('Category deleted.');
        loadCategories();
      } catch (err) {
        alert('Deletion failed.');
      }
    }
  };

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editingCategory) {
        await categoryService.updateCategory(editingCategory.id, formData);
        alert('Category specifications updated successfully.');
      } else {
        await categoryService.createCategory(formData);
        alert('New organic department created successfully.');
      }
      setModalOpen(false);
      loadCategories();
    } catch (err) {
      alert('Operation failed.');
    }
  };

  const filteredCategories = useMemo(() => {
    return categories.filter(c => 
      c.name.toLowerCase().includes(search.toLowerCase()) || 
      c.slug.toLowerCase().includes(search.toLowerCase())
    );
  }, [categories, search]);

  if (isLoading && categories.length === 0) {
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
          <h1 className="text-2xl md:text-3xl font-display font-bold text-organic-forest">Organic Departments</h1>
          <p className="text-xs text-organic-forest-light/60 font-semibold font-sans">Organize your shop catalog, define nested sub-category trees, upload banner artwork, and toggle department statuses.</p>
        </div>
        
        <button 
          onClick={handleOpenAdd}
          className="px-4 py-2.5 bg-organic-leaf hover:bg-organic-leaf-dark text-white rounded-xl text-xs font-bold transition-all shadow flex items-center gap-1.5 self-start sm:self-auto"
        >
          <Plus size={16} /> Add New Department
        </button>
      </div>

      {/* SEARCH BAR */}
      <div className="bg-white border border-organic-beige-dark/40 shadow-soft p-4 rounded-2xl flex items-center max-w-md relative">
        <input
          type="text"
          placeholder="Search departments..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full bg-organic-beige-light/50 border border-organic-beige-dark/60 rounded-xl px-4 py-2.5 pl-10 text-xs focus:outline-none focus:border-organic-leaf focus:bg-white font-medium"
        />
        <Search className="absolute left-7 top-7 text-organic-forest-light/30" size={14} />
      </div>

      {/* CATEGORIES GRID */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 text-xs font-semibold text-organic-forest-light">
        {filteredCategories.map((cat) => (
          <div key={cat.id} className="bg-white border border-organic-beige-dark/40 shadow-soft rounded-2xl overflow-hidden flex flex-col justify-between group">
            
            <div className="aspect-[16/9] relative overflow-hidden bg-organic-beige-light">
              <img src={cat.image} alt={cat.name} className="w-full h-full object-cover group-hover:scale-102 transition-transform duration-500" />
              <div className="absolute inset-0 bg-gradient-to-t from-organic-forest/50 to-transparent"></div>
              
              <span className="absolute top-4 left-4 bg-white/90 text-organic-forest font-bold text-[9px] uppercase tracking-wider px-2 py-0.5 rounded shadow-soft">
                {cat.slug}
              </span>
            </div>

            <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
              <div className="space-y-1.5">
                <div className="flex justify-between items-center">
                  <h3 className="font-display font-extrabold text-base text-organic-forest flex items-center gap-1">
                    <FolderKanban size={16} className="text-organic-leaf" /> {cat.name}
                  </h3>
                  <span className={`px-2 py-0.5 rounded text-[8px] uppercase tracking-widest font-extrabold border ${
                    cat.status === 'active' ? 'bg-organic-leaf/10 text-organic-leaf border-organic-leaf/20' : 'bg-red-50 text-red-500 border-red-200'
                  }`}>
                    {cat.status}
                  </span>
                </div>
                <p className="leading-relaxed font-medium">
                  {cat.description || 'Certified pesticide-free seasonal harvest department.'}
                </p>
                {cat.parentId && (
                  <span className="text-[9px] text-organic-sage-dark font-extrabold block">
                    Nested Sub-department
                  </span>
                )}
              </div>

              <div className="flex gap-2 border-t border-organic-beige-dark/20 pt-4">
                <button 
                  onClick={() => handleOpenEdit(cat)}
                  className="flex-1 px-4 py-2 border border-organic-beige-dark hover:bg-organic-beige-light rounded-xl font-bold transition-all text-organic-forest-dark text-center flex items-center justify-center gap-1"
                >
                  <Edit2 size={12} /> Edit
                </button>
                <button 
                  onClick={() => handleDelete(cat.id)}
                  className="px-4 py-2 border border-red-100 bg-red-50 hover:bg-red-100 rounded-xl font-bold text-red-600 transition-colors text-center flex items-center justify-center gap-1"
                >
                  <Trash2 size={12} /> Delete
                </button>
              </div>
            </div>

          </div>
        ))}
      </div>

      {/* CRUD MODAL DRAWER OVERLAY */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 overflow-hidden">
          <div onClick={() => setModalOpen(false)} className="absolute inset-0 bg-black/40 backdrop-blur-xs"></div>
          <div className="pointer-events-none fixed inset-y-0 right-0 flex max-w-full pl-10">
            <div className="pointer-events-auto w-screen max-w-xs transform transition-all duration-300">
              <div className="flex h-full flex-col bg-white shadow-premium border-l overflow-y-auto p-6 space-y-6">
                
                <div className="flex items-center justify-between border-b pb-4 border-organic-beige-dark/30">
                  <h3 className="font-display font-extrabold text-base text-organic-forest">
                    {editingCategory ? `Edit Department` : 'Add Organic Department'}
                  </h3>
                  <button 
                    onClick={() => setModalOpen(false)}
                    className="p-1 rounded-lg hover:bg-organic-beige text-organic-forest-light"
                  >
                    <X size={20} />
                  </button>
                </div>

                <form onSubmit={handleFormSubmit} className="space-y-4 text-xs font-semibold text-organic-forest-light">
                  
                  <div className="space-y-1.5">
                    <label className="text-organic-forest-light">Department Name *</label>
                    <input type="text" name="name" required placeholder="e.g. Dairy & Eggs" value={formData.name} onChange={handleInputChange} className="w-full bg-organic-beige-light/35 border border-organic-beige-dark rounded-xl px-4 py-2.5 focus:outline-none focus:border-organic-leaf font-medium" />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-organic-forest-light">Department Slug *</label>
                    <input type="text" name="slug" required value={formData.slug} onChange={handleInputChange} className="w-full bg-organic-beige-light/35 border border-organic-beige-dark rounded-xl px-4 py-2.5 focus:outline-none focus:border-organic-leaf font-medium" />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-organic-forest-light">Banner Image URL *</label>
                    <input type="text" name="image" required value={formData.image} onChange={handleInputChange} className="w-full bg-organic-beige-light/35 border border-organic-beige-dark rounded-xl px-4 py-2.5 focus:outline-none focus:border-organic-leaf font-medium" />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-organic-forest-light">Nested Category Parent</label>
                    <select name="parentId" value={formData.parentId} onChange={handleInputChange} className="w-full bg-white border border-organic-beige-dark rounded-xl px-3 py-2.5 focus:outline-none focus:border-organic-leaf">
                      <option value="">None (Top Level)</option>
                      {categories.filter(c => c.id !== editingCategory?.id).map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                    </select>
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-organic-forest-light">Status *</label>
                    <select name="status" value={formData.status} onChange={handleInputChange} className="w-full bg-white border border-organic-beige-dark rounded-xl px-3 py-2.5 focus:outline-none">
                      <option value="active">Active (Visible)</option>
                      <option value="inactive">Inactive (Private)</option>
                    </select>
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-organic-forest-light">Department Description</label>
                    <textarea name="description" rows={3} placeholder="Describe department standards..." value={formData.description} onChange={handleInputChange} className="w-full bg-organic-beige-light/35 border border-organic-beige-dark rounded-xl px-4 py-2.5 focus:outline-none focus:border-organic-leaf font-medium resize-none" />
                  </div>

                  <button
                    type="submit"
                    className="w-full bg-organic-leaf hover:bg-organic-leaf-dark text-white font-bold py-3 rounded-xl transition-all shadow-md mt-2 flex items-center justify-center gap-1.5"
                  >
                    <CheckCircle size={16} /> Save Category Specs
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
export default AdminCategories;
