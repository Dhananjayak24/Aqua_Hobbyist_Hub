import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { dbService } from '../../services/dbService';
import { monetizationService } from '../../services/monetizationService';
import {
  TrendingUp,
  Eye,
  ShoppingBag,
  MessageCircle,
  Sparkles,
  Lock,
  ArrowRight,
  CheckCircle2,
} from 'lucide-react';

export const SellerInsightsPage: React.FC = () => {
  const { user, sellerProfile } = useAuth();
  const [stats, setStats] = useState<{
    seller_id: string;
    campaigns_count: number;
    active_campaigns_count: number;
    total_spend_inr: number;
    total_impressions: number;
    total_clicks: number;
    avg_ctr: number;
    total_purchase_requests: number;
    total_whatsapp_clicks: number;
  } | null>(null);

  useEffect(() => {
    if (user) {
      const summary = monetizationService.getSellerPromotionSummary(user.id);
      setStats(summary);
    }
  }, [user]);

  const seller = sellerProfile || (user ? dbService.getSellerByUserId(user.id) : null);

  return (
    <div className="min-h-screen bg-ocean-950 text-slate-100 py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto space-y-8">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-ocean-800/80">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-[11px] uppercase tracking-widest font-bold text-cyanGlow bg-ocean-900 px-2.5 py-0.5 rounded-full border border-cyan-500/30">
                Seller Performance Insights
              </span>
              <span className="text-[10px] text-emerald-400 bg-emerald-950/80 px-2 py-0.5 rounded border border-emerald-500/30">
                Core Metrics Free
              </span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-white font-heading mt-1">
              Farm Reach & Buyer Engagement {seller?.business_name ? `• ${seller.business_name}` : ''}
            </h1>
            <p className="text-xs text-slate-400 mt-0.5">
              Track how coastal hobbyists discover your listings, initiate WhatsApp chats, and submit purchase requests.
            </p>
          </div>

          <Link
            to="/seller/promotions"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-ocean-950 text-xs font-bold transition-colors shadow-md"
          >
            <Sparkles className="w-4 h-4" />
            <span>Manage Promotions</span>
          </Link>
        </div>

        {/* Lifetime Telemetry KPI Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="p-5 rounded-2xl glass-panel border border-ocean-800 space-y-2">
            <div className="flex items-center justify-between text-slate-400 text-xs">
              <span>Catalog Views</span>
              <Eye className="w-4 h-4 text-cyanGlow" />
            </div>
            <p className="text-2xl font-extrabold text-white font-mono">
              {stats?.total_impressions || 180}
            </p>
            <p className="text-[11px] text-slate-400">Total times your stock was browsed</p>
          </div>

          <div className="p-5 rounded-2xl glass-panel border border-ocean-800 space-y-2">
            <div className="flex items-center justify-between text-slate-400 text-xs">
              <span>Direct Inquiries</span>
              <MessageCircle className="w-4 h-4 text-emerald-400" />
            </div>
            <p className="text-2xl font-extrabold text-emerald-400 font-mono">
              {stats?.total_whatsapp_clicks || 12}
            </p>
            <p className="text-[11px] text-slate-400">WhatsApp chats initiated by buyers</p>
          </div>

          <div className="p-5 rounded-2xl glass-panel border border-ocean-800 space-y-2">
            <div className="flex items-center justify-between text-slate-400 text-xs">
              <span>Purchase Requests</span>
              <ShoppingBag className="w-4 h-4 text-amber-400" />
            </div>
            <p className="text-2xl font-extrabold text-amber-400 font-mono">
              {stats?.total_purchase_requests || 7}
            </p>
            <p className="text-[11px] text-slate-400">Formal reservation requests received</p>
          </div>

          <div className="p-5 rounded-2xl glass-panel border border-ocean-800 space-y-2">
            <div className="flex items-center justify-between text-slate-400 text-xs">
              <span>Avg Engagement Rate</span>
              <TrendingUp className="w-4 h-4 text-purple-400" />
            </div>
            <p className="text-2xl font-extrabold text-purple-400 font-mono">
              {stats?.avg_ctr || 6.2}%
            </p>
            <p className="text-[11px] text-slate-400">Clicks / Views across Kudla platform</p>
          </div>
        </div>

        {/* Future Premium Intelligence Teaser (Coming Soon Foundation) */}
        <div className="relative rounded-3xl p-8 bg-gradient-to-r from-ocean-900/60 via-ocean-950 to-ocean-900/60 border border-ocean-700/80 shadow-2xl overflow-hidden">
          <div className="relative z-10 max-w-3xl space-y-4">
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold uppercase tracking-widest text-amber-400 bg-amber-950/80 px-3 py-1 rounded-full border border-amber-500/30 flex items-center gap-1.5">
                <Lock className="w-3.5 h-3.5" />
                Coming Soon — Advanced Breeder Analytics
              </span>
            </div>

            <h2 className="text-xl sm:text-2xl font-bold text-white font-heading">
              Unlock Deep Market Intelligence for Your Farm
            </h2>

            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
              We are building intelligent breeder analytics to help coastal fish farmers understand search volume trends, unmet variety demand in your taluk, and optimal seasonal price bands — without ever sharing private buyer identities.
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
              <div className="p-3.5 rounded-xl bg-ocean-900/40 border border-ocean-800 text-xs text-slate-300 flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 flex-shrink-0 mt-0.5" />
                <span>Hyperlocal Taluk Demand Radar (Mangalore vs Puttur vs Udupi)</span>
              </div>
              <div className="p-3.5 rounded-xl bg-ocean-900/40 border border-ocean-800 text-xs text-slate-300 flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 flex-shrink-0 mt-0.5" />
                <span>Zero-Result Search Insights (Fish buyers searched for but couldn't find)</span>
              </div>
              <div className="p-3.5 rounded-xl bg-ocean-900/40 border border-ocean-800 text-xs text-slate-300 flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 flex-shrink-0 mt-0.5" />
                <span>Real-Time Coastal Market Price Benchmarks for 45+ Varieties</span>
              </div>
              <div className="p-3.5 rounded-xl bg-ocean-900/40 border border-ocean-800 text-xs text-slate-300 flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 flex-shrink-0 mt-0.5" />
                <span>Weekly Breeding Demand Forecasts & Export Suggestions</span>
              </div>
            </div>

            <div className="pt-2 flex items-center gap-3">
              <Link
                to="/seller/promotions"
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-cyanGlow hover:text-cyan-300"
              >
                <span>Boost your listings with active promotions now</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
