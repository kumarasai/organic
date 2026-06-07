import React, { useState } from 'react';
import { Mail, Phone, MapPin, CheckCircle, Leaf, Loader2 } from 'lucide-react';
import { queryService } from '../services/queryService';

export const Contact: React.FC = () => {
  const [submitted, setSubmitted] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    subject: '',
    message: ''
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setError('');
    try {
      await queryService.submitQuery(formData);
      setSubmitted(true);
      setFormData({
        name: '',
        email: '',
        subject: '',
        message: ''
      });
    } catch (err: any) {
      setError(err.message || 'Something went wrong. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-12 pb-10 max-w-5xl mx-auto">
      
      <div className="text-center max-w-lg mx-auto space-y-2">
        <span className="text-xs font-bold text-organic-leaf uppercase tracking-wider block">Get in Touch</span>
        <h1 className="text-2xl md:text-4xl font-display font-bold text-organic-forest">Connect with our Co-op</h1>
        <p className="text-xs md:text-sm text-organic-forest-light/60 font-medium">Have questions about organic standards, shipment packaging, or wholesale opportunities? Let us know!</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8 text-xs font-semibold text-organic-forest-light">
        
        <div className="bg-white border border-organic-beige-dark/40 shadow-soft p-5 rounded-2xl flex items-start gap-4">
          <div className="bg-organic-leaf/10 p-2.5 rounded-xl text-organic-leaf shrink-0"><Mail size={18} /></div>
          <div>
            <h4 className="text-sm font-bold text-organic-forest-dark mb-1">Email Support</h4>
            <a href="mailto:support@organic.com" className="text-organic-leaf font-bold">support@organic.com</a>
            <p className="text-[10px] text-organic-forest-light/50 font-medium mt-1">Average response time: 3 hours</p>
          </div>
        </div>

        <div className="bg-white border border-organic-beige-dark/40 shadow-soft p-5 rounded-2xl flex items-start gap-4">
          <div className="bg-organic-leaf/10 p-2.5 rounded-xl text-organic-leaf shrink-0"><Phone size={18} /></div>
          <div>
            <h4 className="text-sm font-bold text-organic-forest-dark mb-1">Support Hotline</h4>
            <span className="text-organic-leaf font-bold">+1 (800) 555-FARM</span>
            <p className="text-[10px] text-organic-forest-light/50 font-medium mt-1">Monday - Friday: 8 AM - 6 PM PST</p>
          </div>
        </div>

        <div className="bg-white border border-organic-beige-dark/40 shadow-soft p-5 rounded-2xl flex items-start gap-4">
          <div className="bg-organic-leaf/10 p-2.5 rounded-xl text-organic-leaf shrink-0"><MapPin size={18} /></div>
          <div>
            <h4 className="text-sm font-bold text-organic-forest-dark mb-1">Co-op HQ Location</h4>
            <span className="text-organic-leaf font-bold">142 Sage Lane</span>
            <p className="text-[10px] text-organic-forest-light/50 font-medium mt-1">San Francisco, CA 94102, USA</p>
          </div>
        </div>

      </div>

      <div className="bg-white border border-organic-beige-dark/40 shadow-premium p-6 md:p-8 rounded-3xl max-w-2xl mx-auto">
        {submitted ? (
          <div className="py-8 text-center space-y-3 animate-fade-in text-xs font-semibold text-organic-forest-light">
            <CheckCircle size={32} className="text-organic-leaf mx-auto" />
            <h3 className="font-display font-extrabold text-base text-organic-forest">Inquiry Logged</h3>
            <p className="leading-relaxed">Your message has been pushed to our organic grower community. A support officer will be in touch shortly.</p>
            <button 
              onClick={() => setSubmitted(false)}
              className="px-6 py-2 bg-organic-leaf hover:bg-organic-leaf-dark text-white rounded-xl font-bold transition-all shadow-sm"
            >
              Send another message
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4 text-xs font-semibold text-organic-forest-light">
            <h3 className="font-display font-bold text-base text-organic-forest border-b border-organic-beige-dark/30 pb-2 flex items-center gap-1">
              <Leaf size={16} className="text-organic-leaf" /> Dispatch secure message
            </h3>
            
            {error && (
              <div className="p-3 bg-red-50 text-red-500 rounded-xl border border-red-100 font-medium">
                {error}
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="text-organic-forest-light">Your Full Name</label>
                <input 
                  type="text" 
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  required 
                  placeholder="Emma Watson" 
                  className="w-full bg-organic-beige-light/35 border border-organic-beige-dark rounded-xl px-4 py-2.5 focus:outline-none focus:border-organic-leaf font-medium" 
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-organic-forest-light">Your Email Address</label>
                <input 
                  type="email" 
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  required 
                  placeholder="emma@organic.com" 
                  className="w-full bg-organic-beige-light/35 border border-organic-beige-dark rounded-xl px-4 py-2.5 focus:outline-none focus:border-organic-leaf font-medium" 
                />
              </div>
              <div className="space-y-1.5 sm:col-span-2">
                <label className="text-organic-forest-light">Inquiry Subject</label>
                <input 
                  type="text" 
                  name="subject"
                  value={formData.subject}
                  onChange={handleChange}
                  required 
                  placeholder="e.g. Bulk Wholesale Avocados" 
                  className="w-full bg-organic-beige-light/35 border border-organic-beige-dark rounded-xl px-4 py-2.5 focus:outline-none focus:border-organic-leaf font-medium" 
                />
              </div>
              <div className="space-y-1.5 sm:col-span-2">
                <label className="text-organic-forest-light">Detailed message</label>
                <textarea 
                  name="message"
                  value={formData.message}
                  onChange={handleChange}
                  required 
                  rows={4} 
                  placeholder="Type your message here..." 
                  className="w-full bg-organic-beige-light/35 border border-organic-beige-dark rounded-xl px-4 py-2.5 focus:outline-none focus:border-organic-leaf font-medium resize-none" 
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full bg-organic-leaf hover:bg-organic-leaf-dark text-white font-bold py-3 rounded-xl transition-all shadow-md flex items-center justify-center gap-2 disabled:opacity-75 disabled:cursor-not-allowed"
            >
              {isSubmitting ? (
                <>
                  <Loader2 size={16} className="animate-spin" />
                  <span>Sending Message...</span>
                </>
              ) : (
                <span>Send Message</span>
              )}
            </button>
          </form>
        )}
      </div>

    </div>
  );
};
export default Contact;

