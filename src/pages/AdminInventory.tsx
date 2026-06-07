import React, { useEffect, useState, useMemo } from 'react';
import { ClipboardList, RefreshCw, AlertTriangle, Edit2, CheckCircle, X, Search } from 'lucide-react';
import { useInventoryStore } from '../store/inventoryStore';
import { InventoryItem } from '../types';

export const AdminInventory: React.FC = () => {
  const { items, fetchInventory, updateStock, reorderStock, isLoading } = useInventoryStore();
  const [search, setSearch] = useState('');
  const [editingItem, setEditingItem] = useState<InventoryItem | null>(null);
  
  // Quick Edit Field States
  const [stockVal, setStockVal] = useState(0);
  const [reorderVal, setReorderVal] = useState(0);
  const [supplierVal, setSupplierVal] = useState('');

  useEffect(() => {
    fetchInventory();
  }, [fetchInventory]);

  const handleOpenEdit = (item: InventoryItem) => {
    setEditingItem(item);
    setStockVal(item.currentStock);
    setReorderVal(item.reorderLevel);
    setSupplierVal(item.supplier);
  };

  const handleQuickRestock = async (item: InventoryItem) => {
    if (window.confirm(`Initiate mock supplier reorder (+100 units) for SKU ${item.sku}?`)) {
      try {
        await reorderStock(item.sku, 100);
        alert('Restock complete! Stock has updated successfully.');
      } catch (err) {
        alert('Restock failed.');
      }
    }
  };

  const handleSaveEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (editingItem) {
      try {
        await updateStock(editingItem.sku, stockVal, reorderVal, supplierVal);
        alert('Stock metrics adjusted successfully.');
        setEditingItem(null);
      } catch (err) {
        alert('Adjustment failed.');
      }
    }
  };

  const filteredItems = useMemo(() => {
    return items.filter(item => 
      item.productName.toLowerCase().includes(search.toLowerCase()) || 
      item.sku.toLowerCase().includes(search.toLowerCase()) ||
      item.supplier.toLowerCase().includes(search.toLowerCase())
    );
  }, [items, search]);

  if (isLoading && items.length === 0) {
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
          <h1 className="text-2xl md:text-3xl font-display font-bold text-organic-forest">Warehouse Stock Ledger</h1>
          <p className="text-xs text-organic-forest-light/60 font-semibold font-sans">Monitor warehouse storage levels, track reserved customer allocations, set safety reorder flags, and command replenishments.</p>
        </div>
        
        <button 
          onClick={() => fetchInventory()}
          className="px-4 py-2.5 border border-organic-beige-dark/80 bg-white hover:bg-organic-beige-light rounded-xl text-xs font-bold text-organic-forest-dark transition-all flex items-center gap-1.5 self-start sm:self-auto shadow-sm"
        >
          <RefreshCw size={14} /> Refresh stock status
        </button>
      </div>

      {/* SEARCH AND LOW STOCK SUMMARY */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-center">
        
        <div className="md:col-span-2 bg-white border border-organic-beige-dark/40 shadow-soft p-4 rounded-2xl flex items-center relative">
          <input
            type="text"
            placeholder="Search warehouse logs by crop or SKU..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full bg-organic-beige-light/50 border border-organic-beige-dark/60 rounded-xl px-4 py-2.5 pl-10 text-xs focus:outline-none focus:border-organic-leaf focus:bg-white font-medium"
          />
          <Search className="absolute left-7 top-7 text-organic-forest-light/30" size={14} />
        </div>

        {/* Dynamic warning banner */}
        {items.some(i => i.status === 'low_stock' || i.status === 'out_of_stock') ? (
          <div className="p-4 bg-amber-50 border border-amber-200 rounded-2xl flex gap-3 text-xs font-semibold text-amber-800 animate-pulse">
            <AlertTriangle size={18} className="text-amber-500 shrink-0 mt-0.5" />
            <div>
              <span className="font-bold block">Reorder safety levels triggered!</span>
              <p className="text-[10px] text-amber-800/80 leading-snug font-medium">Certain crop skus are depleted. Initiate restocks to prevent storefront checkout closures.</p>
            </div>
          </div>
        ) : (
          <div className="p-4 bg-organic-leaf/5 border border-organic-leaf/20 rounded-2xl flex gap-3 text-xs font-semibold text-organic-leaf">
            <CheckCircle size={18} className="text-organic-leaf shrink-0 mt-0.5" />
            <div>
              <span className="font-bold block">Fulfillment stocks safe</span>
              <p className="text-[10px] text-organic-leaf-dark/70 leading-snug font-medium">All item units satisfy active safety thresholds.</p>
            </div>
          </div>
        )}

      </div>

      {/* INVENTORY LEDGER TABLE */}
      <div className="bg-white border border-organic-beige-dark/40 shadow-soft rounded-2xl overflow-hidden p-5">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs font-semibold text-organic-forest-light min-w-[700px]">
            <thead>
              <tr className="border-b border-organic-beige-dark/40 text-[9px] uppercase tracking-wider text-organic-forest-light/40">
                <th className="py-2">SKU Reference</th>
                <th className="py-2">Fulfillment Crop</th>
                <th className="py-2">Physical Stock</th>
                <th className="py-2">Reserved (Active Cart / Order)</th>
                <th className="py-2">Safety Threshold</th>
                <th className="py-2">Primary Supplier</th>
                <th className="py-2">Fulfillment Status</th>
                <th className="py-2 text-right">Supply Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-organic-beige-dark/20 text-organic-forest-dark">
              {filteredItems.map((item) => (
                <tr key={item.sku} className="hover:bg-organic-beige-light/20">
                  <td className="py-4 font-bold text-organic-leaf">{item.sku}</td>
                  <td className="py-4">
                    <span className="font-extrabold text-organic-forest-dark block">{item.productName}</span>
                    <span className="text-[9px] text-organic-forest-light/40 block">Last Audited: {new Date(item.lastUpdated).toLocaleDateString()}</span>
                  </td>
                  <td className="py-4 font-extrabold text-organic-forest-dark text-sm">{item.currentStock} Units</td>
                  <td className="py-4 text-organic-forest-light/50">{item.reservedStock} Units</td>
                  <td className="py-4 font-semibold text-organic-forest-light">{item.reorderLevel} Units</td>
                  <td className="py-4">{item.supplier}</td>
                  <td className="py-4">
                    <span className={`px-2.5 py-0.5 rounded text-[8px] uppercase tracking-widest font-extrabold border ${
                      item.status === 'out_of_stock' ? 'bg-red-50 text-red-500 border-red-200' :
                      item.status === 'low_stock' ? 'bg-amber-50 text-amber-600 border-amber-200 animate-pulse' :
                      'bg-organic-leaf/10 text-organic-leaf border-organic-leaf/20'
                    }`}>
                      {item.status.replace('_', ' ')}
                    </span>
                  </td>
                  <td className="py-4 text-right space-x-2">
                    <button 
                      onClick={() => handleOpenEdit(item)}
                      className="p-1.5 bg-organic-beige hover:bg-organic-beige-dark/40 rounded text-organic-forest hover:text-organic-leaf transition-colors"
                      title="Adjust Metrics"
                    >
                      <Edit2 size={12} />
                    </button>
                    <button 
                      onClick={() => handleQuickRestock(item)}
                      className="px-2.5 py-1.5 bg-organic-leaf hover:bg-organic-leaf-dark text-white rounded text-[10px] font-bold transition-all shadow-sm"
                      title="Quick Reorder Supply"
                    >
                      Quick Restock
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* QUICK LEDGER EDIT MODAL */}
      {editingItem && (
        <div className="fixed inset-0 z-50 overflow-hidden">
          <div onClick={() => setEditingItem(null)} className="absolute inset-0 bg-black/40 backdrop-blur-xs"></div>
          <div className="pointer-events-none fixed inset-y-0 right-0 flex max-w-full pl-10">
            <div className="pointer-events-auto w-screen max-w-xs transform transition-all duration-300">
              <div className="flex h-full flex-col bg-white shadow-premium border-l overflow-y-auto p-6 space-y-6">
                
                <div className="flex items-center justify-between border-b pb-4 border-organic-beige-dark/30">
                  <h3 className="font-display font-extrabold text-base text-organic-forest">
                    Adjust Ledger: {editingItem.sku}
                  </h3>
                  <button 
                    onClick={() => setEditingItem(null)}
                    className="p-1 rounded-lg hover:bg-organic-beige text-organic-forest-light"
                  >
                    <X size={20} />
                  </button>
                </div>

                <form onSubmit={handleSaveEdit} className="space-y-4 text-xs font-semibold text-organic-forest-light">
                  
                  <div className="space-y-1.5">
                    <label className="text-organic-forest-light">Physical Stock On-Hand *</label>
                    <input 
                      type="number" 
                      required 
                      value={stockVal} 
                      onChange={(e) => setStockVal(Number(e.target.value))} 
                      className="w-full bg-organic-beige-light/35 border border-organic-beige-dark rounded-xl px-4 py-2.5 focus:outline-none focus:border-organic-leaf font-medium" 
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-organic-forest-light">Safety Reorder Level *</label>
                    <input 
                      type="number" 
                      required 
                      value={reorderVal} 
                      onChange={(e) => setReorderVal(Number(e.target.value))} 
                      className="w-full bg-organic-beige-light/35 border border-organic-beige-dark rounded-xl px-4 py-2.5 focus:outline-none focus:border-organic-leaf font-medium" 
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-organic-forest-light">Primary Farm Supplier *</label>
                    <input 
                      type="text" 
                      required 
                      value={supplierVal} 
                      onChange={(e) => setSupplierVal(e.target.value)} 
                      className="w-full bg-organic-beige-light/35 border border-organic-beige-dark rounded-xl px-4 py-2.5 focus:outline-none focus:border-organic-leaf font-medium" 
                    />
                  </div>

                  <button
                    type="submit"
                    className="w-full bg-organic-leaf hover:bg-organic-leaf-dark text-white font-bold py-3 rounded-xl transition-all shadow-md mt-2 flex items-center justify-center gap-1.5"
                  >
                    <CheckCircle size={16} /> Save Stock Ledger Changes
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
export default AdminInventory;
