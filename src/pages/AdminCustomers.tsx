import React, { useEffect, useState, useMemo } from 'react';
import { Users, Search, ToggleLeft, ToggleRight, ScrollText, RefreshCw, X, ChevronRight } from 'lucide-react';
import { customerService } from '../services/customerService';
import { Customer } from '../types';

export const AdminCustomers: React.FC = () => {
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [search, setSearch] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [activeLogsCustomer, setActiveLogsCustomer] = useState<Customer | null>(null);

  const loadCustomers = async () => {
    setIsLoading(true);
    try {
      const data = await customerService.getCustomers();
      setCustomers(data);
    } catch (err) {
      alert('Error fetching customer records.');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadCustomers();
  }, []);

  const handleToggleStatus = async (customer: Customer) => {
    if (window.confirm(`Are you sure you want to ${customer.status === 'enabled' ? 'DISABLE' : 'ENABLE'} the customer account for ${customer.name}? This will instantly lock out their login access.`)) {
      try {
        await customerService.toggleCustomerStatus(customer.id);
        alert('Customer account status updated successfully.');
        loadCustomers();
        if (activeLogsCustomer?.id === customer.id) {
          // Refresh logs modal too
          const updatedData = await customerService.getCustomers();
          const match = updatedData.find(c => c.id === customer.id);
          if (match) setActiveLogsCustomer(match);
        }
      } catch (err) {
        alert('Toggle action failed.');
      }
    }
  };

  const filteredCustomers = useMemo(() => {
    return customers.filter(c => 
      c.name.toLowerCase().includes(search.toLowerCase()) || 
      c.email.toLowerCase().includes(search.toLowerCase()) ||
      c.phone.toLowerCase().includes(search.toLowerCase())
    );
  }, [customers, search]);

  if (isLoading && customers.length === 0) {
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
          <h1 className="text-2xl md:text-3xl font-display font-bold text-organic-forest">Co-op Customer Ledger</h1>
          <p className="text-xs text-organic-forest-light/60 font-semibold font-sans">Audit buyer contact logs, evaluate customer spending patterns, manage deactivation blocks, and review active session logs.</p>
        </div>
        
        <button 
          onClick={loadCustomers}
          className="px-4 py-2.5 border border-organic-beige-dark/80 bg-white hover:bg-organic-beige-light rounded-xl text-xs font-bold text-organic-forest-dark transition-all flex items-center gap-1.5 self-start sm:self-auto shadow-sm"
        >
          <RefreshCw size={14} /> Refresh ledger
        </button>
      </div>

      {/* SEARCH TOOLBAR */}
      <div className="bg-white border border-organic-beige-dark/40 shadow-soft p-4 rounded-2xl flex items-center max-w-md relative">
        <input
          type="text"
          placeholder="Search by buyer name, email, or telephone number..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full bg-organic-beige-light/50 border border-organic-beige-dark/60 rounded-xl px-4 py-2.5 pl-10 text-xs focus:outline-none focus:border-organic-leaf focus:bg-white font-medium"
        />
        <Search className="absolute left-7 top-7 text-organic-forest-light/30" size={14} />
      </div>

      {/* CUSTOMERS LEDGER TABLE */}
      <div className="bg-white border border-organic-beige-dark/40 shadow-soft rounded-2xl overflow-hidden p-5">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs font-semibold text-organic-forest-light min-w-[700px]">
            <thead>
              <tr className="border-b border-organic-beige-dark/40 text-[9px] uppercase tracking-wider text-organic-forest-light/40">
                <th className="py-2">Customer Profile</th>
                <th className="py-2">Email / Contact</th>
                <th className="py-2">Fulfillment Orders</th>
                <th className="py-2">Total Gross Spent</th>
                <th className="py-2">Registered At</th>
                <th className="py-2">Account Lock</th>
                <th className="py-2 text-right">Console Tools</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-organic-beige-dark/20 text-organic-forest-dark">
              {filteredCustomers.map((c) => (
                <tr key={c.id} className="hover:bg-organic-beige-light/20">
                  <td className="py-4">
                    <span className="font-extrabold text-organic-forest-dark block">{c.name}</span>
                    <span className="text-[9px] text-organic-forest-light/40 block">ID: {c.id}</span>
                  </td>
                  <td className="py-4">
                    <span className="block font-bold">{c.email}</span>
                    <span className="block text-[9px] text-organic-forest-light/50">{c.phone}</span>
                  </td>
                  <td className="py-4 font-bold text-sm text-organic-forest-dark">{c.ordersCount} Orders</td>
                  <td className="py-4 font-extrabold text-organic-leaf text-sm">${c.totalSpent.toFixed(2)}</td>
                  <td className="py-4 font-semibold text-organic-forest-light">{new Date(c.registeredAt).toLocaleDateString()}</td>
                  <td className="py-4">
                    <span className={`px-2.5 py-0.5 rounded text-[8px] uppercase tracking-wider font-extrabold border ${
                      c.status === 'enabled' 
                        ? 'bg-organic-leaf/10 text-organic-leaf border-organic-leaf/20' 
                        : 'bg-red-50 text-red-500 border-red-200'
                    }`}>
                      {c.status}
                    </span>
                  </td>
                  <td className="py-4 text-right space-x-2">
                    <button 
                      onClick={() => handleToggleStatus(c)}
                      className="p-1.5 bg-organic-beige hover:bg-organic-beige-dark/40 rounded text-organic-forest transition-colors"
                      title={c.status === 'enabled' ? 'Lock Account' : 'Unlock Account'}
                    >
                      {c.status === 'enabled' ? <ToggleRight size={16} className="text-organic-leaf" /> : <ToggleLeft size={16} className="text-organic-forest-light/40" />}
                    </button>
                    <button 
                      onClick={() => setActiveLogsCustomer(c)}
                      className="p-1.5 bg-organic-beige hover:bg-organic-beige-dark/40 rounded text-organic-forest hover:text-organic-leaf transition-colors"
                      title="View Session Activity Logs"
                    >
                      <ScrollText size={14} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* ACTIVITY LOGS MODAL DRAWER */}
      {activeLogsCustomer && (
        <div className="fixed inset-0 z-50 overflow-hidden">
          <div onClick={() => setActiveLogsCustomer(null)} className="absolute inset-0 bg-black/40 backdrop-blur-xs"></div>
          <div className="pointer-events-none fixed inset-y-0 right-0 flex max-w-full pl-10">
            <div className="pointer-events-auto w-screen max-w-xs transform transition-all duration-300">
              <div className="flex h-full flex-col bg-white shadow-premium border-l overflow-y-auto p-6 space-y-6">
                
                <div className="flex items-center justify-between border-b pb-4 border-organic-beige-dark/30">
                  <h3 className="font-display font-extrabold text-base text-organic-forest">
                    Activity Logs: {activeLogsCustomer.name}
                  </h3>
                  <button 
                    onClick={() => setActiveLogsCustomer(null)}
                    className="p-1 rounded-lg hover:bg-organic-beige text-organic-forest-light"
                  >
                    <X size={20} />
                  </button>
                </div>

                <div className="space-y-4 text-xs font-semibold text-organic-forest-light">
                  <span className="text-[10px] font-bold text-organic-forest-light/40 uppercase block">Audit Timeline Logs</span>
                  
                  <div className="relative pl-5 space-y-4 border-l border-organic-beige-dark/50 ml-1.5 pt-1">
                    {activeLogsCustomer.activityLogs.map((log) => (
                      <div key={log.id} className="relative">
                        <div className="absolute -left-[25px] w-3 h-3 rounded-full border bg-white border-organic-leaf flex items-center justify-center">
                          <ChevronRight size={8} className="text-organic-leaf" />
                        </div>
                        <span className="font-bold text-organic-forest-dark block leading-normal">{log.action}</span>
                        <span className="text-[8px] text-organic-forest-light/35 block font-bold mt-0.5">{new Date(log.timestamp).toLocaleString()}</span>
                      </div>
                    ))}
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
export default AdminCustomers;
