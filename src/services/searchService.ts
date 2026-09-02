import { dbService } from './dbService';
import { analyticsService, AQUACULTURE_SYNONYMS, normalizeSearchQuery } from './analyticsService';
import { Listing } from '../types/listing';

export interface SearchFilters {
  query?: string;
  categoryId?: string;
  speciesId?: string;
  varietyId?: string;
  waterType?: string;
  district?: string;
  taluk?: string;
  minPrice?: number;
  maxPrice?: number;
  condition?: 'NEW' | 'USED';
  hasDiscountOnly?: boolean;
  inStockOnly?: boolean;
  pickupAvailable?: boolean;
  deliveryAvailable?: boolean;
  radiusKm?: number; // 1, 5, 10, 25, 50, 100
  userLat?: number;
  userLon?: number;
  isAll?: boolean;
}

export type SortOption =
  | 'nearest'
  | 'price_asc'
  | 'price_desc'
  | 'discount_desc'
  | 'newest'
  | 'popular';

export interface ListingSearchResult extends Listing {
  calculatedDistanceKm?: number;
  discountPercentage?: number;
  sellerName?: string;
  sellerVerified?: boolean;
}

export interface SearchResponse {
  results: ListingSearchResult[];
  totalCount: number;
  zeroResults: boolean;
  suggestedCategories?: string[];
}

// Haversine formula for distance in kilometers
function calculateHaversineDistance(
  lat1?: number,
  lon1?: number,
  lat2?: number,
  lon2?: number
): number | undefined {
  if (lat1 === undefined || lon1 === undefined || lat2 === undefined || lon2 === undefined) {
    return undefined;
  }
  const R = 6371; // Earth radius in km
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return Math.round(R * c * 10) / 10;
}

// Checks if a word or any of its known aquaculture synonyms match the target text
function matchesWordOrSynonyms(word: string, textBank: string): boolean {
  if (textBank.includes(word)) return true;

  for (const [concept, synonyms] of Object.entries(AQUACULTURE_SYNONYMS)) {
    if (concept.includes(word) || synonyms.some((s) => s.includes(word) || word.includes(s))) {
      if (textBank.includes(concept) || synonyms.some((s) => textBank.includes(s))) {
        return true;
      }
    }
  }
  return false;
}

class SearchService {
  public search(
    filters: SearchFilters = {},
    sortBy: SortOption = 'newest',
    page: number = 1,
    pageSize: number = 24
  ): SearchResponse {
    const rawListings = dbService.getApprovedPublicListings();
    const sellers = dbService.getSellers();
    const species = dbService.getSpecies();
    const categories = dbService.getCategories();
    const sellerMap = new Map(sellers.map((s) => [s.user_id, s]));
    const speciesMap = new Map(species.map((sp) => [sp.id, sp]));
    const categoryMap = new Map(categories.map((c) => [c.id, c]));

    const rawQuery = (filters.query || '').trim();
    const { normalized } = normalizeSearchQuery(rawQuery);

    // 1. Filter Approved Listings
    const filtered = rawListings.filter((item) => {
      const seller = sellerMap.get(item.seller_id);
      const sp = item.species_id ? speciesMap.get(item.species_id) : undefined;
      const cat = categoryMap.get(item.category_id);

      // Text Matching with Synonym Expansion
      if (normalized) {
        const textBank = [
          item.title,
          item.description,
          item.strain,
          item.brand,
          item.model,
          item.service_type,
          sp?.name,
          sp?.scientific_name,
          cat?.name,
          seller?.business_name,
          item.locality,
          item.taluk,
          item.town,
        ]
          .filter(Boolean)
          .join(' ')
          .toLowerCase();

        const words = normalized.split(/\s+/).filter((w) => w.length > 0);
        const allWordsMatch = words.every((w) => matchesWordOrSynonyms(w, textBank));
        if (!allWordsMatch) return false;
      }

      // Category filter
      if (filters.categoryId && filters.categoryId !== 'ALL') {
        if (item.category_id !== filters.categoryId) return false;
      }

      // Species filter
      if (filters.speciesId && filters.speciesId !== 'ALL') {
        if (item.species_id !== filters.speciesId) return false;
      }

      // Water Type filter
      if (filters.waterType && filters.waterType !== 'ALL') {
        if (item.water_type !== filters.waterType) return false;
      }

      // District filter
      if (filters.district && filters.district !== 'ALL') {
        if (item.district?.toLowerCase() !== filters.district.toLowerCase()) return false;
      }

      // Taluk filter
      if (filters.taluk && filters.taluk !== 'ALL') {
        if (item.taluk?.toLowerCase() !== filters.taluk.toLowerCase()) return false;
      }

      // Price filters
      if (filters.minPrice !== undefined && item.selling_price < filters.minPrice) return false;
      if (filters.maxPrice !== undefined && item.selling_price > filters.maxPrice) return false;

      // Condition filter (accessories)
      if (filters.condition && item.condition !== filters.condition) return false;

      // Discount filter
      if (filters.hasDiscountOnly) {
        if (!item.original_price || item.original_price <= item.selling_price) return false;
      }

      // In Stock filter
      if (filters.inStockOnly && item.stock_quantity <= 0) return false;

      // Logistics filters
      if (filters.pickupAvailable && !item.pickup_available) return false;
      if (filters.deliveryAvailable && !item.delivery_available) return false;

      // Radius / Distance filter
      if (
        !filters.isAll &&
        filters.radiusKm &&
        filters.userLat !== undefined &&
        filters.userLon !== undefined &&
        item.latitude !== undefined &&
        item.longitude !== undefined
      ) {
        const dist = calculateHaversineDistance(
          filters.userLat,
          filters.userLon,
          item.latitude,
          item.longitude
        );
        if (dist !== undefined && dist > filters.radiusKm) {
          return false;
        }
      }

      return true;
    });

    // 2. Attach calculated metadata (distance, discount %, seller info)
    const enrichedResults: ListingSearchResult[] = filtered.map((item) => {
      const seller = sellerMap.get(item.seller_id);
      const dist = calculateHaversineDistance(
        filters.userLat,
        filters.userLon,
        item.latitude,
        item.longitude
      );

      let discountPct: number | undefined = undefined;
      if (item.original_price && item.original_price > item.selling_price) {
        discountPct = Math.round(
          ((item.original_price - item.selling_price) / item.original_price) * 100
        );
      }

      return {
        ...item,
        calculatedDistanceKm: dist,
        discountPercentage: discountPct,
        sellerName: seller?.business_name || 'Verified Breeder',
        sellerVerified: seller?.status === 'APPROVED',
      };
    });

    // 3. Sorting
    enrichedResults.sort((a, b) => {
      // Boosted items get priority boost in relevant searches
      if (a.is_boosted && !b.is_boosted) return -1;
      if (!a.is_boosted && b.is_boosted) return 1;

      switch (sortBy) {
        case 'nearest':
          if (a.calculatedDistanceKm !== undefined && b.calculatedDistanceKm !== undefined) {
            return a.calculatedDistanceKm - b.calculatedDistanceKm;
          }
          return 0;
        case 'price_asc':
          return a.selling_price - b.selling_price;
        case 'price_desc':
          return b.selling_price - a.selling_price;
        case 'discount_desc':
          return (b.discountPercentage || 0) - (a.discountPercentage || 0);
        case 'popular':
          return (b.views_count || 0) - (a.views_count || 0);
        case 'newest':
        default:
          return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
      }
    });

    // 4. Analytics Logging (Rule 9 & Rule 82: track search and zero_results flag)
    const isZeroResults = enrichedResults.length === 0;
    if (rawQuery || filters.categoryId || filters.taluk || filters.speciesId) {
      analyticsService.trackSearch(rawQuery || filters.categoryId || 'marketplace_browse', {
        result_count: enrichedResults.length,
        zero_results: isZeroResults,
        category_id: filters.categoryId,
        species_id: filters.speciesId,
        taluk: filters.taluk,
        sort: sortBy,
        radius_km: filters.radiusKm,
      });
    }

    // Pagination
    const startIndex = (page - 1) * pageSize;
    const paginated = enrichedResults.slice(startIndex, startIndex + pageSize);

    return {
      results: paginated,
      totalCount: enrichedResults.length,
      zeroResults: isZeroResults,
    };
  }
}

export const searchService = new SearchService();
