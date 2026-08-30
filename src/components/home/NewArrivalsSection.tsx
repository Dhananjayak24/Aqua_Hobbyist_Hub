import React, { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { searchService } from '../../services/searchService';
import { ProductCard } from '../common/ProductCard';
import { Sparkles, ArrowRight } from 'lucide-react';

export const NewArrivalsSection: React.FC = () => {
  const newArrivalsRes = useMemo(() => {
    return searchService.search(
      {
        inStockOnly: true,
      },
      'newest',
      1,
      4
    );
  }, []);

  if (newArrivalsRes.results.length === 0) return null;

  return (
    <section className="py-12 sm:py-16 px-3 sm:px-6 lg:px-8 max-w-7xl mx-auto border-t border-ocean-800/60">
      <div className="flex flex-col sm:flex-row items-start sm:items-end justify-between mb-8 gap-3">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-950/80 border border-emerald-500/40 text-emerald-300 text-[11px] font-bold uppercase tracking-wider mb-2">
            <Sparkles className="w-3.5 h-3.5 text-emerald-400" />
            <span>Fresh Stock</span>
          </div>
          <h2 className="text-2xl sm:text-3xl md:text-4xl font-extrabold text-white font-heading">
            New Arrivals
          </h2>
          <p className="text-slate-400 text-xs sm:text-sm mt-1">
            Latest live batches, imported feeds and rare aquatic varieties freshly listed this week
          </p>
        </div>

        <Link
          to="/search?sort=newest"
          className="inline-flex items-center gap-1 text-xs sm:text-sm font-semibold text-emerald-400 hover:text-white transition-colors"
        >
          <span>View All New Arrivals</span>
          <ArrowRight className="w-4 h-4" />
        </Link>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-5">
        {newArrivalsRes.results.map((item) => (
          <ProductCard
            key={item.id}
            listing={item}
            distanceKm={item.calculatedDistanceKm}
            sellerName={item.sellerName}
            sellerVerified={item.sellerVerified}
          />
        ))}
      </div>
    </section>
  );
};
