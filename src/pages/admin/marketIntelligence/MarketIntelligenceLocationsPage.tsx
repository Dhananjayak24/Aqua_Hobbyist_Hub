import React, { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { marketIntelligenceService } from '../../../services/marketIntelligenceService';
import { MarketIntelligenceFilter } from '../../../types/marketIntelligence';
import { MarketIntelligenceHeader } from '../../../components/admin/marketIntelligence/MarketIntelligenceHeader';
import { MarketIntelligenceNav } from '../../../components/admin/marketIntelligence/MarketIntelligenceNav';
import {
  ArrowRightLeft,
} from 'lucide-react';

export const MarketIntelligenceLocationsPage: React.FC = () => {
  const [filter, setFilter] = useState<MarketIntelligenceFilter>({
    dateRange: 'LAST_30_DAYS',
    taluk: 'ALL',
    categoryId: 'ALL',
    speciesId: 'ALL',
  });

  const [compareLocationA, setCompareLocationA] = useState<string>('Mangalore');
  const [compareLocationB, setCompareLocationB] = useState<string>('Puttur');

  const locations = useMemo(() => marketIntelligenceService.getLocationIntelligence(filter), [filter]);

  const locAData = useMemo(() => locations.find((l) => l.taluk === compareLocationA) || locations[0], [locations, compareLocationA]);
  const locBData = useMemo(() => locations.find((l) => l.taluk === compareLocationB) || locations[1], [locations, compareLocationB]);

  const handleExportCSV = () => {
    const csv = marketIntelligenceService.exportIntelligenceCSV('LOCATIONS', filter);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', `aqua_kudla_location_intelligence_${filter.dateRange.toLowerCase()}.csv`);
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
          <span className="text-white">Location Intelligence</span>
        </div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-white font-heading">
          Coastal Location & Taluk Intelligence
        </h1>
        <p className="text-xs sm:text-sm text-slate-400">
          Geographic demand distribution, normalized intent rates, and localized breeder supply density
        </p>
      </div>

      {/* Global Filter Bar */}
      <MarketIntelligenceHeader
        filter={filter}
        onFilterChange={setFilter}
        onExportCSV={handleExportCSV}
        exportTitle="Export Locations CSV"
      />

      {/* Sub-Navigation */}
      <MarketIntelligenceNav />

      {/* Location Comparison Tool */}
      <div className="glass-panel p-5 rounded-3xl border border-ocean-700/80 space-y-4 shadow-xl">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <ArrowRightLeft className="w-4 h-4 text-cyanGlow" />
            <h2 className="text-sm font-bold text-white uppercase tracking-wider">
              Taluk Side-by-Side Comparison Tool
            </h2>
          </div>

          <div className="flex items-center gap-2 text-xs">
            <select
              value={compareLocationA}
              onChange={(e) => setCompareLocationA(e.target.value)}
              className="bg-ocean-900 border border-ocean-800 rounded-lg px-2.5 py-1.5 text-cyanGlow font-semibold text-xs"
            >
              {locations.map((l) => (
                <option key={l.taluk} value={l.taluk}>
                  Taluk A: {l.taluk}
                </option>
              ))}
            </select>
            <span className="text-slate-500 font-bold">vs</span>
            <select
              value={compareLocationB}
              onChange={(e) => setCompareLocationB(e.target.value)}
              className="bg-ocean-900 border border-ocean-800 rounded-lg px-2.5 py-1.5 text-emerald-400 font-semibold text-xs"
            >
              {locations.map((l) => (
                <option key={l.taluk} value={l.taluk}>
                  Taluk B: {l.taluk}
                </option>
              ))}
            </select>
          </div>
        </div>

        {locAData && locBData && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Card Location A */}
            <div className="p-4 rounded-2xl bg-ocean-950/80 border border-cyan-500/30 space-y-3">
              <div className="flex items-center justify-between border-b border-ocean-800 pb-2">
                <div>
                  <h3 className="font-extrabold text-cyanGlow text-base">{locAData.taluk}</h3>
                  <span className="text-[10px] text-slate-400">{locAData.district}</span>
                </div>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-cyan-950 text-cyan-300 border border-cyan-800">
                  {locAData.requestsPer100Sessions} reqs / 100 sessions
                </span>
              </div>

              <div className="grid grid-cols-3 gap-2 text-xs">
                <div>
                  <span className="text-[10px] text-slate-500 block">Traffic Sessions</span>
                  <strong className="text-white">{locAData.sessionsCount}</strong>
                </div>
                <div>
                  <span className="text-[10px] text-slate-500 block">Searches</span>
                  <strong className="text-white">{locAData.searchesCount}</strong>
                </div>
                <div>
                  <span className="text-[10px] text-slate-500 block">Purchase Reqs</span>
                  <strong className="text-emerald-400 font-bold">{locAData.purchaseRequestsCount}</strong>
                </div>
                <div>
                  <span className="text-[10px] text-slate-500 block">Active Breeders</span>
                  <strong className="text-white">{locAData.activeSellersCount}</strong>
                </div>
                <div>
                  <span className="text-[10px] text-slate-500 block">Active Listings</span>
                  <strong className="text-white">{locAData.activeListingsCount}</strong>
                </div>
                <div>
                  <span className="text-[10px] text-slate-500 block">Top Demanded</span>
                  <strong className="text-cyanGlow">{locAData.topDemandedSpecies || '—'}</strong>
                </div>
              </div>
            </div>

            {/* Card Location B */}
            <div className="p-4 rounded-2xl bg-ocean-950/80 border border-emerald-500/30 space-y-3">
              <div className="flex items-center justify-between border-b border-ocean-800 pb-2">
                <div>
                  <h3 className="font-extrabold text-emerald-400 text-base">{locBData.taluk}</h3>
                  <span className="text-[10px] text-slate-400">{locBData.district}</span>
                </div>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-950 text-emerald-300 border border-emerald-800">
                  {locBData.requestsPer100Sessions} reqs / 100 sessions
                </span>
              </div>

              <div className="grid grid-cols-3 gap-2 text-xs">
                <div>
                  <span className="text-[10px] text-slate-500 block">Traffic Sessions</span>
                  <strong className="text-white">{locBData.sessionsCount}</strong>
                </div>
                <div>
                  <span className="text-[10px] text-slate-500 block">Searches</span>
                  <strong className="text-white">{locBData.searchesCount}</strong>
                </div>
                <div>
                  <span className="text-[10px] text-slate-500 block">Purchase Reqs</span>
                  <strong className="text-emerald-400 font-bold">{locBData.purchaseRequestsCount}</strong>
                </div>
                <div>
                  <span className="text-[10px] text-slate-500 block">Active Breeders</span>
                  <strong className="text-white">{locBData.activeSellersCount}</strong>
                </div>
                <div>
                  <span className="text-[10px] text-slate-500 block">Active Listings</span>
                  <strong className="text-white">{locBData.activeListingsCount}</strong>
                </div>
                <div>
                  <span className="text-[10px] text-slate-500 block">Top Demanded</span>
                  <strong className="text-cyanGlow">{locBData.topDemandedSpecies || '—'}</strong>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Complete Taluk Rankings Table */}
      <div className="glass-panel rounded-3xl border border-ocean-700/80 overflow-hidden shadow-xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-300">
            <thead className="bg-ocean-900/90 text-[11px] font-bold text-slate-400 uppercase tracking-wider border-b border-ocean-800">
              <tr>
                <th className="py-3.5 px-4">Taluk Region</th>
                <th className="py-3.5 px-4">District</th>
                <th className="py-3.5 px-4 text-center">Sessions</th>
                <th className="py-3.5 px-4 text-center">Searches</th>
                <th className="py-3.5 px-4 text-center">Purchase Requests</th>
                <th className="py-3.5 px-4 text-center">Normalized Intent Rate</th>
                <th className="py-3.5 px-4 text-center">Active Breeders</th>
                <th className="py-3.5 px-4 text-right">Top Demanded Species</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-ocean-800/60">
              {locations.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-12 text-center text-slate-400 text-xs">
                    No location telemetry recorded.
                  </td>
                </tr>
              ) : (
                locations.map((loc) => (
                  <tr key={loc.taluk} className="hover:bg-ocean-900/40 transition-colors">
                    <td className="py-3.5 px-4 font-bold text-white">
                      {loc.taluk}
                    </td>

                    <td className="py-3.5 px-4 text-slate-300">
                      {loc.district}
                    </td>

                    <td className="py-3.5 px-4 text-center text-slate-200">
                      {loc.sessionsCount}
                    </td>

                    <td className="py-3.5 px-4 text-center text-cyanGlow font-semibold">
                      {loc.searchesCount}
                    </td>

                    <td className="py-3.5 px-4 text-center font-bold text-white">
                      {loc.purchaseRequestsCount}
                    </td>

                    <td className="py-3.5 px-4 text-center">
                      <span className="font-extrabold text-emerald-400 bg-emerald-950/80 px-2.5 py-1 rounded-lg border border-emerald-800 inline-block">
                        {loc.requestsPer100Sessions} reqs / 100 sessions
                      </span>
                    </td>

                    <td className="py-3.5 px-4 text-center text-slate-300">
                      <span className="font-bold text-white">{loc.activeSellersCount}</span>
                      <span className="text-[10px] text-slate-500 block">({loc.activeListingsCount} listings)</span>
                    </td>

                    <td className="py-3.5 px-4 text-right font-medium text-cyanGlow">
                      {loc.topDemandedSpecies || '—'}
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
