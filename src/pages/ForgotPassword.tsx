import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Leaf, Mail, CheckCircle } from 'lucide-react';
import { authService } from '../services/authService';

export const ForgotPassword: React.FC = () => {
  const [email, setEmail] = useState('');
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsProcessing(true);
    setError(null);
    try {
      await authService.forgotPassword(email);
      setSuccess(true);
    } catch (err: any) {
      setError(err.message || 'Forgot password request failed.');
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="max-w-md mx-auto py-10 space-y-6">
      <div className="bg-white border border-organic-beige-dark/40 shadow-premium p-8 rounded-3xl space-y-6">
        <div className="text-center space-y-2">
          <div className="bg-organic-leaf/10 p-3 rounded-2xl max-w-max mx-auto text-organic-leaf">
            <Leaf size={24} />
          </div>
          <h2 className="font-display font-extrabold text-xl text-organic-forest">Password Recovery</h2>
          <p className="text-xs text-organic-forest-light/60 font-semibold">Enter your registered email below to receive recovery instructions.</p>
        </div>

        {success ? (
          <div className="bg-organic-leaf/5 border border-organic-leaf/20 p-5 rounded-2xl text-center text-xs font-semibold text-organic-forest-light space-y-3 animate-fade-in">
            <CheckCircle size={28} className="text-organic-leaf mx-auto" />
            <p className="font-bold text-organic-forest-dark">Instructional Link Dispatched!</p>
            <p className="leading-relaxed">A secure link containing token variables was pushed to **{email}**. Please review your spam or inbox folders.</p>
            <Link to="/login" className="px-4 py-2 bg-organic-leaf hover:bg-organic-leaf-dark text-white rounded-xl block font-bold transition-all shadow-sm">
              Return to Login Portal
            </Link>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4 text-xs font-semibold text-organic-forest-light">
            {error && (
              <div className="p-3 bg-red-50 border border-red-100 text-red-500 rounded-xl text-xs font-bold text-center">
                {error}
              </div>
            )}

            <div className="space-y-1.5">
              <label className="text-organic-forest-light">Registered Email Address</label>
              <div className="relative">
                <input
                  type="email" required placeholder="emma@organic.com"
                  value={email} onChange={(e) => setEmail(e.target.value)}
                  className="w-full bg-organic-beige-light/35 border border-organic-beige-dark rounded-xl px-4 py-2.5 pl-10 focus:outline-none focus:border-organic-leaf font-medium"
                />
                <Mail className="absolute left-3.5 top-3.5 text-organic-forest-light/40" size={14} />
              </div>
            </div>

            <button
              type="submit" disabled={isProcessing}
              className="w-full bg-organic-leaf hover:bg-organic-leaf-dark text-white font-bold py-3 rounded-xl transition-all shadow-md mt-2 flex items-center justify-center gap-1.5"
            >
              {isProcessing ? 'Verifying records...' : 'Dispatch Verification Link'}
            </button>
          </form>
        )}

        <div className="border-t border-organic-beige-dark/25 pt-4 text-center text-xs font-semibold text-organic-forest-light">
          <span>Remember your password? </span>
          <Link to="/login" className="text-organic-leaf hover:underline font-bold">Sign In</Link>
        </div>
      </div>
    </div>
  );
};
export default ForgotPassword;
