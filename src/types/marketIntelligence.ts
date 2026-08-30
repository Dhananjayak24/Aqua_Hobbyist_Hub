export type DateRangePreset =
  | 'TODAY'
  | 'YESTERDAY'
  | 'LAST_7_DAYS'
  | 'LAST_30_DAYS'
  | 'LAST_90_DAYS'
  | 'LAST_6_MONTHS'
  | 'CUSTOM';

export type SampleConfidenceTier = 'INSUFFICIENT' | 'LIMITED' | 'OBSERVED' | 'STRONG';

export interface MarketIntelligenceFilter {
  dateRange: DateRangePreset;
  customFrom?: string; // YYYY-MM-DD
  customTo?: string;   // YYYY-MM-DD
  district?: string;
  taluk?: string;
  locality?: string;
  categoryId?: string;
  speciesId?: string;
  varietyId?: string;
}

export interface MarketPulseKPIs {
  totalSessions: number;
  uniqueVisitors: number;
  totalSearches: number;
  uniqueSearchers: number;
  productViews: number;
  uniqueProductViewers: number;
  wishlistAdds: number;
  cartAdds: number;
  buyNowClicks: number;
  purchaseRequests: number;
  availabilityRequests: number;
  demandRequests: number;
  whatsappClicks: number;
  sellerPhoneClicks: number;
  activeSellersCount: number;
  activeListingsCount: number;
}

export interface DemandItem {
  id: string; // product_id or species_id or variety_id
  title: string;
  categoryName: string;
  speciesName?: string;
  varietyName?: string;
  searchesCount: number;
  uniqueSearchers: number;
  viewsCount: number;
  uniqueViewers: number;
  wishlistCount: number;
  cartCount: number;
  buyNowCount: number;
  purchaseRequestsCount: number;
  availabilityRequestsCount: number;
  demandRequestsCount: number;
  totalDemandSignals: number;
  topTaluk?: string;
  activeSellersCount: number;
  activeListingsCount: number;
  confidence: SampleConfidenceTier;
}

export interface SearchIntelligenceItem {
  searchQuery: string;
  normalizedQuery: string;
  count: number;
  uniqueUsers: number;
  zeroResultCount: number;
  isZeroResultOpportunity: boolean;
  topTaluk?: string;
  relatedCategoryName?: string;
  relatedSpeciesName?: string;
  availabilityRequestsCount: number;
  demandRequestsCount: number;
  confidence: SampleConfidenceTier;
}

export interface SupplyItem {
  id: string; // listing_id or variety_id or species_id
  title: string;
  categoryName: string;
  speciesName?: string;
  varietyName?: string;
  activeSellersCount: number;
  activeListingsCount: number;
  totalAvailableStock: number;
  outOfStockListingsCount: number;
  isSingleSeller: boolean;
  minPrice: number;
  maxPrice: number;
  medianPrice: number;
  locationsCount: number;
}

export type GapMatrixQuadrant =
  | 'HIGH_DEMAND_LOW_SUPPLY'
  | 'HIGH_DEMAND_HIGH_SUPPLY'
  | 'LOW_DEMAND_LOW_SUPPLY'
  | 'LOW_DEMAND_HIGH_SUPPLY';

export interface DemandSupplyGapItem {
  entityId: string;
  entityName: string;
  categoryName: string;
  speciesName?: string;
  demandSignalsCount: number;
  uniqueInterestedUsers: number;
  activeListingsCount: number;
  activeSellersCount: number;
  outOfStockListingsCount: number;
  zeroResultSearchesCount: number;
  availabilityRequestsCount: number;
  demandRequestsCount: number;
  quadrant: GapMatrixQuadrant;
  statusLabel: string;
  evidenceSummary: string;
}

export interface LocationIntelligenceItem {
  taluk: string;
  district: string;
  sessionsCount: number;
  uniqueVisitorsCount: number;
  searchesCount: number;
  productViewsCount: number;
  purchaseRequestsCount: number;
  demandRequestsCount: number;
  availabilityRequestsCount: number;
  activeSellersCount: number;
  activeListingsCount: number;
  requestsPer100Sessions: number;
  topDemandedSpecies?: string;
}

export interface PriceIntelligenceItem {
  categoryOrVariety: string;
  categoryName: string;
  speciesName?: string;
  minObservedPrice: number;
  maxObservedPrice: number;
  medianObservedPrice: number;
  observationsCount: number;
  buyerRequestedMinBudget?: number;
  buyerRequestedMaxBudget?: number;
  requestedBudgetsCount: number;
  priceBandDistribution: {
    band: string; // '< ₹300', '₹300 - ₹500', '₹500 - ₹1,000', '₹1,000 - ₹2,500', '> ₹2,500'
    count: number;
  }[];
}

export interface FunnelStageItem {
  stageNumber: number;
  stageKey: string;
  stageName: string;
  count: number;
  uniqueUsers: number;
  dropoffRateFromPrevPct: number;
  conversionRateFromTrafficPct: number;
  smallSampleWarning: boolean;
}

export interface TimeIntelligenceSummary {
  hourlyDistribution: {
    hour: number;
    label: string; // e.g. '08:00', '14:00'
    totalEvents: number;
    searches: number;
    views: number;
    purchaseRequests: number;
  }[];
  weekdayDistribution: {
    day: string; // 'Monday', 'Tuesday', ...
    totalEvents: number;
    searches: number;
    views: number;
    purchaseRequests: number;
  }[];
  dailyTrends: {
    date: string;
    label: string;
    totalEvents: number;
    searches: number;
    views: number;
    purchaseRequests: number;
    movingAvg7Day: number;
  }[];
  monthlySeasonal: {
    month: string;
    searches: number;
    views: number;
    purchaseRequests: number;
    listings: number;
  }[];
  hasSufficientSeasonalData: boolean;
}

export interface FoodBrandIntelligenceItem {
  brandName: string;
  listingsCount: number;
  activeSellersCount: number;
  viewsCount: number;
  wishlistCount: number;
  cartCount: number;
  purchaseRequestsCount: number;
  observedPriceRange: { min: number; max: number };
  proteinRange?: string;
}

export interface ServiceTypeIntelligenceItem {
  serviceType: string;
  location: string;
  searchesCount: number;
  viewsCount: number;
  demandRequestsCount: number;
  purchaseRequestsCount: number;
  activeProvidersCount: number;
}

export interface FactualInsightCard {
  id: string;
  title: string;
  observation: string;
  evidenceText: string;
  sampleSize: number;
  confidence: 'LOW' | 'MEDIUM' | 'HIGH';
  category: 'DEMAND' | 'SUPPLY' | 'LOCATION' | 'PRICE' | 'FUNNEL';
}

export interface NeedsAttentionAlert {
  id: string;
  title: string;
  description: string;
  severity: 'INFO' | 'WARNING' | 'ALERT';
  relatedTab: string;
  linkText?: string;
  linkPath?: string;
}

export interface ProductIntelligenceDetail {
  product: any;
  seller?: any;
  viewsCount: number;
  uniqueViewers: number;
  wishlistsCount: number;
  cartsCount: number;
  buyNowsCount: number;
  purchaseRequestsCount: number;
  availabilityRequestsCount: number;
  whatsappClicksCount: number;
  phoneClicksCount: number;
  priceHistory: { timestamp: string; price: number }[];
  locationsDistribution: { taluk: string; count: number }[];
}

export interface VarietyIntelligenceDetail {
  variety: any;
  species?: any;
  category?: any;
  searchesCount: number;
  viewsCount: number;
  purchaseRequestsCount: number;
  demandRequestsCount: number;
  availabilityRequestsCount: number;
  activeSellersCount: number;
  activeListingsCount: number;
  priceRange: { min: number; max: number; median: number };
  topLocations: { taluk: string; count: number }[];
}

export interface LocationIntelligenceDetail {
  location: any;
  sessionsCount: number;
  searchesCount: number;
  productViewsCount: number;
  purchaseRequestsCount: number;
  demandRequestsCount: number;
  availabilityRequestsCount: number;
  activeSellersCount: number;
  activeListingsCount: number;
  topSearches: { query: string; count: number }[];
  topDemandedVarieties: { varietyName: string; count: number }[];
}
