import React, { useState, useEffect } from 'react';
import { MonetizationNav } from '../../../components/admin/monetization/MonetizationNav';
import { dbService } from '../../../services/dbService';
import { monetizationService } from '../../../services/monetizationService';
import { PromotionRecord } from '../../../types/monetization';
import {
  Download,
  AlertTriangle,
  ShieldCheck,
} from 'lucide-react';

export const MonetizationPerformancePage: React.FC = () => {
  const [promotions, setPromotions] = useState<PromotionRecord[]>([]);
  const [selectedPlacement, setSelectedPlacement] = useState<string>('ALL');

  useEffect(() => {
    setPromotions(dbService.getPromotions());
  }, []);

  const filteredPromotions = promotions.filter((p) => {
    if (selectedPlacement !== 'ALL' && p.placement !== selectedPlacement) return false;
    return true;
  });

  const handleExportCSV = () => {
    const csv = monetizationService.exportCampaignsCSV(filteredPromotions);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `Aqua_Kudla_Campaign_Analytics_${new Date().toISOString().split('T')[0]}.csv`;
    link.click();
  };

  return (
    <div className="min-h-screen bg-ocean-950 text-slate-100 pb-16">
      <MonetizationNav />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-ocean-800">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-[11px] uppercase tracking-widest font-bold text-purple-400 bg-purple-950/80 px-2.5 py-0.5 rounded-full border border-purple-500/30">
                Campaign Analytics
              </span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-white font-heading mt-1">
              Promotion Telemetry & Lead Attribution
            </h1>
            <p className="text-xs text-slate-400 mt-0.5">
              Deep inspection of impressions, click-through rates, purchase inquiries, and WhatsApp breeder leads.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={handleExportCSV}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-ocean-850 hover:bg-ocean-800 text-slate-200 border border-ocean-700 text-xs font-semibold"
            >
              <Download className="w-4 h-4" />
              <span>Export Telemetry CSV</span>
            </button>
          </div>
        </div>

        {/* Organic vs Sponsored Isolation Assurance */}
        <div className="p-4 rounded-2xl bg-ocean-900/40 border border-ocean-750 text-xs text-slate-300 flex items-start gap-3">
          <ShieldCheck className="w-5 h-5 text-cyanGlow flex-shrink-0 mt-0.5" />
          <div className="space-y-1">
            <span className="font-bold text-white">Signal Integrity Assurance</span>
            <p className="text-[11px] text-slate-400 leading-relaxed">
              All promotional events carry <code>event_source: 'SPONSORED'</code>. They are mathematically isolated from Phase 6 & Phase 7 Market/Opportunity Intelligence demand calculations to prevent paid visibility from falsely inflating organic hobbyist demand scores.
            </p>
          </div>
        </div>

        {/* Filter Controls */}
        <div className="flex items-center gap-3">
          <span className="text-xs text-slate-400">Filter by Placement:</span>
          <select
            value={selectedPlacement}
            onChange={(e) => setSelectedPlacement(e.target.value)}
            className="px-3 py-1.5 rounded-xl bg-ocean-900 border border-ocean-700 text-white text-xs"
          >
            <option value="ALL">All Placements ({promotions.length})</option>
            <option value="HOMEPAGE">Homepage</option>
            <option value="SEARCH_RESULTS">Search Results</option>
            <option value="CATEGORY_PAGE">Category Browse</option>
            <option value="LOCATION_PAGE">Location Hub</option>
          </select>
        </div>

        {/* Campaign Analytics Table */}
        <div className="rounded-2xl glass-panel border border-ocean-800 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-ocean-900/80 text-slate-300 uppercase tracking-wider font-semibold text-[10px] border-b border-ocean-800">
                <tr>
                  <th className="p-3.5">Campaign ID</th>
                  <th className="p-3.5">Seller</th>
                  <th className="p-3.5">Listing Title</th>
                  <th className="p-3.5">Placement</th>
                  <th className="p-3.5 text-center">Impressions</th>
                  <th className="p-3.5 text-center">Clicks</th>
                  <th className="p-3.5 text-center">CTR</th>
                  <th className="p-3.5 text-center">Purchase Requests</th>
                  <th className="p-3.5 text-center">WhatsApp Leads</th>
                  <th className="p-3.5">Sample Quality</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-ocean-850">
                {filteredPromotions.map((p) => {
                  const perf = monetizationService.getCampaignPerformance(p.id);

                  return (
                    <tr key={p.id} className="hover:bg-ocean-900/40 transition-colors">
                      <td className="p-3.5 font-mono text-slate-400">{p.id}</td>
                      <td className="p-3.5 font-bold text-white">
                        {p.seller_business_name || p.seller_name}
                      </td>
                      <td className="p-3.5 text-slate-300 max-w-xs truncate">
                        {p.listing_title || 'Breeder Profile'}
                      </td>
                      <td className="p-3.5 text-slate-300 font-semibold">{p.placement}</td>
                      <td className="p-3.5 text-center font-mono font-bold text-slate-200">
                        {perf.impressions}
                      </td>
                      <td className="p-3.5 text-center font-mono font-bold text-cyanGlow">
                        {perf.clicks}
                      </td>
                      <td className="p-3.5 text-center font-mono font-bold text-purple-400">
                        {perf.ctr}%
                      </td>
                      <td className="p-3.5 text-center font-mono font-bold text-amber-400">
                        {perf.purchase_requests}
                      </td>
                      <td className="p-3.5 text-center font-mono font-bold text-emerald-400">
                        {perf.whatsapp_clicks}
                      </td>
                      <td className="p-3.5">
                        {perf.sample_size_limited ? (
                          <span className="inline-flex items-center gap-1 text-[10px] text-amber-400 bg-amber-950/60 px-2 py-0.5 rounded border border-amber-500/30">
                            <AlertTriangle className="w-3 h-3" />
                            N &lt; 100
                          </span>
                        ) : (
                          <span className="text-[10px] text-emerald-400 bg-emerald-950/60 px-2 py-0.5 rounded border border-emerald-500/30">
                            Robust
                          </span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};
