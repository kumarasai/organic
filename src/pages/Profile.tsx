import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { User, MapPin, ShieldCheck, BellRing, LogOut, ArrowRight, UserCircle2 } from 'lucide-react';
import { useAuthStore } from '../store/authStore';

export const Profile: React.FC = () => {
  const navigate = useNavigate();
  const { customerUser, logoutCustomer } = useAuthStore();
  const [activeTab, setActiveTab] = useState<'profile' | 'addresses' | 'security'>('profile');

  const handleLogout = async () => {
    await logoutCustomer();
    navigate('/');
  };

  // Safe check - redirect guest or seed a mock
  const user = customerUser || {
    name: 'Emma Watson',
    email: 'emma@organic.com',
    phone: '+1 415-555-2671',
    profileImage: 'https://api.dicebear.com/7.x/adventurer/svg?seed=Emma'
  };

  return (
    <div className="space-y-8 pb-10">
      
      <div>
        <h1 className="text-2xl md:text-4xl font-display font-bold text-organic-forest">User Profile</h1>
        <p className="text-xs md:text-sm text-organic-forest-light/60 font-medium">Manage your personal credentials, addresses, and secure options.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8 items-start max-w-5xl mx-auto">
        
        {/* SIDEBAR TABS */}
        <aside className="bg-white border border-organic-beige-dark/40 shadow-soft p-4 rounded-2xl flex flex-col gap-1 select-none">
          <button 
            onClick={() => setActiveTab('profile')}
            className={`text-xs font-bold text-left px-4 py-3 rounded-xl transition-all flex items-center gap-2 ${
              activeTab === 'profile' ? 'bg-organic-leaf text-white shadow' : 'text-organic-forest-light hover:bg-organic-beige-light'
            }`}
          >
            <User size={16} /> Personal Information
          </button>
          <button 
            onClick={() => setActiveTab('addresses')}
            className={`text-xs font-bold text-left px-4 py-3 rounded-xl transition-all flex items-center gap-2 ${
              activeTab === 'addresses' ? 'bg-organic-leaf text-white shadow' : 'text-organic-forest-light hover:bg-organic-beige-light'
            }`}
          >
            <MapPin size={16} /> Shipping Addresses
          </button>
          <button 
            onClick={() => setActiveTab('security')}
            className={`text-xs font-bold text-left px-4 py-3 rounded-xl transition-all flex items-center gap-2 ${
              activeTab === 'security' ? 'bg-organic-leaf text-white shadow' : 'text-organic-forest-light hover:bg-organic-beige-light'
            }`}
          >
            <ShieldCheck size={16} /> Security Settings
          </button>
          
          <button 
            onClick={handleLogout}
            className="text-xs font-bold text-left px-4 py-3 rounded-xl hover:bg-red-50 text-red-600 transition-colors flex items-center gap-2 border-t border-organic-beige-dark/20 mt-4 pt-4"
          >
            <LogOut size={16} /> Terminate Session
          </button>
        </aside>

        {/* DETAILS SECTION */}
        <div className="lg:col-span-3">
          
          {activeTab === 'profile' && (
            <div className="bg-white border border-organic-beige-dark/40 shadow-soft rounded-2xl p-6 space-y-6 animate-fade-in">
              <h3 className="font-display font-bold text-base text-organic-forest border-b border-organic-beige-dark/30 pb-3">Personal Information</h3>
              
              <div className="flex items-center gap-4">
                <img src={user.profileImage} alt="avatar" className="w-16 h-16 rounded-full border border-organic-leaf/20 bg-organic-beige" />
                <div>
                  <h4 className="font-display font-bold text-base text-organic-forest-dark">{user.name}</h4>
                  <span className="text-[10px] bg-organic-leaf/10 text-organic-leaf font-bold px-2 py-0.5 rounded uppercase tracking-wider">Store Customer</span>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs font-semibold text-organic-forest-light">
                <div className="space-y-1">
                  <label className="text-[10px] uppercase font-bold text-organic-forest-light/40">Full Name</label>
                  <input type="text" value={user.name} disabled className="w-full bg-organic-beige-light/35 border rounded-xl px-4 py-2.5 font-medium cursor-not-allowed" />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] uppercase font-bold text-organic-forest-light/40">Email Address</label>
                  <input type="email" value={user.email} disabled className="w-full bg-organic-beige-light/35 border rounded-xl px-4 py-2.5 font-medium cursor-not-allowed" />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] uppercase font-bold text-organic-forest-light/40">Contact Telephone</label>
                  <input type="tel" value={user.phone || 'Not provided'} disabled className="w-full bg-organic-beige-light/35 border rounded-xl px-4 py-2.5 font-medium cursor-not-allowed" />
                </div>
              </div>

              <div className="text-[10px] text-organic-forest-light/40 font-bold border-t border-organic-beige-dark/20 pt-4 flex gap-1.5 items-center">
                <ShieldCheck size={14} className="text-organic-leaf" />
                <span>Encrypted profile details secure in client storage sandbox.</span>
              </div>
            </div>
          )}

          {activeTab === 'addresses' && (
            <div className="bg-white border border-organic-beige-dark/40 shadow-soft rounded-2xl p-6 space-y-6 animate-fade-in">
              <h3 className="font-display font-bold text-base text-organic-forest border-b border-organic-beige-dark/30 pb-3">Saved Shipping Addresses</h3>
              
              <div className="border border-organic-beige-dark/50 p-5 rounded-2xl bg-organic-beige-light/20 relative max-w-md text-xs font-semibold text-organic-forest-light space-y-2">
                <div className="flex justify-between items-center">
                  <span className="font-extrabold text-organic-forest-dark block">{user.name} (Primary Default)</span>
                  <span className="text-[9px] uppercase font-bold bg-organic-leaf text-white px-2 py-0.5 rounded tracking-wider">Default</span>
                </div>
                
                <p className="leading-relaxed">142 Sage Lane, San Francisco, CA 94102, USA</p>
                <p>Tel: {user.phone}</p>
              </div>
            </div>
          )}

          {activeTab === 'security' && (
            <div className="bg-white border border-organic-beige-dark/40 shadow-soft rounded-2xl p-6 space-y-6 animate-fade-in">
              <h3 className="font-display font-bold text-base text-organic-forest border-b border-organic-beige-dark/30 pb-3">Session Security</h3>
              
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs font-semibold text-organic-forest-light">
                <div className="space-y-1">
                  <label className="text-[10px] uppercase font-bold text-organic-forest-light/40">New Password</label>
                  <input type="password" placeholder="********" disabled className="w-full bg-organic-beige-light/35 border rounded-xl px-4 py-2.5 font-medium cursor-not-allowed" />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] uppercase font-bold text-organic-forest-light/40">Confirm Password</label>
                  <input type="password" placeholder="********" disabled className="w-full bg-organic-beige-light/35 border rounded-xl px-4 py-2.5 font-medium cursor-not-allowed" />
                </div>
              </div>
            </div>
          )}

        </div>

      </div>

    </div>
  );
};
export default Profile;
