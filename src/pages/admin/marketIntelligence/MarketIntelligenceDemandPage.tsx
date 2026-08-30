import React, { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { marketIntelligenceService } from '../../../services/marketIntelligenceService';
import { MarketIntelligenceFilter } from '../../../types/marketIntelligence';
import { MarketIntelligenceHeader } from '../../../components/admin/marketIntelligence/MarketIntelligenceHeader';
import { MarketIntelligenceNav } from '../../../components/admin/marketIntelligence/MarketIntelligenceNav';
import {
  Info,
} from 'lucide-react';

export const MarketIntelligenceDemandPage: React.FC = () => {
  const [filter, setFilter] = useState<MarketIntelligenceFilter>({
    dateRange: 'LAST_30_DAYS',
    taluk: 'ALL',
    categoryId: 'ALL',
    speciesId: 'ALL',
  });

  const demandItems = useMemo(() => marketIntelligenceService.getDemandIntelligence(filter), [filter]);

  const handleExportCSV = () => {
    const csv = marketIntelligenceService.exportIntelligenceCSV('DEMAND', filter);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', `aqua_kudla_demand_intelligence_${filter.dateRange.toLowerCase()}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const getConfidenceBadge = (tier: string) => {
    switch (tier) {
      case 'STRONG':
        return (
          <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-950 text-emerald-300 border border-emerald-800">
            STRONG SIGNAL
          </span>
        );
      case 'OBSERVED':
        return (
          <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-cyan-950 text-cyanGlow border border-aqua-500/40">
            OBSERVED
          </span>
        );
      case 'LIMITED':
        return (
          <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-950 text-amber-300 border border-amber-800">
            LIMITED (N &lt; 20)
          </span>
        );
      default:
        return (
          <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-ocean-900 text-slate-400 border border-ocean-800">
            INSUFFICIENT (N &lt; 5)
          </span>
        );
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <div className="flex items-center gap-2 text-xs text-slate-400 mb-1">
          <Link to="/admin/market-intelligence" className="hover:text-cyanGlow">
            Market Intelligence
          </Link>
          <span>/</span>
          <span className="text-white">Demand Intelligence</span>
        </div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-white font-heading">
          Buyer Demand & Attention Rankings
        </h1>
        <p className="text-xs sm:text-sm text-slate-400">
          Ranked catalog specimens, varieties, and products by actual observed buyer engagement
        </p>
      </div>

      {/* Global Filter Bar */}
      <MarketIntelligenceHeader
        filter={filter}
        onFilterChange={setFilter}
        onExportCSV={handleExportCSV}
        exportTitle="Export Demand CSV"
      />

      {/* Sub-Navigation */}
      <MarketIntelligenceNav />

      {/* Demand Signal Definition Note */}
      <div className="p-3.5 rounded-2xl bg-ocean-900/50 border border-ocean-800 text-xs text-slate-300 flex items-center gap-3">
        <Info className="w-4 h-4 text-cyanGlow flex-shrink-0" />
        <span className="text-[11px] text-slate-400">
          <strong>Demand Signals Metric:</strong> Total observed count of searches, product views, wishlist additions, cart additions, Buy Now intents, purchase requests, restock alerts, and buyer broadcasts.
        </span>
      </div>

      {/* Demand Table */}
      <div className="glass-panel rounded-3xl border border-ocean-700/80 overflow-hidden shadow-xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-300">
            <thead className="bg-ocean-900/90 text-[11px] font-bold text-slate-400 uppercase tracking-wider border-b border-ocean-800">
              <tr>
                <th className="py-3.5 px-4"># Rank</th>
                <th className="py-3.5 px-4">Specimen / Variety / Product</th>
                <th className="py-3.5 px-4">Category / Species</th>
                <th className="py-3.5 px-4 text-center">Total Signals</th>
                <th className="py-3.5 px-4 text-center">Views</th>
                <th className="py-3.5 px-4 text-center">Wishlists</th>
                <th className="py-3.5 px-4 text-center">Buy Now / Reqs</th>
                <th className="py-3.5 px-4">Top Taluk</th>
                <th className="py-3.5 px-4">Active Breeders</th>
                <th className="py-3.5 px-4 text-right">Data Strength</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-ocean-800/60">
              {demandItems.length === 0 ? (
                <tr>
                  <td colSpan={10} className="py-12 text-center text-slate-400 text-xs">
                    No demand signals recorded for the selected filter parameters.
                  </td>
                </tr>
              ) : (
                demandItems.map((item, idx) => (
                  <tr key={item.id} className="hover:bg-ocean-900/40 transition-colors">
                    <td className="py-3.5 px-4 font-mono text-slate-500 font-bold">
                      #{idx + 1}
                    </td>

                    <td className="py-3.5 px-4 font-bold text-white max-w-xs truncate">
                      {item.title}
                    </td>

                    <td className="py-3.5 px-4">
                      <div className="text-slate-200">{item.categoryName}</div>
                      {item.speciesName && (
                        <div className="text-[10px] text-slate-500">{item.speciesName}</div>
                      )}
                    </td>

                    <td className="py-3.5 px-4 text-center">
                      <span className="font-extrabold text-cyanGlow text-sm bg-ocean-950 px-2.5 py-1 rounded-lg border border-ocean-800 inline-block">
                        {item.totalDemandSignals}
                      </span>
                    </td>

                    <td className="py-3.5 px-4 text-center text-slate-300 font-medium">
                      {item.viewsCount}
                      <span className="text-[10px] text-slate-500 block">({item.uniqueViewers} users)</span>
                    </td>

                    <td className="py-3.5 px-4 text-center text-rose-300 font-medium">
                      {item.wishlistCount}
                      <span className="text-[10px] text-slate-500 block">{item.cartCount} in carts</span>
                    </td>

                    <td className="py-3.5 px-4 text-center">
                      <div className="font-bold text-emerald-400">{item.purchaseRequestsCount} reqs</div>
                      <div className="text-[10px] text-slate-500">{item.buyNowCount} buy clicks</div>
                    </td>

                    <td className="py-3.5 px-4 font-medium text-slate-300">
                      {item.topTaluk || '—'}
                    </td>

                    <td className="py-3.5 px-4 text-slate-300">
                      <span className="font-bold text-white">{item.activeSellersCount}</span> seller(s)
                      <span className="text-[10px] text-slate-500 block">({item.activeListingsCount} listings)</span>
                    </td>

                    <td className="py-3.5 px-4 text-right">
                      {getConfidenceBadge(item.confidence)}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
