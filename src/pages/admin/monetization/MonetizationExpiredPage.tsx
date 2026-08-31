import React, { useState, useEffect } from 'react';
import { MonetizationNav } from '../../../components/admin/monetization/MonetizationNav';
import { dbService } from '../../../services/dbService';
import { monetizationService } from '../../../services/monetizationService';
import { PromotionRecord } from '../../../types/monetization';
import { History, Star } from 'lucide-react';

export const MonetizationExpiredPage: React.FC = () => {
  const [expiredPromotions, setExpiredPromotions] = useState<PromotionRecord[]>([]);

  useEffect(() => {
    const all = dbService.getPromotions();
    setExpiredPromotions(all.filter((p) => p.status === 'EXPIRED' || p.status === 'CANCELLED'));
  }, []);

  const feedbackList = dbService.getPromotionFeedback();
  const feedbackMap = new Map(feedbackList.map((f) => [f.promotion_id, f]));

  return (
    <div className="min-h-screen bg-ocean-950 text-slate-100 pb-16">
      <MonetizationNav />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-ocean-800">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-[11px] uppercase tracking-widest font-bold text-slate-400 bg-ocean-900 px-2.5 py-0.5 rounded-full border border-ocean-700">
                Campaign Archives
              </span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-white font-heading mt-1">
              Expired & Completed Campaigns ({expiredPromotions.length})
            </h1>
            <p className="text-xs text-slate-400 mt-0.5">
              Historical ledger of past campaigns with completed impressions, clicks, buyer leads, and seller satisfaction ratings.
            </p>
          </div>
        </div>

        {expiredPromotions.length === 0 ? (
          <div className="p-12 rounded-3xl glass-panel border border-ocean-800 text-center space-y-2">
            <History className="w-10 h-10 text-slate-600 mx-auto" />
            <p className="text-sm text-slate-400">No expired campaigns in history yet.</p>
          </div>
        ) : (
          <div className="rounded-2xl glass-panel border border-ocean-800 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-ocean-900/80 text-slate-300 uppercase tracking-wider font-semibold text-[10px] border-b border-ocean-800">
                  <tr>
                    <th className="p-3.5">ID</th>
                    <th className="p-3.5">Seller</th>
                    <th className="p-3.5">Listing Title</th>
                    <th className="p-3.5">Type & Duration</th>
                    <th className="p-3.5">Fee</th>
                    <th className="p-3.5">Lifetime Views</th>
                    <th className="p-3.5">Clicks / Leads</th>
                    <th className="p-3.5">Seller Rating</th>
                    <th className="p-3.5">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-ocean-850">
                  {expiredPromotions.map((p) => {
                    const perf = monetizationService.getCampaignPerformance(p.id);
                    const fb = feedbackMap.get(p.id);

                    return (
                      <tr key={p.id} className="hover:bg-ocean-900/40 transition-colors">
                        <td className="p-3.5 font-mono text-slate-400">{p.id}</td>
                        <td className="p-3.5 font-bold text-white">
                          {p.seller_business_name || p.seller_name}
                        </td>
                        <td className="p-3.5 text-slate-300 max-w-xs truncate">
                          {p.listing_title || 'Breeder Profile'}
                        </td>
                        <td className="p-3.5">
                          <span className="px-2 py-0.5 rounded bg-ocean-900 text-[10px] text-cyanGlow">
                            {p.promotion_type} ({p.duration_days}d)
                          </span>
                        </td>
                        <td className="p-3.5 font-mono font-bold text-slate-200">
                          ₹{p.approved_amount_inr}
                        </td>
                        <td className="p-3.5 font-mono text-slate-300">
                          {perf.impressions}
                        </td>
                        <td className="p-3.5 font-mono text-amber-400">
                          {perf.clicks} clicks • {perf.purchase_requests + perf.whatsapp_clicks} leads
                        </td>
                        <td className="p-3.5">
                          {fb ? (
                            <span className="inline-flex items-center gap-1 text-amber-400 font-bold">
                              <Star className="w-3.5 h-3.5 fill-current" />
                              {fb.satisfaction_score} / 5
                            </span>
                          ) : (
                            <span className="text-[10px] text-slate-500 italic">No feedback</span>
                          )}
                        </td>
                        <td className="p-3.5">
                          <span className="text-[10px] px-2 py-0.5 rounded bg-ocean-950 text-slate-400 border border-ocean-800">
                            {p.status}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
