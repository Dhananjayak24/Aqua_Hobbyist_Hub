import { dbService } from './dbService';
import { AnalyticsEvent } from '../types/analytics';
import { Listing } from '../types/listing';
import {
  MarketIntelligenceFilter,
  MarketPulseKPIs,
  DemandItem,
  SearchIntelligenceItem,
  SupplyItem,
  DemandSupplyGapItem,
  LocationIntelligenceItem,
  PriceIntelligenceItem,
  FunnelStageItem,
  TimeIntelligenceSummary,
  FoodBrandIntelligenceItem,
  ServiceTypeIntelligenceItem,
  FactualInsightCard,
  NeedsAttentionAlert,
  SampleConfidenceTier,
} from '../types/marketIntelligence';

class MarketIntelligenceService {
  // Helper to compute time window timestamp range in milliseconds
  public getTimeRangeMs(filter?: Partial<MarketIntelligenceFilter>): { fromMs: number; toMs: number } {
    const now = Date.now();
    const todayStart = new Date();
    todayStart.setHours(0, 0, 0, 0);

    const range = filter?.dateRange || 'LAST_30_DAYS';

    switch (range) {
      case 'TODAY':
        return { fromMs: todayStart.getTime(), toMs: now };
      case 'YESTERDAY': {
        const yStart = new Date(todayStart.getTime() - 86400000);
        return { fromMs: yStart.getTime(), toMs: todayStart.getTime() - 1 };
      }
      case 'LAST_7_DAYS':
        return { fromMs: now - 7 * 86400000, toMs: now };
      case 'LAST_30_DAYS':
      default:
        return { fromMs: now - 30 * 86400000, toMs: now };
      case 'LAST_90_DAYS':
        return { fromMs: now - 90 * 86400000, toMs: now };
      case 'LAST_6_MONTHS':
        return { fromMs: now - 180 * 86400000, toMs: now };
      case 'CUSTOM': {
        const from = filter?.customFrom ? new Date(filter.customFrom).getTime() : now - 30 * 86400000;
        const to = filter?.customTo ? new Date(filter.customTo).getTime() + 86400000 : now;
        return { fromMs: from, toMs: to };
      }
    }
  }

  // Pure data filter: excludes admin audits, test sessions, and seller self-views
  public getFilteredEvents(filter?: Partial<MarketIntelligenceFilter>): AnalyticsEvent[] {
    const allEvents = dbService.getAllAnalyticsEventsRaw();
    const activeFilter = filter || { dateRange: 'LAST_30_DAYS' };
    const { fromMs, toMs } = this.getTimeRangeMs(activeFilter);

    return allEvents.filter((e) => {
      const ts = new Date(e.timestamp).getTime();
      if (ts < fromMs || ts > toMs) return false;

      // Exclude admin activity
      if (e.actor_type === 'ADMIN' || e.is_admin) return false;

      // Exclude test account events & seller self-activity
      if (e.is_test || e.self_activity) return false;

      // Location filtering
      if (activeFilter.district && activeFilter.district !== 'ALL' && e.district?.toLowerCase() !== activeFilter.district.toLowerCase()) {
        return false;
      }
      if (activeFilter.taluk && activeFilter.taluk !== 'ALL' && e.taluk?.toLowerCase() !== activeFilter.taluk.toLowerCase()) {
        return false;
      }
      if (activeFilter.locality && activeFilter.locality !== 'ALL' && e.locality?.toLowerCase() !== activeFilter.locality.toLowerCase()) {
        return false;
      }

      // Catalog filtering
      if (activeFilter.categoryId && activeFilter.categoryId !== 'ALL' && e.category_id !== activeFilter.categoryId) {
        return false;
      }
      if (activeFilter.speciesId && activeFilter.speciesId !== 'ALL' && e.species_id !== activeFilter.speciesId) {
        return false;
      }
      if (activeFilter.varietyId && activeFilter.varietyId !== 'ALL' && e.variety_id !== activeFilter.varietyId) {
        return false;
      }

      return true;
    });
  }

  // Determine descriptive confidence tier based on sample size N
  public getConfidenceTier(sampleSize: number): SampleConfidenceTier {
    if (sampleSize < 5) return 'INSUFFICIENT';
    if (sampleSize < 20) return 'LIMITED';
    if (sampleSize < 50) return 'OBSERVED';
    return 'STRONG';
  }

  // ================= 1. MARKET PULSE OVERVIEW =================
  public getMarketPulseKPIs(filter: MarketIntelligenceFilter): MarketPulseKPIs {
    const events = this.getFilteredEvents(filter);
    const listings = dbService.getApprovedPublicListings();
    const sellers = dbService.getSellers().filter((s) => s.status === 'APPROVED');

    const sessionsSet = new Set<string>();
    const visitorsSet = new Set<string>();
    const searchersSet = new Set<string>();
    const viewersSet = new Set<string>();

    let searches = 0;
    let productViews = 0;
    let wishlistAdds = 0;
    let cartAdds = 0;
    let buyNowClicks = 0;
    let purchaseRequests = 0;
    let availabilityRequests = 0;
    let demandRequests = 0;
    let whatsappClicks = 0;
    let sellerPhoneClicks = 0;

    for (const e of events) {
      if (e.session_id) sessionsSet.add(e.session_id);
      const userKey = e.user_id || e.anonymous_user_id || e.anonymous_id;
      if (userKey) visitorsSet.add(userKey);

      const type = e.event_name || e.event_type;
      switch (type) {
        case 'SEARCH':
        case 'ZERO_RESULT_SEARCH':
          searches++;
          if (userKey) searchersSet.add(userKey);
          break;
        case 'PRODUCT_VIEW':
        case 'OUT_OF_STOCK_VIEW':
          productViews++;
          if (userKey) viewersSet.add(userKey);
          break;
        case 'WISHLIST_ADD':
          wishlistAdds++;
          break;
        case 'CART_ADD':
          cartAdds++;
          break;
        case 'BUY_NOW_CLICK':
          buyNowClicks++;
          break;
        case 'PURCHASE_REQUEST_CREATED':
          purchaseRequests++;
          break;
        case 'AVAILABILITY_REQUEST_CREATED':
          availabilityRequests++;
          break;
        case 'DEMAND_REQUEST_CREATED':
          demandRequests++;
          break;
        case 'WHATSAPP_CLICK':
          whatsappClicks++;
          break;
        case 'SELLER_PHONE_CLICK':
          sellerPhoneClicks++;
          break;
      }
    }

    return {
      totalSessions: sessionsSet.size || events.length,
      uniqueVisitors: visitorsSet.size,
      totalSearches: searches,
      uniqueSearchers: searchersSet.size,
      productViews,
      uniqueProductViewers: viewersSet.size,
      wishlistAdds,
      cartAdds,
      buyNowClicks,
      purchaseRequests,
      availabilityRequests,
      demandRequests,
      whatsappClicks,
      sellerPhoneClicks,
      activeSellersCount: sellers.length,
      activeListingsCount: listings.length,
    };
  }

  // ================= 2. DEMAND INTELLIGENCE =================
  public getDemandIntelligence(filter: MarketIntelligenceFilter): DemandItem[] {
    const events = this.getFilteredEvents(filter);
    const listings = dbService.getListings();
    const categories = dbService.getCategories();
    const speciesList = dbService.getSpecies();
    const varietiesList = dbService.getVarieties();

    // Map entity aggregation by listing_id / variety_id / species_id
    const demandMap = new Map<string, {
      id: string;
      title: string;
      categoryName: string;
      speciesName?: string;
      varietyName?: string;
      searches: number;
      searchers: Set<string>;
      views: number;
      viewers: Set<string>;
      wishlists: number;
      carts: number;
      buyNows: number;
      purchaseRequests: number;
      availabilityRequests: number;
      demandRequests: number;
      talukCounts: Record<string, number>;
      activeSellers: Set<string>;
      activeListings: Set<string>;
    }>();

    // Initialize with active listings
    for (const l of listings) {
      if (l.status !== 'APPROVED') continue;
      const cat = categories.find((c) => c.id === l.category_id);
      const sp = speciesList.find((s) => s.id === l.species_id);
      const varObj = varietiesList.find((v) => v.id === l.variety_id);

      demandMap.set(l.id, {
        id: l.id,
        title: l.title,
        categoryName: cat?.name || 'Aquatics',
        speciesName: sp?.name,
        varietyName: varObj?.name,
        searches: 0,
        searchers: new Set(),
        views: 0,
        viewers: new Set(),
        wishlists: 0,
        carts: 0,
        buyNows: 0,
        purchaseRequests: 0,
        availabilityRequests: 0,
        demandRequests: 0,
        talukCounts: {},
        activeSellers: new Set([l.seller_id]),
        activeListings: new Set([l.id]),
      });
    }

    // Populate events
    for (const e of events) {
      const targetId = e.listing_id || e.product_id;
      if (!targetId) continue;

      let entry = demandMap.get(targetId);
      if (!entry) {
        const cat = categories.find((c) => c.id === e.category_id);
        const sp = speciesList.find((s) => s.id === e.species_id);
        const varObj = varietiesList.find((v) => v.id === e.variety_id);

        entry = {
          id: targetId,
          title: `Item #${targetId}`,
          categoryName: cat?.name || 'Aquatics',
          speciesName: sp?.name,
          varietyName: varObj?.name,
          searches: 0,
          searchers: new Set(),
          views: 0,
          viewers: new Set(),
          wishlists: 0,
          carts: 0,
          buyNows: 0,
          purchaseRequests: 0,
          availabilityRequests: 0,
          demandRequests: 0,
          talukCounts: {},
          activeSellers: new Set(e.seller_id ? [e.seller_id] : []),
          activeListings: new Set([targetId]),
        };
        demandMap.set(targetId, entry);
      }

      const userKey = e.user_id || e.anonymous_user_id || e.anonymous_id;
      if (e.taluk) {
        entry.talukCounts[e.taluk] = (entry.talukCounts[e.taluk] || 0) + 1;
      }
      if (e.seller_id) entry.activeSellers.add(e.seller_id);

      const type = e.event_name || e.event_type;
      switch (type) {
        case 'PRODUCT_VIEW':
        case 'OUT_OF_STOCK_VIEW':
          entry.views++;
          if (userKey) entry.viewers.add(userKey);
          break;
        case 'WISHLIST_ADD':
          entry.wishlists++;
          break;
        case 'CART_ADD':
          entry.carts++;
          break;
        case 'BUY_NOW_CLICK':
          entry.buyNows++;
          break;
        case 'PURCHASE_REQUEST_CREATED':
          entry.purchaseRequests++;
          break;
        case 'AVAILABILITY_REQUEST_CREATED':
          entry.availabilityRequests++;
          break;
        case 'DEMAND_REQUEST_CREATED':
          entry.demandRequests++;
          break;
      }
    }

    const results: DemandItem[] = [];
    demandMap.forEach((entry) => {
      const totalSignals =
        entry.searches +
        entry.views +
        entry.wishlists +
        entry.carts +
        entry.buyNows +
        entry.purchaseRequests +
        entry.availabilityRequests +
        entry.demandRequests;

      // Find top taluk
      let topTaluk: string | undefined = undefined;
      let maxTalukCount = 0;
      for (const [t, count] of Object.entries(entry.talukCounts)) {
        if (count > maxTalukCount) {
          maxTalukCount = count;
          topTaluk = t;
        }
      }

      results.push({
        id: entry.id,
        title: entry.title,
        categoryName: entry.categoryName,
        speciesName: entry.speciesName,
        varietyName: entry.varietyName,
        searchesCount: entry.searches,
        uniqueSearchers: entry.searchers.size,
        viewsCount: entry.views,
        uniqueViewers: entry.viewers.size,
        wishlistCount: entry.wishlists,
        cartCount: entry.carts,
        buyNowCount: entry.buyNows,
        purchaseRequestsCount: entry.purchaseRequests,
        availabilityRequestsCount: entry.availabilityRequests,
        demandRequestsCount: entry.demandRequests,
        totalDemandSignals: totalSignals,
        topTaluk,
        activeSellersCount: entry.activeSellers.size,
        activeListingsCount: entry.activeListings.size,
        confidence: this.getConfidenceTier(totalSignals),
      });
    });

    return results.sort((a, b) => b.totalDemandSignals - a.totalDemandSignals);
  }

  // ================= 3. SEARCH INTELLIGENCE =================
  public getSearchIntelligence(
    filter: MarketIntelligenceFilter,
    minZeroThreshold: number = 5
  ): {
    searches: SearchIntelligenceItem[];
    zeroResultOpportunities: SearchIntelligenceItem[];
    taxonomyMappingRatePct: number;
    totalSearchCount: number;
  } {
    const events = this.getFilteredEvents(filter);
    const searchEvents = events.filter(
      (e) => (e.event_name || e.event_type) === 'SEARCH' || (e.event_name || e.event_type) === 'ZERO_RESULT_SEARCH'
    );

    const queryMap = new Map<string, {
      searchQuery: string;
      normalizedQuery: string;
      count: number;
      users: Set<string>;
      zeroResultCount: number;
      talukCounts: Record<string, number>;
      relatedCategory?: string;
      relatedSpecies?: string;
      availabilityRequests: number;
      demandRequests: number;
    }>();

    let mappedQueriesCount = 0;
    const categories = dbService.getCategories();
    const speciesList = dbService.getSpecies();

    for (const e of searchEvents) {
      const q = e.search_query?.trim() || 'Browse Marketplace';
      const norm = e.normalized_search_query || q.toLowerCase();

      let entry = queryMap.get(norm);
      if (!entry) {
        // Check if query maps to a canonical category or species
        const matchedCat = categories.find((c) => norm.includes(c.slug) || norm.includes(c.name.toLowerCase()));
        const matchedSp = speciesList.find((s) => norm.includes(s.name.toLowerCase()));

        if (matchedCat || matchedSp || e.category_id || e.species_id) {
          mappedQueriesCount++;
        }

        entry = {
          searchQuery: q,
          normalizedQuery: norm,
          count: 0,
          users: new Set(),
          zeroResultCount: 0,
          talukCounts: {},
          relatedCategory: matchedCat?.name,
          relatedSpecies: matchedSp?.name,
          availabilityRequests: 0,
          demandRequests: 0,
        };
        queryMap.set(norm, entry);
      }

      entry.count++;
      const userKey = e.user_id || e.anonymous_user_id || e.anonymous_id;
      if (userKey) entry.users.add(userKey);
      if (e.zero_results || (e.event_name || e.event_type) === 'ZERO_RESULT_SEARCH') {
        entry.zeroResultCount++;
      }
      if (e.taluk) {
        entry.talukCounts[e.taluk] = (entry.talukCounts[e.taluk] || 0) + 1;
      }
    }

    // Link demand & availability requests to queries if matching
    const demandEvents = events.filter((e) => (e.event_name || e.event_type) === 'DEMAND_REQUEST_CREATED');
    const avlEvents = events.filter((e) => (e.event_name || e.event_type) === 'AVAILABILITY_REQUEST_CREATED');

    for (const d of demandEvents) {
      const name = (d.metadata?.product_name || '').toLowerCase();
      for (const [norm, entry] of queryMap.entries()) {
        if (name.includes(norm) || norm.includes(name)) {
          entry.demandRequests++;
        }
      }
    }

    for (const a of avlEvents) {
      const title = (a.metadata?.product_title || '').toLowerCase();
      for (const [norm, entry] of queryMap.entries()) {
        if (title.includes(norm) || norm.includes(title)) {
          entry.availabilityRequests++;
        }
      }
    }

    const allSearches: SearchIntelligenceItem[] = [];
    const zeroOpportunities: SearchIntelligenceItem[] = [];

    queryMap.forEach((entry) => {
      let topTaluk: string | undefined = undefined;
      let maxTaluk = 0;
      for (const [t, c] of Object.entries(entry.talukCounts)) {
        if (c > maxTaluk) {
          maxTaluk = c;
          topTaluk = t;
        }
      }

      const item: SearchIntelligenceItem = {
        searchQuery: entry.searchQuery,
        normalizedQuery: entry.normalizedQuery,
        count: entry.count,
        uniqueUsers: entry.users.size,
        zeroResultCount: entry.zeroResultCount,
        isZeroResultOpportunity: entry.zeroResultCount >= minZeroThreshold || (entry.zeroResultCount > 0 && entry.count === entry.zeroResultCount),
        topTaluk,
        relatedCategoryName: entry.relatedCategory,
        relatedSpeciesName: entry.relatedSpecies,
        availabilityRequestsCount: entry.availabilityRequests,
        demandRequestsCount: entry.demandRequests,
        confidence: this.getConfidenceTier(entry.count),
      };

      allSearches.push(item);
      if (item.isZeroResultOpportunity || entry.zeroResultCount > 0) {
        zeroOpportunities.push(item);
      }
    });

    allSearches.sort((a, b) => b.count - a.count);
    zeroOpportunities.sort((a, b) => b.zeroResultCount - a.zeroResultCount);

    const mappingRate = searchEvents.length > 0 ? Math.round((mappedQueriesCount / searchEvents.length) * 100) : 100;

    return {
      searches: allSearches,
      zeroResultOpportunities: zeroOpportunities,
      taxonomyMappingRatePct: mappingRate,
      totalSearchCount: searchEvents.length,
    };
  }

  // ================= 4. SUPPLY & COMPETITION =================
  public getSupplyIntelligence(filter: MarketIntelligenceFilter): {
    supplyItems: SupplyItem[];
    totalActiveListings: number;
    totalActiveSellers: number;
    totalAvailableStock: number;
    outOfStockCount: number;
    singleSellerCount: number;
  } {
    let listings = dbService.getListings().filter((l) => l.status === 'APPROVED');
    const categories = dbService.getCategories();
    const speciesList = dbService.getSpecies();
    const varietiesList = dbService.getVarieties();
    const sellers = dbService.getSellers().filter((s) => s.status === 'APPROVED');

    // Filter listings by location and catalog filters
    if (filter.taluk && filter.taluk !== 'ALL') {
      const sellerIdsInTaluk = new Set(sellers.filter((s) => s.taluk.toLowerCase() === filter.taluk!.toLowerCase()).map((s) => s.user_id));
      listings = listings.filter((l) => sellerIdsInTaluk.has(l.seller_id));
    }
    if (filter.categoryId && filter.categoryId !== 'ALL') {
      listings = listings.filter((l) => l.category_id === filter.categoryId);
    }
    if (filter.speciesId && filter.speciesId !== 'ALL') {
      listings = listings.filter((l) => l.species_id === filter.speciesId);
    }
    if (filter.varietyId && filter.varietyId !== 'ALL') {
      listings = listings.filter((l) => l.variety_id === filter.varietyId);
    }

    const supplyMap = new Map<string, {
      id: string;
      title: string;
      categoryName: string;
      speciesName?: string;
      varietyName?: string;
      sellers: Set<string>;
      listings: Listing[];
      locations: Set<string>;
      prices: number[];
      stock: number;
      outOfStock: number;
    }>();

    for (const l of listings) {
      const groupKey = l.variety_id || l.species_id || l.category_id || l.id;
      const cat = categories.find((c) => c.id === l.category_id);
      const sp = speciesList.find((s) => s.id === l.species_id);
      const varObj = varietiesList.find((v) => v.id === l.variety_id);
      const seller = sellers.find((s) => s.user_id === l.seller_id);

      let entry = supplyMap.get(groupKey);
      if (!entry) {
        entry = {
          id: groupKey,
          title: varObj?.name || sp?.name || l.title,
          categoryName: cat?.name || 'Aquatics',
          speciesName: sp?.name,
          varietyName: varObj?.name,
          sellers: new Set(),
          listings: [],
          locations: new Set(),
          prices: [],
          stock: 0,
          outOfStock: 0,
        };
        supplyMap.set(groupKey, entry);
      }

      entry.sellers.add(l.seller_id);
      entry.listings.push(l);
      if (seller?.taluk) entry.locations.add(seller.taluk);
      entry.prices.push(l.selling_price);
      entry.stock += l.stock_quantity;
      if (l.stock_quantity <= 0) entry.outOfStock++;
    }

    let totalStock = 0;
    let totalOutOfStock = 0;
    let singleSellerCount = 0;
    const items: SupplyItem[] = [];

    supplyMap.forEach((entry) => {
      entry.prices.sort((a, b) => a - b);
      const minP = entry.prices[0] || 0;
      const maxP = entry.prices[entry.prices.length - 1] || 0;
      const midIndex = Math.floor(entry.prices.length / 2);
      const medianP = entry.prices.length % 2 === 0
        ? Math.round(((entry.prices[midIndex - 1] || 0) + (entry.prices[midIndex] || 0)) / 2)
        : entry.prices[midIndex] || 0;

      const isSingle = entry.sellers.size === 1;
      if (isSingle) singleSellerCount++;
      totalStock += entry.stock;
      totalOutOfStock += entry.outOfStock;

      items.push({
        id: entry.id,
        title: entry.title,
        categoryName: entry.categoryName,
        speciesName: entry.speciesName,
        varietyName: entry.varietyName,
        activeSellersCount: entry.sellers.size,
        activeListingsCount: entry.listings.length,
        totalAvailableStock: entry.stock,
        outOfStockListingsCount: entry.outOfStock,
        isSingleSeller: isSingle,
        minPrice: minP,
        maxPrice: maxP,
        medianPrice: medianP,
        locationsCount: entry.locations.size,
      });
    });

    return {
      supplyItems: items.sort((a, b) => b.activeListingsCount - a.activeListingsCount),
      totalActiveListings: listings.length,
      totalActiveSellers: sellers.length,
      totalAvailableStock: totalStock,
      outOfStockCount: totalOutOfStock,
      singleSellerCount,
    };
  }

  // ================= 5. DEMAND VS SUPPLY GAPS =================
  public getDemandSupplyGaps(filter: MarketIntelligenceFilter): DemandSupplyGapItem[] {
    const demandItems = this.getDemandIntelligence(filter);
    const { supplyItems } = this.getSupplyIntelligence(filter);
    const searchIntel = this.getSearchIntelligence(filter);

    // Compute median demand and supply for matrix splitting thresholds
    const medianDemand = demandItems.length > 0
      ? demandItems[Math.floor(demandItems.length / 2)]?.totalDemandSignals || 10
      : 10;
    const medianSupply = supplyItems.length > 0
      ? supplyItems[Math.floor(supplyItems.length / 2)]?.activeListingsCount || 2
      : 2;

    const gapItems: DemandSupplyGapItem[] = [];

    for (const d of demandItems) {
      const supply = supplyItems.find((s) => s.id === d.id || s.title === d.title || (d.varietyName && s.varietyName === d.varietyName));
      const activeListings = supply?.activeListingsCount || 0;
      const activeSellers = supply?.activeSellersCount || 0;
      const outOfStock = supply?.outOfStockListingsCount || 0;

      // Find zero-result searches linked
      const matchingZeros = searchIntel.zeroResultOpportunities.filter(
        (z) => z.normalizedQuery.includes(d.title.toLowerCase()) || (d.speciesName && z.normalizedQuery.includes(d.speciesName.toLowerCase()))
      );
      const zeroCount = matchingZeros.reduce((sum, z) => sum + z.zeroResultCount, 0);

      // Determine quadrant
      const isHighDemand = d.totalDemandSignals >= medianDemand;
      const isHighSupply = activeListings >= medianSupply;

      let quadrant: DemandSupplyGapItem['quadrant'];
      let statusLabel: string;
      let evidenceSummary: string;

      if (isHighDemand && !isHighSupply) {
        quadrant = 'HIGH_DEMAND_LOW_SUPPLY';
        statusLabel = 'Supply Gap (High Interest, Limited Breeders)';
        evidenceSummary = `${d.totalDemandSignals} demand signals with only ${activeSellers} active breeder(s) offering ${activeListings} listing(s). ${d.availabilityRequestsCount} restock alert(s) logged.`;
      } else if (isHighDemand && isHighSupply) {
        quadrant = 'HIGH_DEMAND_HIGH_SUPPLY';
        statusLabel = 'Active High Volume Marketplace';
        evidenceSummary = `Balanced high engagement: ${d.totalDemandSignals} signals supported by ${activeSellers} breeders and ${activeListings} active listings.`;
      } else if (!isHighDemand && !isHighSupply) {
        quadrant = 'LOW_DEMAND_LOW_SUPPLY';
        statusLabel = 'Niche / Developing Strain';
        evidenceSummary = `Low observed demand (${d.totalDemandSignals} signals) with sparse supply (${activeListings} listings).`;
      } else {
        quadrant = 'LOW_DEMAND_HIGH_SUPPLY';
        statusLabel = 'Surplus Supply';
        evidenceSummary = `${activeListings} active listings from ${activeSellers} breeders, but modest buyer attention (${d.totalDemandSignals} signals).`;
      }

      gapItems.push({
        entityId: d.id,
        entityName: d.title,
        categoryName: d.categoryName,
        speciesName: d.speciesName,
        demandSignalsCount: d.totalDemandSignals,
        uniqueInterestedUsers: d.uniqueViewers || d.uniqueSearchers || 1,
        activeListingsCount: activeListings,
        activeSellersCount: activeSellers,
        outOfStockListingsCount: outOfStock,
        zeroResultSearchesCount: zeroCount,
        availabilityRequestsCount: d.availabilityRequestsCount,
        demandRequestsCount: d.demandRequestsCount,
        quadrant,
        statusLabel,
        evidenceSummary,
      });
    }

    return gapItems.sort((a, b) => {
      // Prioritize High Demand Low Supply items
      if (a.quadrant === 'HIGH_DEMAND_LOW_SUPPLY' && b.quadrant !== 'HIGH_DEMAND_LOW_SUPPLY') return -1;
      if (b.quadrant === 'HIGH_DEMAND_LOW_SUPPLY' && a.quadrant !== 'HIGH_DEMAND_LOW_SUPPLY') return 1;
      return b.demandSignalsCount - a.demandSignalsCount;
    });
  }

  // ================= 6. LOCATION INTELLIGENCE =================
  public getLocationIntelligence(filter: MarketIntelligenceFilter): LocationIntelligenceItem[] {
    const events = this.getFilteredEvents(filter);
    const locations = dbService.getLocations();
    const sellers = dbService.getSellers().filter((s) => s.status === 'APPROVED');
    const listings = dbService.getListings().filter((l) => l.status === 'APPROVED');

    const talukMap = new Map<string, {
      taluk: string;
      district: string;
      sessions: Set<string>;
      visitors: Set<string>;
      searches: number;
      views: number;
      purchaseRequests: number;
      demandRequests: number;
      availabilityRequests: number;
      speciesCounts: Record<string, number>;
    }>();

    // Initialize with all canonical taluks
    for (const loc of locations) {
      if (!talukMap.has(loc.taluk)) {
        talukMap.set(loc.taluk, {
          taluk: loc.taluk,
          district: loc.district,
          sessions: new Set(),
          visitors: new Set(),
          searches: 0,
          views: 0,
          purchaseRequests: 0,
          demandRequests: 0,
          availabilityRequests: 0,
          speciesCounts: {},
        });
      }
    }

    for (const e of events) {
      if (!e.taluk) continue;
      let entry = talukMap.get(e.taluk);
      if (!entry) {
        entry = {
          taluk: e.taluk,
          district: e.district || 'Dakshina Kannada',
          sessions: new Set(),
          visitors: new Set(),
          searches: 0,
          views: 0,
          purchaseRequests: 0,
          demandRequests: 0,
          availabilityRequests: 0,
          speciesCounts: {},
        };
        talukMap.set(e.taluk, entry);
      }

      if (e.session_id) entry.sessions.add(e.session_id);
      const userKey = e.user_id || e.anonymous_user_id || e.anonymous_id;
      if (userKey) entry.visitors.add(userKey);

      if (e.species_id) {
        entry.speciesCounts[e.species_id] = (entry.speciesCounts[e.species_id] || 0) + 1;
      }

      const type = e.event_name || e.event_type;
      switch (type) {
        case 'SEARCH':
        case 'ZERO_RESULT_SEARCH':
          entry.searches++;
          break;
        case 'PRODUCT_VIEW':
        case 'OUT_OF_STOCK_VIEW':
          entry.views++;
          break;
        case 'PURCHASE_REQUEST_CREATED':
          entry.purchaseRequests++;
          break;
        case 'DEMAND_REQUEST_CREATED':
          entry.demandRequests++;
          break;
        case 'AVAILABILITY_REQUEST_CREATED':
          entry.availabilityRequests++;
          break;
      }
    }

    const speciesList = dbService.getSpecies();
    const results: LocationIntelligenceItem[] = [];

    talukMap.forEach((entry) => {
      const sellersInTaluk = sellers.filter((s) => s.taluk.toLowerCase() === entry.taluk.toLowerCase());
      const sellerIds = new Set(sellersInTaluk.map((s) => s.user_id));
      const listingsInTaluk = listings.filter((l) => sellerIds.has(l.seller_id));

      const sessionsCount = entry.sessions.size || (entry.searches + entry.views);
      const reqPer100 = sessionsCount > 0 ? Number(((entry.purchaseRequests / sessionsCount) * 100).toFixed(1)) : 0;

      // Top demanded species
      let topSpName: string | undefined = undefined;
      let maxSpCount = 0;
      for (const [spId, count] of Object.entries(entry.speciesCounts)) {
        if (count > maxSpCount) {
          maxSpCount = count;
          const spObj = speciesList.find((s) => s.id === spId);
          topSpName = spObj?.name || spId;
        }
      }

      results.push({
        taluk: entry.taluk,
        district: entry.district,
        sessionsCount,
        uniqueVisitorsCount: entry.visitors.size,
        searchesCount: entry.searches,
        productViewsCount: entry.views,
        purchaseRequestsCount: entry.purchaseRequests,
        demandRequestsCount: entry.demandRequests,
        availabilityRequestsCount: entry.availabilityRequests,
        activeSellersCount: sellersInTaluk.length,
        activeListingsCount: listingsInTaluk.length,
        requestsPer100Sessions: reqPer100,
        topDemandedSpecies: topSpName,
      });
    });

    return results.sort((a, b) => b.purchaseRequestsCount + b.searchesCount - (a.purchaseRequestsCount + a.searchesCount));
  }

  // ================= 7. PRICE INTELLIGENCE =================
  public getPriceIntelligence(filter: MarketIntelligenceFilter): PriceIntelligenceItem[] {
    let listings = dbService.getApprovedPublicListings();
    if (filter.categoryId && filter.categoryId !== 'ALL') {
      listings = listings.filter((l) => l.category_id === filter.categoryId);
    }
    if (filter.speciesId && filter.speciesId !== 'ALL') {
      listings = listings.filter((l) => l.species_id === filter.speciesId);
    }

    const categories = dbService.getCategories();
    const speciesList = dbService.getSpecies();
    const demandRequests = dbService.getDemandRequests();

    const priceMap = new Map<string, {
      categoryOrVariety: string;
      categoryName: string;
      speciesName?: string;
      prices: number[];
      minBudgets: number[];
      maxBudgets: number[];
    }>();

    for (const l of listings) {
      const cat = categories.find((c) => c.id === l.category_id);
      const sp = speciesList.find((s) => s.id === l.species_id);
      const key = sp?.name || cat?.name || 'General';

      let entry = priceMap.get(key);
      if (!entry) {
        entry = {
          categoryOrVariety: key,
          categoryName: cat?.name || 'Aquatics',
          speciesName: sp?.name,
          prices: [],
          minBudgets: [],
          maxBudgets: [],
        };
        priceMap.set(key, entry);
      }
      entry.prices.push(l.selling_price);
    }

    // Add buyer budget observations
    for (const d of demandRequests) {
      const sp = speciesList.find((s) => s.id === d.species_id);
      const key = sp?.name || 'General';
      const entry = priceMap.get(key);
      if (entry) {
        if (d.min_budget) entry.minBudgets.push(d.min_budget);
        if (d.max_budget) entry.maxBudgets.push(d.max_budget);
      }
    }

    const items: PriceIntelligenceItem[] = [];

    priceMap.forEach((entry) => {
      if (entry.prices.length === 0) return;
      entry.prices.sort((a, b) => a - b);

      const minP = entry.prices[0];
      const maxP = entry.prices[entry.prices.length - 1];
      const mid = Math.floor(entry.prices.length / 2);
      const medianP = entry.prices.length % 2 === 0
        ? Math.round((entry.prices[mid - 1] + entry.prices[mid]) / 2)
        : entry.prices[mid];

      // Price bands
      const bands = [
        { band: '< ₹300', count: 0 },
        { band: '₹300 - ₹500', count: 0 },
        { band: '₹500 - ₹1,000', count: 0 },
        { band: '₹1,000 - ₹2,500', count: 0 },
        { band: '> ₹2,500', count: 0 },
      ];

      for (const p of entry.prices) {
        if (p < 300) bands[0].count++;
        else if (p <= 500) bands[1].count++;
        else if (p <= 1000) bands[2].count++;
        else if (p <= 2500) bands[3].count++;
        else bands[4].count++;
      }

      const reqMinAvg = entry.minBudgets.length > 0
        ? Math.round(entry.minBudgets.reduce((a, b) => a + b, 0) / entry.minBudgets.length)
        : undefined;
      const reqMaxAvg = entry.maxBudgets.length > 0
        ? Math.round(entry.maxBudgets.reduce((a, b) => a + b, 0) / entry.maxBudgets.length)
        : undefined;

      items.push({
        categoryOrVariety: entry.categoryOrVariety,
        categoryName: entry.categoryName,
        speciesName: entry.speciesName,
        minObservedPrice: minP,
        maxObservedPrice: maxP,
        medianObservedPrice: medianP,
        observationsCount: entry.prices.length,
        buyerRequestedMinBudget: reqMinAvg,
        buyerRequestedMaxBudget: reqMaxAvg,
        requestedBudgetsCount: entry.maxBudgets.length,
        priceBandDistribution: bands,
      });
    });

    return items.sort((a, b) => b.observationsCount - a.observationsCount);
  }

  // ================= 8. BUYER CONVERSION FUNNEL =================
  public getBuyerFunnel(filter: MarketIntelligenceFilter): FunnelStageItem[] {
    const events = this.getFilteredEvents(filter);
    const purchaseRequests = dbService.getPurchaseRequests();

    const trafficUsers = new Set<string>();
    const searchUsers = new Set<string>();
    const viewUsers = new Set<string>();
    const wishlistUsers = new Set<string>();
    const cartUsers = new Set<string>();
    const buyNowUsers = new Set<string>();
    const requestUsers = new Set<string>();
    const acceptedUsers = new Set<string>();
    const completedUsers = new Set<string>();

    let trafficCount = 0;
    let searchCount = 0;
    let viewCount = 0;
    let wishlistCount = 0;
    let cartCount = 0;
    let buyNowCount = 0;
    let requestCount = 0;
    let acceptedCount = 0;
    let completedCount = 0;

    for (const e of events) {
      const userKey = e.user_id || e.anonymous_user_id || e.anonymous_id;
      trafficCount++;
      if (userKey) trafficUsers.add(userKey);

      const type = e.event_name || e.event_type;
      switch (type) {
        case 'SEARCH':
        case 'ZERO_RESULT_SEARCH':
          searchCount++;
          if (userKey) searchUsers.add(userKey);
          break;
        case 'PRODUCT_VIEW':
        case 'OUT_OF_STOCK_VIEW':
          viewCount++;
          if (userKey) viewUsers.add(userKey);
          break;
        case 'WISHLIST_ADD':
          wishlistCount++;
          if (userKey) wishlistUsers.add(userKey);
          break;
        case 'CART_ADD':
          cartCount++;
          if (userKey) cartUsers.add(userKey);
          break;
        case 'BUY_NOW_CLICK':
          buyNowCount++;
          if (userKey) buyNowUsers.add(userKey);
          break;
        case 'PURCHASE_REQUEST_CREATED':
          requestCount++;
          if (userKey) requestUsers.add(userKey);
          break;
        case 'PURCHASE_REQUEST_ACCEPTED':
          acceptedCount++;
          if (userKey) acceptedUsers.add(userKey);
          break;
        case 'PURCHASE_REQUEST_COMPLETED':
          completedCount++;
          if (userKey) completedUsers.add(userKey);
          break;
      }
    }

    // Also factor in database purchase request records if not fully mirrored in telemetry
    for (const pr of purchaseRequests) {
      if (pr.status === 'ACCEPTED') {
        acceptedCount = Math.max(acceptedCount, 1);
        acceptedUsers.add(pr.buyer_id);
      } else if (pr.status === 'COMPLETED') {
        acceptedCount = Math.max(acceptedCount, 1);
        completedCount = Math.max(completedCount, 1);
        completedUsers.add(pr.buyer_id);
      }
    }

    const stagesRaw = [
      { key: 'TRAFFIC', name: 'Marketplace Traffic', count: Math.max(trafficCount, viewCount + searchCount), users: trafficUsers.size || 1 },
      { key: 'SEARCH', name: 'Search Discovery', count: searchCount, users: searchUsers.size },
      { key: 'PRODUCT_VIEW', name: 'Product Views', count: viewCount, users: viewUsers.size },
      { key: 'WISHLIST', name: 'Wishlist Adds', count: wishlistCount, users: wishlistUsers.size },
      { key: 'CART', name: 'Cart Adds', count: cartCount, users: cartUsers.size },
      { key: 'BUY_NOW', name: 'Buy Now Intent', count: buyNowCount, users: buyNowUsers.size },
      { key: 'PURCHASE_REQUEST', name: 'Purchase Requests', count: requestCount, users: requestUsers.size },
      { key: 'ACCEPTED', name: 'Breeder Accepted', count: acceptedCount, users: acceptedUsers.size },
      { key: 'COMPLETED', name: 'Reported Completed', count: completedCount, users: completedUsers.size },
    ];

    const baseCount = Math.max(1, stagesRaw[0].count);

    return stagesRaw.map((st, idx) => {
      const prevCount = idx > 0 ? stagesRaw[idx - 1].count : st.count;
      const dropoff = prevCount > 0 ? Math.max(0, Math.round(((prevCount - st.count) / prevCount) * 100)) : 0;
      const convFromTraffic = Math.round((st.count / baseCount) * 100);

      return {
        stageNumber: idx + 1,
        stageKey: st.key,
        stageName: st.name,
        count: st.count,
        uniqueUsers: st.users,
        dropoffRateFromPrevPct: dropoff,
        conversionRateFromTrafficPct: convFromTraffic,
        smallSampleWarning: st.count < 20,
      };
    });
  }

  // ================= 9. TIME & SEASONAL INTELLIGENCE =================
  public getTimeIntelligence(filter: MarketIntelligenceFilter): TimeIntelligenceSummary {
    const events = this.getFilteredEvents(filter);

    // Initialize 24-hour distribution
    const hourly = Array.from({ length: 24 }, (_, h) => ({
      hour: h,
      label: `${h.toString().padStart(2, '0')}:00`,
      totalEvents: 0,
      searches: 0,
      views: 0,
      purchaseRequests: 0,
    }));

    // Initialize weekday distribution
    const weekdays = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
    const weekdayMap = weekdays.map((d) => ({
      day: d,
      totalEvents: 0,
      searches: 0,
      views: 0,
      purchaseRequests: 0,
    }));

    // Daily trends map
    const dailyMap = new Map<string, {
      date: string;
      label: string;
      total: number;
      searches: number;
      views: number;
      requests: number;
    }>();

    // Monthly map
    const monthMap = new Map<string, {
      month: string;
      searches: number;
      views: number;
      purchaseRequests: number;
      listings: number;
    }>();

    for (const e of events) {
      const d = new Date(e.timestamp);
      const istHour = (d.getUTCHours() + 5 + Math.floor((d.getUTCMinutes() + 30) / 60)) % 24;
      const istDay = d.getUTCDay();

      const dateStr = d.toISOString().split('T')[0];
      const monthStr = d.toLocaleString('en-US', { month: 'short', year: 'numeric' });

      hourly[istHour].totalEvents++;
      weekdayMap[istDay].totalEvents++;

      if (!dailyMap.has(dateStr)) {
        dailyMap.set(dateStr, {
          date: dateStr,
          label: d.toLocaleDateString('en-IN', { day: '2-digit', month: 'short' }),
          total: 0,
          searches: 0,
          views: 0,
          requests: 0,
        });
      }
      const dayEntry = dailyMap.get(dateStr)!;
      dayEntry.total++;

      if (!monthMap.has(monthStr)) {
        monthMap.set(monthStr, {
          month: monthStr,
          searches: 0,
          views: 0,
          purchaseRequests: 0,
          listings: 0,
        });
      }
      const monthEntry = monthMap.get(monthStr)!;

      const type = e.event_name || e.event_type;
      switch (type) {
        case 'SEARCH':
        case 'ZERO_RESULT_SEARCH':
          hourly[istHour].searches++;
          weekdayMap[istDay].searches++;
          dayEntry.searches++;
          monthEntry.searches++;
          break;
        case 'PRODUCT_VIEW':
        case 'OUT_OF_STOCK_VIEW':
          hourly[istHour].views++;
          weekdayMap[istDay].views++;
          dayEntry.views++;
          monthEntry.views++;
          break;
        case 'PURCHASE_REQUEST_CREATED':
          hourly[istHour].purchaseRequests++;
          weekdayMap[istDay].purchaseRequests++;
          dayEntry.requests++;
          monthEntry.purchaseRequests++;
          break;
      }
    }

    const sortedDaily = Array.from(dailyMap.values()).sort((a, b) => a.date.localeCompare(b.date));
    const dailyTrends = sortedDaily.map((entry, idx) => {
      // 7-day moving average calculation
      const windowStart = Math.max(0, idx - 6);
      const windowSlice = sortedDaily.slice(windowStart, idx + 1);
      const avg = Math.round(windowSlice.reduce((sum, item) => sum + item.total, 0) / windowSlice.length);

      return {
        date: entry.date,
        label: entry.label,
        totalEvents: entry.total,
        searches: entry.searches,
        views: entry.views,
        purchaseRequests: entry.requests,
        movingAvg7Day: avg,
      };
    });

    const monthlySeasonal = Array.from(monthMap.values());

    return {
      hourlyDistribution: hourly,
      weekdayDistribution: weekdayMap,
      dailyTrends,
      monthlySeasonal,
      hasSufficientSeasonalData: monthlySeasonal.length >= 3,
    };
  }

  // ================= 10. FOOD & SERVICES INTELLIGENCE =================
  public getFoodAndServicesIntelligence(filter: MarketIntelligenceFilter): {
    foodBrands: FoodBrandIntelligenceItem[];
    services: ServiceTypeIntelligenceItem[];
  } {
    const listings = dbService.getListings().filter((l) => l.status === 'APPROVED');
    const events = this.getFilteredEvents(filter);

    // Food analysis
    const foodListings = listings.filter((l) => l.category_id === 'cat_food');
    const foodBrandMap = new Map<string, {
      brand: string;
      listings: Listing[];
      sellers: Set<string>;
      views: number;
      wishlists: number;
      carts: number;
      requests: number;
      prices: number[];
    }>();

    for (const l of foodListings) {
      // Extract brand or default
      const brand = l.brand || (l.title.split(' ')[0] || 'Generic Food');
      let entry = foodBrandMap.get(brand);
      if (!entry) {
        entry = {
          brand,
          listings: [],
          sellers: new Set(),
          views: 0,
          wishlists: 0,
          carts: 0,
          requests: 0,
          prices: [],
        };
        foodBrandMap.set(brand, entry);
      }
      entry.listings.push(l);
      entry.sellers.add(l.seller_id);
      entry.prices.push(l.selling_price);
    }

    for (const e of events) {
      if (e.category_id !== 'cat_food') continue;
      const targetListing = foodListings.find((l) => l.id === e.listing_id || l.id === e.product_id);
      const brand = targetListing?.brand || 'Generic Food';
      const entry = foodBrandMap.get(brand);
      if (!entry) continue;

      const type = e.event_name || e.event_type;
      if (type === 'PRODUCT_VIEW' || type === 'OUT_OF_STOCK_VIEW') entry.views++;
      else if (type === 'WISHLIST_ADD') entry.wishlists++;
      else if (type === 'CART_ADD') entry.carts++;
      else if (type === 'PURCHASE_REQUEST_CREATED') entry.requests++;
    }

    const foodBrands: FoodBrandIntelligenceItem[] = [];
    foodBrandMap.forEach((entry) => {
      entry.prices.sort((a, b) => a - b);
      foodBrands.push({
        brandName: entry.brand,
        listingsCount: entry.listings.length,
        activeSellersCount: entry.sellers.size,
        viewsCount: entry.views,
        wishlistCount: entry.wishlists,
        cartCount: entry.carts,
        purchaseRequestsCount: entry.requests,
        observedPriceRange: {
          min: entry.prices[0] || 0,
          max: entry.prices[entry.prices.length - 1] || 0,
        },
        proteinRange: '35% - 48% (Standard Ornamental)',
      });
    });

    // Services analysis
    const serviceListings = listings.filter((l) => l.category_id === 'cat_services');
    const serviceMap = new Map<string, {
      type: string;
      location: string;
      searches: number;
      views: number;
      demandRequests: number;
      purchaseRequests: number;
      sellers: Set<string>;
    }>();

    for (const l of serviceListings) {
      const type = l.title;
      let entry = serviceMap.get(type);
      if (!entry) {
        entry = {
          type,
          location: 'Coastal Karnataka',
          searches: 0,
          views: 0,
          demandRequests: 0,
          purchaseRequests: 0,
          sellers: new Set(),
        };
        serviceMap.set(type, entry);
      }
      entry.sellers.add(l.seller_id);
    }

    for (const e of events) {
      if (e.category_id !== 'cat_services') continue;
      const targetListing = serviceListings.find((l) => l.id === e.listing_id || l.id === e.product_id);
      const type = targetListing?.title || 'Aquarium Maintenance';
      let entry = serviceMap.get(type);
      if (!entry) {
        entry = {
          type,
          location: e.taluk || 'Coastal Karnataka',
          searches: 0,
          views: 0,
          demandRequests: 0,
          purchaseRequests: 0,
          sellers: new Set(),
        };
        serviceMap.set(type, entry);
      }

      const eventType = e.event_name || e.event_type;
      if (eventType === 'SEARCH') entry.searches++;
      else if (eventType === 'PRODUCT_VIEW') entry.views++;
      else if (eventType === 'DEMAND_REQUEST_CREATED') entry.demandRequests++;
      else if (eventType === 'PURCHASE_REQUEST_CREATED') entry.purchaseRequests++;
    }

    const services: ServiceTypeIntelligenceItem[] = [];
    serviceMap.forEach((entry) => {
      services.push({
        serviceType: entry.type,
        location: entry.location,
        searchesCount: entry.searches,
        viewsCount: entry.views,
        demandRequestsCount: entry.demandRequests,
        purchaseRequestsCount: entry.purchaseRequests,
        activeProvidersCount: entry.sellers.size,
      });
    });

    return {
      foodBrands: foodBrands.sort((a, b) => b.viewsCount - a.viewsCount),
      services: services.sort((a, b) => b.demandRequestsCount + b.viewsCount - (a.demandRequestsCount + a.viewsCount)),
    };
  }

  // ================= 11. FACTUAL INSIGHT CARDS =================
  public getFactualInsights(filter: MarketIntelligenceFilter): FactualInsightCard[] {
    const demand = this.getDemandIntelligence(filter);
    const searchIntel = this.getSearchIntelligence(filter);
    const locations = this.getLocationIntelligence(filter);
    const gaps = this.getDemandSupplyGaps(filter);

    const insights: FactualInsightCard[] = [];

    // 1. Top Demanded Specimen
    if (demand.length > 0 && demand[0].totalDemandSignals > 0) {
      const top = demand[0];
      insights.push({
        id: 'ins_top_demand',
        title: 'Highest Observed Buyer Attention',
        observation: `"${top.title}" generated the highest buyer engagement across the coastal region.`,
        evidenceText: `Recorded ${top.totalDemandSignals} total demand signals (${top.viewsCount} product views, ${top.wishlistCount} wishlists, ${top.purchaseRequestsCount} direct purchase requests).`,
        sampleSize: top.totalDemandSignals,
        confidence: top.confidence === 'STRONG' || top.confidence === 'OBSERVED' ? 'HIGH' : 'MEDIUM',
        category: 'DEMAND',
      });
    }

    // 2. Supply Gap Observation
    const topGap = gaps.find((g) => g.quadrant === 'HIGH_DEMAND_LOW_SUPPLY');
    if (topGap) {
      insights.push({
        id: 'ins_supply_gap',
        title: 'Observed Unfulfilled Demand Gap',
        observation: `High buyer search and view concentration for "${topGap.entityName}" with limited active breeder supply.`,
        evidenceText: `${topGap.demandSignalsCount} interest events recorded against ${topGap.activeListingsCount} active listing(s) from ${topGap.activeSellersCount} breeder(s).`,
        sampleSize: topGap.demandSignalsCount,
        confidence: topGap.demandSignalsCount >= 10 ? 'HIGH' : 'MEDIUM',
        category: 'SUPPLY',
      });
    }

    // 3. Top Active Taluk
    if (locations.length > 0 && locations[0].searchesCount + locations[0].purchaseRequestsCount > 0) {
      const topLoc = locations[0];
      insights.push({
        id: 'ins_top_loc',
        title: 'Leading Activity Hub',
        observation: `${topLoc.taluk} generated the highest localized marketplace interaction.`,
        evidenceText: `${topLoc.sessionsCount} sessions, ${topLoc.searchesCount} searches, and ${topLoc.purchaseRequestsCount} purchase requests recorded from ${topLoc.taluk}.`,
        sampleSize: topLoc.sessionsCount,
        confidence: topLoc.sessionsCount >= 20 ? 'HIGH' : 'MEDIUM',
        category: 'LOCATION',
      });
    }

    // 4. Zero Result Searches
    if (searchIntel.zeroResultOpportunities.length > 0) {
      const topZero = searchIntel.zeroResultOpportunities[0];
      insights.push({
        id: 'ins_zero_result',
        title: 'Unmet Search Demand',
        observation: `Searches for "${topZero.searchQuery}" returned zero active listings.`,
        evidenceText: `Logged ${topZero.zeroResultCount} zero-result search instances from ${topZero.uniqueUsers} unique user(s).`,
        sampleSize: topZero.zeroResultCount,
        confidence: topZero.zeroResultCount >= 5 ? 'HIGH' : 'LOW',
        category: 'DEMAND',
      });
    }

    return insights;
  }

  // ================= 12. NEEDS ATTENTION ALERTS =================
  public getNeedsAttentionAlerts(filter: MarketIntelligenceFilter): NeedsAttentionAlert[] {
    const searchIntel = this.getSearchIntelligence(filter);
    const supply = this.getSupplyIntelligence(filter);

    const alerts: NeedsAttentionAlert[] = [];

    // Zero result searches alert
    if (searchIntel.zeroResultOpportunities.length > 0) {
      const totalZeros = searchIntel.zeroResultOpportunities.reduce((sum, z) => sum + z.zeroResultCount, 0);
      alerts.push({
        id: 'alt_zero_results',
        title: 'Unfulfilled Search Queries Detected',
        description: `${searchIntel.zeroResultOpportunities.length} unique search term(s) resulted in 0 matching listings (${totalZeros} total zero-result searches).`,
        severity: 'ALERT',
        relatedTab: 'search',
        linkText: 'Inspect Zero-Result Searches',
        linkPath: '/admin/market-intelligence/search',
      });
    }

    // Single seller supply concentration
    if (supply.singleSellerCount > 0) {
      alerts.push({
        id: 'alt_single_seller',
        title: 'Single-Breeder Supply Dependencies',
        description: `${supply.singleSellerCount} catalog variety/product groups are currently supplied by only 1 breeder in the marketplace.`,
        severity: 'WARNING',
        relatedTab: 'supply',
        linkText: 'View Supply Distribution',
        linkPath: '/admin/market-intelligence/supply',
      });
    }

    // Out of stock interest
    if (supply.outOfStockCount > 0) {
      alerts.push({
        id: 'alt_out_of_stock',
        title: 'Active Out-of-Stock Listings',
        description: `${supply.outOfStockCount} listing(s) have 0 stock quantity recorded. Buyers may be creating restock requests.`,
        severity: 'INFO',
        relatedTab: 'gaps',
        linkText: 'Inspect Supply Gaps',
        linkPath: '/admin/market-intelligence/gaps',
      });
    }

    return alerts;
  }

  // ================= 13. CSV EXPORTER =================
  public exportIntelligenceCSV(
    section: 'DEMAND' | 'SUPPLY' | 'GAPS' | 'LOCATIONS' | 'PRICES' | 'SEARCH' | 'FUNNEL',
    filter: MarketIntelligenceFilter
  ): string {
    const escapeCSV = (str?: any) => {
      if (str === undefined || str === null) return '""';
      const s = String(str).replace(/"/g, '""');
      return `"${s}"`;
    };

    switch (section) {
      case 'DEMAND': {
        const data = this.getDemandIntelligence(filter);
        const headers = [
          'Product / Variety',
          'Category',
          'Species',
          'Total Demand Signals',
          'Searches',
          'Product Views',
          'Wishlist Adds',
          'Cart Adds',
          'Buy Now Clicks',
          'Purchase Requests',
          'Availability Requests',
          'Active Sellers',
          'Confidence Tier'
        ];
        const rows = data.map((d) => [
          escapeCSV(d.title),
          escapeCSV(d.categoryName),
          escapeCSV(d.speciesName || ''),
          escapeCSV(d.totalDemandSignals),
          escapeCSV(d.searchesCount),
          escapeCSV(d.viewsCount),
          escapeCSV(d.wishlistCount),
          escapeCSV(d.cartCount),
          escapeCSV(d.buyNowCount),
          escapeCSV(d.purchaseRequestsCount),
          escapeCSV(d.availabilityRequestsCount),
          escapeCSV(d.activeSellersCount),
          escapeCSV(d.confidence)
        ].join(','));
        return [headers.join(','), ...rows].join('\n');
      }

      case 'SUPPLY': {
        const { supplyItems } = this.getSupplyIntelligence(filter);
        const headers = [
          'Variety / Item',
          'Category',
          'Active Sellers',
          'Active Listings',
          'Total Stock',
          'Out of Stock',
          'Single Seller?',
          'Min Price',
          'Max Price',
          'Median Price'
        ];
        const rows = supplyItems.map((s) => [
          escapeCSV(s.title),
          escapeCSV(s.categoryName),
          escapeCSV(s.activeSellersCount),
          escapeCSV(s.activeListingsCount),
          escapeCSV(s.totalAvailableStock),
          escapeCSV(s.outOfStockListingsCount),
          escapeCSV(s.isSingleSeller ? 'YES' : 'NO'),
          escapeCSV(s.minPrice),
          escapeCSV(s.maxPrice),
          escapeCSV(s.medianPrice)
        ].join(','));
        return [headers.join(','), ...rows].join('\n');
      }

      case 'LOCATIONS': {
        const data = this.getLocationIntelligence(filter);
        const headers = [
          'Taluk',
          'District',
          'Sessions',
          'Unique Visitors',
          'Searches',
          'Product Views',
          'Purchase Requests',
          'Requests per 100 Sessions',
          'Active Sellers',
          'Active Listings',
          'Top Demanded Species'
        ];
        const rows = data.map((l) => [
          escapeCSV(l.taluk),
          escapeCSV(l.district),
          escapeCSV(l.sessionsCount),
          escapeCSV(l.uniqueVisitorsCount),
          escapeCSV(l.searchesCount),
          escapeCSV(l.productViewsCount),
          escapeCSV(l.purchaseRequestsCount),
          escapeCSV(l.requestsPer100Sessions),
          escapeCSV(l.activeSellersCount),
          escapeCSV(l.activeListingsCount),
          escapeCSV(l.topDemandedSpecies || '')
        ].join(','));
        return [headers.join(','), ...rows].join('\n');
      }

      case 'SEARCH': {
        const { searches } = this.getSearchIntelligence(filter);
        const headers = [
          'Search Query',
          'Normalized Query',
          'Search Count',
          'Unique Searchers',
          'Zero Result Count',
          'Unfulfilled Opportunity?',
          'Top Location',
          'Mapped Category',
          'Mapped Species'
        ];
        const rows = searches.map((s) => [
          escapeCSV(s.searchQuery),
          escapeCSV(s.normalizedQuery),
          escapeCSV(s.count),
          escapeCSV(s.uniqueUsers),
          escapeCSV(s.zeroResultCount),
          escapeCSV(s.isZeroResultOpportunity ? 'YES' : 'NO'),
          escapeCSV(s.topTaluk || ''),
          escapeCSV(s.relatedCategoryName || ''),
          escapeCSV(s.relatedSpeciesName || '')
        ].join(','));
        return [headers.join(','), ...rows].join('\n');
      }

      default: {
        const kpis = this.getMarketPulseKPIs(filter);
        const headers = ['Metric', 'Count'];
        const rows = Object.entries(kpis).map(([k, v]) => [escapeCSV(k), escapeCSV(v)].join(','));
        return [headers.join(','), ...rows].join('\n');
      }
    }
  }
}

export const marketIntelligenceService = new MarketIntelligenceService();
