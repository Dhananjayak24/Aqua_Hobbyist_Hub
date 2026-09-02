import React from 'react';
import { Link } from 'react-router-dom';
import { dbService } from '../../services/dbService';
import { SEED_SPECIES } from '../../services/seedData';
import { ArrowRight, Sparkles } from 'lucide-react';

export const FeaturedFish: React.FC = () => {
  const speciesList = dbService.getSpecies().slice(0, 6);

  const getSpeciesImage = (sp: { id: string; name: string; image_url?: string }) => {
    if (sp.image_url && !sp.image_url.includes('other ornamental fishes')) {
      return sp.image_url;
    }
    const seed = SEED_SPECIES.find(
      (s) => s.id === sp.id || s.name.toLowerCase() === sp.name.toLowerCase()
    );
    if (seed && seed.image_url) {
      return seed.image_url;
    }
    const fallbackMap: Record<string, string> = {
      sp_01: '/assets/guppy.jpg',
      sp_02: '/assets/Betta.jpg',
      sp_03: '/assets/Molly.jpg',
      sp_04: '/assets/Platy.jpg',
      sp_05: '/assets/Swordtail.jpg',
      sp_06: '/assets/Angelfish.jpg',
    };
    return fallbackMap[sp.id] || '/assets/guppy.jpg';
  };

  return (
    <section className="py-16 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto border-t border-ocean-800/60">
      <div className="flex flex-col sm:flex-row items-start sm:items-end justify-between mb-10 gap-4">
        <div>
          <span className="text-xs uppercase tracking-widest font-bold text-cyanGlow bg-aqua-950/80 px-3 py-1 rounded-full border border-aqua-500/30">
            Featured Species & Strains
          </span>
          <h2 className="text-2xl sm:text-3xl md:text-4xl font-extrabold text-white mt-2.5 font-heading">
            Popular Ornamental Fish
          </h2>
          <p className="text-slate-400 text-sm mt-1">
            Bred locally by registered breeders and farms in Dakshina Kannada & Udupi
          </p>
        </div>

        <Link
          to="/fish"
          className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-cyanGlow hover:text-white transition-colors"
        >
          <span>View All 22 Species Categories</span>
          <ArrowRight className="w-4 h-4" />
        </Link>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {speciesList.map((sp) => {
          const varieties = dbService.getVarieties(sp.id);
          const sampleMorphs = varieties.flatMap((v) => v.morphs).slice(0, 3);
          const inStockCount = dbService
            .getApprovedPublicListings()
            .filter((l) => l.species_id === sp.id).length;

          const speciesImg = getSpeciesImage(sp);

          return (
            <Link
              key={sp.id}
              to={`/fish?species=${sp.id}`}
              className="group rounded-2xl glass-panel border border-ocean-700/80 hover:border-aqua-500/50 overflow-hidden transition-all duration-300 transform hover:-translate-y-1 hover:shadow-xl hover:shadow-cyan-950/40 flex flex-col justify-between"
            >
              {/* Fish Image Card */}
              <div className="relative h-48 w-full overflow-hidden bg-ocean-900">
                <img
                  src={speciesImg}
                  alt={sp.name}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  loading="lazy"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-ocean-950 via-transparent to-transparent opacity-90" />
                
                {/* Badges */}
                <div className="absolute top-3 left-3 flex flex-wrap gap-1.5">
                  <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-ocean-950/80 text-cyanGlow border border-cyanGlow/30 backdrop-blur-md">
                    {sp.water_type}
                  </span>
                  <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-ocean-950/80 text-emerald-400 border border-emerald-500/30 backdrop-blur-md">
                    {sp.care_level} Care
                  </span>
                </div>

                {inStockCount > 0 && (
                  <div className="absolute top-3 right-3 flex items-center gap-1 text-[10px] font-bold px-2.5 py-1 rounded-full bg-emerald-950 text-emerald-300 border border-emerald-500/50 backdrop-blur-md shadow-md">
                    <Sparkles className="w-3 h-3 fill-current text-emerald-400" />
                    <span>{inStockCount} In Stock</span>
                  </div>
                )}
              </div>

              {/* Content */}
              <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                <div>
                  <div className="flex items-baseline justify-between gap-2">
                    <h3 className="text-lg font-bold text-white group-hover:text-cyanGlow transition-colors font-heading">
                      {sp.name}
                    </h3>
                  </div>
                  <p className="text-xs text-slate-400 italic mt-0.5">{sp.scientific_name}</p>
                  
                  {sp.description && (
                    <p className="text-xs text-slate-300 mt-2 line-clamp-2 leading-relaxed">
                      {sp.description}
                    </p>
                  )}

                  {/* Morph tags if available */}
                  {sampleMorphs.length > 0 && (
                    <div className="mt-3 flex flex-wrap gap-1.5">
                      {sampleMorphs.map((m) => (
                        <span
                          key={m}
                          className="text-[10px] bg-ocean-900/80 text-slate-300 px-2 py-0.5 rounded-md border border-ocean-700 font-medium"
                        >
                          {m}
                        </span>
                      ))}
                    </div>
                  )}
                </div>

                <div className="pt-3 border-t border-ocean-800 flex items-center justify-between">
                  <span className="text-[11px] text-cyanGlow font-semibold">
                    {inStockCount > 0
                      ? `${inStockCount} Live Listing${inStockCount === 1 ? '' : 's'}`
                      : varieties.length > 0
                      ? `${varieties.length} Variety Group(s)`
                      : 'Pure Strain Available'}
                  </span>

                  <span className="inline-flex items-center gap-1 text-xs font-bold text-slate-200 group-hover:text-cyanGlow transition-colors">
                    <span>View {sp.name} Stock</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </span>
                </div>
              </div>
            </Link>
          );
        })}
      </div>
    </section>
  );
};
