import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Leaf, User, Mail, Lock, Phone } from 'lucide-react';
import { useAuthStore } from '../store/authStore';

export const Register: React.FC = () => {
  const navigate = useNavigate();
  const { registerCustomer, isLoading, error, clearError } = useAuthStore();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await registerCustomer(name, email, phone, password);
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
          <h2 className="font-display font-extrabold text-xl text-organic-forest">Create Account</h2>
          <p className="text-xs text-organic-forest-light/60 font-semibold">Join the organic co-op to access fresh crops daily.</p>
        </div>

        {error && (
          <div className="p-3 bg-red-50 border border-red-100 text-red-500 rounded-xl text-xs font-bold text-center">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4 text-xs font-semibold text-organic-forest-light">
          
          <div className="space-y-1.5">
            <label className="text-organic-forest-light">Full Name</label>
            <div className="relative">
              <input
                type="text" required placeholder="Emma Watson"
                value={name} onChange={(e) => { setName(e.target.value); clearError(); }}
                className="w-full bg-organic-beige-light/35 border border-organic-beige-dark rounded-xl px-4 py-2.5 pl-10 focus:outline-none focus:border-organic-leaf font-medium"
              />
              <User className="absolute left-3.5 top-3.5 text-organic-forest-light/40" size={14} />
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-organic-forest-light">Email Address</label>
            <div className="relative">
              <input
                type="email" required placeholder="emma@organic.com"
                value={email} onChange={(e) => { setEmail(e.target.value); clearError(); }}
                className="w-full bg-organic-beige-light/35 border border-organic-beige-dark rounded-xl px-4 py-2.5 pl-10 focus:outline-none focus:border-organic-leaf font-medium"
              />
              <Mail className="absolute left-3.5 top-3.5 text-organic-forest-light/40" size={14} />
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-organic-forest-light">Phone Number</label>
            <div className="relative">
              <input
                type="tel" required placeholder="+1 415-555-2671"
                value={phone} onChange={(e) => { setPhone(e.target.value); clearError(); }}
                className="w-full bg-organic-beige-light/35 border border-organic-beige-dark rounded-xl px-4 py-2.5 pl-10 focus:outline-none focus:border-organic-leaf font-medium"
              />
              <Phone className="absolute left-3.5 top-3.5 text-organic-forest-light/40" size={14} />
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-organic-forest-light">Security Password</label>
            <div className="relative">
              <input
                type="password" required placeholder="••••••••" minLength={6}
                value={password} onChange={(e) => { setPassword(e.target.value); clearError(); }}
                className="w-full bg-organic-beige-light/35 border border-organic-beige-dark rounded-xl px-4 py-2.5 pl-10 focus:outline-none focus:border-organic-leaf font-medium"
              />
              <Lock className="absolute left-3.5 top-3.5 text-organic-forest-light/40" size={14} />
            </div>
          </div>

          <button
            type="submit" disabled={isLoading}
            className="w-full bg-organic-leaf hover:bg-organic-leaf-dark text-white font-bold py-3 rounded-xl transition-all shadow-md mt-2 flex items-center justify-center gap-1.5"
          >
            {isLoading ? 'Creating Account...' : 'Complete Co-op Registration'}
          </button>

        </form>

        <div className="border-t border-organic-beige-dark/25 pt-4 text-center text-xs font-semibold text-organic-forest-light">
          <span>Already have an organic account? </span>
          <Link to="/login" className="text-organic-leaf hover:underline font-bold">Sign In Portal</Link>
        </div>

      </div>

    </div>
  );
};
export default Register;
