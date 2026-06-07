import React from 'react';
import { Leaf, Users, Heart, ShieldAlert } from 'lucide-react';

export const About: React.FC = () => {
  return (
    <div className="space-y-16 pb-10 max-w-4xl mx-auto">
      
      {/* Intro Header */}
      <div className="text-center space-y-4">
        <span className="text-xs font-bold text-organic-leaf uppercase tracking-wider block">Our Brand Story</span>
        <h1 className="text-3xl md:text-5xl font-display font-extrabold text-organic-forest leading-tight">
          Sustainably Cultivated, <br />
          Farmer Co-Operative Owned.
        </h1>
        <p className="text-sm md:text-base text-organic-forest-light/70 max-w-xl mx-auto leading-relaxed font-medium">
          NaProcs Organic was founded in 2021 by a collection of family-owned farmers with a simple goal: remove corporate middlemen and synthetic chemicals from the daily dinner plate.
        </p>
      </div>

      {/* Main Philosophy Frame */}
      <section className="bg-white border border-organic-beige-dark/40 shadow-soft p-8 rounded-3xl grid grid-cols-1 md:grid-cols-2 gap-8 items-center">
        <img 
          src="https://images.unsplash.com/photo-1597362925123-77861d3fbac7?auto=format&fit=crop&q=80&w=600" 
          alt="Organic Farm Field" 
          className="w-full h-64 object-cover rounded-2xl border"
        />
        <div className="space-y-4 text-xs font-semibold text-organic-forest-light leading-relaxed">
          <h3 className="font-display font-extrabold text-lg text-organic-forest">Pure Soils. Honest Harvests.</h3>
          <p>
            We believe that premium flavor is only possible when crops are grown organically in biodiverse, living soil. Synthetic chemical fertilizers disrupt the delicate microbial balances of our earth.
          </p>
          <p>
            That is why every single fruit, leafy green, grain, and oil in our catalog is grown without chemical pesticides or synthetic growth agents. Certified 100% organic and harvested at peak ripeness.
          </p>
          <span className="text-[10px] text-organic-leaf font-extrabold border border-organic-leaf/20 rounded-full px-3 py-1 bg-organic-leaf/5 inline-block">
            🌱 USDA CERTIFIED ORGANIC & BEYOND
          </span>
        </div>
      </section>

      {/* Values */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
        
        <div className="bg-white border border-organic-beige-dark/40 shadow-soft p-5 rounded-2xl text-center space-y-3">
          <div className="bg-organic-leaf/10 p-3 rounded-full w-12 h-12 flex items-center justify-center text-organic-leaf mx-auto"><Users size={20} /></div>
          <h4 className="text-xs font-bold text-organic-forest-dark">Farmer Support</h4>
          <p className="text-[10px] text-organic-forest-light/60 font-medium leading-relaxed">We secure 100% fair trade values directly back to our agricultural co-op growers.</p>
        </div>

        <div className="bg-white border border-organic-beige-dark/40 shadow-soft p-5 rounded-2xl text-center space-y-3">
          <div className="bg-organic-leaf/10 p-3 rounded-full w-12 h-12 flex items-center justify-center text-organic-leaf mx-auto"><Leaf size={20} /></div>
          <h4 className="text-xs font-bold text-organic-forest-dark">Zero Carbon</h4>
          <p className="text-[10px] text-organic-forest-light/60 font-medium leading-relaxed">Our fulfillment packaging is strictly plastic-free, biodegradable, and FSC certified.</p>
        </div>

        <div className="bg-white border border-organic-beige-dark/40 shadow-soft p-5 rounded-2xl text-center space-y-3">
          <div className="bg-organic-leaf/10 p-3 rounded-full w-12 h-12 flex items-center justify-center text-organic-leaf mx-auto"><Heart size={20} /></div>
          <h4 className="text-xs font-bold text-organic-forest-dark">Eco Integrity</h4>
          <p className="text-[10px] text-organic-forest-light/60 font-medium leading-relaxed">Every purchase supports organic crop soil regeneration initiatives worldwide.</p>
        </div>

      </div>

    </div>
  );
};
export default About;
