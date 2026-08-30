import React, { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { marketIntelligenceService } from '../../../services/marketIntelligenceService';
import { MarketIntelligenceFilter } from '../../../types/marketIntelligence';
import { MarketIntelligenceHeader } from '../../../components/admin/marketIntelligence/MarketIntelligenceHeader';
import { MarketIntelligenceNav } from '../../../components/admin/marketIntelligence/MarketIntelligenceNav';
import {
  Info,
} from 'lucide-react';

export const MarketIntelligencePricesPage: React.FC = () => {
  const [filter, setFilter] = useState<MarketIntelligenceFilter>({
    dateRange: 'LAST_30_DAYS',
    taluk: 'ALL',
    categoryId: 'ALL',
    speciesId: 'ALL',
  });

  const priceItems = useMemo(() => marketIntelligenceService.getPriceIntelligence(filter), [filter]);

  const handleExportCSV = () => {
    const csv = marketIntelligenceService.exportIntelligenceCSV('PRICES', filter);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', `aqua_kudla_price_intelligence_${filter.dateRange.toLowerCase()}.csv`);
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
          <span className="text-white">Price Intelligence</span>
        </div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-white font-heading">
          Observed Listing Prices & Buyer Budget Matching
        </h1>
        <p className="text-xs sm:text-sm text-slate-400">
          Listing price ranges, median price observations, and comparison with buyer requested budgets
        </p>
      </div>

      {/* Global Filter Bar */}
      <MarketIntelligenceHeader
        filter={filter}
        onFilterChange={setFilter}
        onExportCSV={handleExportCSV}
        exportTitle="Export Prices CSV"
      />

      {/* Sub-Navigation */}
      <MarketIntelligenceNav />

      {/* Pricing Methodology Note */}
      <div className="p-3.5 rounded-2xl bg-ocean-900/50 border border-ocean-800 text-xs text-slate-300 flex items-center gap-3">
        <Info className="w-4 h-4 text-cyanGlow flex-shrink-0" />
        <span className="text-[11px] text-slate-400">
          <strong>Terminology Notice:</strong> Prices shown represent <em>Observed Listing Price Ranges</em> in the marketplace. The platform does not process on-platform payments or set market values.
        </span>
      </div>

      {/* Price Table */}
      <div className="glass-panel rounded-3xl border border-ocean-700/80 overflow-hidden shadow-xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-300">
            <thead className="bg-ocean-900/90 text-[11px] font-bold text-slate-400 uppercase tracking-wider border-b border-ocean-800">
              <tr>
                <th className="py-3.5 px-4">Specimen / Category</th>
                <th className="py-3.5 px-4 text-center">Observations</th>
                <th className="py-3.5 px-4">Observed Listing Range</th>
                <th className="py-3.5 px-4 text-center">Median Price</th>
                <th className="py-3.5 px-4">Buyer Requested Budget</th>
                <th className="py-3.5 px-4 text-right">Price Band Distribution</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-ocean-800/60">
              {priceItems.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-12 text-center text-slate-400 text-xs">
                    No pricing observations available.
                  </td>
                </tr>
              ) : (
                priceItems.map((p) => (
                  <tr key={p.categoryOrVariety} className="hover:bg-ocean-900/40 transition-colors">
                    <td className="py-3.5 px-4 font-bold text-white max-w-xs">
                      {p.categoryOrVariety}
                      <span className="text-[10px] text-slate-400 block font-normal">{p.categoryName}</span>
                    </td>

                    <td className="py-3.5 px-4 text-center text-slate-300">
                      {p.observationsCount} listing(s)
                    </td>

                    <td className="py-3.5 px-4 font-semibold text-white">
                      ₹{p.minObservedPrice} – ₹{p.maxObservedPrice}
                    </td>

                    <td className="py-3.5 px-4 text-center">
                      <span className="font-extrabold text-cyanGlow bg-ocean-950 px-2.5 py-1 rounded-lg border border-ocean-800">
                        ₹{p.medianObservedPrice}
                      </span>
                    </td>

                    <td className="py-3.5 px-4">
                      {p.buyerRequestedMinBudget || p.buyerRequestedMaxBudget ? (
                        <div>
                          <div className="font-semibold text-amber-400">
                            ₹{p.buyerRequestedMinBudget || p.buyerRequestedMaxBudget} – ₹{p.buyerRequestedMaxBudget}
                          </div>
                          <span className="text-[10px] text-slate-500 block">
                            from {p.requestedBudgetsCount} buyer request(s)
                          </span>
                        </div>
                      ) : (
                        <span className="text-slate-500 italic text-[11px]">No broadcast requests</span>
                      )}
                    </td>

                    <td className="py-3.5 px-4 text-right">
                      <div className="flex items-center justify-end gap-1 text-[10px]">
                        {p.priceBandDistribution.map((b) => (
                          <span
                            key={b.band}
                            title={`${b.band}: ${b.count} listings`}
                            className={`px-1.5 py-0.5 rounded ${
                              b.count > 0 ? 'bg-cyan-950 text-cyan-300 border border-cyan-800' : 'bg-ocean-950 text-slate-600'
                            }`}
                          >
                            {b.band.split(' ')[0]}: {b.count}
                          </span>
                        ))}
                      </div>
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
