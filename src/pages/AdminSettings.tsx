import React, { useState } from 'react';
import { Settings, ShieldCheck, Mail, Bell, ToggleLeft, ToggleRight, CheckCircle2 } from 'lucide-react';

export const AdminSettings: React.FC = () => {
  const [emailAlerts, setEmailAlerts] = useState(true);
  const [stockReorderAlerts, setStockReorderAlerts] = useState(true);
  const [sandboxMode, setSandboxMode] = useState(true);

  return (
    <div className="space-y-8 pb-10 max-w-4xl mx-auto">
      
      {/* Header */}
      <div>
        <h1 className="text-2xl md:text-3xl font-display font-bold text-organic-forest">System Parameters</h1>
        <p className="text-xs text-organic-forest-light/60 font-semibold font-sans font-medium">Fine-tune dashboard configurations, notification settings, and mock databases.</p>
      </div>

      <div className="bg-white border border-organic-beige-dark/40 shadow-soft p-6 rounded-3xl space-y-6 text-xs font-semibold text-organic-forest-light max-w-2xl">
        <h3 className="font-display font-bold text-base text-organic-forest border-b border-organic-beige-dark/30 pb-3 flex items-center gap-1.5">
          <Settings size={18} className="text-organic-leaf" /> Global Configurations
        </h3>

        {/* Configurations list */}
        <div className="divide-y divide-organic-beige-dark/25">
          
          <div className="flex items-center justify-between py-4">
            <div className="space-y-0.5">
              <span className="font-extrabold text-organic-forest-dark block text-xs">Simulate Sandbox Client Database</span>
              <p className="text-[10px] text-organic-forest-light/50 font-medium leading-snug">Uses the dynamic browser localStorage repositories. Disabling this switches to live environment endpoints.</p>
            </div>
            <button onClick={() => setSandboxMode(!sandboxMode)} className="text-organic-leaf">
              {sandboxMode ? <ToggleRight size={24} className="text-organic-leaf" /> : <ToggleLeft size={24} className="text-organic-forest-light/40" />}
            </button>
          </div>

          <div className="flex items-center justify-between py-4">
            <div className="space-y-0.5">
              <span className="font-extrabold text-organic-forest-dark block text-xs">Email Notification Simulations</span>
              <p className="text-[10px] text-organic-forest-light/50 font-medium leading-snug">Auto-triggers transactional harvest invoices and low stock reports.</p>
            </div>
            <button onClick={() => setEmailAlerts(!emailAlerts)} className="text-organic-leaf">
              {emailAlerts ? <ToggleRight size={24} className="text-organic-leaf" /> : <ToggleLeft size={24} className="text-organic-forest-light/40" />}
            </button>
          </div>

          <div className="flex items-center justify-between py-4">
            <div className="space-y-0.5">
              <span className="font-extrabold text-organic-forest-dark block text-xs">Warehouse Safety Threshold Banners</span>
              <p className="text-[10px] text-organic-forest-light/50 font-medium leading-snug">Displays active red status panels in the top bar when crops SKU counts drop below safety marks.</p>
            </div>
            <button onClick={() => setStockReorderAlerts(!stockReorderAlerts)} className="text-organic-leaf">
              {stockReorderAlerts ? <ToggleRight size={24} className="text-organic-leaf" /> : <ToggleLeft size={24} className="text-organic-forest-light/40" />}
            </button>
          </div>

        </div>

        <div className="text-[10px] text-organic-forest-light/40 font-bold border-t border-organic-beige-dark/20 pt-4 flex gap-1.5 items-center">
          <ShieldCheck size={14} className="text-organic-leaf" />
          <span>System credentials secure. Sandbox operational configuration active.</span>
        </div>

      </div>

    </div>
  );
};
export default AdminSettings;
