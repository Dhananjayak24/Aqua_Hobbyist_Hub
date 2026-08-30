import React, { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { useLocation } from '../../context/LocationContext';
import { searchService } from '../../services/searchService';
import { ProductCard } from '../common/ProductCard';
import { MapPin, Compass, ArrowRight } from 'lucide-react';

export const NearbyMarketplaceSection: React.FC = () => {
  const { selectedLocation, openPicker, detectGpsLocation, isDetectingGps } = useLocation();
  const [radiusKm, setRadiusKm] = useState<number>(25);

  const searchRes = useMemo(() => {
    return searchService.search(
      {
        userLat: selectedLocation.latitude,
        userLon: selectedLocation.longitude,
        radiusKm: selectedLocation.is_all ? undefined : radiusKm,
        isAll: Boolean(selectedLocation.is_all),
        inStockOnly: true,
      },
      'nearest',
      1,
      8
    );
  }, [selectedLocation.latitude, selectedLocation.longitude, selectedLocation.is_all, radiusKm]);

  return (
    <section className="py-12 sm:py-16 px-3 sm:px-6 lg:px-8 max-w-7xl mx-auto border-t border-ocean-800/60">
      <div className="flex flex-col md:flex-row md:items-end justify-between mb-8 gap-4">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-aqua-950/80 border border-aqua-500/30 text-cyanGlow text-[11px] font-bold uppercase tracking-wider mb-2">
            <MapPin className="w-3 h-3" />
            <span>Local Discovery</span>
          </div>
          <h2 className="text-2xl sm:text-3xl md:text-4xl font-extrabold text-white font-heading">
            {selectedLocation.is_all ? 'Popular in Coastal Karnataka' : 'Available Near You'}
          </h2>
          <p className="text-slate-400 text-xs sm:text-sm mt-1">
            Live ornamental fish, aquatic gear and feeds from breeders across{' '}
            <button
              type="button"
              onClick={openPicker}
              className="text-cyanGlow font-semibold underline underline-offset-4 hover:text-white"
            >
              {selectedLocation.is_all
                ? 'All Coastal Karnataka (DK & Udupi)'
                : selectedLocation.locality || selectedLocation.taluk || 'All Coastal Karnataka'}
            </button>
          </p>
        </div>

        {/* Radius Filter & Actions */}
        <div className="flex items-center gap-2 flex-wrap">
          <span className="text-xs text-slate-400 font-medium hidden sm:inline">Within:</span>
          {[5, 10, 25, 50, 100].map((r) => (
            <button
              key={r}
              type="button"
              onClick={() => setRadiusKm(r)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
                radiusKm === r
                  ? 'bg-gradient-to-r from-aqua-500 to-cyanGlow text-ocean-950 shadow-glow-cyan/40'
                  : 'bg-ocean-850 text-slate-300 hover:text-white hover:bg-ocean-800 border border-ocean-700/80'
              }`}
            >
              {r} km
            </button>
          ))}

          <button
            type="button"
            onClick={detectGpsLocation}
            disabled={isDetectingGps}
            title="Update via GPS"
            className="p-2 rounded-xl bg-ocean-850 hover:bg-ocean-800 text-cyanGlow border border-aqua-500/30 transition-all ml-1"
          >
            <Compass className={`w-4 h-4 ${isDetectingGps ? 'animate-spin' : ''}`} />
          </button>
        </div>
      </div>

      {/* Listings Grid */}
      {searchRes.results.length > 0 ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-5">
          {searchRes.results.map((item) => (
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
        <div className="p-10 rounded-3xl glass-panel border border-ocean-800 text-center space-y-3">
          <p className="text-base font-bold text-slate-200">Nothing nearby yet in {radiusKm} km radius</p>
          <p className="text-xs text-slate-400 max-w-md mx-auto">
            Try expanding the radius to 50 km or 100 km, or explore all available coastal listings.
          </p>
          <div className="pt-2 flex justify-center gap-3">
            <button
              type="button"
              onClick={() => setRadiusKm(100)}
              className="px-4 py-2 rounded-xl bg-aqua-500 text-ocean-950 text-xs font-bold shadow-glow-cyan"
            >
              Expand to 100 km
            </button>
            <Link
              to="/search"
              className="px-4 py-2 rounded-xl bg-ocean-800 text-slate-200 text-xs font-bold border border-ocean-700"
            >
              Browse All Listings
            </Link>
          </div>
        </div>
      )}

      {/* Footer Link */}
      <div className="mt-8 text-center">
        <Link
          to={`/search?radius=${radiusKm}`}
          className="inline-flex items-center gap-1.5 px-6 py-3 rounded-2xl bg-ocean-850 hover:bg-ocean-800 border border-ocean-700/80 hover:border-cyanGlow/40 text-cyanGlow text-xs sm:text-sm font-bold transition-all shadow-md"
        >
          <span>View All Nearby Listings</span>
          <ArrowRight className="w-4 h-4" />
        </Link>
      </div>
    </section>
  );
};
