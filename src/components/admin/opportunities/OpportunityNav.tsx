import React from 'react';
import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard,
  Package,
  Fish,
  MapPin,
  Tag,
  Utensils,
  Wrench,
  TrendingUp,
  Compass,
  TrendingDown,
  History,
  Settings,
  BookOpen,
  FileSpreadsheet,
} from 'lucide-react';

export const OpportunityNav: React.FC = () => {
  const tabs = [
    { label: 'Overview', path: '/admin/opportunities', icon: <LayoutDashboard className="w-4 h-4" />, end: true },
    { label: 'Products', path: '/admin/opportunities/products', icon: <Package className="w-4 h-4" /> },
    { label: 'Varieties', path: '/admin/opportunities/varieties', icon: <Fish className="w-4 h-4" /> },
    { label: 'Locations', path: '/admin/opportunities/locations', icon: <MapPin className="w-4 h-4" /> },
    { label: 'Prices', path: '/admin/opportunities/prices', icon: <Tag className="w-4 h-4" /> },
    { label: 'Food Feeds', path: '/admin/opportunities/food', icon: <Utensils className="w-4 h-4" /> },
    { label: 'Services', path: '/admin/opportunities/services', icon: <Wrench className="w-4 h-4" /> },
    { label: 'Trends', path: '/admin/opportunities/trends', icon: <TrendingUp className="w-4 h-4" /> },
    { label: 'Supply Gaps', path: '/admin/opportunities/supply-gaps', icon: <Compass className="w-4 h-4" /> },
    { label: 'Weak Signals', path: '/admin/opportunities/declining', icon: <TrendingDown className="w-4 h-4" /> },
    { label: 'Snapshots', path: '/admin/opportunities/history', icon: <History className="w-4 h-4" /> },
    { label: 'Weights', path: '/admin/opportunities/settings', icon: <Settings className="w-4 h-4" /> },
    { label: 'Methodology', path: '/admin/opportunities/methodology', icon: <BookOpen className="w-4 h-4" /> },
    { label: 'Report', path: '/admin/opportunities/report', icon: <FileSpreadsheet className="w-4 h-4" /> },
  ];

  return (
    <div className="bg-ocean-950/90 border-b border-ocean-800/80 sticky top-0 z-20 backdrop-blur-md mb-6 -mx-4 sm:-mx-6 lg:-mx-8 px-4 sm:px-6 lg:px-8 shadow-md">
      <div className="flex items-center gap-1 overflow-x-auto no-scrollbar py-2">
        {tabs.map((tab) => (
          <NavLink
            key={tab.path}
            to={tab.path}
            end={tab.end}
            className={({ isActive }) =>
              `flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-all ${
                isActive
                  ? 'bg-amber-500 text-ocean-950 shadow-glow-amber'
                  : 'text-slate-400 hover:text-white hover:bg-ocean-900/60'
              }`
            }
          >
            {tab.icon}
            <span>{tab.label}</span>
          </NavLink>
        ))}
      </div>
    </div>
  );
};
