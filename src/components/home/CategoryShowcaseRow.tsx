import React, { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { searchService } from '../../services/searchService';
import { ProductCard } from '../common/ProductCard';
import { ArrowRight } from 'lucide-react';

interface CategoryShowcaseRowProps {
  categoryId: string;
  categoryTitle: string;
  categorySlug: string;
  badgeLabel: string;
  subtitle: string;
}

export const CategoryShowcaseRow: React.FC<CategoryShowcaseRowProps> = ({
  categoryId,
  categoryTitle,
  categorySlug,
  badgeLabel,
  subtitle,
}) => {
  const res = useMemo(() => {
    return searchService.search(
      {
        categoryId,
        inStockOnly: true,
      },
      'newest',
      1,
      4
    );
  }, [categoryId]);

  if (res.results.length === 0) return null;

  return (
    <section className="py-10 sm:py-14 px-3 sm:px-6 lg:px-8 max-w-7xl mx-auto border-t border-ocean-800/60">
      <div className="flex flex-col sm:flex-row items-start sm:items-end justify-between mb-8 gap-3">
        <div>
          <span className="text-[10px] sm:text-xs uppercase tracking-widest font-bold text-cyanGlow bg-aqua-950/80 px-2.5 sm:px-3 py-1 rounded-full border border-aqua-500/30">
            {badgeLabel}
          </span>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-white mt-2 font-heading">
            {categoryTitle}
          </h2>
          <p className="text-slate-400 text-xs sm:text-sm mt-1">{subtitle}</p>
        </div>

        <Link
          to={`/${categorySlug}`}
          className="inline-flex items-center gap-1 text-xs sm:text-sm font-semibold text-cyanGlow hover:text-white transition-colors"
        >
          <span>Explore All</span>
          <ArrowRight className="w-4 h-4" />
        </Link>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-5">
        {res.results.map((item) => (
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
