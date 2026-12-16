import React, { useState, useEffect, useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import { searchService, SortOption } from '../services/searchService';
import { dbService } from '../services/dbService';
import { useLocation } from '../context/LocationContext';
import { ProductCard } from '../components/common/ProductCard';
import { DemandModal } from '../components/common/DemandModal';
import {
  Search,
  Filter,
  SlidersHorizontal,
  MapPin,
  Compass,
  X,
  Layers,
  Map as MapIcon,
  Bell,
  HeartHandshake,
  ChevronDown,
} from 'lucide-react';

export const SearchPage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const { selectedLocation, openPicker, detectGpsLocation, isDetectingGps } = useLocation();

  const categories = useMemo(() => dbService.getCategories(), []);
  const speciesList = useMemo(() => dbService.getSpecies(), []);

  // URL query parameters
  const queryParam = searchParams.get('q') || '';
  const categoryParam = searchParams.get('category') || 'ALL';
  const speciesParam = searchParams.get('species') || 'ALL';
  const talukParam = searchParams.get('taluk') || 'ALL';
  const sortParam = (searchParams.get('sort') as SortOption) || 'newest';
  const radiusParam = Number(searchParams.get('radius')) || 50;
  const discountParam = searchParams.get('discount') === 'true';

  // State
  const [query, setQuery] = useState(queryParam);
  const [isDemandModalOpen, setIsDemandModalOpen] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState(categoryParam);
  const [selectedSpecies, setSelectedSpecies] = useState(speciesParam);
  const [selectedTaluk, setSelectedTaluk] = useState(talukParam);
  const [sortBy, setSortBy] = useState<SortOption>(sortParam);
  const [radiusKm, setRadiusKm] = useState<number>(radiusParam);
  const [hasDiscountOnly, setHasDiscountOnly] = useState<boolean>(discountParam);
  const [inStockOnly, setInStockOnly] = useState<boolean>(true);
  const [waterType, setWaterType] = useState<string>('ALL');
  const [minPrice, setMinPrice] = useState<string>('');
  const [maxPrice, setMaxPrice] = useState<string>('');
  const [isMobileFilterOpen, setIsMobileFilterOpen] = useState(false);
  const [viewMode, setViewMode] = useState<'GRID' | 'MAP'>('GRID');
  const [syncVersion, setSyncVersion] = useState<number>(0);

  useEffect(() => {
    const unsub = dbService.subscribe(() => setSyncVersion((v) => v + 1));
    dbService.syncWithSupabase().catch(() => {});
    return unsub;
  }, []);

  // Sync state when URL searchParams change
  useEffect(() => {
    setQuery(searchParams.get('q') || '');
    setSelectedCategory(searchParams.get('category') || 'ALL');
    const rawSpecies = searchParams.get('species') || 'ALL';
    const foundSp = speciesList.find(
      (s) => s.id === rawSpecies || s.name.toLowerCase() === rawSpecies.toLowerCase()
    );
    setSelectedSpecies(foundSp ? foundSp.id : rawSpecies);
    setSelectedTaluk(searchParams.get('taluk') || 'ALL');
    setSortBy((searchParams.get('sort') as SortOption) || 'newest');
    if (searchParams.get('radius')) {
      setRadiusKm(Number(searchParams.get('radius')));
    }
    if (searchParams.get('discount') === 'true') {
      setHasDiscountOnly(true);
    }
  }, [searchParams]);

  const handleClearQuery = () => {
    setQuery('');
    const nextParams = new URLSearchParams(searchParams);
    nextParams.delete('q');
    setSearchParams(nextParams);
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const nextParams = new URLSearchParams(searchParams);
    if (query.trim()) nextParams.set('q', query.trim());
    else nextParams.delete('q');
    setSearchParams(nextParams);
  };

  // Perform search query
  const searchResults = useMemo(() => {
    return searchService.search(
      {
        query: query.trim() || undefined,
        categoryId: selectedCategory !== 'ALL' ? selectedCategory : undefined,
        speciesId: selectedSpecies !== 'ALL' ? selectedSpecies : undefined,
        taluk: selectedTaluk !== 'ALL' ? selectedTaluk : undefined,
        waterType: waterType !== 'ALL' ? waterType : undefined,
        minPrice: minPrice ? Number(minPrice) : undefined,
        maxPrice: maxPrice ? Number(maxPrice) : undefined,
        hasDiscountOnly,
        inStockOnly,
        radiusKm,
        userLat: selectedLocation.latitude,
        userLon: selectedLocation.longitude,
        isAll: Boolean(selectedLocation.is_all || (selectedTaluk === 'ALL' && (!selectedLocation.taluk || selectedLocation.taluk === 'ALL'))),
      },
      sortBy
    );
  }, [
    query,
    selectedCategory,
    selectedSpecies,
    selectedTaluk,
    waterType,
    minPrice,
    maxPrice,
    hasDiscountOnly,
    inStockOnly,
    radiusKm,
    selectedLocation.latitude,
    selectedLocation.longitude,
    sortBy,
    syncVersion,
  ]);

  const handleNotifyMe = () => {
    setIsDemandModalOpen(true);
  };

  const handleIWantThis = () => {
    setIsDemandModalOpen(true);
  };

  const resetFilters = () => {
    setSelectedCategory('ALL');
    setSelectedSpecies('ALL');
    setSelectedTaluk('ALL');
    setWaterType('ALL');
    setMinPrice('');
    setMaxPrice('');
    setHasDiscountOnly(false);
    setInStockOnly(true);
    setRadiusKm(50);
    setSortBy('newest');
    setSearchParams({});
  };

  return (
    <div className="min-h-screen bg-ocean-950 text-slate-100 py-8 px-3 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto space-y-6">
        
        {/* Top Search & Location Header */}
        <div className="glass-panel p-4 sm:p-6 rounded-3xl border border-ocean-700/80 space-y-4 shadow-xl">
          <form onSubmit={handleSearchSubmit} className="flex flex-col sm:flex-row items-stretch gap-3">
            <div className="relative flex-1">
              <Search className="w-5 h-5 absolute left-4 top-1/2 -translate-y-1/2 text-cyanGlow" />
              <input
                type="text"
                aria-label="Search query"
                placeholder="What are you looking for? (e.g. Guppy, Blue Moscow, Betta, Tank cleaning, Canister filter)..."
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                className="w-full pl-12 pr-10 py-3.5 rounded-2xl glass-input text-sm sm:text-base placeholder:text-slate-400 focus:ring-2 focus:ring-cyanGlow/50 shadow-inner"
              />
              {query && (
                <button
                  type="button"
                  onClick={handleClearQuery}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-white"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>

            <button
              type="submit"
              className="px-6 py-3.5 rounded-2xl bg-gradient-to-r from-aqua-500 to-cyanGlow hover:from-aqua-400 hover:to-cyan-300 text-ocean-950 font-bold text-sm shadow-glow-cyan transition-all flex items-center justify-center gap-2 flex-shrink-0"
            >
              <Search className="w-4 h-4" />
              <span>Search Marketplace</span>
            </button>
          </form>

          {/* Quick Context Bar */}
          <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-ocean-800/80 text-xs">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-slate-400">Discovering near:</span>
              <button
                type="button"
                onClick={openPicker}
                className="flex items-center gap-1 px-3 py-1 rounded-full bg-ocean-850 hover:bg-ocean-800 border border-aqua-500/30 text-cyanGlow font-semibold transition-all"
              >
                <MapPin className="w-3.5 h-3.5" />
                <span>
                  {selectedLocation.is_all
                    ? 'All Coastal Karnataka (DK & Udupi)'
                    : selectedLocation.locality || selectedLocation.taluk || 'All Coastal Karnataka'}
                </span>
                <ChevronDown className="w-3 h-3 text-slate-400" />
              </button>

              <button
                type="button"
                onClick={detectGpsLocation}
                disabled={isDetectingGps}
                className="flex items-center gap-1 px-2.5 py-1 rounded-full bg-ocean-850 hover:bg-ocean-800 text-slate-300 border border-ocean-700 hover:text-white"
              >
                <Compass className={`w-3.5 h-3.5 text-cyanGlow ${isDetectingGps ? 'animate-spin' : ''}`} />
                <span>Use My Location</span>
              </button>
            </div>

            {/* View Mode Toggle & Mobile Filter Button */}
            <div className="flex items-center gap-2">
              <div className="flex rounded-xl bg-ocean-900 border border-ocean-700/80 p-0.5">
                <button
                  type="button"
                  onClick={() => setViewMode('GRID')}
                  className={`px-3 py-1 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-all ${
                    viewMode === 'GRID'
                      ? 'bg-aqua-500 text-ocean-950 font-bold shadow-sm'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  <Layers className="w-3.5 h-3.5" />
                  <span>List / Grid</span>
                </button>
                <button
                  type="button"
                  onClick={() => setViewMode('MAP')}
                  className={`px-3 py-1 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-all ${
                    viewMode === 'MAP'
                      ? 'bg-aqua-500 text-ocean-950 font-bold shadow-sm'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  <MapIcon className="w-3.5 h-3.5" />
                  <span>Map</span>
                </button>
              </div>

              <button
                type="button"
                onClick={() => setIsMobileFilterOpen(true)}
                className="lg:hidden px-3 py-1.5 rounded-xl bg-ocean-850 border border-ocean-700 text-cyanGlow text-xs font-bold flex items-center gap-1.5"
              >
                <Filter className="w-3.5 h-3.5" />
                <span>Filters</span>
              </button>
            </div>
          </div>
        </div>

        {/* MAIN RESULTS LAYOUT (SIDEBAR FILTERS + PRODUCT GRID) */}
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          
          {/* Desktop Filter Sidebar */}
          <aside className="hidden lg:block space-y-5 glass-panel p-5 rounded-3xl border border-ocean-700/80 h-fit sticky top-24">
            <div className="flex items-center justify-between pb-3 border-b border-ocean-800">
              <div className="flex items-center gap-2">
                <SlidersHorizontal className="w-4 h-4 text-cyanGlow" />
                <span className="font-bold text-sm text-white font-heading">Marketplace Filters</span>
              </div>
              <button
                type="button"
                onClick={resetFilters}
                className="text-[11px] text-cyanGlow hover:underline font-semibold"
              >
                Reset All
              </button>
            </div>

            {/* Category Filter */}
            <div className="space-y-2">
              <label className="text-xs font-semibold text-slate-300 uppercase tracking-wider block">
                Category
              </label>
              <select
                value={selectedCategory}
                onChange={(e) => {
                  setSelectedCategory(e.target.value);
                  setSelectedSpecies('ALL');
                }}
                className="w-full px-3 py-2 text-xs rounded-xl glass-input"
              >
                <option value="ALL" className="bg-ocean-900">All Categories</option>
                {categories.map((c) => (
                  <option key={c.id} value={c.id} className="bg-ocean-900">
                    {c.name}
                  </option>
                ))}
              </select>
            </div>

            {/* Species Filter (If Fish Category) */}
            {(selectedCategory === 'ALL' || selectedCategory === 'cat_fish') && (
              <div className="space-y-2">
                <label className="text-xs font-semibold text-slate-300 uppercase tracking-wider block">
                  Fish Species
                </label>
                <select
                  value={selectedSpecies}
                  onChange={(e) => setSelectedSpecies(e.target.value)}
                  className="w-full px-3 py-2 text-xs rounded-xl glass-input"
                >
                  <option value="ALL" className="bg-ocean-900">All Species (Guppy, Betta, Discus...)</option>
                  {speciesList.map((sp) => (
                    <option key={sp.id} value={sp.id} className="bg-ocean-900">
                      {sp.name}
                    </option>
                  ))}
                </select>
              </div>
            )}

            {/* Radius Filter */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <label className="text-xs font-semibold text-slate-300 uppercase tracking-wider">
                  Discovery Radius
                </label>
                <span className="text-xs font-mono font-bold text-cyanGlow">{radiusKm} km</span>
              </div>
              <div className="grid grid-cols-4 gap-1">
                {[10, 25, 50, 100].map((r) => (
                  <button
                    key={r}
                    type="button"
                    onClick={() => setRadiusKm(r)}
                    className={`py-1 text-xs rounded-lg font-semibold transition-all ${
                      radiusKm === r
                        ? 'bg-aqua-500 text-ocean-950 font-bold'
                        : 'bg-ocean-850 text-slate-400 hover:text-white border border-ocean-700/60'
                    }`}
                  >
                    {r}km
                  </button>
                ))}
              </div>
            </div>

            {/* Price Range */}
            <div className="space-y-2">
              <label className="text-xs font-semibold text-slate-300 uppercase tracking-wider block">
                Price Range (₹)
              </label>
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="number"
                  placeholder="Min ₹"
                  value={minPrice}
                  onChange={(e) => setMinPrice(e.target.value)}
                  className="w-full px-3 py-2 text-xs rounded-xl glass-input font-mono"
                />
                <input
                  type="number"
                  placeholder="Max ₹"
                  value={maxPrice}
                  onChange={(e) => setMaxPrice(e.target.value)}
                  className="w-full px-3 py-2 text-xs rounded-xl glass-input font-mono"
                />
              </div>
            </div>

            {/* Toggles: Discount & Stock */}
            <div className="space-y-2.5 pt-2 border-t border-ocean-800">
              <label className="flex items-center gap-2 cursor-pointer text-xs text-slate-300">
                <input
                  type="checkbox"
                  checked={hasDiscountOnly}
                  onChange={(e) => setHasDiscountOnly(e.target.checked)}
                  className="rounded bg-ocean-900 border-ocean-700 text-aqua-500 focus:ring-0 w-4 h-4"
                />
                <span>🔥 Hot Deals / Discounts Only</span>
              </label>

              <label className="flex items-center gap-2 cursor-pointer text-xs text-slate-300">
                <input
                  type="checkbox"
                  checked={inStockOnly}
                  onChange={(e) => setInStockOnly(e.target.checked)}
                  className="rounded bg-ocean-900 border-ocean-700 text-aqua-500 focus:ring-0 w-4 h-4"
                />
                <span>✓ In Stock Items Only</span>
              </label>
            </div>
          </aside>

          {/* Results Area */}
          <div className="lg:col-span-3 space-y-4">
            {/* Header: Result Counts & Sorting */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 glass-panel p-3.5 sm:px-5 rounded-2xl border border-ocean-700/80">
              <div>
                <h1 className="text-sm sm:text-base font-bold text-white">
                  {query ? (
                    <>
                      Search results for <span className="text-cyanGlow">"{query}"</span>
                    </>
                  ) : (
                    'All Marketplace Listings'
                  )}
                </h1>
                <p className="text-xs text-slate-400">
                  <strong className="text-white">{searchResults.totalCount}</strong> approved listing{searchResults.totalCount === 1 ? '' : 's'} found across DK & Udupi
                </p>
              </div>

              {/* Sort By Dropdown */}
              <div className="flex items-center gap-2">
                <span className="text-xs text-slate-400 font-medium whitespace-nowrap">Sort by:</span>
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as SortOption)}
                  className="px-3 py-1.5 text-xs rounded-xl glass-input font-medium"
                >
                  <option value="newest" className="bg-ocean-900">Newest Arrivals</option>
                  <option value="nearest" className="bg-ocean-900">Nearest to Me</option>
                  <option value="price_asc" className="bg-ocean-900">Lowest Price</option>
                  <option value="price_desc" className="bg-ocean-900">Highest Price</option>
                  <option value="discount_desc" className="bg-ocean-900">Highest Discount %</option>
                  <option value="popular" className="bg-ocean-900">Most Viewed</option>
                </select>
              </div>
            </div>

            {/* VIEW MODE: MAP OR GRID */}
            {viewMode === 'MAP' ? (
              <div className="p-8 rounded-3xl glass-panel border border-ocean-700 space-y-4 text-center py-16">
                <div className="w-16 h-16 rounded-2xl bg-aqua-500/20 text-cyanGlow flex items-center justify-center mx-auto border border-aqua-500/30">
                  <MapIcon className="w-8 h-8" />
                </div>
                <h3 className="text-xl font-bold text-white font-heading">
                  Coastal Marketplace Map View
                </h3>
                <p className="text-xs sm:text-sm text-slate-300 max-w-md mx-auto leading-relaxed">
                  Interactive GIS map with verified breeder hubs across Mangalore, Manipal, Udupi, Puttur, and Bantwal.
                </p>
                <div className="pt-2">
                  <span className="text-xs text-cyanGlow bg-aqua-950/90 px-3 py-1 rounded-full border border-aqua-500/30">
                    Google Maps API Integration Ready (Phase 2 Clean Layer)
                  </span>
                </div>
                <div className="pt-4 grid grid-cols-2 sm:grid-cols-3 gap-2 max-w-lg mx-auto text-left">
                  {searchResults.results.slice(0, 6).map((item) => (
                    <div key={item.id} className="p-2.5 rounded-xl bg-ocean-900 border border-ocean-800 text-xs">
                      <p className="font-bold text-white truncate">{item.title}</p>
                      <p className="text-[10px] text-cyanGlow">📍 {item.locality || item.taluk}</p>
                      <p className="text-[10px] text-emerald-400 font-mono">₹{item.selling_price}</p>
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              /* GRID VIEW */
              <>
                {searchResults.results.length > 0 ? (
                  <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 gap-3 sm:gap-4">
                    {searchResults.results.map((item) => (
                      <ProductCard
                        key={item.id}
                        listing={item}
                        distanceKm={item.calculatedDistanceKm}
                        sellerName={item.sellerName}
                        sellerVerified={item.sellerVerified}
                      />
                    ))}
                  </div>
                ) : (
                  /* ZERO RESULTS STATE */
                  <div className="p-8 sm:p-12 rounded-3xl glass-panel border border-ocean-700/80 text-center space-y-4 py-16">
                    <div className="w-16 h-16 rounded-3xl bg-ocean-900 flex items-center justify-center mx-auto border border-ocean-700 text-cyanGlow text-2xl">
                      🐟
                    </div>
                    <div className="space-y-1">
                      <h3 className="text-xl sm:text-2xl font-extrabold text-white font-heading">
                        Nothing nearby yet
                      </h3>
                      <p className="text-xs sm:text-sm text-slate-300 max-w-md mx-auto leading-relaxed">
                        We couldn’t find exactly what you’re looking for in {selectedLocation.locality || selectedLocation.taluk || 'this area'}.
                      </p>
                    </div>

                    <div className="pt-4 flex flex-col sm:flex-row items-center justify-center gap-3">
                      <button
                        type="button"
                        onClick={handleNotifyMe}
                        className="w-full sm:w-auto px-5 py-3 rounded-xl bg-gradient-to-r from-aqua-500 to-cyanGlow text-ocean-950 font-bold text-xs shadow-glow-cyan flex items-center justify-center gap-2"
                      >
                        <Bell className="w-4 h-4" />
                        <span>Notify Me When Available</span>
                      </button>

                      <button
                        type="button"
                        onClick={handleIWantThis}
                        className="w-full sm:w-auto px-5 py-3 rounded-xl bg-ocean-850 hover:bg-ocean-800 text-slate-200 border border-ocean-700 font-bold text-xs flex items-center justify-center gap-2"
                      >
                        <HeartHandshake className="w-4 h-4 text-emerald-400" />
                        <span>I Want This (Breeder Request)</span>
                      </button>
                    </div>

                    <div className="pt-4">
                      <button
                        type="button"
                        onClick={resetFilters}
                        className="text-xs text-cyanGlow hover:underline font-semibold"
                      >
                        Reset filters and show all available stock
                      </button>
                    </div>
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </div>

      {/* Mobile Filter Modal */}
      {isMobileFilterOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex flex-col justify-end bg-black/70 backdrop-blur-sm animate-in fade-in">
          <div className="bg-ocean-950 border-t border-ocean-700 rounded-t-3xl p-6 space-y-4 max-h-[85vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-3 border-b border-ocean-800">
              <span className="font-bold text-white text-sm">Filters</span>
              <button
                type="button"
                onClick={() => setIsMobileFilterOpen(false)}
                className="p-1.5 rounded-lg bg-ocean-850 text-slate-400"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Category */}
            <div>
              <label className="text-xs text-slate-400 block mb-1">Category</label>
              <select
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
                className="w-full px-3 py-2 text-xs rounded-xl glass-input"
              >
                <option value="ALL">All Categories</option>
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>{c.name}</option>
                ))}
              </select>
            </div>

            {/* Radius */}
            <div>
              <label className="text-xs text-slate-400 block mb-1">Radius: {radiusKm} km</label>
              <div className="grid grid-cols-4 gap-1">
                {[10, 25, 50, 100].map((r) => (
                  <button
                    key={r}
                    type="button"
                    onClick={() => setRadiusKm(r)}
                    className={`py-1.5 text-xs rounded-lg font-semibold ${
                      radiusKm === r ? 'bg-aqua-500 text-ocean-950' : 'bg-ocean-850 text-slate-300'
                    }`}
                  >
                    {r}km
                  </button>
                ))}
              </div>
            </div>

            {/* Toggles */}
            <div className="space-y-2 pt-2 border-t border-ocean-800">
              <label className="flex items-center gap-2 text-xs text-slate-200">
                <input
                  type="checkbox"
                  checked={hasDiscountOnly}
                  onChange={(e) => setHasDiscountOnly(e.target.checked)}
                  className="rounded bg-ocean-900 text-aqua-500"
                />
                <span>Hot Deals Only</span>
              </label>
              <label className="flex items-center gap-2 text-xs text-slate-200">
                <input
                  type="checkbox"
                  checked={inStockOnly}
                  onChange={(e) => setInStockOnly(e.target.checked)}
                  className="rounded bg-ocean-900 text-aqua-500"
                />
                <span>In Stock Only</span>
              </label>
            </div>

            <div className="pt-3 flex gap-2">
              <button
                type="button"
                onClick={resetFilters}
                className="flex-1 py-3 rounded-xl bg-ocean-850 text-slate-300 text-xs font-bold"
              >
                Reset
              </button>
              <button
                type="button"
                onClick={() => setIsMobileFilterOpen(false)}
                className="flex-1 py-3 rounded-xl bg-aqua-500 text-ocean-950 text-xs font-bold shadow-glow-cyan"
              >
                Apply Filters
              </button>
            </div>
          </div>
        </div>
      )}

      {/* DEMAND MODAL */}
      {isDemandModalOpen && (
        <DemandModal
          initialKeyword={query}
          initialCategoryId={selectedCategory !== 'ALL' ? selectedCategory : undefined}
          initialSpeciesId={selectedSpecies !== 'ALL' ? selectedSpecies : undefined}
          onClose={() => setIsDemandModalOpen(false)}
        />
      )}
    </div>
  );
};
