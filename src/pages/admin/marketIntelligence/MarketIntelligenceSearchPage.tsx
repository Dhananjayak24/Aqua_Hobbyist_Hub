import React, { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { marketIntelligenceService } from '../../../services/marketIntelligenceService';
import { MarketIntelligenceFilter } from '../../../types/marketIntelligence';
import { MarketIntelligenceHeader } from '../../../components/admin/marketIntelligence/MarketIntelligenceHeader';
import { MarketIntelligenceNav } from '../../../components/admin/marketIntelligence/MarketIntelligenceNav';
import {
  Search,
  AlertTriangle,
} from 'lucide-react';

export const MarketIntelligenceSearchPage: React.FC = () => {
  const [filter, setFilter] = useState<MarketIntelligenceFilter>({
    dateRange: 'LAST_30_DAYS',
    taluk: 'ALL',
    categoryId: 'ALL',
    speciesId: 'ALL',
  });

  const [minZeroThreshold, setMinZeroThreshold] = useState<number>(1);

  const { searches, zeroResultOpportunities, taxonomyMappingRatePct, totalSearchCount } = useMemo(
    () => marketIntelligenceService.getSearchIntelligence(filter, minZeroThreshold),
    [filter, minZeroThreshold]
  );

  const handleExportCSV = () => {
    const csv = marketIntelligenceService.exportIntelligenceCSV('SEARCH', filter);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', `aqua_kudla_search_intelligence_${filter.dateRange.toLowerCase()}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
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
          <span className="text-white">Search Intelligence</span>
        </div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-white font-heading">
          Search Discovery & Unfulfilled Queries
        </h1>
        <p className="text-xs sm:text-sm text-slate-400">
          User-typed search terms, query frequency, and unmet zero-result searches across coastal regions
        </p>
      </div>

      {/* Global Filter Bar */}
      <MarketIntelligenceHeader
        filter={filter}
        onFilterChange={setFilter}
        onExportCSV={handleExportCSV}
        exportTitle="Export Searches CSV"
      />

      {/* Sub-Navigation */}
      <MarketIntelligenceNav />

      {/* Search Taxonomy Metrics Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
        <div className="glass-panel p-4 rounded-2xl border border-ocean-700/80 space-y-1 shadow-lg">
          <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
            Total Search Events
          </div>
          <div className="text-2xl font-extrabold text-white">{totalSearchCount}</div>
          <div className="text-[11px] text-slate-500">{searches.length} distinct query clusters</div>
        </div>

        <div className="glass-panel p-4 rounded-2xl border border-ocean-700/80 space-y-1 shadow-lg">
          <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
            Taxonomy Catalog Mapping Rate
          </div>
          <div className="text-2xl font-extrabold text-cyanGlow">{taxonomyMappingRatePct}%</div>
          <div className="text-[11px] text-slate-500">Queries matching structured species / category</div>
        </div>

        <div className="glass-panel p-4 rounded-2xl border border-ocean-700/80 space-y-1 shadow-lg">
          <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
            Zero-Result Search Terms
          </div>
          <div className="text-2xl font-extrabold text-rose-400">{zeroResultOpportunities.length}</div>
          <div className="text-[11px] text-slate-500">Queries with 0 matching listings found</div>
        </div>
      </div>

      {/* Unfulfilled Zero-Result Searches Section */}
      <div className="glass-panel p-5 rounded-3xl border border-rose-900/40 space-y-4 shadow-xl">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-rose-400" />
            <h2 className="text-sm font-bold text-white uppercase tracking-wider">
              Unfulfilled Zero-Result Opportunities
            </h2>
          </div>

          <div className="flex items-center gap-2 text-xs">
            <span className="text-slate-400">Min Zero Count:</span>
            <select
              value={minZeroThreshold}
              onChange={(e) => setMinZeroThreshold(Number(e.target.value))}
              className="bg-ocean-900 border border-ocean-800 rounded-lg px-2 py-1 text-slate-200 text-xs"
            >
              <option value={1}>≥ 1 Search</option>
              <option value={3}>≥ 3 Searches</option>
              <option value={5}>≥ 5 Searches (Default)</option>
              <option value={10}>≥ 10 Searches</option>
            </select>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-300">
            <thead className="bg-ocean-900/90 text-[11px] font-bold text-slate-400 uppercase tracking-wider border-b border-ocean-800">
              <tr>
                <th className="py-3 px-4">Search Term (User Text)</th>
                <th className="py-3 px-4 text-center">Zero Results</th>
                <th className="py-3 px-4 text-center">Unique Searchers</th>
                <th className="py-3 px-4">Top Location</th>
                <th className="py-3 px-4">Demand Broadcasts</th>
                <th className="py-3 px-4 text-right">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-ocean-800/60">
              {zeroResultOpportunities.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-8 text-center text-xs text-slate-500">
                    No zero-result searches found meeting threshold ({minZeroThreshold}+).
                  </td>
                </tr>
              ) : (
                zeroResultOpportunities.map((z) => (
                  <tr key={z.normalizedQuery} className="hover:bg-ocean-900/40 transition-colors">
                    <td className="py-3 px-4 font-bold text-white">
                      "{z.searchQuery}"
                      <span className="text-[10px] text-slate-500 block font-mono">
                        normalized: {z.normalizedQuery}
                      </span>
                    </td>

                    <td className="py-3 px-4 text-center">
                      <span className="px-2.5 py-1 rounded-lg bg-rose-950/80 text-rose-300 border border-rose-800 font-bold">
                        {z.zeroResultCount}
                      </span>
                    </td>

                    <td className="py-3 px-4 text-center text-slate-300">
                      {z.uniqueUsers} user(s)
                    </td>

                    <td className="py-3 px-4 text-slate-300">
                      {z.topTaluk || 'Coastal Region'}
                    </td>

                    <td className="py-3 px-4 text-slate-300">
                      {z.demandRequestsCount > 0 ? (
                        <span className="text-amber-400 font-semibold">{z.demandRequestsCount} "I Want This"</span>
                      ) : (
                        <span className="text-slate-600">0</span>
                      )}
                    </td>

                    <td className="py-3 px-4 text-right">
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-rose-950 text-rose-300 border border-rose-800">
                        UNMET DEMAND
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Complete Search Volume Rankings */}
      <div className="glass-panel p-5 rounded-3xl border border-ocean-700/80 space-y-4 shadow-xl">
        <div className="flex items-center gap-2">
          <Search className="w-4 h-4 text-cyanGlow" />
          <h2 className="text-sm font-bold text-white uppercase tracking-wider">
            All Observed Search Keywords
          </h2>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-300">
            <thead className="bg-ocean-900/90 text-[11px] font-bold text-slate-400 uppercase tracking-wider border-b border-ocean-800">
              <tr>
                <th className="py-3 px-4">Search Term</th>
                <th className="py-3 px-4 text-center">Frequency</th>
                <th className="py-3 px-4 text-center">Unique Searchers</th>
                <th className="py-3 px-4">Mapped Catalog Entity</th>
                <th className="py-3 px-4">Top Taluk</th>
                <th className="py-3 px-4 text-right">Confidence</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-ocean-800/60">
              {searches.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-8 text-center text-xs text-slate-500">
                    No searches recorded for selected filters.
                  </td>
                </tr>
              ) : (
                searches.map((s) => (
                  <tr key={s.normalizedQuery} className="hover:bg-ocean-900/40 transition-colors">
                    <td className="py-3 px-4 font-bold text-white">
                      "{s.searchQuery}"
                    </td>

                    <td className="py-3 px-4 text-center">
                      <span className="font-extrabold text-cyanGlow bg-ocean-950 px-2 py-0.5 rounded border border-ocean-800">
                        {s.count}
                      </span>
                    </td>

                    <td className="py-3 px-4 text-center text-slate-300">
                      {s.uniqueUsers}
                    </td>

                    <td className="py-3 px-4 text-slate-300">
                      {s.relatedSpeciesName || s.relatedCategoryName ? (
                        <span className="text-cyan-300">
                          {s.relatedSpeciesName || s.relatedCategoryName}
                        </span>
                      ) : (
                        <span className="text-slate-500 italic">Free text</span>
                      )}
                    </td>

                    <td className="py-3 px-4 text-slate-300">
                      {s.topTaluk || '—'}
                    </td>

                    <td className="py-3 px-4 text-right text-slate-400 font-mono text-[10px]">
                      N = {s.count} ({s.confidence})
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
