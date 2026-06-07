import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { ShieldCheck, Mail, Lock, Home } from 'lucide-react';
import { useAuthStore } from '../store/authStore';

export const AdminLogin: React.FC = () => {
  const navigate = useNavigate();
  const { loginAdmin, adminUser, isLoading, error, clearError } = useAuthStore();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  // Already logged in? Redirect to dashboard
  useEffect(() => {
    if (adminUser) {
      navigate('/admin/dashboard');
    }
  }, [adminUser, navigate]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await loginAdmin(email || 'admin@organic.com', password || 'Admin123!');
      navigate('/admin/dashboard');
    } catch (err) {
      // Handled in store
    }
  };

  return (
    <div className="min-h-screen bg-organic-forest flex flex-col justify-center items-center px-4 relative">
      
      {/* Background Decors */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(129,199,132,0.1),transparent_50%)]"></div>

      <div className="w-full max-w-md bg-white rounded-3xl shadow-premium border p-8 space-y-6 relative z-10">
        
        <div className="text-center space-y-2">
          <div className="bg-organic-forest/10 p-3.5 rounded-2xl max-w-max mx-auto text-organic-leaf">
            <ShieldCheck size={28} />
          </div>
          <h2 className="font-display font-extrabold text-xl text-organic-forest">Admin Console</h2>
          <p className="text-xs text-organic-forest-light/60 font-semibold">Sign in to manage stock fulfillment, categories, and analytics.</p>
        </div>

        {error && (
          <div className="p-3 bg-red-50 border border-red-100 text-red-500 rounded-xl text-xs font-bold text-center">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4 text-xs font-semibold text-organic-forest-light">
          
          <div className="space-y-1.5">
            <label className="text-organic-forest-light">Administrator Email</label>
            <div className="relative">
              <input
                type="email" required placeholder="admin@organic.com"
                value={email} onChange={(e) => { setEmail(e.target.value); clearError(); }}
                className="w-full bg-organic-beige-light/35 border border-organic-beige-dark rounded-xl px-4 py-2.5 pl-10 focus:outline-none focus:border-organic-leaf font-medium"
              />
              <Mail className="absolute left-3.5 top-3.5 text-organic-forest-light/40" size={14} />
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-organic-forest-light">Console Password</label>
            <div className="relative">
              <input
                type="password" required placeholder="••••••••"
                value={password} onChange={(e) => { setPassword(e.target.value); clearError(); }}
                className="w-full bg-organic-beige-light/35 border border-organic-beige-dark rounded-xl px-4 py-2.5 pl-10 focus:outline-none focus:border-organic-leaf font-medium"
              />
              <Lock className="absolute left-3.5 top-3.5 text-organic-forest-light/40" size={14} />
            </div>
          </div>

          <button
            type="submit" disabled={isLoading}
            className="w-full bg-organic-forest hover:bg-organic-forest-light text-white font-bold py-3 rounded-xl transition-all shadow-md mt-2 flex items-center justify-center gap-1.5"
          >
            {isLoading ? 'Authenticating...' : 'Access Admin Dashboard'}
          </button>

        </form>

        <div className="border-t border-organic-beige-dark/25 pt-4 text-center">
          <Link to="/" className="text-xs font-bold text-organic-leaf hover:underline flex items-center gap-1.5 justify-center">
            <Home size={14} /> Back to Customer Website
          </Link>
        </div>

      </div>

      <div className="w-full max-w-md bg-white/10 border border-white/10 text-white p-4 rounded-2xl text-center text-xs font-semibold space-y-1 mt-4 relative z-10 leading-snug">
        <span className="font-bold text-organic-sage-light block">⚡ DEMO DIRECT ACCESS</span>
        <span>Login email: <strong className="text-white">admin@organic.com</strong> (Password: <strong className="text-white">Admin123!</strong>)</span>
      </div>

    </div>
  );
};
export default AdminLogin;
