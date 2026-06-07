import React from 'react';
import { User, ShieldCheck, Mail, ShieldAlert } from 'lucide-react';
import { useAuthStore } from '../store/authStore';

export const AdminProfile: React.FC = () => {
  const { adminUser } = useAuthStore();

  const user = adminUser || {
    name: 'Jane Oak',
    email: 'admin@organic.com',
    profileImage: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&q=80&w=300'
  };

  return (
    <div className="space-y-8 pb-10 max-w-4xl mx-auto">
      
      {/* Header */}
      <div>
        <h1 className="text-2xl md:text-3xl font-display font-bold text-organic-forest">Manager Credentials</h1>
        <p className="text-xs text-organic-forest-light/60 font-semibold font-sans">View administrator profile specs and session credentials.</p>
      </div>

      <div className="bg-white border border-organic-beige-dark/40 shadow-soft p-6 rounded-3xl space-y-6 text-xs font-semibold text-organic-forest-light max-w-xl">
        <h3 className="font-display font-bold text-base text-organic-forest border-b border-organic-beige-dark/30 pb-3 flex items-center gap-1.5">
          <User size={18} className="text-organic-leaf" /> Profile Specifications
        </h3>

        <div className="flex items-center gap-4">
          <img src={user.profileImage} alt="avatar" className="w-16 h-16 rounded-full border border-organic-leaf/20 bg-organic-beige object-cover" />
          <div>
            <h4 className="font-display font-extrabold text-base text-organic-forest-dark">{user.name}</h4>
            <span className="text-[10px] bg-organic-forest text-white font-bold px-2.5 py-0.5 rounded uppercase tracking-widest border">Console Administrator</span>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs font-semibold text-organic-forest-light pt-2">
          <div className="space-y-1">
            <label className="text-[10px] uppercase font-bold text-organic-forest-light/40">Full Name</label>
            <input type="text" value={user.name} disabled className="w-full bg-organic-beige-light/35 border rounded-xl px-4 py-2.5 font-medium cursor-not-allowed" />
          </div>
          <div className="space-y-1">
            <label className="text-[10px] uppercase font-bold text-organic-forest-light/40">Email Address</label>
            <input type="email" value={user.email} disabled className="w-full bg-organic-beige-light/35 border rounded-xl px-4 py-2.5 font-medium cursor-not-allowed" />
          </div>
        </div>

        <div className="text-[10px] text-organic-forest-light/40 font-bold border-t border-organic-beige-dark/20 pt-4 flex gap-1.5 items-center">
          <ShieldCheck size={14} className="text-organic-leaf" />
          <span>Active Session JWT: {adminUser?.token || 'mock-admin-token'}</span>
        </div>

      </div>

    </div>
  );
};
export default AdminProfile;
