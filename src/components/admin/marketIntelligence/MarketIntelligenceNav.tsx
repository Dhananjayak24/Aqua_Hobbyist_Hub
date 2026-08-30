import React from 'react';
import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard,
  Flame,
  Search,
  Store,
  Compass,
  MapPin,
  Tag,
  Filter,
  Clock,
  Utensils,
  BookOpen,
} from 'lucide-react';

export const MarketIntelligenceNav: React.FC = () => {
  const tabs = [
    { label: 'Overview', path: '/admin/market-intelligence', icon: <LayoutDashboard className="w-3.5 h-3.5" />, end: true },
    { label: 'Demand', path: '/admin/market-intelligence/demand', icon: <Flame className="w-3.5 h-3.5 text-amber-400" /> },
    { label: 'Search', path: '/admin/market-intelligence/search', icon: <Search className="w-3.5 h-3.5 text-cyanGlow" /> },
    { label: 'Supply', path: '/admin/market-intelligence/supply', icon: <Store className="w-3.5 h-3.5 text-emerald-400" /> },
    { label: 'Supply Gaps', path: '/admin/market-intelligence/gaps', icon: <Compass className="w-3.5 h-3.5 text-rose-400" /> },
    { label: 'Locations', path: '/admin/market-intelligence/locations', icon: <MapPin className="w-3.5 h-3.5 text-cyanGlow" /> },
    { label: 'Prices', path: '/admin/market-intelligence/prices', icon: <Tag className="w-3.5 h-3.5 text-purple-400" /> },
    { label: 'Buyer Funnel', path: '/admin/market-intelligence/funnel', icon: <Filter className="w-3.5 h-3.5 text-cyanGlow" /> },
    { label: 'Time Trends', path: '/admin/market-intelligence/time', icon: <Clock className="w-3.5 h-3.5 text-blue-400" /> },
    { label: 'Food & Services', path: '/admin/market-intelligence/food-services', icon: <Utensils className="w-3.5 h-3.5 text-amber-300" /> },
    { label: 'Definitions', path: '/admin/market-intelligence/definitions', icon: <BookOpen className="w-3.5 h-3.5 text-slate-400" /> },
  ];

  return (
    <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none border-b border-ocean-800/80">
      {tabs.map((t) => (
        <NavLink
          key={t.path}
          to={t.path}
          end={t.end}
          className={({ isActive }) =>
            `px-3 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition-all flex items-center gap-2 ${
              isActive
                ? 'bg-cyan-950/90 text-cyanGlow border border-aqua-500/40 shadow-glow-cyan'
                : 'text-slate-400 hover:text-slate-200 hover:bg-ocean-900/60 border border-transparent'
            }`
          }
        >
          {t.icon}
          <span>{t.label}</span>
        </NavLink>
      ))}
    </div>
  );
};
