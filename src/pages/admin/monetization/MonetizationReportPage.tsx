import React, { useEffect, useState } from 'react';
import { MonetizationNav } from '../../../components/admin/monetization/MonetizationNav';
import { monetizationService } from '../../../services/monetizationService';
import { dbService } from '../../../services/dbService';
import { MonetizationOverviewStats, PromotionRecord } from '../../../types/monetization';
import { Printer } from 'lucide-react';

export const MonetizationReportPage: React.FC = () => {
  const [stats, setStats] = useState<MonetizationOverviewStats | null>(null);
  const [promotions, setPromotions] = useState<PromotionRecord[]>([]);

  useEffect(() => {
    setStats(monetizationService.getMonetizationOverview());
    setPromotions(dbService.getPromotions());
  }, []);

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="min-h-screen bg-ocean-950 text-slate-100 pb-16 print:bg-white print:text-black">
      <div className="print:hidden">
        <MonetizationNav />
      </div>

      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 space-y-8 print:p-0 print:space-y-4">
        {/* Header Actions */}
        <div className="flex items-center justify-between pb-6 border-b border-ocean-800 print:hidden">
          <div>
            <span className="text-xs uppercase tracking-widest font-bold text-amber-400 bg-amber-950/80 px-2.5 py-0.5 rounded-full border border-amber-500/30">
              Executive Briefing
            </span>
            <h1 className="text-2xl font-bold text-white font-heading mt-1">
              Monthly Commercial & Monetization Report
            </h1>
          </div>

          <button
            onClick={handlePrint}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-ocean-950 text-xs font-bold transition-all shadow-md"
          >
            <Printer className="w-4 h-4" />
            <span>Print Report</span>
          </button>
        </div>

        {/* Printable Document Container */}
        <div className="p-8 rounded-3xl glass-panel border border-ocean-800 bg-ocean-900/30 space-y-6 print:border-none print:shadow-none print:p-0 print:bg-transparent">
          {/* Document Header */}
          <div className="border-b border-slate-700 pb-4 flex items-center justify-between">
            <div>
              <h2 className="text-xl font-bold text-white print:text-black">Aqua Hobbyists Kudla</h2>
              <p className="text-xs text-slate-400 print:text-slate-600">
                Commercial Intelligence, Seller Promotions & Revenue Ledger Audit
              </p>
            </div>
            <div className="text-right text-xs text-slate-400 print:text-slate-600 font-mono">
              <p>Generated: {new Date().toLocaleDateString()}</p>
              <p>Period: Active Fiscal Cycle 2026</p>
            </div>
          </div>

          {/* Neutrality Statement */}
          <div className="p-4 rounded-xl bg-ocean-950/80 border border-ocean-800 text-xs text-slate-300 print:border-slate-300 print:bg-slate-50 print:text-slate-800">
            <strong>Marketplace Free-Core Policy Affirmation:</strong> Core listings, buyer discovery, wishlist, and direct seller communications remain 100% free of transaction fees. Paid visibility boosts are strictly optional for sellers and clearly disclosed with "Sponsored" badges.
          </div>

          {/* Key Metrics */}
          <div className="grid grid-cols-3 gap-4">
            <div className="p-4 rounded-xl bg-ocean-950/60 border border-ocean-800 print:border-slate-300 print:bg-slate-50">
              <span className="text-[11px] text-slate-400 print:text-slate-600">Total Verified Revenue</span>
              <p className="text-2xl font-bold text-amber-400 print:text-black font-mono mt-1">
                ₹{stats?.total_revenue_inr.toLocaleString()}
              </p>
            </div>
            <div className="p-4 rounded-xl bg-ocean-950/60 border border-ocean-800 print:border-slate-300 print:bg-slate-50">
              <span className="text-[11px] text-slate-400 print:text-slate-600">Active Paid Campaigns</span>
              <p className="text-2xl font-bold text-emerald-400 print:text-black font-mono mt-1">
                {stats?.active_promotions_count}
              </p>
            </div>
            <div className="p-4 rounded-xl bg-ocean-950/60 border border-ocean-800 print:border-slate-300 print:bg-slate-50">
              <span className="text-[11px] text-slate-400 print:text-slate-600">Total Promotional Reach</span>
              <p className="text-2xl font-bold text-cyanGlow print:text-black font-mono mt-1">
                {stats?.total_promotion_impressions.toLocaleString()} views
              </p>
            </div>
          </div>

          {/* Active Campaigns Roster */}
          <div className="space-y-3 pt-2">
            <h3 className="text-sm font-bold text-white print:text-black uppercase tracking-wider">
              Active Promotion Roster
            </h3>
            <table className="w-full text-left text-xs border border-slate-700 print:border-slate-300">
              <thead className="bg-ocean-950 text-slate-300 print:bg-slate-100 print:text-black font-semibold text-[11px]">
                <tr>
                  <th className="p-2 border-b border-slate-700">Campaign ID</th>
                  <th className="p-2 border-b border-slate-700">Seller Name</th>
                  <th className="p-2 border-b border-slate-700">Target Listing</th>
                  <th className="p-2 border-b border-slate-700">Placement</th>
                  <th className="p-2 border-b border-slate-700">Approved Fee</th>
                  <th className="p-2 border-b border-slate-700">Payment Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800 print:divide-slate-300">
                {promotions
                  .filter((p) => p.status === 'ACTIVE')
                  .map((p) => (
                    <tr key={p.id}>
                      <td className="p-2 font-mono text-slate-400 print:text-black">{p.id}</td>
                      <td className="p-2 font-bold text-slate-200 print:text-black">
                        {p.seller_business_name || p.seller_name}
                      </td>
                      <td className="p-2 text-slate-300 print:text-black">{p.listing_title || 'Breeder Spotlight'}</td>
                      <td className="p-2 text-slate-300 print:text-black">{p.placement}</td>
                      <td className="p-2 font-mono font-bold text-amber-400 print:text-black">
                        ₹{p.approved_amount_inr}
                      </td>
                      <td className="p-2 text-emerald-400 print:text-black">{p.payment_status}</td>
                    </tr>
                  ))}
              </tbody>
            </table>
          </div>

          {/* Signoff */}
          <div className="pt-8 border-t border-slate-700 flex items-center justify-between text-xs text-slate-400 print:text-slate-600">
            <span>Verified by Admin Team — Aqua Hobbyists Kudla</span>
            <span>Document Signature Hash: AHK-MON-2026-CONFIRMED</span>
          </div>
        </div>
      </div>
    </div>
  );
};
