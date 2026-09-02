import React from 'react';
import { Link } from 'react-router-dom';
import { dbService } from '../../services/dbService';
import { Fish, SlidersHorizontal, Utensils, Leaf, Wrench, ArrowUpRight } from 'lucide-react';

export const CategoryGrid: React.FC = () => {
  const categories = dbService.getCategories().filter((c) => c.active);

  const getCategoryImage = (slug: string, fallbackUrl?: string) => {
    if (fallbackUrl) return fallbackUrl;
    switch (slug) {
      case 'fish':
        return '/assets/other ornamental fishes.jpg';
      case 'accessories':
        return '/assets/aquarium accessories.jpg';
      case 'food':
        return '/assets/Fish food and nutrition.jpg';
      case 'plants':
        return '/assets/aquatic plants.jpg';
      case 'services':
        return '/assets/aquarium services.jpg';
      default:
        return '/assets/other ornamental fishes.jpg';
    }
  };

  const getCategoryIcon = (slug: string) => {
    switch (slug) {
      case 'fish':
        return <Fish className="w-4 h-4 sm:w-5 sm:h-5 text-cyanGlow" />;
      case 'accessories':
        return <SlidersHorizontal className="w-4 h-4 sm:w-5 sm:h-5 text-aqua-400" />;
      case 'food':
        return <Utensils className="w-4 h-4 sm:w-5 sm:h-5 text-amber-400" />;
      case 'plants':
        return <Leaf className="w-4 h-4 sm:w-5 sm:h-5 text-emerald-400" />;
      case 'services':
        return <Wrench className="w-4 h-4 sm:w-5 sm:h-5 text-indigo-400" />;
      default:
        return <Fish className="w-4 h-4 sm:w-5 sm:h-5 text-cyanGlow" />;
    }
  };

  const getCategoryAccentBorder = (slug: string) => {
    switch (slug) {
      case 'fish':
        return 'hover:border-cyanGlow/70 hover:shadow-glow-cyan/30';
      case 'accessories':
        return 'hover:border-aqua-400/70 hover:shadow-glow-aqua/30';
      case 'food':
        return 'hover:border-amber-400/70 hover:shadow-amber-950/40';
      case 'plants':
        return 'hover:border-emerald-400/70 hover:shadow-glow-emerald/30';
      case 'services':
        return 'hover:border-indigo-400/70 hover:shadow-indigo-950/40';
      default:
        return 'hover:border-cyanGlow/70';
    }
  };

  return (
    <section className="py-12 sm:py-16 px-3 sm:px-6 lg:px-8 max-w-7xl mx-auto w-full box-border overflow-hidden">
      <div className="flex flex-col sm:flex-row items-start sm:items-end justify-between mb-8 sm:mb-10 gap-3">
        <div>
          <span className="text-[10px] sm:text-xs uppercase tracking-widest font-bold text-cyanGlow bg-aqua-950/80 px-2.5 sm:px-3 py-1 rounded-full border border-aqua-500/30">
            Marketplace Catalog
          </span>
          <h2 className="text-2xl sm:text-3xl md:text-4xl font-extrabold text-white mt-2 font-heading">
            Browse by Category
          </h2>
          <p className="text-slate-400 text-xs sm:text-sm mt-1">
            Everything your aquarium needs, sourced locally from Dakshina Kannada & Udupi specialists
          </p>
        </div>

        <Link
          to="/fish"
          className="inline-flex items-center gap-1 text-xs sm:text-sm font-semibold text-cyanGlow hover:text-white transition-colors"
        >
          <span>View All Categories</span>
          <ArrowUpRight className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
        </Link>
      </div>

      {/* 2-Columns on Mobile, 5-Columns on Desktop */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-2.5 sm:gap-4 lg:gap-5">
        {categories.map((cat, idx) => {
          const isLastOnMobile = idx === categories.length - 1; // If 5 items, span 2 columns on mobile for visual symmetry
          return (
            <Link
              key={cat.id}
              to={`/${cat.slug}`}
              className={`group relative h-52 sm:h-72 lg:h-80 rounded-2xl sm:rounded-3xl glass-panel border border-ocean-700/80 ${getCategoryAccentBorder(
                cat.slug
              )} transition-all duration-500 transform hover:-translate-y-1.5 flex flex-col justify-between overflow-hidden shadow-xl ${
                isLastOnMobile ? 'col-span-2 sm:col-span-1 lg:col-span-1' : ''
              }`}
            >
              {/* Background Image with Dark & Bioluminescent Gradients */}
              <div className="absolute inset-0 -z-10 overflow-hidden">
                <img
                  src={getCategoryImage(cat.slug, cat.image_url)}
                  alt={cat.name}
                  className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700 brightness-75 group-hover:brightness-90"
                  loading="lazy"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-ocean-950 via-ocean-950/70 to-ocean-950/25" />
              </div>

              {/* Top Floating Badge & Icon */}
              <div className="p-3 sm:p-5 flex items-start justify-between z-10">
                <div className="p-2 sm:p-2.5 rounded-xl sm:rounded-2xl bg-ocean-950/85 border border-ocean-700/80 backdrop-blur-md group-hover:border-cyanGlow/50 group-hover:scale-105 transition-all shadow-md">
                  {getCategoryIcon(cat.slug)}
                </div>

                <div className="w-6 h-6 sm:w-8 sm:h-8 rounded-full bg-ocean-950/80 border border-ocean-700 flex items-center justify-center text-slate-300 group-hover:text-ocean-950 group-hover:bg-cyanGlow group-hover:border-cyanGlow transition-all backdrop-blur-md">
                  <ArrowUpRight className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                </div>
              </div>

              {/* Bottom Content Area */}
              <div className="p-3 sm:p-5 z-10 space-y-1 backdrop-blur-[2px] bg-gradient-to-t from-ocean-950 via-ocean-950/95 to-transparent">
                <h3 className="text-sm sm:text-base md:text-lg font-bold text-white group-hover:text-cyanGlow transition-colors font-heading leading-snug">
                  {cat.name}
                </h3>
                <p className="text-[11px] sm:text-xs text-slate-300 leading-relaxed line-clamp-1 sm:line-clamp-2">
                  {cat.description}
                </p>
                <div className="pt-1 flex items-center gap-1 text-[10px] sm:text-[11px] font-semibold text-cyanGlow group-hover:translate-x-1 transition-transform">
                  <span>Explore</span>
                  <ArrowUpRight className="w-3 h-3" />
                </div>
              </div>

              {/* Bottom glowing strip */}
              <div className="absolute inset-x-0 bottom-0 h-1 bg-gradient-to-r from-cyanGlow via-aqua-400 to-emeraldAqua opacity-0 group-hover:opacity-100 transition-opacity" />
            </Link>
          );
        })}
      </div>
    </section>
  );
};
