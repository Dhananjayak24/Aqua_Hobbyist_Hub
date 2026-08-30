import React, { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { marketIntelligenceService } from '../../../services/marketIntelligenceService';
import { MarketIntelligenceFilter } from '../../../types/marketIntelligence';
import { MarketIntelligenceHeader } from '../../../components/admin/marketIntelligence/MarketIntelligenceHeader';
import { MarketIntelligenceNav } from '../../../components/admin/marketIntelligence/MarketIntelligenceNav';
import {
  Info,
} from 'lucide-react';

export const MarketIntelligenceGapsPage: React.FC = () => {
  const [filter, setFilter] = useState<MarketIntelligenceFilter>({
    dateRange: 'LAST_30_DAYS',
    taluk: 'ALL',
    categoryId: 'ALL',
    speciesId: 'ALL',
  });

  const gapItems = useMemo(() => marketIntelligenceService.getDemandSupplyGaps(filter), [filter]);

  const handleExportCSV = () => {
    const csv = marketIntelligenceService.exportIntelligenceCSV('DEMAND', filter);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', `aqua_kudla_supply_gaps_${filter.dateRange.toLowerCase()}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const getQuadrantBadge = (quadrant: string) => {
    switch (quadrant) {
      case 'HIGH_DEMAND_LOW_SUPPLY':
        return (
          <span className="px-2.5 py-1 rounded-full text-[10px] font-extrabold bg-rose-950 text-rose-300 border border-rose-800 animate-pulse">
            SUPPLY GAP (HIGH PRIORITY)
          </span>
        );
      case 'HIGH_DEMAND_HIGH_SUPPLY':
        return (
          <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-emerald-950 text-emerald-300 border border-emerald-800">
            BALANCED ACTIVE MARKET
          </span>
        );
      case 'LOW_DEMAND_LOW_SUPPLY':
        return (
          <span className="px-2.5 py-1 rounded-full text-[10px] font-semibold bg-ocean-900 text-slate-400 border border-ocean-800">
            NICHE / DEVELOPING
          </span>
        );
      default:
        return (
          <span className="px-2.5 py-1 rounded-full text-[10px] font-semibold bg-amber-950 text-amber-300 border border-amber-800">
            SURPLUS SUPPLY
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
          <span className="text-white">Supply Gaps</span>
        </div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-white font-heading">
          Demand vs. Supply Gap Analysis
        </h1>
        <p className="text-xs sm:text-sm text-slate-400">
          Comparing observed buyer interest against active breeder listings to highlight unfulfilled coastal demand
        </p>
      </div>

      {/* Global Filter Bar */}
      <MarketIntelligenceHeader
        filter={filter}
        onFilterChange={setFilter}
        onExportCSV={handleExportCSV}
        exportTitle="Export Gaps CSV"
      />

      {/* Sub-Navigation */}
      <MarketIntelligenceNav />

      {/* Transparent Methodology Box */}
      <div className="p-4 rounded-2xl bg-ocean-900/60 border border-ocean-800 text-xs text-slate-300 flex items-start gap-3.5">
        <Info className="w-5 h-5 text-cyanGlow flex-shrink-0 mt-0.5" />
        <div className="space-y-1">
          <div className="font-bold text-white">Descriptive Matrix Classification</div>
          <p className="text-[11px] text-slate-400 leading-relaxed">
            Quadrants are calculated objectively by evaluating observed demand indicators (views, wishlists, searches, purchase requests) against active approved breeder listings and stock. No arbitrary opportunity scores are fabricated.
          </p>
        </div>
      </div>

      {/* Gap Table */}
      <div className="glass-panel rounded-3xl border border-ocean-700/80 overflow-hidden shadow-xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-300">
            <thead className="bg-ocean-900/90 text-[11px] font-bold text-slate-400 uppercase tracking-wider border-b border-ocean-800">
              <tr>
                <th className="py-3.5 px-4">Specimen / Variety</th>
                <th className="py-3.5 px-4 text-center">Demand Signals</th>
                <th className="py-3.5 px-4 text-center">Active Supply</th>
                <th className="py-3.5 px-4 text-center">Restock Alerts</th>
                <th className="py-3.5 px-4 text-center">Demand Broadcasts</th>
                <th className="py-3.5 px-4">Classification & Underlying Evidence</th>
                <th className="py-3.5 px-4 text-right">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-ocean-800/60">
              {gapItems.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-12 text-center text-slate-400 text-xs">
                    No catalog items meet the current filter criteria.
                  </td>
                </tr>
              ) : (
                gapItems.map((g) => (
                  <tr key={g.entityId} className="hover:bg-ocean-900/40 transition-colors">
                    <td className="py-3.5 px-4 font-bold text-white max-w-xs truncate">
                      {g.entityName}
                      <span className="text-[10px] text-slate-400 block font-normal">
                        {g.categoryName} {g.speciesName && `• ${g.speciesName}`}
                      </span>
                    </td>

                    <td className="py-3.5 px-4 text-center">
                      <span className="font-extrabold text-cyanGlow text-sm bg-ocean-950 px-2.5 py-1 rounded-lg border border-ocean-800 inline-block">
                        {g.demandSignalsCount}
                      </span>
                      <span className="text-[10px] text-slate-500 block">{g.uniqueInterestedUsers} unique users</span>
                    </td>

                    <td className="py-3.5 px-4 text-center">
                      <div className="font-bold text-white">{g.activeListingsCount} listing(s)</div>
                      <div className="text-[10px] text-slate-500">{g.activeSellersCount} breeder(s)</div>
                    </td>

                    <td className="py-3.5 px-4 text-center">
                      {g.availabilityRequestsCount > 0 ? (
                        <span className="text-amber-400 font-bold bg-amber-950/80 px-2 py-0.5 rounded border border-amber-800">
                          {g.availabilityRequestsCount}
                        </span>
                      ) : (
                        <span className="text-slate-600">0</span>
                      )}
                    </td>

                    <td className="py-3.5 px-4 text-center">
                      {g.demandRequestsCount > 0 ? (
                        <span className="text-rose-400 font-bold bg-rose-950/80 px-2 py-0.5 rounded border border-rose-800">
                          {g.demandRequestsCount}
                        </span>
                      ) : (
                        <span className="text-slate-600">0</span>
                      )}
                    </td>

                    <td className="py-3.5 px-4 max-w-md">
                      <div className="font-semibold text-slate-200 text-xs">{g.statusLabel}</div>
                      <div className="text-[11px] text-slate-400 leading-relaxed mt-0.5">
                        {g.evidenceSummary}
                      </div>
                    </td>

                    <td className="py-3.5 px-4 text-right">
                      {getQuadrantBadge(g.quadrant)}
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
