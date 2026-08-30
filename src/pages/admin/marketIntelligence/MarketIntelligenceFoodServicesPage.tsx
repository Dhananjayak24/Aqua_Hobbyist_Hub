import React, { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { marketIntelligenceService } from '../../../services/marketIntelligenceService';
import { MarketIntelligenceFilter } from '../../../types/marketIntelligence';
import { MarketIntelligenceHeader } from '../../../components/admin/marketIntelligence/MarketIntelligenceHeader';
import { MarketIntelligenceNav } from '../../../components/admin/marketIntelligence/MarketIntelligenceNav';
import {
  Utensils,
  Wrench,
} from 'lucide-react';

export const MarketIntelligenceFoodServicesPage: React.FC = () => {
  const [filter, setFilter] = useState<MarketIntelligenceFilter>({
    dateRange: 'LAST_30_DAYS',
    taluk: 'ALL',
    categoryId: 'ALL',
    speciesId: 'ALL',
  });

  const { foodBrands, services } = useMemo(
    () => marketIntelligenceService.getFoodAndServicesIntelligence(filter),
    [filter]
  );

  const handleExportCSV = () => {
    const csv = marketIntelligenceService.exportIntelligenceCSV('DEMAND', filter);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', `aqua_kudla_food_services_${filter.dateRange.toLowerCase()}.csv`);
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
          <span className="text-white">Food & Services</span>
        </div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-white font-heading">
          Fish Food Brands & Aquarium Services Intelligence
        </h1>
        <p className="text-xs sm:text-sm text-slate-400">
          Feed brand demand, nutritional ranges, and aquarium maintenance service requests across coastal Karnataka
        </p>
      </div>

      {/* Global Filter Bar */}
      <MarketIntelligenceHeader
        filter={filter}
        onFilterChange={setFilter}
        onExportCSV={handleExportCSV}
        exportTitle="Export CSV"
      />

      {/* Sub-Navigation */}
      <MarketIntelligenceNav />

      {/* Fish Food Brands Section */}
      <div className="glass-panel p-5 rounded-3xl border border-ocean-700/80 space-y-4 shadow-xl">
        <div className="flex items-center gap-2">
          <Utensils className="w-4 h-4 text-amber-400" />
          <h2 className="text-sm font-bold text-white uppercase tracking-wider">
            Fish Food Brands & Nutritional Demand
          </h2>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-300">
            <thead className="bg-ocean-900/90 text-[11px] font-bold text-slate-400 uppercase tracking-wider border-b border-ocean-800">
              <tr>
                <th className="py-3 px-4">Brand / Food Line</th>
                <th className="py-3 px-4 text-center">Active Listings</th>
                <th className="py-3 px-4 text-center">Active Sellers</th>
                <th className="py-3 px-4 text-center">Product Views</th>
                <th className="py-3 px-4 text-center">Purchase Requests</th>
                <th className="py-3 px-4">Observed Price Range</th>
                <th className="py-3 px-4 text-right">Protein Profile</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-ocean-800/60">
              {foodBrands.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-8 text-center text-slate-400 text-xs">
                    No food listings recorded matching filter parameters.
                  </td>
                </tr>
              ) : (
                foodBrands.map((fb) => (
                  <tr key={fb.brandName} className="hover:bg-ocean-900/40 transition-colors">
                    <td className="py-3 px-4 font-bold text-white">
                      {fb.brandName}
                    </td>

                    <td className="py-3 px-4 text-center text-slate-300">
                      {fb.listingsCount}
                    </td>

                    <td className="py-3 px-4 text-center font-semibold text-cyanGlow">
                      {fb.activeSellersCount}
                    </td>

                    <td className="py-3 px-4 text-center text-emerald-400 font-bold">
                      {fb.viewsCount}
                    </td>

                    <td className="py-3 px-4 text-center font-bold text-white">
                      {fb.purchaseRequestsCount}
                    </td>

                    <td className="py-3 px-4 text-slate-200">
                      ₹{fb.observedPriceRange.min} – ₹{fb.observedPriceRange.max}
                    </td>

                    <td className="py-3 px-4 text-right text-slate-400 text-[11px]">
                      {fb.proteinRange || 'Standard Profile'}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Aquarium Services Section */}
      <div className="glass-panel p-5 rounded-3xl border border-ocean-700/80 space-y-4 shadow-xl">
        <div className="flex items-center gap-2">
          <Wrench className="w-4 h-4 text-cyanGlow" />
          <h2 className="text-sm font-bold text-white uppercase tracking-wider">
            Aquarium Maintenance & Setup Services
          </h2>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-300">
            <thead className="bg-ocean-900/90 text-[11px] font-bold text-slate-400 uppercase tracking-wider border-b border-ocean-800">
              <tr>
                <th className="py-3 px-4">Service Type</th>
                <th className="py-3 px-4">Coverage Region</th>
                <th className="py-3 px-4 text-center">Searches</th>
                <th className="py-3 px-4 text-center">Views</th>
                <th className="py-3 px-4 text-center">Demand Broadcasts</th>
                <th className="py-3 px-4 text-center">Purchase Requests</th>
                <th className="py-3 px-4 text-right">Active Providers</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-ocean-800/60">
              {services.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-8 text-center text-slate-400 text-xs">
                    No aquarium services recorded for selected filters.
                  </td>
                </tr>
              ) : (
                services.map((srv) => (
                  <tr key={srv.serviceType} className="hover:bg-ocean-900/40 transition-colors">
                    <td className="py-3 px-4 font-bold text-white">
                      {srv.serviceType}
                    </td>

                    <td className="py-3 px-4 text-slate-300">
                      {srv.location}
                    </td>

                    <td className="py-3 px-4 text-center text-cyanGlow font-semibold">
                      {srv.searchesCount}
                    </td>

                    <td className="py-3 px-4 text-center text-slate-200">
                      {srv.viewsCount}
                    </td>

                    <td className="py-3 px-4 text-center text-amber-400 font-bold">
                      {srv.demandRequestsCount}
                    </td>

                    <td className="py-3 px-4 text-center font-bold text-emerald-400">
                      {srv.purchaseRequestsCount}
                    </td>

                    <td className="py-3 px-4 text-right font-bold text-white">
                      {srv.activeProvidersCount} provider(s)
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
