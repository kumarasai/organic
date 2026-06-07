import React, { useState } from 'react';
import { X, Mail, Lock, LogIn, UserPlus } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useAuthStore } from '../store/authStore';

interface LoginModalProps {
  isOpen: boolean;
  onClose: () => void;
  actionText?: string; // e.g., "Add to Cart", "Proceed to Checkout"
}

export const LoginModal: React.FC<LoginModalProps> = ({ 
  isOpen, 
  onClose,
  actionText = 'Continue Shopping'
}) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isRegisterMode, setIsRegisterMode] = useState(false);
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [registerPassword, setRegisterPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  const { loginCustomer, registerCustomer } = useAuthStore();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setIsLoading(true);
    try {
      await loginCustomer(email, password);
      onClose();
    } catch (err: any) {
      setError(err.message || 'Login failed');
    } finally {
      setIsLoading(false);
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (registerPassword !== confirmPassword) {
      setError('Passwords do not match');
      return;
    }

    if (registerPassword.length < 6) {
      setError('Password must be at least 6 characters');
      return;
    }

    setIsLoading(true);
    try {
      await registerCustomer(name, email, phone, registerPassword);
      onClose();
    } catch (err: any) {
      setError(err.message || 'Registration failed');
    } finally {
      setIsLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center px-4">
      <div className="bg-white rounded-3xl shadow-2xl max-w-md w-full animate-scale-in">
        
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-organic-beige-dark/30">
          <h2 className="font-display font-bold text-lg text-organic-forest">
            {isRegisterMode ? 'Create Account' : 'Login Required'}
          </h2>
          <button
            onClick={onClose}
            className="p-2 hover:bg-organic-beige-light rounded-lg transition-all"
          >
            <X size={20} className="text-organic-forest-light" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-4">
          <p className="text-xs text-organic-forest-light font-medium">
            {isRegisterMode 
              ? 'Create a free account to shop fresh organic produce.'
              : `Please ${actionText.toLowerCase() === 'continue shopping' ? 'log in' : `log in to ${actionText.toLowerCase()}`}.`}
          </p>

          {error && (
            <div className="p-3 bg-red-50 border border-red-200 rounded-lg text-xs text-red-600 font-semibold">
              {error}
            </div>
          )}

          <form onSubmit={isRegisterMode ? handleRegister : handleLogin} className="space-y-3">
            {isRegisterMode && (
              <>
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-organic-forest-light block">Full Name *</label>
                  <input
                    type="text"
                    placeholder="John Doe"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    required
                    className="w-full bg-organic-beige-light/35 border border-organic-beige-dark rounded-xl px-4 py-2 text-xs focus:outline-none focus:border-organic-leaf font-medium"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-organic-forest-light block">Phone *</label>
                  <input
                    type="tel"
                    placeholder="(555) 123-4567"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    required
                    className="w-full bg-organic-beige-light/35 border border-organic-beige-dark rounded-xl px-4 py-2 text-xs focus:outline-none focus:border-organic-leaf font-medium"
                  />
                </div>
              </>
            )}

            <div className="space-y-1.5">
              <label className="text-xs font-bold text-organic-forest-light block">Email Address *</label>
              <div className="relative">
                <input
                  type="email"
                  placeholder="you@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  className="w-full bg-organic-beige-light/35 border border-organic-beige-dark rounded-xl px-4 py-2 pl-10 text-xs focus:outline-none focus:border-organic-leaf font-medium"
                />
                <Mail size={14} className="absolute left-3 top-2.5 text-organic-forest-light/40" />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold text-organic-forest-light block">Password *</label>
              <div className="relative">
                <input
                  type="password"
                  placeholder="••••••••"
                  value={isRegisterMode ? registerPassword : password}
                  onChange={(e) => isRegisterMode ? setRegisterPassword(e.target.value) : setPassword(e.target.value)}
                  required
                  className="w-full bg-organic-beige-light/35 border border-organic-beige-dark rounded-xl px-4 py-2 pl-10 text-xs focus:outline-none focus:border-organic-leaf font-medium"
                />
                <Lock size={14} className="absolute left-3 top-2.5 text-organic-forest-light/40" />
              </div>
            </div>

            {isRegisterMode && (
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-organic-forest-light block">Confirm Password *</label>
                <div className="relative">
                  <input
                    type="password"
                    placeholder="••••••••"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    required
                    className="w-full bg-organic-beige-light/35 border border-organic-beige-dark rounded-xl px-4 py-2 pl-10 text-xs focus:outline-none focus:border-organic-leaf font-medium"
                  />
                  <Lock size={14} className="absolute left-3 top-2.5 text-organic-forest-light/40" />
                </div>
              </div>
            )}

            <button
              type="submit"
              disabled={isLoading}
              className="w-full bg-organic-leaf hover:bg-organic-leaf-dark text-white font-bold text-xs py-2.5 rounded-xl transition-all flex items-center justify-center gap-1.5 disabled:opacity-75 mt-4"
            >
              {isLoading ? (
                'Processing...'
              ) : isRegisterMode ? (
                <>
                  <UserPlus size={14} /> Create Account
                </>
              ) : (
                <>
                  <LogIn size={14} /> Login
                </>
              )}
            </button>
          </form>

          <div className="relative">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-organic-beige-dark/20"></div>
            </div>
            <div className="relative flex justify-center text-xs">
              <span className="px-2 bg-white text-organic-forest-light/60">OR</span>
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              setIsRegisterMode(!isRegisterMode);
              setError(null);
              setEmail('');
              setPassword('');
              setName('');
              setPhone('');
              setRegisterPassword('');
              setConfirmPassword('');
            }}
            className="w-full py-2.5 border border-organic-beige-dark hover:bg-organic-beige-light text-organic-forest-dark font-bold text-xs rounded-xl transition-all"
          >
            {isRegisterMode ? 'Already have an account? Login' : 'Create new account'}
          </button>
        </div>

        {/* Footer */}
        <div className="p-4 bg-organic-beige-light/30 border-t border-organic-beige-dark/20 rounded-b-3xl text-center text-[10px] text-organic-forest-light/60 font-medium">
          By logging in, you agree to our <Link to="/" className="text-organic-leaf hover:underline font-bold">Terms of Service</Link>
        </div>
      </div>
    </div>
  );
};

export default LoginModal;
