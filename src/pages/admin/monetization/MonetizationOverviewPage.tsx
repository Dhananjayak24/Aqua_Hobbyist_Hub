import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { MonetizationNav } from '../../../components/admin/monetization/MonetizationNav';
import { monetizationService } from '../../../services/monetizationService';
import { dbService } from '../../../services/dbService';
import { MonetizationOverviewStats, PromotionRecord } from '../../../types/monetization';
import {
  Coins,
  TrendingUp,
  Inbox,
  PlayCircle,
  Tv,
  Eye,
  ShoppingBag,
  ShieldCheck,
} from 'lucide-react';

export const MonetizationOverviewPage: React.FC = () => {
  const [stats, setStats] = useState<MonetizationOverviewStats | null>(null);
  const [recentPromotions, setRecentPromotions] = useState<PromotionRecord[]>([]);

  useEffect(() => {
    setStats(monetizationService.getMonetizationOverview());
    setRecentPromotions(dbService.getPromotions().slice(0, 6));
  }, []);

  return (
    <div className="min-h-screen bg-ocean-950 text-slate-100 pb-16">
      <MonetizationNav />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 space-y-8">
        {/* Page Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-ocean-800">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-[11px] uppercase tracking-widest font-bold text-amber-400 bg-amber-950/80 px-2.5 py-0.5 rounded-full border border-amber-500/30">
                Commercial Intelligence Foundation
              </span>
              <span className="text-[10px] text-emerald-400 bg-emerald-950/80 px-2 py-0.5 rounded border border-emerald-500/30">
                Phase 8 Pilot Live
              </span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-white font-heading mt-1">
              Monetization & Advertising Hub
            </h1>
            <p className="text-xs text-slate-400 mt-0.5">
              Supervise seller visibility campaigns, offline pilot payments, AdSense integration, and commercial revenue.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <Link
              to="/admin/monetization/requests"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-ocean-950 text-xs font-bold transition-all shadow-glow-amber/20"
            >
              <Inbox className="w-4 h-4" />
              <span>Review Requests ({stats?.pending_requests_count || 0})</span>
            </Link>
          </div>
        </div>

        {/* Free Core Guarantee Reminder */}
        <div className="p-4 rounded-2xl bg-ocean-900/60 border border-ocean-700/80 text-xs text-slate-300 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-lg">
          <div className="flex items-center gap-3">
            <ShieldCheck className="w-6 h-6 text-emerald-400 flex-shrink-0" />
            <div>
              <span className="font-bold text-white">Marketplace Neutrality & Free Core Policy</span>
              <p className="text-[11px] text-slate-400">
                Core browsing, cart, buyer contacts, and organic fish listings remain 100% free with 0% transaction commissions.
              </p>
            </div>
          </div>
          <Link
            to="/admin/monetization/settings"
            className="text-[11px] text-cyanGlow hover:underline whitespace-nowrap"
          >
            Manage Feature Flags &rarr;
          </Link>
        </div>

        {/* Executive KPI Grid */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="p-5 rounded-2xl glass-panel-glow border border-amber-500/40 bg-ocean-950/90 space-y-2">
            <div className="flex items-center justify-between text-xs text-slate-400">
              <span className="font-semibold text-slate-300">Total Confirmed Revenue</span>
              <Coins className="w-4 h-4 text-amber-400" />
            </div>
            <p className="text-3xl font-extrabold text-amber-400 font-mono">
              ₹{stats?.total_revenue_inr.toLocaleString() || '0'}
            </p>
            <p className="text-[11px] text-slate-400">
              Seller Promotions: ₹{stats?.promotion_revenue_inr || 0} • AdSense: ₹{stats?.adsense_revenue_inr || 0}
            </p>
          </div>

          <div className="p-5 rounded-2xl glass-panel border border-ocean-800 space-y-2">
            <div className="flex items-center justify-between text-xs text-slate-400">
              <span className="font-semibold text-slate-300">Active Paid Campaigns</span>
              <PlayCircle className="w-4 h-4 text-emerald-400" />
            </div>
            <p className="text-3xl font-extrabold text-emerald-400 font-mono">
              {stats?.active_promotions_count || 0}
            </p>
            <p className="text-[11px] text-slate-400">
              {stats?.promoted_listings_count || 0} Listings • {stats?.featured_sellers_count || 0} Featured Sellers
            </p>
          </div>

          <div className="p-5 rounded-2xl glass-panel border border-ocean-800 space-y-2">
            <div className="flex items-center justify-between text-xs text-slate-400">
              <span className="font-semibold text-slate-300">Total Campaign Reach</span>
              <Eye className="w-4 h-4 text-cyanGlow" />
            </div>
            <p className="text-3xl font-extrabold text-cyanGlow font-mono">
              {stats?.total_promotion_impressions.toLocaleString() || 0}
            </p>
            <p className="text-[11px] text-slate-400">
              {stats?.total_promotion_clicks} Clicks ({stats?.overall_promotion_ctr}% CTR)
            </p>
          </div>

          <div className="p-5 rounded-2xl glass-panel border border-ocean-800 space-y-2">
            <div className="flex items-center justify-between text-xs text-slate-400">
              <span className="font-semibold text-slate-300">Commercial Inquiries</span>
              <ShoppingBag className="w-4 h-4 text-purple-400" />
            </div>
            <p className="text-3xl font-extrabold text-purple-400 font-mono">
              {(stats?.total_purchase_requests_generated || 0) + (stats?.total_whatsapp_clicks_generated || 0)}
            </p>
            <p className="text-[11px] text-slate-400">
              {stats?.total_purchase_requests_generated} Requests • {stats?.total_whatsapp_clicks_generated} WhatsApp Leads
            </p>
          </div>
        </div>

        {/* Quick Navigation Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <Link
            to="/admin/monetization/requests"
            className="p-5 rounded-2xl glass-panel border border-ocean-750 hover:border-amber-500/40 transition-all flex flex-col justify-between space-y-3 group"
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-white group-hover:text-amber-300">Review Requests</span>
              <Inbox className="w-4 h-4 text-amber-400" />
            </div>
            <p className="text-xs text-slate-400">
              {stats?.pending_requests_count || 0} seller promotion requests waiting for admin pricing & approval.
            </p>
            <span className="text-[11px] text-amber-400 font-semibold inline-flex items-center gap-1">
              Review Queue &rarr;
            </span>
          </Link>

          <Link
            to="/admin/monetization/revenue"
            className="p-5 rounded-2xl glass-panel border border-ocean-750 hover:border-emerald-500/40 transition-all flex flex-col justify-between space-y-3 group"
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-white group-hover:text-emerald-300">Revenue Ledger</span>
              <Coins className="w-4 h-4 text-emerald-400" />
            </div>
            <p className="text-xs text-slate-400">
              Confirm offline manual payments, record receipts, and view payment reconciliation.
            </p>
            <span className="text-[11px] text-emerald-400 font-semibold inline-flex items-center gap-1">
              View Ledger &rarr;
            </span>
          </Link>

          <Link
            to="/admin/monetization/ads"
            className="p-5 rounded-2xl glass-panel border border-ocean-750 hover:border-cyan-500/40 transition-all flex flex-col justify-between space-y-3 group"
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-white group-hover:text-cyanGlow">Google AdSense</span>
              <Tv className="w-4 h-4 text-cyanGlow" />
            </div>
            <p className="text-xs text-slate-400">
              Status: <strong className="text-slate-200">{stats?.adsense_status}</strong>. Configure publisher ID and ad slots.
            </p>
            <span className="text-[11px] text-cyanGlow font-semibold inline-flex items-center gap-1">
              Ad Manager &rarr;
            </span>
          </Link>

          <Link
            to="/admin/monetization/performance"
            className="p-5 rounded-2xl glass-panel border border-ocean-750 hover:border-purple-500/40 transition-all flex flex-col justify-between space-y-3 group"
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-white group-hover:text-purple-300">Campaign Analytics</span>
              <TrendingUp className="w-4 h-4 text-purple-400" />
            </div>
            <p className="text-xs text-slate-400">
              Telemetry comparison, placement CTR analysis, and organic vs sponsored traffic isolation.
            </p>
            <span className="text-[11px] text-purple-400 font-semibold inline-flex items-center gap-1">
              View Metrics &rarr;
            </span>
          </Link>
        </div>

        {/* Recent Promotion Activity */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-white font-heading">
              Recent Promotion Activity
            </h2>
            <Link
              to="/admin/monetization/active"
              className="text-xs text-cyanGlow hover:underline"
            >
              View all campaigns &rarr;
            </Link>
          </div>

          <div className="rounded-2xl glass-panel border border-ocean-800 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-ocean-900/80 text-slate-300 uppercase tracking-wider font-semibold text-[10px] border-b border-ocean-800">
                  <tr>
                    <th className="p-3.5">Campaign ID</th>
                    <th className="p-3.5">Seller</th>
                    <th className="p-3.5">Listing / Focus</th>
                    <th className="p-3.5">Type & Placement</th>
                    <th className="p-3.5">Fee (INR)</th>
                    <th className="p-3.5">Payment</th>
                    <th className="p-3.5">Status</th>
                    <th className="p-3.5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-ocean-850">
                  {recentPromotions.map((p) => (
                    <tr key={p.id} className="hover:bg-ocean-900/40 transition-colors">
                      <td className="p-3.5 font-mono text-slate-400">{p.id}</td>
                      <td className="p-3.5 font-bold text-white">{p.seller_business_name || p.seller_name}</td>
                      <td className="p-3.5 text-slate-300 max-w-xs truncate">
                        {p.listing_title || 'Breeder Profile'}
                      </td>
                      <td className="p-3.5">
                        <span className="px-2 py-0.5 rounded bg-ocean-900 border border-ocean-750 text-[10px] font-semibold text-cyanGlow">
                          {p.promotion_type}
                        </span>
                      </td>
                      <td className="p-3.5 font-mono font-bold text-amber-400">
                        ₹{p.approved_amount_inr}
                      </td>
                      <td className="p-3.5">
                        <span
                          className={`text-[10px] font-semibold px-2 py-0.5 rounded ${
                            p.payment_status === 'PAID' || p.payment_status === 'MANUAL_CONFIRMED'
                              ? 'bg-emerald-950 text-emerald-400 border border-emerald-500/30'
                              : p.payment_status === 'NOT_REQUIRED'
                              ? 'bg-ocean-900 text-slate-300'
                              : 'bg-amber-950 text-amber-400 border border-amber-500/30'
                          }`}
                        >
                          {p.payment_status}
                        </span>
                      </td>
                      <td className="p-3.5">
                        <span
                          className={`text-[10px] font-semibold px-2 py-0.5 rounded ${
                            p.status === 'ACTIVE'
                              ? 'bg-emerald-950 text-emerald-300 border border-emerald-500/40'
                              : p.status === 'REQUESTED' || p.status === 'UNDER_REVIEW'
                              ? 'bg-amber-950 text-amber-300 border border-amber-500/40'
                              : 'bg-ocean-950 text-slate-400'
                          }`}
                        >
                          {p.status}
                        </span>
                      </td>
                      <td className="p-3.5 text-right">
                        <Link
                          to={p.status === 'REQUESTED' ? '/admin/monetization/requests' : '/admin/monetization/active'}
                          className="text-xs text-cyanGlow hover:underline"
                        >
                          Manage &rarr;
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
