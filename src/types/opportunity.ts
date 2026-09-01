import { DateRangePreset } from './marketIntelligence';

export type OpportunityType =
  | 'PRODUCT'
  | 'VARIETY'
  | 'LOCATION'
  | 'PRICE'
  | 'FOOD'
  | 'SERVICE'
  | 'SUPPLY_GAP'
  | 'TREND';

export type ConfidenceLevel = 'INSUFFICIENT' | 'LOW' | 'MEDIUM' | 'HIGH';

export type OpportunityStatus =
  | 'NEW'
  | 'WATCHING'
  | 'INVESTIGATING'
  | 'VALIDATED'
  | 'DISMISSED'
  | 'EXPIRED';

export type TrendDirection = 'RISING' | 'STABLE' | 'DECLINING' | 'INSUFFICIENT_DATA';

export interface ScoreBreakdown {
  demandStrength: number;     // 0 - 25 pts
  supplyScarcity: number;     // 0 - 20 pts
  purchaseIntent: number;     // 0 - 20 pts
  unfulfilledDemand: number;  // 0 - 15 pts
  trendStrength: number;      // 0 - 10 pts
  priceOpportunity: number;   // 0 - 5 pts
  locationStrength: number;   // 0 - 5 pts
  totalScore: number;         // 0 - 100 pts
}

export interface ScoringWeightsConfig {
  demandWeight: number;            // default 25
  supplyScarcityWeight: number;    // default 20
  purchaseIntentWeight: number;    // default 20
  unfulfilledDemandWeight: number; // default 15
  trendWeight: number;             // default 10
  priceWeight: number;             // default 5
  locationWeight: number;          // default 5
  minScoreThreshold: number;       // default 60
  minSampleThreshold: number;      // default 5
  algorithmVersion: string;        // e.g. 'v1.0'
  updatedAt: string;
  updatedBy: string;
}

export interface WeightAuditLog {
  id: string;
  oldWeights: ScoringWeightsConfig;
  newWeights: ScoringWeightsConfig;
  changedBy: string;
  timestamp: string;
  reason: string;
  algorithmVersion: string;
}

export interface DemandSignalsSnapshot {
  searchesCount: number;
  uniqueSearchers: number;
  viewsCount: number;
  wishlistCount: number;
  cartCount: number;
  buyNowCount: number;
  purchaseRequestsCount: number;
  availabilityRequestsCount: number;
  demandRequestsCount: number;
  totalDemandSignals: number;
}

export interface SupplySignalsSnapshot {
  activeSellersCount: number;
  activeListingsCount: number;
  totalStockCount: number;
  outOfStockCount: number;
  isSingleSellerDependency: boolean;
  hasZeroSellers: boolean;
}

export interface PriceSignalsSnapshot {
  minObservedPrice?: number;
  medianObservedPrice?: number;
  maxObservedPrice?: number;
  avgBuyerBudgetMin?: number;
  avgBuyerBudgetMax?: number;
  hasPriceMismatch?: boolean;
  priceObservationsCount: number;
}

export interface TrendSignalsSnapshot {
  direction: TrendDirection;
  currentPeriodVolume: number;
  previousPeriodVolume: number;
  growthPercentage?: number;
  uniqueUsersCurrent: number;
  uniqueUsersPrevious: number;
  trendSummary: string;
}

export interface ValidationRecord {
  validated_by: string;
  validated_at: string;
  validation_note: string;
}

export interface OpportunityRecord {
  id: string;
  opportunity_type: OpportunityType;
  entity_type: 'SPECIES' | 'VARIETY' | 'PRODUCT' | 'LOCATION' | 'FOOD_BRAND' | 'SERVICE' | 'PRICE_TIER' | 'SEARCH_TERM';
  entity_id: string;
  entity_name: string;
  title?: string; // Optional title alias for display & testing convenience
  district?: string;
  taluk?: string;
  locality?: string;
  category_id?: string;
  category_name?: string;
  species_id?: string;
  species_name?: string;
  variety_id?: string;
  variety_name?: string;
  date_range_start: string;
  date_range_end: string;
  demand_signals: DemandSignalsSnapshot;
  supply_signals: SupplySignalsSnapshot;
  price_signals: PriceSignalsSnapshot;
  trend_signals: TrendSignalsSnapshot;
  opportunity_score: number;
  score_breakdown: ScoreBreakdown;
  confidence_level: ConfidenceLevel;
  sample_size: number;
  evidence_summary: string;
  limitations: string[];
  suggested_investigation: string[];
  status: OpportunityStatus;
  is_watched: boolean;
  admin_notes?: string;
  validation_record?: ValidationRecord;
  created_at: string;
  updated_at: string;
  algorithm_version: string;
}

export interface OpportunitySnapshot {
  id: string;
  opportunity_id: string;
  algorithm_version: string;
  score: number;
  confidence: ConfidenceLevel;
  demand_volume: number;
  supply_sellers: number;
  supply_listings: number;
  price_median?: number;
  trend_direction: TrendDirection;
  sample_size: number;
  calculated_at: string;
  status: OpportunityStatus;
}

export interface OpportunityFilter {
  dateRange: DateRangePreset;
  customFrom?: string;
  customTo?: string;
  district?: string;
  taluk?: string;
  categoryId?: string;
  speciesId?: string;
  varietyId?: string;
  minScore?: number;
  minConfidence?: ConfidenceLevel | 'ALL';
  opportunityType?: OpportunityType | 'ALL';
  status?: OpportunityStatus | 'ALL';
  searchQuery?: string;
  onlyWatched?: boolean;
}
