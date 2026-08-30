import React, { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { marketIntelligenceService } from '../../../services/marketIntelligenceService';
import { MarketIntelligenceFilter } from '../../../types/marketIntelligence';
import { MarketIntelligenceHeader } from '../../../components/admin/marketIntelligence/MarketIntelligenceHeader';
import { MarketIntelligenceNav } from '../../../components/admin/marketIntelligence/MarketIntelligenceNav';


export const MarketIntelligenceSupplyPage: React.FC = () => {
  const [filter, setFilter] = useState<MarketIntelligenceFilter>({
    dateRange: 'LAST_30_DAYS',
    taluk: 'ALL',
    categoryId: 'ALL',
    speciesId: 'ALL',
  });

  const {
    supplyItems,
    totalActiveListings,
    totalActiveSellers,
    totalAvailableStock,
    outOfStockCount,
    singleSellerCount,
  } = useMemo(() => marketIntelligenceService.getSupplyIntelligence(filter), [filter]);

  const handleExportCSV = () => {
    const csv = marketIntelligenceService.exportIntelligenceCSV('SUPPLY', filter);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', `aqua_kudla_supply_intelligence_${filter.dateRange.toLowerCase()}.csv`);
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
          <span className="text-white">Supply & Breeder Competition</span>
        </div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-white font-heading">
          Marketplace Supply & Stock Distribution
        </h1>
        <p className="text-xs sm:text-sm text-slate-400">
          Approved breeders, active stock, single-breeder dependencies, and price bands across varieties
        </p>
      </div>

      {/* Global Filter Bar */}
      <MarketIntelligenceHeader
        filter={filter}
        onFilterChange={setFilter}
        onExportCSV={handleExportCSV}
        exportTitle="Export Supply CSV"
      />

      {/* Sub-Navigation */}
      <MarketIntelligenceNav />

      {/* Summary KPI Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3.5">
        <div className="glass-panel p-4 rounded-2xl border border-ocean-700/80 space-y-1 shadow-lg">
          <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
            Active Verified Breeders
          </div>
          <div className="text-2xl font-extrabold text-white">{totalActiveSellers}</div>
          <div className="text-[11px] text-slate-500">Approved across coastal taluks</div>
        </div>

        <div className="glass-panel p-4 rounded-2xl border border-ocean-700/80 space-y-1 shadow-lg">
          <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
            Active Approved Listings
          </div>
          <div className="text-2xl font-extrabold text-cyanGlow">{totalActiveListings}</div>
          <div className="text-[11px] text-slate-500">Published on marketplace</div>
        </div>

        <div className="glass-panel p-4 rounded-2xl border border-ocean-700/80 space-y-1 shadow-lg">
          <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
            Total Available Stock
          </div>
          <div className="text-2xl font-extrabold text-emerald-400">{totalAvailableStock}</div>
          <div className="text-[11px] text-slate-500">Reported units / pairs</div>
        </div>

        <div className="glass-panel p-4 rounded-2xl border border-ocean-700/80 space-y-1 shadow-lg">
          <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
            Single-Breeder Varieties
          </div>
          <div className="text-2xl font-extrabold text-amber-400">{singleSellerCount}</div>
          <div className="text-[11px] text-slate-500">Only 1 active seller</div>
        </div>

        <div className="glass-panel p-4 rounded-2xl border border-ocean-700/80 space-y-1 shadow-lg">
          <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
            Out-of-Stock Listings
          </div>
          <div className="text-2xl font-extrabold text-rose-400">{outOfStockCount}</div>
          <div className="text-[11px] text-slate-500">0 stock available</div>
        </div>
      </div>

      {/* Supply Distribution Table */}
      <div className="glass-panel rounded-3xl border border-ocean-700/80 overflow-hidden shadow-xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-300">
            <thead className="bg-ocean-900/90 text-[11px] font-bold text-slate-400 uppercase tracking-wider border-b border-ocean-800">
              <tr>
                <th className="py-3.5 px-4">Variety / Catalog Group</th>
                <th className="py-3.5 px-4">Category</th>
                <th className="py-3.5 px-4 text-center">Active Breeders</th>
                <th className="py-3.5 px-4 text-center">Listings</th>
                <th className="py-3.5 px-4 text-center">Available Stock</th>
                <th className="py-3.5 px-4 text-center">Out of Stock</th>
                <th className="py-3.5 px-4">Observed Price Range</th>
                <th className="py-3.5 px-4 text-right">Supply Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-ocean-800/60">
              {supplyItems.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-12 text-center text-slate-400 text-xs">
                    No active listings match the selected filters.
                  </td>
                </tr>
              ) : (
                supplyItems.map((s) => (
                  <tr key={s.id} className="hover:bg-ocean-900/40 transition-colors">
                    <td className="py-3.5 px-4 font-bold text-white max-w-xs truncate">
                      {s.title}
                      {s.speciesName && (
                        <span className="text-[10px] text-slate-400 block font-normal">
                          {s.speciesName}
                        </span>
                      )}
                    </td>

                    <td className="py-3.5 px-4 text-slate-300">
                      {s.categoryName}
                    </td>

                    <td className="py-3.5 px-4 text-center font-bold text-white">
                      {s.activeSellersCount}
                    </td>

                    <td className="py-3.5 px-4 text-center font-semibold text-cyanGlow">
                      {s.activeListingsCount}
                    </td>

                    <td className="py-3.5 px-4 text-center font-bold text-emerald-400">
                      {s.totalAvailableStock}
                    </td>

                    <td className="py-3.5 px-4 text-center">
                      {s.outOfStockListingsCount > 0 ? (
                        <span className="text-rose-400 font-bold">{s.outOfStockListingsCount}</span>
                      ) : (
                        <span className="text-slate-600">0</span>
                      )}
                    </td>

                    <td className="py-3.5 px-4">
                      <div className="font-semibold text-white">
                        ₹{s.minPrice} – ₹{s.maxPrice}
                      </div>
                      <div className="text-[10px] text-slate-500">
                        Median: ₹{s.medianPrice}
                      </div>
                    </td>

                    <td className="py-3.5 px-4 text-right">
                      {s.isSingleSeller ? (
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-950 text-amber-300 border border-amber-800">
                          SINGLE BREEDER
                        </span>
                      ) : (
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-950 text-emerald-300 border border-emerald-800">
                          MULTI-BREEDER
                        </span>
                      )}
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
