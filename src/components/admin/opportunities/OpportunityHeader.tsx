import React from 'react';
import { dbService } from '../../../services/dbService';
import { OpportunityFilter, ConfidenceLevel, OpportunityStatus, OpportunityType } from '../../../types/opportunity';
import { DateRangePreset } from '../../../types/marketIntelligence';
import {
  Calendar,
  MapPin,
  Layers,
  Fish,
  Download,
  Activity,
  Search,
  CheckCircle,
  Bookmark,
  SlidersHorizontal,
} from 'lucide-react';

interface Props {
  filter: OpportunityFilter;
  onFilterChange: (newFilter: OpportunityFilter) => void;
  onExportCSV?: () => void;
  exportTitle?: string;
  totalOpportunitiesCount: number;
}

export const OpportunityHeader: React.FC<Props> = ({
  filter,
  onFilterChange,
  onExportCSV,
  exportTitle = 'Export Opportunities',
  totalOpportunitiesCount,
}) => {
  const categories = dbService.getCategories();
  const speciesList = dbService.getSpecies();
  const locations = dbService.getLocations();

  const taluks = Array.from(new Set(locations.map((l) => l.taluk))).sort();

  const handleDateChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    onFilterChange({ ...filter, dateRange: e.target.value as DateRangePreset });
  };

  const handleTalukChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    onFilterChange({ ...filter, taluk: e.target.value });
  };

  const handleCategoryChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    onFilterChange({
      ...filter,
      categoryId: e.target.value,
      speciesId: 'ALL',
    });
  };

  const handleSpeciesChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    onFilterChange({ ...filter, speciesId: e.target.value });
  };

  const handleConfidenceChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    onFilterChange({ ...filter, minConfidence: e.target.value as ConfidenceLevel | 'ALL' });
  };

  const handleStatusChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    onFilterChange({ ...filter, status: e.target.value as OpportunityStatus | 'ALL' });
  };

  const handleTypeChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    onFilterChange({ ...filter, opportunityType: e.target.value as OpportunityType | 'ALL' });
  };

  const handleScoreThresholdChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    onFilterChange({ ...filter, minScore: Number(e.target.value) });
  };

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    onFilterChange({ ...filter, searchQuery: e.target.value });
  };

  const handleToggleWatched = () => {
    onFilterChange({ ...filter, onlyWatched: !filter.onlyWatched });
  };

  const filteredSpecies = filter.categoryId && filter.categoryId !== 'ALL'
    ? speciesList.filter((s) => s.category_id === filter.categoryId)
    : speciesList;

  return (
    <div className="glass-panel p-5 rounded-3xl border border-ocean-700/80 space-y-4 shadow-xl mb-6">
      {/* Top Title & Quick Actions */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-ocean-800/80 pb-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-0.5 rounded-full text-[10px] font-extrabold bg-gradient-to-r from-amber-500/20 to-orange-500/20 text-amber-300 border border-amber-500/40 tracking-wider uppercase">
              Phase 7 Opportunity Intelligence
            </span>
            <span className="text-xs text-slate-400 font-mono">
              ({totalOpportunitiesCount} opportunities detected)
            </span>
          </div>
          <h1 className="text-xl md:text-2xl font-black text-white tracking-tight mt-1 flex items-center gap-2 font-heading">
            <Activity className="w-6 h-6 text-amber-400" />
            <span>Opportunity Decision Support Engine</span>
          </h1>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          {/* Watchlist Filter Button */}
          <button
            onClick={handleToggleWatched}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 border ${
              filter.onlyWatched
                ? 'bg-amber-500 text-ocean-950 border-amber-400 shadow-glow-amber'
                : 'bg-ocean-900/90 text-slate-300 border-ocean-700 hover:text-white hover:bg-ocean-800'
            }`}
          >
            <Bookmark className="w-3.5 h-3.5" />
            <span>{filter.onlyWatched ? 'Showing Watched Only' : 'Watchlist'}</span>
          </button>

          {/* Export CSV */}
          {onExportCSV && (
            <button
              onClick={onExportCSV}
              className="px-3.5 py-2 rounded-xl text-xs font-bold bg-ocean-900/90 text-cyanGlow border border-cyan-500/40 hover:bg-ocean-800 transition-all flex items-center gap-2 shadow-sm"
              title="Download privacy-safe CSV export"
            >
              <Download className="w-3.5 h-3.5" />
              <span>{exportTitle}</span>
            </button>
          )}
        </div>
      </div>

      {/* Global Filter Bar */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-8 gap-3">
        {/* Search Filter */}
        <div className="relative xl:col-span-2">
          <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1">
            Search Opportunities
          </label>
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={filter.searchQuery || ''}
              onChange={handleSearchChange}
              placeholder="e.g. Blue Moscow, Puttur..."
              className="w-full bg-ocean-950/80 border border-ocean-700/80 rounded-xl pl-9 pr-3 py-1.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-cyanGlow"
            />
          </div>
        </div>

        {/* Date Preset */}
        <div>
          <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1">
            Time Window
          </label>
          <div className="relative">
            <Calendar className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <select
              value={filter.dateRange || 'LAST_30_DAYS'}
              onChange={handleDateChange}
              className="w-full bg-ocean-950/80 border border-ocean-700/80 rounded-xl pl-8 pr-2.5 py-1.5 text-xs text-white focus:outline-none focus:border-cyanGlow"
            >
              <option value="TODAY">Today</option>
              <option value="YESTERDAY">Yesterday</option>
              <option value="LAST_7_DAYS">Last 7 Days</option>
              <option value="LAST_30_DAYS">Last 30 Days</option>
              <option value="LAST_90_DAYS">Last 90 Days</option>
              <option value="LAST_6_MONTHS">Last 6 Months</option>
            </select>
          </div>
        </div>

        {/* Taluk */}
        <div>
          <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1">
            Coastal Taluk
          </label>
          <div className="relative">
            <MapPin className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <select
              value={filter.taluk || 'ALL'}
              onChange={handleTalukChange}
              className="w-full bg-ocean-950/80 border border-ocean-700/80 rounded-xl pl-8 pr-2.5 py-1.5 text-xs text-white focus:outline-none focus:border-cyanGlow"
            >
              <option value="ALL">All Coastal Taluks</option>
              {taluks.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Category */}
        <div>
          <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1">
            Category
          </label>
          <div className="relative">
            <Layers className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <select
              value={filter.categoryId || 'ALL'}
              onChange={handleCategoryChange}
              className="w-full bg-ocean-950/80 border border-ocean-700/80 rounded-xl pl-8 pr-2.5 py-1.5 text-xs text-white focus:outline-none focus:border-cyanGlow"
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

        {/* Species */}
        <div>
          <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1">
            Species
          </label>
          <div className="relative">
            <Fish className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <select
              value={filter.speciesId || 'ALL'}
              onChange={handleSpeciesChange}
              className="w-full bg-ocean-950/80 border border-ocean-700/80 rounded-xl pl-8 pr-2.5 py-1.5 text-xs text-white focus:outline-none focus:border-cyanGlow"
            >
              <option value="ALL">All Species</option>
              {filteredSpecies.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Confidence Tier */}
        <div>
          <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1">
            Min Confidence
          </label>
          <div className="relative">
            <CheckCircle className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <select
              value={filter.minConfidence || 'ALL'}
              onChange={handleConfidenceChange}
              className="w-full bg-ocean-950/80 border border-ocean-700/80 rounded-xl pl-8 pr-2.5 py-1.5 text-xs text-white focus:outline-none focus:border-cyanGlow"
            >
              <option value="ALL">All Confidence Tiers</option>
              <option value="HIGH">High (N ≥ 50)</option>
              <option value="MEDIUM">Medium (N ≥ 20)</option>
              <option value="LOW">Low (N ≥ 5)</option>
              <option value="INSUFFICIENT">Insufficient (N &lt; 5)</option>
            </select>
          </div>
        </div>

        {/* Min Score Filter */}
        <div>
          <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1">
            Min Score
          </label>
          <div className="relative">
            <SlidersHorizontal className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <select
              value={filter.minScore !== undefined ? filter.minScore : 0}
              onChange={handleScoreThresholdChange}
              className="w-full bg-ocean-950/80 border border-ocean-700/80 rounded-xl pl-8 pr-2.5 py-1.5 text-xs text-white focus:outline-none focus:border-cyanGlow"
            >
              <option value={0}>All Scores (0+)</option>
              <option value={50}>50+ Score</option>
              <option value={60}>60+ Promising</option>
              <option value={75}>75+ Strong</option>
              <option value={90}>90+ Very Strong</option>
            </select>
          </div>
        </div>

        {/* Opportunity Type */}
        <div>
          <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1">
            Type
          </label>
          <div className="relative">
            <SlidersHorizontal className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <select
              value={filter.opportunityType || 'ALL'}
              onChange={handleTypeChange}
              className="w-full bg-ocean-950/80 border border-ocean-700/80 rounded-xl pl-8 pr-2.5 py-1.5 text-xs text-white focus:outline-none focus:border-cyanGlow"
            >
              <option value="ALL">All Types</option>
              <option value="VARIETY">Ornamental Varieties</option>
              <option value="PRODUCT">Equipment & Products</option>
              <option value="LOCATION">Locations</option>
              <option value="PRICE">Price Gaps</option>
              <option value="FOOD">Food & Nutrition</option>
              <option value="SERVICE">Services</option>
              <option value="SUPPLY_GAP">Supply Gaps</option>
              <option value="TREND">Emerging Trends</option>
            </select>
          </div>
        </div>

        {/* Status */}
        <div>
          <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1">
            Status
          </label>
          <div className="relative">
            <CheckCircle className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <select
              value={filter.status || 'ALL'}
              onChange={handleStatusChange}
              className="w-full bg-ocean-950/80 border border-ocean-700/80 rounded-xl pl-8 pr-2.5 py-1.5 text-xs text-white focus:outline-none focus:border-cyanGlow"
            >
              <option value="ALL">All Statuses</option>
              <option value="NEW">New</option>
              <option value="WATCHING">Watching</option>
              <option value="INVESTIGATING">Investigating</option>
              <option value="VALIDATED">Validated</option>
              <option value="DISMISSED">Dismissed</option>
            </select>
          </div>
        </div>
      </div>
    </div>
  );
};
