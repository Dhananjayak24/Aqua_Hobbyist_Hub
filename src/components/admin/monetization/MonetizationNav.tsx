import React from 'react';
import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard,
  Inbox,
  PlayCircle,
  History,
  Users,
  Sparkles,
  Tv,
  Coins,
  BarChart3,
  Sliders,
  FileText,
} from 'lucide-react';

const NAV_LINKS = [
  { to: '/admin/monetization', label: 'Overview', icon: LayoutDashboard, end: true },
  { to: '/admin/monetization/requests', label: 'Requests', icon: Inbox },
  { to: '/admin/monetization/active', label: 'Active Campaigns', icon: PlayCircle },
  { to: '/admin/monetization/expired', label: 'Expired', icon: History },
  { to: '/admin/monetization/featured-sellers', label: 'Featured Sellers', icon: Users },
  { to: '/admin/monetization/sponsored-listings', label: 'Sponsored Slots', icon: Sparkles },
  { to: '/admin/monetization/ads', label: 'Google AdSense', icon: Tv },
  { to: '/admin/monetization/revenue', label: 'Revenue Ledger', icon: Coins },
  { to: '/admin/monetization/performance', label: 'Performance', icon: BarChart3 },
  { to: '/admin/monetization/settings', label: 'Settings & Caps', icon: Sliders },
  { to: '/admin/monetization/report', label: 'Printable Report', icon: FileText },
];

export const MonetizationNav: React.FC = () => {
  return (
    <div className="bg-ocean-900/60 border-b border-ocean-800 backdrop-blur-md sticky top-16 z-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center gap-1.5 overflow-x-auto py-2.5 scrollbar-thin">
          {NAV_LINKS.map((link) => {
            const Icon = link.icon;
            return (
              <NavLink
                key={link.to}
                to={link.to}
                end={link.end}
                className={({ isActive }) =>
                  `inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-all ${
                    isActive
                      ? 'bg-amber-500 text-ocean-950 shadow-glow-amber/20'
                      : 'text-slate-300 hover:text-white hover:bg-ocean-800/80 border border-transparent'
                  }`
                }
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{link.label}</span>
              </NavLink>
            );
          })}
        </div>
      </div>
    </div>
  );
};
