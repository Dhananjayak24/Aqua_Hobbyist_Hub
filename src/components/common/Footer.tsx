import React from 'react';
import { Link } from 'react-router-dom';
import { Fish, MapPin, Sparkles, Shield, AlertTriangle } from 'lucide-react';

export const Footer: React.FC = () => {
  const towns = [
    'Mangalore',
    'Ullal',
    'Bantwal',
    'Puttur',
    'Sullia',
    'Mulki',
    'Moodbidri',
    'Belthangady',
    'Udupi',
    'Manipal',
    'Malpe',
    'Kundapura',
    'Karkala',
    'Kaup',
  ];

  return (
    <footer className="bg-ocean-950 border-t border-ocean-800/80 text-slate-400 text-sm mt-16 pb-20 md:pb-8 w-full max-w-full overflow-hidden box-border">
      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 pt-12 w-full box-border">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-8 pb-10 border-b border-ocean-800/60">
          
          {/* Column 1: Brand & Message */}
          <div className="lg:col-span-2 space-y-4">
            <Link to="/" className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-cyanGlow to-aqua-600 p-0.5 flex items-center justify-center shadow-glow-cyan/50">
                <div className="w-full h-full bg-ocean-950 rounded-[9px] flex items-center justify-center">
                  <Fish className="w-5 h-5 text-cyanGlow" />
                </div>
              </div>
              <span className="text-xl font-bold text-white font-heading">
                Aqua Hobbyists <span className="text-cyanGlow">Hub</span>
              </span>
            </Link>
            
            <p className="text-slate-300 text-xs sm:text-sm leading-relaxed max-w-md">
              Your local fish community, all in one place. Find ornamental fish, aquarium stuff, food, plants & services near you across Dakshina Kannada and Udupi, or list your own fish and products for free if you’re a seller. No listing fees, just more fish, more hobbyists, and more connections.
            </p>

            <div className="flex items-center gap-2 pt-1 text-xs text-emerald-400 font-semibold">
              <Sparkles className="w-4 h-4" />
              <span>100% Free Marketplace for Local Breeders & Hobbyists</span>
            </div>
          </div>

          {/* Column 2: Categories */}
          <div>
            <h4 className="text-white font-semibold text-sm mb-3.5 tracking-wide font-heading">
              Categories
            </h4>
            <ul className="space-y-2 text-xs">
              <li>
                <Link to="/fish" className="hover:text-cyanGlow transition-colors">
                  Ornamental Fish
                </Link>
              </li>
              <li>
                <Link to="/accessories" className="hover:text-cyanGlow transition-colors">
                  Aquarium Accessories
                </Link>
              </li>
              <li>
                <Link to="/food" className="hover:text-cyanGlow transition-colors">
                  Fish Food & Supplements
                </Link>
              </li>
              <li>
                <Link to="/plants" className="hover:text-cyanGlow transition-colors">
                  Aquatic Plants & Moss
                </Link>
              </li>
              <li>
                <Link to="/services" className="hover:text-cyanGlow transition-colors">
                  Aquarium Maintenance & Design
                </Link>
              </li>
              <li>
                <Link to="/sellers" className="hover:text-cyanGlow transition-colors">
                  Verified Local Sellers
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 3: Seller Hub */}
          <div>
            <h4 className="text-white font-semibold text-sm mb-3.5 tracking-wide font-heading">
              For Sellers
            </h4>
            <ul className="space-y-2 text-xs">
              <li>
                <Link to="/signup?role=seller" className="text-emerald-300 hover:text-emerald-200 font-medium transition-colors">
                  Register as Seller (Free)
                </Link>
              </li>
              <li>
                <Link to="/seller/dashboard" className="hover:text-cyanGlow transition-colors">
                  Seller Portal
                </Link>
              </li>
              <li>
                <Link to="/legal/seller-terms" className="hover:text-cyanGlow transition-colors">
                  Seller Guidelines & Terms
                </Link>
              </li>
              <li>
                <Link to="/legal/restricted-species" className="hover:text-rose-300 transition-colors">
                  Restricted Species Policy
                </Link>
              </li>
              <li>
                <Link to="/admin/login" className="text-slate-400 hover:text-slate-300 transition-colors flex items-center gap-1">
                  <Shield className="w-3 h-3" />
                  <span>Admin Access</span>
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 4: Legal & Policy */}
          <div>
            <h4 className="text-white font-semibold text-sm mb-3.5 tracking-wide font-heading">
              Community & Legal
            </h4>
            <ul className="space-y-2 text-xs">
              <li>
                <Link to="/legal/privacy" className="hover:text-cyanGlow transition-colors">
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link to="/legal/terms" className="hover:text-cyanGlow transition-colors">
                  Terms & Conditions
                </Link>
              </li>
              <li>
                <Link to="/legal/buyer-terms" className="hover:text-cyanGlow transition-colors">
                  Buyer Terms
                </Link>
              </li>
              <li>
                <Link to="/legal/cookies" className="hover:text-cyanGlow transition-colors">
                  Cookie Policy
                </Link>
              </li>
              <li>
                <Link to="/legal/report" className="hover:text-rose-400 transition-colors flex items-center gap-1">
                  <AlertTriangle className="w-3 h-3" />
                  <span>Report Listing / Seller</span>
                </Link>
              </li>
            </ul>
          </div>
        </div>

        {/* Local Towns List */}
        <div className="py-6 border-b border-ocean-800/40">
          <div className="flex items-center gap-2 text-xs text-slate-300 font-semibold mb-2">
            <MapPin className="w-3.5 h-3.5 text-cyanGlow" />
            <span>Serving Dakshina Kannada & Udupi Coastal Communities:</span>
          </div>
          <div className="flex flex-wrap gap-2 text-xs text-slate-400">
            {towns.map((town, idx) => (
              <span key={town} className="inline-flex items-center">
                <span className="hover:text-cyanGlow cursor-pointer">{town}</span>
                {idx < towns.length - 1 && <span className="mx-2 text-ocean-700">•</span>}
              </span>
            ))}
          </div>
        </div>

        {/* Bottom copyright */}
        <div className="pt-6 pb-2 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-400">
          <p>© {new Date().getFullYear()} Aqua Hobbyists Hub. Dedicated to local aquatic hobbyists.</p>
          <div className="flex items-center gap-4 text-slate-400">
            <span>Phase 1 Foundation Build</span>
            <span>•</span>
            <span className="text-cyanGlow">Dakshina Kannada & Udupi Edition</span>
          </div>
        </div>
      </div>
    </footer>
  );
};
