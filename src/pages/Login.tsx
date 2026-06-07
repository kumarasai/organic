import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Leaf, ShieldCheck, Mail, Lock, User } from 'lucide-react';
import { useAuthStore } from '../store/authStore';

export const Login: React.FC = () => {
  const navigate = useNavigate();
  const { loginCustomer, isLoading, error, clearError } = useAuthStore();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await loginCustomer(email || 'emma@organic.com', password || 'password');
      navigate('/profile');
    } catch (err) {
      // Handled in store error
    }
  };

  return (
    <div className="max-w-md mx-auto py-10 space-y-6">
      
      <div className="bg-white border border-organic-beige-dark/40 shadow-premium p-8 rounded-3xl space-y-6">
        
        <div className="text-center space-y-2">
          <div className="bg-organic-leaf/10 p-3 rounded-2xl max-w-max mx-auto text-organic-leaf">
            <Leaf size={24} />
          </div>
          <h2 className="font-display font-extrabold text-xl text-organic-forest">Customer Portal</h2>
          <p className="text-xs text-organic-forest-light/60 font-semibold">Sign in to track orders and manage addresses.</p>
        </div>

        {error && (
          <div className="p-3 bg-red-50 border border-red-100 text-red-500 rounded-xl text-xs font-bold text-center">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4 text-xs font-semibold text-organic-forest-light">
          
          <div className="space-y-1.5">
            <label className="text-organic-forest-light">Email Address</label>
            <div className="relative">
              <input
                type="email"
                required
                placeholder="emma@organic.com"
                value={email}
                onChange={(e) => { setEmail(e.target.value); clearError(); }}
                className="w-full bg-organic-beige-light/35 border border-organic-beige-dark rounded-xl px-4 py-2.5 pl-10 focus:outline-none focus:border-organic-leaf font-medium"
              />
              <Mail className="absolute left-3.5 top-3.5 text-organic-forest-light/40" size={14} />
            </div>
          </div>

          <div className="space-y-1.5">
            <div className="flex justify-between items-center">
              <label className="text-organic-forest-light">Security Password</label>
              <Link to="/forgot-password" className="text-[10px] text-organic-leaf hover:underline">Forgot password?</Link>
            </div>
            <div className="relative">
              <input
                type="password"
                required
                placeholder="••••••••"
                value={password}
                onChange={(e) => { setPassword(e.target.value); clearError(); }}
                className="w-full bg-organic-beige-light/35 border border-organic-beige-dark rounded-xl px-4 py-2.5 pl-10 focus:outline-none focus:border-organic-leaf font-medium"
              />
              <Lock className="absolute left-3.5 top-3.5 text-organic-forest-light/40" size={14} />
            </div>
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="w-full bg-organic-leaf hover:bg-organic-leaf-dark text-white font-bold py-3 rounded-xl transition-all shadow-md mt-2 flex items-center justify-center gap-1.5"
          >
            {isLoading ? 'Signing In...' : 'Access My Account'}
          </button>

        </form>

        <div className="border-t border-organic-beige-dark/25 pt-4 text-center text-xs font-semibold text-organic-forest-light">
          <span>Don't have an organic account? </span>
          <Link to="/register" className="text-organic-leaf hover:underline font-bold">Register Now</Link>
        </div>

      </div>

      <div className="bg-white border border-organic-beige-dark/40 shadow-soft p-4 rounded-2xl text-center text-xs font-semibold text-organic-forest-light space-y-1 leading-snug">
        <span className="font-bold text-organic-forest-dark block">⚡ DEMO DIRECT ACCESS SEEDS</span>
        <span>Login email: <strong className="text-organic-leaf">emma@organic.com</strong> (Password: <strong className="text-organic-leaf">password</strong>)</span>
      </div>

    </div>
  );
};
export default Login;
