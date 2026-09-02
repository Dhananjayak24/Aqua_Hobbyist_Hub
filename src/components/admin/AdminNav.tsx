import React from 'react';
import { NavLink, Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import {
  Shield,
  LayoutDashboard,
  Store,
  Users,
  Layers,
  Fish,
  MapPin,
  FileText,
  LogOut,
  ExternalLink,
  Package,
  AlertTriangle,
  Flame,
  ShieldAlert,
  Inbox,
  Radar,
  Bell,
  Scale,
  Activity,
  TrendingUp,
  Sparkles,
  Coins,
  Home,
} from 'lucide-react';

export const AdminNav: React.FC = () => {
  const { user, logout } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const navItems = [
    { label: 'Overview', path: '/admin/dashboard', icon: <LayoutDashboard className="w-4 h-4" /> },
    { label: 'Monetization & Ads', path: '/admin/monetization', icon: <Coins className="w-4 h-4 text-amber-400" /> },
    { label: 'Opportunity Engine', path: '/admin/opportunities', icon: <Sparkles className="w-4 h-4 text-cyanGlow" /> },
    { label: 'Market Intelligence', path: '/admin/market-intelligence', icon: <TrendingUp className="w-4 h-4 text-emerald-400" /> },
    { label: 'Analytics Health', path: '/admin/analytics/health', icon: <Activity className="w-4 h-4 text-slate-300" /> },
    { label: 'Event Explorer', path: '/admin/analytics/events', icon: <Layers className="w-4 h-4 text-slate-400" /> },
    { label: 'Purchase Requests', path: '/admin/purchase-requests', icon: <Inbox className="w-4 h-4 text-cyanGlow" /> },
    { label: 'Demand Radar', path: '/admin/demand-requests', icon: <Radar className="w-4 h-4 text-emerald-400" /> },
    { label: 'Availability Alerts', path: '/admin/availability-requests', icon: <Bell className="w-4 h-4 text-amber-400" /> },
    { label: 'Request Disputes', path: '/admin/request-reports', icon: <Scale className="w-4 h-4 text-rose-400" /> },
    { label: 'Moderation Queue', path: '/admin/moderation', icon: <Flame className="w-4 h-4 text-cyanGlow" /> },
    { label: 'Seller Verifications', path: '/admin/sellers', icon: <Store className="w-4 h-4" /> },
    { label: 'Listing Moderation', path: '/admin/listings', icon: <Package className="w-4 h-4" /> },
    { label: 'Buyer Reports', path: '/admin/reports', icon: <AlertTriangle className="w-4 h-4 text-amber-400" /> },
    { label: 'Restricted Species', path: '/admin/restricted-species', icon: <ShieldAlert className="w-4 h-4 text-rose-400" /> },
    { label: 'User Directory', path: '/admin/users', icon: <Users className="w-4 h-4" /> },
    { label: 'Categories', path: '/admin/categories', icon: <Layers className="w-4 h-4" /> },
    { label: 'Species & Varieties', path: '/admin/species', icon: <Fish className="w-4 h-4" /> },
    { label: 'DK & Udupi Locations', path: '/admin/locations', icon: <MapPin className="w-4 h-4" /> },
    { label: 'Audit Logs', path: '/admin/audit-logs', icon: <FileText className="w-4 h-4" /> },
  ];

  const handleLogout = () => {
    logout();
    showToast({
      type: 'info',
      title: 'Admin Signed Out',
      message: 'You have exited the administration portal.',
    });
    navigate('/admin/login');
  };

  return (
    <aside className="w-full lg:w-64 bg-ocean-950 border-r border-ocean-800/80 flex flex-col flex-shrink-0">
      {/* Admin Header */}
      <div className="p-5 border-b border-ocean-800/80 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-cyanGlow to-aqua-600 p-0.5 flex items-center justify-center shadow-glow-cyan/40">
            <div className="w-full h-full bg-ocean-950 rounded-[9px] flex items-center justify-center">
              <Shield className="w-5 h-5 text-cyanGlow" />
            </div>
          </div>
          <div>
            <h1 className="text-sm font-bold text-white font-heading">Admin Operations</h1>
            <p className="text-[10px] text-cyanGlow font-mono">Aqua Hobbyists Hub</p>
          </div>
        </div>

        <Link
          to="/"
          className="p-2 rounded-xl bg-ocean-900 hover:bg-ocean-800 text-slate-300 hover:text-cyanGlow border border-ocean-750 transition-all"
          title="Return to Public Storefront"
        >
          <Home className="w-4 h-4" />
        </Link>
      </div>

      {/* Admin Info */}
      <div className="px-5 py-4 bg-ocean-900/50 border-b border-ocean-800/60">
        <p className="text-xs font-semibold text-white truncate">{user?.name || 'Administrator'}</p>
        <p className="text-[10px] text-slate-400 font-mono">{user?.email || 'admin@aquakudla.com'}</p>
        <span className="inline-block mt-1 text-[9px] px-2 py-0.5 rounded-full bg-aqua-500/20 text-cyanGlow font-bold border border-aqua-500/30">
          SUPER ADMIN
        </span>
      </div>

      {/* Nav List */}
      <nav className="p-3 space-y-1 flex-1 overflow-y-auto no-scrollbar">
        {/* Prominent Quick Storefront Switcher */}
        <Link
          to="/"
          className="flex items-center justify-between px-3 py-2.5 mb-2 rounded-xl bg-gradient-to-r from-cyan-950/80 to-aqua-950/80 hover:from-cyan-900/90 hover:to-aqua-900/90 border border-cyan-500/40 text-cyanGlow text-xs font-bold transition-all shadow-sm"
        >
          <div className="flex items-center gap-2.5">
            <Home className="w-4 h-4" />
            <span>View Public Storefront</span>
          </div>
          <ExternalLink className="w-3.5 h-3.5" />
        </Link>

        {navItems.map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            className={({ isActive }) =>
              `flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-medium transition-all ${
                isActive
                  ? 'bg-aqua-500 text-ocean-950 font-bold shadow-glow-cyan/30'
                  : 'text-slate-300 hover:text-white hover:bg-ocean-900'
              }`
            }
          >
            {item.icon}
            <span>{item.label}</span>
          </NavLink>
        ))}
      </nav>

      {/* Footer link to public site & Logout */}
      <div className="p-3 border-t border-ocean-800/80 space-y-1">
        <Link
          to="/"
          className="flex items-center justify-between px-3 py-2 rounded-xl text-xs text-slate-400 hover:text-cyanGlow hover:bg-ocean-900 transition-colors"
        >
          <span>View Public Marketplace</span>
          <ExternalLink className="w-3.5 h-3.5" />
        </Link>

        <button
          type="button"
          onClick={handleLogout}
          className="w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs text-rose-400 hover:bg-rose-950/40 transition-colors"
        >
          <span>Log Out</span>
          <LogOut className="w-3.5 h-3.5" />
        </button>
      </div>
    </aside>
  );
};
