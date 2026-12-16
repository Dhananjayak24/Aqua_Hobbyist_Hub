import React, { useState, useEffect, useMemo } from 'react';
import { useLocation as useRouterLocation, Link, useSearchParams } from 'react-router-dom';
import { dbService } from '../services/dbService';
import { searchService } from '../services/searchService';
import { Species, Category, Variety } from '../types/catalog';
import { analyticsService } from '../services/analyticsService';
import { ProductCard } from '../components/common/ProductCard';
import {
  Sparkles,
  ArrowRight,
  ShieldAlert,
  Package,
  Fish,
  CheckCircle2,
  ChevronDown,
  X,
} from 'lucide-react';

export const CategoryPage: React.FC = () => {
  const routerLocation = useRouterLocation();
  const [searchParams, setSearchParams] = useSearchParams();

  const slug = routerLocation.pathname.replace('/', '') || 'fish';
  const queryParam = searchParams.get('q') || '';
  const speciesParam = searchParams.get('species') || 'ALL';

  const [categories, setCategories] = useState<Category[]>([]);
  const [currentCategory, setCurrentCategory] = useState<Category | null>(null);
  const [speciesList, setSpeciesList] = useState<Species[]>([]);
  const [selectedSpeciesId, setSelectedSpeciesId] = useState<string>(speciesParam);
  const [searchQuery, setSearchQuery] = useState<string>(queryParam);
  const [waterFilter, setWaterFilter] = useState<string>('ALL');
  const [syncVersion, setSyncVersion] = useState<number>(0);

  useEffect(() => {
    const unsub = dbService.subscribe(() => setSyncVersion((v) => v + 1));
    dbService.syncWithSupabase().catch(() => {});
    return unsub;
  }, []);

  useEffect(() => {
    setSearchQuery(queryParam);
  }, [queryParam]);

  useEffect(() => {
    const allCats = dbService.getCategories();
    setCategories(allCats);
    const matched = allCats.find((c: Category) => c.slug === slug) || allCats[0];
    setCurrentCategory(matched);
    setSpeciesList(dbService.getSpecies().filter((sp: Species) => sp.active));
    analyticsService.trackCategoryView(matched.id);
  }, [slug]);

  // Sync speciesParam from URL if present
  useEffect(() => {
    const param = searchParams.get('species') || 'ALL';
    // If speciesParam is a name like "Guppy" or "guppy" or an ID like "sp_01"
    const allSpecies = dbService.getSpecies();
    const matched = allSpecies.find(
      (s) => s.id === param || s.name.toLowerCase() === param.toLowerCase()
    );
    if (matched) {
      setSelectedSpeciesId(matched.id);
    } else {
      setSelectedSpeciesId(param);
    }
  }, [searchParams]);

  // Filtered live approved listings in this category / species
  const categoryListings = useMemo(() => {
    if (!currentCategory) return [];

    return searchService.search(
      {
        categoryId: currentCategory.id,
        query: queryParam.trim() || undefined,
        speciesId: selectedSpeciesId !== 'ALL' ? selectedSpeciesId : undefined,
        waterType: waterFilter !== 'ALL' ? waterFilter : undefined,
        inStockOnly: true,
      },
      'newest',
      1,
      24
    ).results;
  }, [currentCategory, selectedSpeciesId, waterFilter, queryParam, syncVersion]);

  const filteredSpecies = useMemo(() => {
    return speciesList.filter((sp) => {
      const matchWater = waterFilter === 'ALL' || sp.water_type === waterFilter;
      const matchSearch =
        !searchQuery ||
        sp.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        sp.scientific_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        sp.description?.toLowerCase().includes(searchQuery.toLowerCase());
      return matchWater && matchSearch;
    });
  }, [speciesList, waterFilter, searchQuery]);

  const activeSpeciesObj = useMemo(() => {
    return speciesList.find((s) => s.id === selectedSpeciesId);
  }, [speciesList, selectedSpeciesId]);

  const handleSelectSpecies = (spId: string) => {
    setSelectedSpeciesId(spId);
    const nextParams = new URLSearchParams(searchParams);
    if (spId === 'ALL') {
      nextParams.delete('species');
    } else {
      nextParams.set('species', spId);
    }
    setSearchParams(nextParams);

    // Scroll smoothly to listings section
    const el = document.getElementById('live-listings-section');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <div className="min-h-screen bg-ocean-950 text-slate-100 py-10 px-3 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto space-y-10">
        
        {/* Category Header Banner */}
        <div className="p-6 sm:p-8 rounded-3xl glass-panel-glow border-aqua-500/30 space-y-4">
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
            <div className="space-y-2">
              <span className="text-xs uppercase tracking-widest font-bold text-cyanGlow bg-aqua-950/80 px-3 py-1 rounded-full border border-aqua-500/30">
                Dakshina Kannada & Udupi Marketplace
              </span>
              <h1 className="text-3xl sm:text-4xl font-extrabold text-white font-heading">
                {currentCategory?.name || 'Ornamental Fish'}
              </h1>
              <p className="text-sm text-slate-300 max-w-2xl leading-relaxed">
                {currentCategory?.description ||
                  'Explore ornamental freshwater fish, exotic breeding morphs, and tank setups available from local breeders.'}
              </p>
            </div>

            <Link
              to="/seller/listings/new"
              className="px-5 py-3 rounded-xl bg-gradient-to-r from-emerald-500 to-aqua-500 hover:from-emerald-400 hover:to-aqua-400 text-ocean-950 font-bold text-xs shadow-glow-emerald flex items-center gap-1.5 flex-shrink-0"
            >
              <Sparkles className="w-4 h-4" />
              <span>List in this Category</span>
            </Link>
          </div>

          {/* Quick Category Switcher Tabs */}
          <div className="pt-4 border-t border-ocean-700/60 flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
            {categories.map((cat) => {
              const active = cat.slug === slug;
              return (
                <Link
                  key={cat.id}
                  to={`/${cat.slug}`}
                  className={`px-4 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition-all ${
                    active
                      ? 'bg-aqua-500 text-ocean-950 font-bold shadow-glow-cyan/40'
                      : 'bg-ocean-900/80 text-slate-300 hover:text-white hover:bg-ocean-850 border border-ocean-800'
                  }`}
                >
                  {cat.name}
                </Link>
              );
            })}
          </div>
        </div>

        {/* ========================================================================= */}
        {/* LIVE MARKETPLACE LISTINGS IN THIS CATEGORY / SPECIES */}
        {/* ========================================================================= */}
        <div id="live-listings-section" className="space-y-5 scroll-mt-24">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-ocean-800">
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-xl sm:text-2xl font-extrabold text-white font-heading">
                  {slug === 'fish' && activeSpeciesObj
                    ? `Live ${activeSpeciesObj.name} Stock`
                    : `Live ${currentCategory?.name} Stock`}
                </h2>
                {activeSpeciesObj && (
                  <span className="text-xs font-bold text-cyanGlow bg-aqua-950 px-2.5 py-0.5 rounded-full border border-aqua-500/30">
                    Filtered by Species
                  </span>
                )}
              </div>
              <p className="text-xs text-slate-400 mt-0.5">
                {categoryListings.length} verified item{categoryListings.length === 1 ? '' : 's'} available for direct pickup & delivery in DK & Udupi
              </p>
            </div>

            {/* Fish Species Dropdown Selector (if fish category) */}
            {slug === 'fish' && (
              <div className="flex items-center gap-2.5 flex-wrap">
                <div className="flex items-center gap-1.5 text-xs text-slate-400">
                  <Fish className="w-4 h-4 text-cyanGlow" />
                  <span className="font-semibold text-slate-300">Species Filter:</span>
                </div>

                <div className="relative min-w-[200px]">
                  <select
                    value={selectedSpeciesId}
                    onChange={(e) => handleSelectSpecies(e.target.value)}
                    className="w-full pl-3 pr-8 py-2 text-xs rounded-xl glass-input font-bold text-cyanGlow appearance-none cursor-pointer"
                  >
                    <option value="ALL" className="bg-ocean-900 text-slate-200">
                      All 22 Fish Species ({dbService.getApprovedPublicListings().filter(l => l.category_id === 'cat_fish').length} Live Stock)
                    </option>
                    {speciesList.map((sp) => {
                      const count = dbService.getApprovedPublicListings().filter(l => l.species_id === sp.id).length;
                      return (
                        <option key={sp.id} value={sp.id} className="bg-ocean-900 text-slate-200">
                          {sp.name} {count > 0 ? `(${count} in stock)` : ''}
                        </option>
                      );
                    })}
                  </select>
                  <ChevronDown className="w-3.5 h-3.5 text-cyanGlow absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                </div>

                {selectedSpeciesId !== 'ALL' && (
                  <button
                    type="button"
                    onClick={() => handleSelectSpecies('ALL')}
                    className="p-2 rounded-xl bg-ocean-900 hover:bg-ocean-800 text-slate-300 hover:text-white border border-ocean-700 text-xs font-semibold flex items-center gap-1"
                    title="Clear Species Filter"
                  >
                    <X className="w-3.5 h-3.5" />
                    <span>All Fish</span>
                  </button>
                )}
              </div>
            )}
          </div>

          {/* Active Species Banner if filtered */}
          {slug === 'fish' && activeSpeciesObj && (
            <div className="glass-panel p-4 rounded-2xl border border-aqua-500/40 bg-aqua-950/30 flex items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <img
                  src={activeSpeciesObj.image_url || '/assets/other ornamental fishes.jpg'}
                  alt={activeSpeciesObj.name}
                  className="w-12 h-12 rounded-xl object-cover border border-aqua-500/40 flex-shrink-0"
                />
                <div>
                  <h3 className="text-sm font-bold text-white flex items-center gap-1.5">
                    <span>Showing verified listings for {activeSpeciesObj.name}</span>
                    <CheckCircle2 className="w-3.5 h-3.5 text-cyanGlow" />
                  </h3>
                  <p className="text-xs text-slate-300 italic">
                    {activeSpeciesObj.scientific_name} • {activeSpeciesObj.water_type} • {activeSpeciesObj.care_level} Care
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => handleSelectSpecies('ALL')}
                className="px-3 py-1.5 rounded-xl bg-ocean-900 hover:bg-ocean-850 text-cyanGlow hover:text-white text-xs font-semibold border border-ocean-700 whitespace-nowrap"
              >
                Show All Fish Species
              </button>
            </div>
          )}

          {/* Product Cards Grid */}
          {categoryListings.length > 0 ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-5">
              {categoryListings.map((item) => (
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
            <div className="p-8 sm:p-12 rounded-3xl glass-panel border border-ocean-800 text-center space-y-3 py-12">
              <Package className="w-10 h-10 text-cyanGlow mx-auto" />
              <h3 className="text-base font-bold text-white">
                No active listings for {activeSpeciesObj ? activeSpeciesObj.name : currentCategory?.name} right now
              </h3>
              <p className="text-xs text-slate-400 max-w-sm mx-auto">
                Local coastal breeders update their batches weekly. List your stock or explore other species.
              </p>
              {selectedSpeciesId !== 'ALL' && (
                <button
                  type="button"
                  onClick={() => handleSelectSpecies('ALL')}
                  className="px-4 py-2 rounded-xl bg-aqua-500 text-ocean-950 text-xs font-bold shadow-glow-cyan"
                >
                  View All Available Fish Stock
                </button>
              )}
            </div>
          )}
        </div>

        {/* ========================================================================= */}
        {/* SPECIES ENCYCLOPEDIA & VARIETY GUIDE (IF ORNAMENTAL FISH) */}
        {/* ========================================================================= */}
        {slug === 'fish' && (
          <div className="space-y-6 pt-6 border-t border-ocean-800">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <div>
                <h2 className="text-xl sm:text-2xl font-extrabold text-white font-heading">
                  Ornamental Fish Categories & Species Guide (22 Varieties)
                </h2>
                <p className="text-xs text-slate-400">
                  Click any species card to open its live available stock and breeding strains
                </p>
              </div>

              {/* Water filter */}
              <div className="flex items-center gap-1.5 flex-wrap">
                {['ALL', 'FRESHWATER', 'BRACKISH', 'SALTWATER'].map((wf) => (
                  <button
                    key={wf}
                    type="button"
                    onClick={() => setWaterFilter(wf)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all ${
                      waterFilter === wf
                        ? 'bg-aqua-500 text-ocean-950 font-bold shadow-glow-cyan/30'
                        : 'bg-ocean-900 text-slate-400 hover:text-white border border-ocean-800'
                    }`}
                  >
                    {wf === 'ALL' ? 'All Waters' : wf}
                  </button>
                ))}
              </div>
            </div>

            {/* 22 Species Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
              {filteredSpecies.map((sp) => {
                const varieties = dbService.getVarieties(sp.id);
                const morphs = varieties.flatMap((v: Variety) => v.morphs);
                const inStockCount = dbService
                  .getApprovedPublicListings()
                  .filter((l) => l.species_id === sp.id).length;
                const isSelected = selectedSpeciesId === sp.id;

                return (
                  <div
                    key={sp.id}
                    onClick={() => handleSelectSpecies(sp.id)}
                    className={`group rounded-3xl glass-panel border overflow-hidden transition-all duration-300 flex flex-col justify-between cursor-pointer ${
                      isSelected
                        ? 'border-cyanGlow shadow-glow-cyan/50 bg-aqua-950/40 ring-2 ring-cyanGlow/50'
                        : 'border-ocean-700/80 hover:border-aqua-500/50 hover:shadow-xl'
                    }`}
                  >
                    <div className="relative h-48 w-full bg-ocean-900 overflow-hidden">
                      <img
                        src={sp.image_url || '/assets/other ornamental fishes.jpg'}
                        alt={sp.name}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                        loading="lazy"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-ocean-950 via-transparent to-transparent opacity-90" />
                      
                      <div className="absolute top-3 left-3 flex flex-wrap gap-1.5">
                        <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-ocean-950/80 text-cyanGlow border border-cyanGlow/30 backdrop-blur-md">
                          {sp.water_type}
                        </span>
                        <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-ocean-950/80 text-emerald-400 border border-emerald-500/30 backdrop-blur-md">
                          {sp.care_level} Care
                        </span>
                      </div>

                      {/* In-Stock Badge */}
                      {inStockCount > 0 && (
                        <div className="absolute top-3 right-3 flex items-center gap-1 text-[10px] font-bold px-2.5 py-1 rounded-full bg-emerald-950 text-emerald-300 border border-emerald-500/50 shadow-md">
                          <Sparkles className="w-3 h-3 fill-current text-emerald-400" />
                          <span>{inStockCount} In Stock</span>
                        </div>
                      )}

                      {sp.is_restricted && (
                        <div className="absolute bottom-3 left-3 flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded bg-rose-950/90 text-rose-300 border border-rose-500/40 backdrop-blur-md">
                          <ShieldAlert className="w-3 h-3 text-rose-400" />
                          <span>Restricted Species</span>
                        </div>
                      )}
                    </div>

                    <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                      <div>
                        <div className="flex items-baseline justify-between gap-2">
                          <h3 className="text-lg font-bold text-white group-hover:text-cyanGlow transition-colors font-heading">
                            {sp.name}
                          </h3>
                        </div>
                        <p className="text-xs italic text-slate-400">{sp.scientific_name}</p>
                        
                        <p className="text-xs text-slate-300 mt-2.5 line-clamp-2 leading-relaxed">
                          {sp.description}
                        </p>

                        {morphs.length > 0 && (
                          <div className="mt-3 flex flex-wrap gap-1">
                            {morphs.slice(0, 4).map((m: string) => (
                              <span
                                key={m}
                                className="text-[10px] bg-ocean-900 text-slate-300 px-2 py-0.5 rounded border border-ocean-700"
                              >
                                {m}
                              </span>
                            ))}
                            {morphs.length > 4 && (
                              <span className="text-[10px] text-cyanGlow px-1 py-0.5">
                                +{morphs.length - 4} more
                              </span>
                            )}
                          </div>
                        )}
                      </div>

                      <div className="pt-3 border-t border-ocean-800 flex items-center justify-between">
                        <span className="text-xs font-bold text-emerald-400">
                          {inStockCount > 0
                            ? `${inStockCount} Live Listing${inStockCount === 1 ? '' : 's'}`
                            : varieties.length > 0
                            ? `${varieties.length} Strain Group(s)`
                            : 'Pure Strain'}
                        </span>
                        <button
                          type="button"
                          className="px-3 py-1.5 rounded-lg bg-ocean-800 hover:bg-ocean-750 text-cyanGlow hover:text-white text-xs font-semibold flex items-center gap-1 border border-aqua-500/30 transition-all"
                        >
                          <span>{inStockCount > 0 ? `View ${sp.name} Stock` : `Explore ${sp.name}`}</span>
                          <ArrowRight className="w-3 h-3" />
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
