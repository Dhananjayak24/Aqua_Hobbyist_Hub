import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { dbService } from '../../services/dbService';
import { realtimeService } from '../../services/realtimeService';
import { isSupabaseConfigured } from '../../lib/supabase';
import {
  Radar,
  ArrowLeft,
  Users,
  TrendingUp,
  PlusCircle,
  MapPin,
  Sparkles,
  Search,
} from 'lucide-react';

export const SellerDemandPage: React.FC = () => {
  const navigate = useNavigate();
  const [selectedTaluk, setSelectedTaluk] = useState<string>('ALL');
  const [selectedCategory, setSelectedCategory] = useState<string>('ALL');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [, setRefreshKey] = useState<number>(0);

  useEffect(() => {
    const unsubDb = dbService.subscribe(() => {
      setRefreshKey((k) => k + 1);
    });

    let unsubDemand = () => {};
    if (isSupabaseConfigured()) {
      dbService
        .syncWithSupabase()
        .then(() => setRefreshKey((k) => k + 1))
        .catch(() => {});

      unsubDemand = realtimeService.subscribeToDemandRequests(() => {
        dbService
          .syncWithSupabase()
          .then(() => setRefreshKey((k) => k + 1))
          .catch(() => {});
      });
    }

    return () => {
      unsubDb();
      unsubDemand();
    };
  }, []);

  const categories = dbService.getCategories();
  const aggregatedDemand = dbService.getAggregatedDemand(
    selectedTaluk !== 'ALL' ? selectedTaluk : undefined,
    selectedCategory !== 'ALL' ? selectedCategory : undefined
  );

  const filteredDemand = aggregatedDemand.filter((item) => {
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      return (
        item.product_name.toLowerCase().includes(q) ||
        item.taluk.toLowerCase().includes(q)
      );
    }
    return true;
  });

  const totalDemandBuyers = filteredDemand.reduce((acc, curr) => acc + curr.interested_buyers_count, 0);

  return (
    <div className="min-h-screen bg-ocean-950 text-slate-100 py-8 px-3 sm:px-6 lg:px-8">
      <div className="max-w-6xl mx-auto space-y-6">
        
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-ocean-800">
          <div className="flex items-center gap-3">
            <Link
              to="/seller/dashboard"
              className="p-2.5 rounded-2xl bg-ocean-900 hover:bg-ocean-850 text-slate-300 border border-ocean-800"
            >
              <ArrowLeft className="w-4 h-4" />
            </Link>
            <div>
              <div className="flex items-center gap-2">
                <div className="p-1.5 rounded-xl bg-aqua-950 text-cyanGlow border border-aqua-500/30">
                  <Radar className="w-4 h-4" />
                </div>
                <h1 className="text-xl sm:text-2xl font-extrabold text-white font-heading">
                  Coastal Buyer Demand Radar
                </h1>
              </div>
              <p className="text-xs text-slate-400 mt-0.5">
                Real-time aggregated buyer demand from Mangalore, Udupi, Puttur & coastal towns
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="px-3.5 py-1.5 rounded-xl bg-ocean-900 border border-ocean-700 text-xs flex items-center gap-2">
              <Users className="w-4 h-4 text-cyanGlow" />
              <span>
                <strong className="text-white font-mono">{totalDemandBuyers}</strong> Active Seekers
              </span>
            </div>

            <Link
              to="/seller/requests"
              className="px-4 py-2 rounded-xl bg-ocean-850 hover:bg-ocean-800 text-slate-300 text-xs font-semibold border border-ocean-700"
            >
              My Inquiries
            </Link>
          </div>
        </div>

        {/* Info Banner */}
        <div className="glass-panel-glow border-aqua-500/30 p-5 rounded-3xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="space-y-1 text-xs">
            <div className="flex items-center gap-2 text-cyanGlow font-bold">
              <Sparkles className="w-4 h-4" />
              <span>Breeder Opportunity Radar</span>
            </div>
            <p className="text-slate-300 max-w-2xl leading-relaxed">
              These items represent real search queries and "I Want This" requests from local hobbyists that are currently unfulfilled in coastal Karnataka. Breed or stock these specimens to capture immediate local demand!
            </p>
          </div>

          <Link
            to="/seller/listings/new"
            className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-aqua-500 to-cyanGlow text-ocean-950 font-bold text-xs shadow-glow-cyan flex items-center gap-1.5 whitespace-nowrap self-stretch sm:self-auto justify-center"
          >
            <PlusCircle className="w-4 h-4" />
            <span>Create New Listing</span>
          </Link>
        </div>

        {/* Filters */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="relative">
            <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              placeholder="Search requested species, plants..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-3 py-2 rounded-xl glass-input text-xs"
            />
          </div>

          <div>
            <select
              value={selectedTaluk}
              onChange={(e) => setSelectedTaluk(e.target.value)}
              className="w-full py-2 px-3 rounded-xl glass-input text-xs"
            >
              <option value="ALL">All Coastal Taluks</option>
              <option value="Mangalore">Mangalore</option>
              <option value="Udupi">Udupi</option>
              <option value="Puttur">Puttur</option>
              <option value="Bantwal">Bantwal</option>
              <option value="Kundapura">Kundapura</option>
              <option value="Karkala">Karkala</option>
              <option value="Belthangady">Belthangady</option>
              <option value="Sullia">Sullia</option>
            </select>
          </div>

          <div>
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="w-full py-2 px-3 rounded-xl glass-input text-xs"
            >
              <option value="ALL">All Categories</option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Demand Cards Grid */}
        {filteredDemand.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredDemand.map((item) => (
              <div
                key={item.key}
                className="glass-panel p-5 rounded-3xl border border-ocean-800 hover:border-cyanGlow/40 transition-all space-y-4 shadow-lg flex flex-col justify-between"
              >
                <div className="space-y-2">
                  <div className="flex items-start justify-between gap-2">
                    <span className="text-[10px] uppercase font-bold text-cyanGlow bg-aqua-950 px-2 py-0.5 rounded border border-aqua-500/30">
                      {categories.find((c) => c.id === item.category_id)?.name || 'Aquatics'}
                    </span>
                    <span className="text-xs text-slate-400 flex items-center gap-1">
                      <MapPin className="w-3 h-3 text-cyanGlow" />
                      <span>{item.taluk}</span>
                    </span>
                  </div>

                  <h3 className="text-base font-bold text-white font-heading">
                    {item.product_name}
                  </h3>

                  <div className="grid grid-cols-2 gap-2 pt-2 border-t border-ocean-800 text-xs">
                    <div className="p-2.5 rounded-xl bg-ocean-900/80 border border-ocean-800">
                      <span className="text-[10px] text-slate-400 block">Interested Buyers:</span>
                      <span className="font-mono font-bold text-sm text-cyanGlow flex items-center gap-1">
                        <Users className="w-3.5 h-3.5" />
                        <span>{item.interested_buyers_count} hobbyists</span>
                      </span>
                    </div>

                    <div className="p-2.5 rounded-xl bg-ocean-900/80 border border-ocean-800">
                      <span className="text-[10px] text-slate-400 block">Total Qty Wanted:</span>
                      <span className="font-mono font-bold text-sm text-white flex items-center gap-1">
                        <TrendingUp className="w-3.5 h-3.5 text-emerald-400" />
                        <span>{item.total_quantity_wanted} units</span>
                      </span>
                    </div>
                  </div>

                  {(item.observed_min_budget || item.observed_max_budget) && (
                    <div className="text-xs text-slate-300 flex items-center justify-between pt-1">
                      <span className="text-slate-400">Observed Budget:</span>
                      <span className="font-mono font-bold text-emerald-400">
                        {item.observed_min_budget && item.observed_max_budget
                          ? `₹${item.observed_min_budget} - ₹${item.observed_max_budget}`
                          : item.observed_max_budget
                          ? `Up to ₹${item.observed_max_budget}`
                          : `From ₹${item.observed_min_budget}`}
                      </span>
                    </div>
                  )}
                </div>

                <div className="pt-3 border-t border-ocean-800">
                  <button
                    type="button"
                    onClick={() => {
                      navigate(`/seller/listings/new?title=${encodeURIComponent(item.product_name)}&category=${item.category_id || ''}`);
                    }}
                    className="w-full py-2.5 rounded-xl bg-ocean-850 hover:bg-aqua-500 text-cyanGlow hover:text-ocean-950 font-bold text-xs border border-cyanGlow/30 hover:border-aqua-500 transition-all flex items-center justify-center gap-1.5"
                  >
                    <PlusCircle className="w-3.5 h-3.5" />
                    <span>List This Specimen Now</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="p-12 rounded-3xl glass-panel border border-ocean-800 text-center space-y-3 py-16">
            <Radar className="w-12 h-12 text-slate-500 mx-auto" />
            <h3 className="text-base font-bold text-white">No Demand Requests in Selection</h3>
            <p className="text-xs text-slate-400 max-w-sm mx-auto">
              No unfulfilled buyer demand found for {selectedTaluk !== 'ALL' ? selectedTaluk : 'selected filters'}.
            </p>
          </div>
        )}

      </div>
    </div>
  );
};
