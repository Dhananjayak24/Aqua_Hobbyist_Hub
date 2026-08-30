import React from 'react';
import { Link } from 'react-router-dom';
import { Layers, PlusCircle, Package, ShoppingBag, ArrowLeft } from 'lucide-react';

interface ShellProps {
  title: string;
  phase: string;
  description: string;
  icon: React.ReactNode;
}

const PhaseShellComponent: React.FC<ShellProps> = ({ title, phase, description, icon }) => {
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
          🔒 The database models and catalog structures for this module are configured in the Phase 1 Foundation build. Full user interaction will unlock in {phase}.
        </div>

        <div className="pt-2">
          <Link
            to="/seller/dashboard"
            className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-ocean-850 hover:bg-ocean-800 border border-ocean-700 text-slate-200 text-xs font-semibold transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Return to Seller Dashboard</span>
          </Link>
        </div>
      </div>
    </div>
  );
};

export const SellerListingsPage: React.FC = () => (
  <PhaseShellComponent
    title="My Listings Management"
    phase="Coming in Phase 2"
    description="You will be able to manage your active ornamental fish strains, pricing, photo galleries, and unit options (Pairs, Trios, Colonies)."
    icon={<Layers className="w-7 h-7 text-cyanGlow" />}
  />
);

export const SellerNewListingPage: React.FC = () => (
  <PhaseShellComponent
    title="Add New Listing Wizard"
    phase="Coming in Phase 2"
    description="A multi-step fish listing builder with species selector (45+ varieties), grade classification, age, color strain, and price inputs."
    icon={<PlusCircle className="w-7 h-7 text-emerald-400" />}
  />
);

export const SellerInventoryPage: React.FC = () => (
  <PhaseShellComponent
    title="Breeder Inventory Control"
    phase="Coming in Phase 2"
    description="Track breeding tanks, batch quantities, available pairs, and out-of-stock statuses in real time."
    icon={<Package className="w-7 h-7 text-aqua-400" />}
  />
);

export const SellerRequestsPage: React.FC = () => (
  <PhaseShellComponent
    title="Buyer Requests & 'I Want This'"
    phase="Coming in Phase 4"
    description="Receive localized customer inquiries for specific fish varieties requested by hobbyists in your taluk."
    icon={<ShoppingBag className="w-7 h-7 text-indigo-400" />}
  />
);
