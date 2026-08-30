import React, { useEffect } from 'react';
import { HeroSection } from '../components/home/HeroSection';
import { CategoryGrid } from '../components/home/CategoryGrid';
import { NearbyMarketplaceSection } from '../components/home/NearbyMarketplaceSection';
import { HotDealsSection } from '../components/home/HotDealsSection';
import { FeaturedFish } from '../components/home/FeaturedFish';
import { CategoryShowcaseRow } from '../components/home/CategoryShowcaseRow';
import { NewArrivalsSection } from '../components/home/NewArrivalsSection';
import { LocalSellers } from '../components/home/LocalSellers';
import { WhyJoinSection } from '../components/home/WhyJoinSection';
import { analyticsService } from '../services/analyticsService';

export const HomePage: React.FC = () => {
  useEffect(() => {
    analyticsService.trackPageView('/');
  }, []);

  return (
    <div className="space-y-4">
      {/* 1. Hero & Quick Search */}
      <HeroSection />

      {/* 2. Category Shortcuts */}
      <CategoryGrid />

      {/* 3. Available Near You (Distance Radius Discovery) */}
      <NearbyMarketplaceSection />

      {/* 4. Hot Deals & Discounts */}
      <HotDealsSection />

      {/* 5. Popular Species Catalog */}
      <FeaturedFish />

      {/* 6. Category Showcases */}
      <CategoryShowcaseRow
        categoryId="cat_accessories"
        categorySlug="accessories"
        categoryTitle="Aquarium Accessories & Gear"
        badgeLabel="Hardware & Tanks"
        subtitle="Filters, custom tanks, programmable LED lights & quiet air pumps from coastal suppliers"
      />

      <CategoryShowcaseRow
        categoryId="cat_food"
        categorySlug="food"
        categoryTitle="Fish Food & Nutrition"
        badgeLabel="High Protein Feeds"
        subtitle="Micro pellets, spirulina granules, live starter cultures & color enhancers"
      />

      <CategoryShowcaseRow
        categoryId="cat_plants"
        categorySlug="plants"
        categoryTitle="Aquatic Plants & Aquascaping"
        badgeLabel="Planted Tank Flora"
        subtitle="Carpeting foreground mats, low-tech anubias, mosses & rare stem varieties"
      />

      <CategoryShowcaseRow
        categoryId="cat_services"
        categorySlug="services"
        categoryTitle="Aquarium Services"
        badgeLabel="On-Site Care"
        subtitle="Professional tank cleaning, aquascaping, water parameter testing & routine maintenance"
      />

      {/* 7. New Arrivals */}
      <NewArrivalsSection />

      {/* 8. Verified Local Sellers */}
      <LocalSellers />

      {/* 9. Community & Seller CTA */}
      <WhyJoinSection />
    </div>
  );
};
