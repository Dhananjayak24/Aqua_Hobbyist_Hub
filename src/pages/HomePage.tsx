import React, { useEffect, useState } from 'react';
import { HeroSection } from '../components/home/HeroSection';
import { CategoryGrid } from '../components/home/CategoryGrid';
import { NearbyMarketplaceSection } from '../components/home/NearbyMarketplaceSection';
import { HotDealsSection } from '../components/home/HotDealsSection';
import { SponsoredListingsSection } from '../components/home/SponsoredListingsSection';
import { FeaturedFish } from '../components/home/FeaturedFish';
import { CategoryShowcaseRow } from '../components/home/CategoryShowcaseRow';
import { NewArrivalsSection } from '../components/home/NewArrivalsSection';
import { FeaturedSellersSection } from '../components/home/FeaturedSellersSection';
import { LocalSellers } from '../components/home/LocalSellers';
import { WhyJoinSection } from '../components/home/WhyJoinSection';
import { AdSenseSlot } from '../components/common/AdSenseSlot';
import { analyticsService } from '../services/analyticsService';
import { dbService } from '../services/dbService';
import { SEO } from '../components/common/SEO';

export const HomePage: React.FC = () => {
  const [syncVersion, setSyncVersion] = useState(0);

  useEffect(() => {
    analyticsService.trackPageView('/');
    const unsub = dbService.subscribe(() => setSyncVersion((v) => v + 1));
    dbService.syncWithSupabase().catch(() => {});
    return unsub;
  }, []);

  return (
    <div className="space-y-6" key={syncVersion}>
      <SEO
        title="Coastal Karnataka's Local Fish Marketplace"
        description="Connect with verified ornamental fish breeders, aquarium hobbyists, accessories, and tank services across Mangalore, Udupi, and Coastal Karnataka."
        structuredData={{
          '@context': 'https://schema.org',
          '@type': 'LocalBusiness',
          name: 'Aqua Hobbyists Kudla',
          description: 'Local ornamental fish marketplace connecting coastal breeders and hobbyists',
          address: {
            '@type': 'PostalAddress',
            addressRegion: 'Dakshina Kannada & Udupi',
            addressCountry: 'IN',
          },
        }}
      />
      {/* 1. Hero & Quick Search */}
      <HeroSection />

      {/* 2. Category Shortcuts */}
      <CategoryGrid />

      {/* 3. Sponsored / Featured from Local Sellers (Phase 8) */}
      <SponsoredListingsSection />

      {/* 4. Available Near You (Distance Radius Discovery) */}
      <NearbyMarketplaceSection />

      {/* 5. Google AdSense Banner (Configurable) */}
      <AdSenseSlot slotType="HOMEPAGE_BANNER" className="max-w-7xl mx-auto px-4" />

      {/* 6. Hot Deals & Discounts */}
      <HotDealsSection />

      {/* 7. Popular Species Catalog */}
      <FeaturedFish />

      {/* 8. Category Showcases */}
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

      {/* 9. Featured Breeders & Farms (Phase 8) */}
      <FeaturedSellersSection />

      {/* 10. New Arrivals */}
      <NewArrivalsSection />

      {/* 11. Verified Local Sellers */}
      <LocalSellers />

      {/* 12. Community & Seller CTA */}
      <WhyJoinSection />
    </div>
  );
};

