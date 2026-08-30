import React from 'react';
import { Link } from 'react-router-dom';
import { Heart, ShoppingCart, ShoppingBag, ArrowLeft } from 'lucide-react';

interface ShellProps {
  title: string;
  phase: string;
  description: string;
  icon: React.ReactNode;
}

const BuyerShellComponent: React.FC<ShellProps> = ({ title, phase, description, icon }) => {
  return (
    <div className="min-h-[75vh] flex items-center justify-center p-4">
      <div className="max-w-md w-full glass-panel-glow rounded-3xl p-8 text-center space-y-5 border-aqua-500/30 shadow-2xl">
        <div className="w-14 h-14 rounded-2xl bg-ocean-900 border border-ocean-700 text-cyanGlow flex items-center justify-center mx-auto shadow-glow-cyan/20">
          {icon}
        </div>

        <div className="space-y-1.5">
          <span className="text-xs uppercase tracking-widest font-bold text-amber-300 bg-amber-950/80 px-3 py-1 rounded-full border border-amber-500/30">
            {phase}
          </span>
          <h2 className="text-2xl font-bold text-white font-heading mt-2">{title}</h2>
          <p className="text-xs text-slate-300 leading-relaxed">{description}</p>
        </div>

        <div className="p-3.5 rounded-xl bg-ocean-950/80 border border-ocean-800 text-[11px] text-slate-400">
          🔒 Your account and location preferences are established in Phase 1. Complete interactive marketplace checkout & requests will unlock in {phase}.
        </div>

        <div className="pt-2">
          <Link
            to="/account"
            className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-ocean-850 hover:bg-ocean-800 border border-ocean-700 text-slate-200 text-xs font-semibold transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Return to Account Profile</span>
          </Link>
        </div>
      </div>
    </div>
  );
};

export const BuyerWishlistPage: React.FC = () => (
  <BuyerShellComponent
    title="Fish & Equipment Wishlist"
    phase="Coming in Phase 2"
    description="Save your favorite betta color morphs, guppy breeding trios, live plants, and equipment to track prices across local DK and Udupi sellers."
    icon={<Heart className="w-7 h-7 text-rose-400" />}
  />
);

export const BuyerCartPage: React.FC = () => (
  <BuyerShellComponent
    title="Shopping Cart & Orders"
    phase="Coming in Phase 2"
    description="Order fish food, plant bundles, filters, and accessories directly for local pickup or doorstep delivery."
    icon={<ShoppingCart className="w-7 h-7 text-emeraldAqua" />}
  />
);

export const BuyerRequestsPage: React.FC = () => (
  <BuyerShellComponent
    title="My Availability Requests"
    phase="Coming in Phase 4"
    description="Post requests for rare varieties not currently in stock, notifying breeders in Mangalore, Udupi, Bantwal, and Puttur."
    icon={<ShoppingBag className="w-7 h-7 text-indigo-400" />}
  />
);
