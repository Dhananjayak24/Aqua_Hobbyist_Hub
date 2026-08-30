import React from 'react';
import { dbService } from '../../../services/dbService';
import { MarketIntelligenceFilter, DateRangePreset } from '../../../types/marketIntelligence';
import {
  Calendar,
  MapPin,
  Layers,
  Fish,
  Download,
  Activity,
} from 'lucide-react';

interface Props {
  filter: MarketIntelligenceFilter;
  onFilterChange: (newFilter: MarketIntelligenceFilter) => void;
  onExportCSV?: () => void;
  exportTitle?: string;
}

export const MarketIntelligenceHeader: React.FC<Props> = ({
  filter,
  onFilterChange,
  onExportCSV,
  exportTitle = 'Export CSV',
}) => {
  const categories = dbService.getCategories();
  const speciesList = dbService.getSpecies();

  const handleDatePresetChange = (dateRange: DateRangePreset) => {
    onFilterChange({ ...filter, dateRange });
  };

  const handleLocationChange = (taluk: string) => {
    onFilterChange({ ...filter, taluk });
  };

  const handleCategoryChange = (categoryId: string) => {
    onFilterChange({ ...filter, categoryId, speciesId: 'ALL' });
  };

  const handleSpeciesChange = (speciesId: string) => {
    onFilterChange({ ...filter, speciesId });
  };

  return (
    <div className="space-y-4">
      {/* Global Filter Bar */}
      <div className="glass-panel p-4 sm:p-5 rounded-3xl border border-ocean-700/80 space-y-4 shadow-xl">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <span className="p-2 rounded-xl bg-cyan-950 text-cyanGlow border border-aqua-500/30 flex items-center justify-center">
              <Activity className="w-4 h-4 animate-pulse" />
            </span>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-sm font-bold text-white uppercase tracking-wider">
                  Coastal Market Intelligence Filters
                </h3>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-950/80 text-emerald-300 border border-emerald-800/80">
                  Descriptive Live Feed
                </span>
              </div>
              <p className="text-[11px] text-slate-400">
                Metrics calculated from genuine buyer and visitor events across Dakshina Kannada & Udupi
              </p>
            </div>
          </div>

          {onExportCSV && (
            <button
              onClick={onExportCSV}
              className="px-4 py-2 rounded-xl bg-ocean-800 hover:bg-ocean-700 text-white font-bold text-xs border border-ocean-700 hover:border-cyanGlow/40 transition-all flex items-center gap-2 self-start lg:self-auto"
            >
              <Download className="w-3.5 h-3.5 text-cyanGlow" />
              <span>{exportTitle}</span>
            </button>
          )}
        </div>

        {/* Filter Selectors Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 pt-2 border-t border-ocean-800/60">
          {/* 1. Date Range Preset */}
          <div>
            <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1.5 flex items-center gap-1">
              <Calendar className="w-3 h-3 text-cyanGlow" />
              <span>Time Window</span>
            </label>
            <select
              value={filter.dateRange}
              onChange={(e) => handleDatePresetChange(e.target.value as DateRangePreset)}
              className="w-full px-3 py-2.5 rounded-xl glass-input text-xs text-slate-200"
            >
              <option value="TODAY">Today (00:00 - Now)</option>
              <option value="YESTERDAY">Yesterday</option>
              <option value="LAST_7_DAYS">Last 7 Days</option>
              <option value="LAST_30_DAYS">Last 30 Days (Default)</option>
              <option value="LAST_90_DAYS">Last 90 Days</option>
              <option value="LAST_6_MONTHS">Last 6 Months</option>
              <option value="CUSTOM">Custom Date Range</option>
            </select>
          </div>

          {/* 2. Coastal Taluk Selector */}
          <div>
            <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1.5 flex items-center gap-1">
              <MapPin className="w-3 h-3 text-emerald-400" />
              <span>Coastal Region / Taluk</span>
            </label>
            <select
              value={filter.taluk || 'ALL'}
              onChange={(e) => handleLocationChange(e.target.value)}
              className="w-full px-3 py-2.5 rounded-xl glass-input text-xs text-slate-200"
            >
              <option value="ALL">All Coastal Taluks</option>
              <optgroup label="Dakshina Kannada">
                <option value="Mangalore">Mangalore</option>
                <option value="Puttur">Puttur</option>
                <option value="Bantwal">Bantwal</option>
                <option value="Belthangady">Belthangady</option>
                <option value="Sullia">Sullia</option>
                <option value="Moodbidri">Moodbidri</option>
                <option value="Kadaba">Kadaba</option>
                <option value="Ullal">Ullal</option>
                <option value="Mulki">Mulki</option>
              </optgroup>
              <optgroup label="Udupi">
                <option value="Udupi">Udupi</option>
                <option value="Kundapura">Kundapura</option>
                <option value="Karkala">Karkala</option>
                <option value="Kaup">Kaup</option>
                <option value="Byndoor">Byndoor</option>
                <option value="Brahmavar">Brahmavar</option>
                <option value="Hebri">Hebri</option>
              </optgroup>
            </select>
          </div>

          {/* 3. Category Selector */}
          <div>
            <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1.5 flex items-center gap-1">
              <Layers className="w-3 h-3 text-purple-400" />
              <span>Category</span>
            </label>
            <select
              value={filter.categoryId || 'ALL'}
              onChange={(e) => handleCategoryChange(e.target.value)}
              className="w-full px-3 py-2.5 rounded-xl glass-input text-xs text-slate-200"
            >
              <option value="ALL">All Categories</option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>

          {/* 4. Species Selector (when applicable) */}
          <div>
            <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1.5 flex items-center gap-1">
              <Fish className="w-3 h-3 text-amber-400" />
              <span>Canonical Species</span>
            </label>
            <select
              value={filter.speciesId || 'ALL'}
              onChange={(e) => handleSpeciesChange(e.target.value)}
              className="w-full px-3 py-2.5 rounded-xl glass-input text-xs text-slate-200"
            >
              <option value="ALL">All Species</option>
              {speciesList.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name} ({s.category_id === 'cat_fish' ? 'Fish' : 'Flora/Item'})
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Custom date range pickers if CUSTOM */}
        {filter.dateRange === 'CUSTOM' && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-3 border-t border-ocean-800/40">
            <div>
              <label className="text-[10px] font-bold text-slate-400 block mb-1">From Date</label>
              <input
                type="date"
                value={filter.customFrom || ''}
                onChange={(e) => onFilterChange({ ...filter, customFrom: e.target.value })}
                className="w-full px-3 py-2 rounded-xl glass-input text-xs text-slate-200"
              />
            </div>
            <div>
              <label className="text-[10px] font-bold text-slate-400 block mb-1">To Date</label>
              <input
                type="date"
                value={filter.customTo || ''}
                onChange={(e) => onFilterChange({ ...filter, customTo: e.target.value })}
                className="w-full px-3 py-2 rounded-xl glass-input text-xs text-slate-200"
              />
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
