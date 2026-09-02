import { AnalyticsEvent, AnalyticsEventType, ActorType, DeviceType, PageType, TrafficSource } from '../types/analytics';
import { dbService } from './dbService';
import { getSupabaseClient, isSupabaseConfigured } from '../lib/supabase';

const ANON_KEY = 'ahh_anonymous_uid';
const SESS_KEY = 'ahh_session_id';
const SESS_COUNT_KEY = 'ahh_session_count';
const UTM_KEY = 'ahh_utm_params';
const TEST_MODE_KEY = 'ahh_test_mode';

// ================= COASTAL KARNATAKA AQUACULTURE SYNONYMS =================
export const AQUACULTURE_SYNONYMS: Record<string, string[]> = {
  guppy: ['guppy', 'guppies', 'fancy guppy', 'show guppy', 'poecilia reticulata', 'gupy', 'guppie'],
  betta: ['betta', 'bettas', 'fighter', 'fighters', 'siamese fighter', 'betta splendens', 'halfmoon', 'plakat', 'crowntail', 'dumbo'],
  molly: ['molly', 'mollies', 'balloon molly', 'black molly', 'poecilia sphenops', 'sailfin molly'],
  tetra: ['tetra', 'tetras', 'neon tetra', 'cardinal tetra', 'glowlight tetra', 'ember tetra'],
  angelfish: ['angelfish', 'angel fish', 'scalare', 'pterophyllum', 'angel'],
  cichlid: ['cichlid', 'cichlids', 'african cichlid', 'oscar', 'discus', 'flowerhorn', 'ramirezi'],
  shrimp: ['shrimp', 'shrimps', 'neocaridina', 'cherry shrimp', 'caridina', 'crystal shrimp', 'amano'],
  snail: ['snail', 'snails', 'apple snail', 'nerite', 'mystery snail', 'assassin snail'],
  plants: ['plant', 'plants', 'aquatic plants', 'planted', 'aquascape plants', 'anubias', 'java moss', 'rotala', 'valisneria'],
  cleaning: ['cleaning', 'aquarium cleaning', 'tank cleaning', 'fish tank service', 'water change', 'maintenance', 'tank service'],
  aquascaping: ['aquascaping', 'tank setup', 'plant setup', 'hardscape setup', 'aquarium design', 'aquarium setup'],
  fish_food: ['food', 'fish food', 'pellets', 'flakes', 'feed', 'aquarium food', 'artemia', 'bloodworms', 'daphnia', 'optimum', 'hikari', 'taiyo'],
};

/**
 * Normalizes user search input and detects canonical aquaculture concepts.
 */
export function normalizeSearchQuery(rawQuery: string): {
  normalized: string;
  canonicalConcept?: string;
} {
  if (!rawQuery) return { normalized: '' };

  const cleaned = rawQuery
    .toLowerCase()
    .replace(/[^\w\s-]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

  let canonicalConcept: string | undefined = undefined;

  for (const [concept, synonyms] of Object.entries(AQUACULTURE_SYNONYMS)) {
    if (synonyms.some((syn) => cleaned.includes(syn))) {
      canonicalConcept = concept;
      break;
    }
  }

  return {
    normalized: cleaned,
    canonicalConcept,
  };
}

interface UTMParams {
  utm_source?: string;
  utm_medium?: string;
  utm_campaign?: string;
  utm_term?: string;
  utm_content?: string;
  traffic_source?: TrafficSource;
  referrer?: string;
}

function getOrGenerateAnonymousId(): { id: string; isFirstSession: boolean; isReturningSession: boolean } {
  let uid: string | null = null;
  try {
    uid = typeof localStorage !== 'undefined' ? localStorage.getItem(ANON_KEY) : null;
  } catch {
    uid = null;
  }

  let isFirst = false;
  let isReturning = false;

  if (!uid) {
    uid = 'anon_' + Math.random().toString(36).substring(2, 11) + Date.now().toString(36);
    try {
      if (typeof localStorage !== 'undefined') {
        localStorage.setItem(ANON_KEY, uid);
        localStorage.setItem(SESS_COUNT_KEY, '1');
      }
    } catch {}
    isFirst = true;
  } else {
    isReturning = true;
  }

  return { id: uid, isFirstSession: isFirst, isReturningSession: isReturning };
}

function getOrGenerateSessionId(): { id: string; isNewSession: boolean } {
  let sid: string | null = null;
  try {
    sid = typeof sessionStorage !== 'undefined' ? sessionStorage.getItem(SESS_KEY) : null;
  } catch {
    sid = null;
  }

  let isNew = false;

  if (!sid) {
    sid = 'sess_' + Math.random().toString(36).substring(2, 10) + Date.now().toString(36);
    try {
      if (typeof sessionStorage !== 'undefined') {
        sessionStorage.setItem(SESS_KEY, sid);
      }
      if (typeof localStorage !== 'undefined') {
        const count = parseInt(localStorage.getItem(SESS_COUNT_KEY) || '1', 10);
        localStorage.setItem(SESS_COUNT_KEY, (count + 1).toString());
      }
    } catch {}
    isNew = true;
  }

  return { id: sid, isNewSession: isNew };
}

function parseAndStoreUTM(): UTMParams {
  try {
    if (typeof window === 'undefined') return { traffic_source: 'DIRECT' };

    const urlParams = new URLSearchParams(window.location.search || '');
    const existing = typeof sessionStorage !== 'undefined' ? sessionStorage.getItem(UTM_KEY) : null;

    if (existing) {
      return JSON.parse(existing);
    }

    const utm_source = urlParams.get('utm_source') || undefined;
    const utm_medium = urlParams.get('utm_medium') || undefined;
    const utm_campaign = urlParams.get('utm_campaign') || undefined;
    const utm_term = urlParams.get('utm_term') || undefined;
    const utm_content = urlParams.get('utm_content') || undefined;

    let traffic_source: TrafficSource = 'DIRECT';
    const ref = typeof document !== 'undefined' ? document.referrer : '';
    let referrerDomain: string | undefined = undefined;

    if (ref) {
      try {
        const refUrl = new URL(ref);
        referrerDomain = refUrl.hostname;
        if (refUrl.hostname.includes('google') || refUrl.hostname.includes('bing') || refUrl.hostname.includes('duckduckgo')) {
          traffic_source = 'ORGANIC';
        } else if (refUrl.hostname.includes('instagram') || refUrl.hostname.includes('facebook') || refUrl.hostname.includes('whatsapp') || refUrl.hostname.includes('twitter') || refUrl.hostname.includes('t.co')) {
          traffic_source = 'SOCIAL';
        } else if (refUrl.hostname !== window.location.hostname) {
          traffic_source = 'REFERRAL';
        }
      } catch {
        // ignore url parse error
      }
    }

    if (utm_source || utm_campaign) {
      traffic_source = 'CAMPAIGN';
    }

    const params: UTMParams = {
      utm_source,
      utm_medium,
      utm_campaign,
      utm_term,
      utm_content,
      traffic_source,
      referrer: referrerDomain,
    };

    if (typeof sessionStorage !== 'undefined') {
      sessionStorage.setItem(UTM_KEY, JSON.stringify(params));
    }
    return params;
  } catch {
    return { traffic_source: 'UNKNOWN' };
  }
}

function detectDevice(): DeviceType {
  if (typeof window === 'undefined') return 'DESKTOP';
  const width = window.innerWidth;
  if (width < 768) return 'MOBILE';
  if (width < 1024) return 'TABLET';
  return 'DESKTOP';
}

function detectBrowser(): string {
  if (typeof navigator === 'undefined') return 'Other';
  const ua = navigator.userAgent;
  if (ua.includes('Chrome') && !ua.includes('Edg')) return 'Chrome';
  if (ua.includes('Safari') && !ua.includes('Chrome')) return 'Safari';
  if (ua.includes('Firefox')) return 'Firefox';
  if (ua.includes('Edg')) return 'Edge';
  if (ua.includes('MSIE') || ua.includes('Trident')) return 'IE';
  return 'Other';
}

function detectOS(): string {
  if (typeof navigator === 'undefined') return 'Other';
  const ua = navigator.userAgent;
  if (ua.includes('Win')) return 'Windows';
  if (ua.includes('Mac')) return 'macOS';
  if (ua.includes('Android')) return 'Android';
  if (ua.includes('iPhone') || ua.includes('iPad')) return 'iOS';
  if (ua.includes('Linux')) return 'Linux';
  return 'Other';
}

// Sanitizes metadata by removing any potential raw PII fields and enforcing length limits
function sanitizeMetadata(meta?: Record<string, any>): Record<string, any> | undefined {
  if (!meta || typeof meta !== 'object') return undefined;

  const forbiddenKeys = ['password', 'token', 'otp', 'auth', 'secret', 'phone_number', 'email_address', 'full_name', 'aadhaar', 'upi_pin'];
  const clean: Record<string, any> = {};

  for (const [key, value] of Object.entries(meta)) {
    const lowerKey = key.toLowerCase();
    if (forbiddenKeys.some((k) => lowerKey.includes(k))) continue;
    if (typeof value === 'function' || typeof value === 'symbol') continue;
    clean[key] = value;
  }

  // Enforce max JSON size limit of 4KB
  try {
    const serialized = JSON.stringify(clean);
    if (serialized.length > 4096) {
      return { _truncated: true, error: 'Metadata exceeded 4KB limit' };
    }
  } catch {
    return undefined;
  }

  return clean;
}

class AnalyticsService {
  private anonymousId: string;
  private sessionId: string;
  private isFirstSession: boolean;
  private isReturningSession: boolean;
  private utmParams: UTMParams;
  private currentUserId?: string;
  private currentRole: ActorType = 'ANONYMOUS';
  private currentSellerId?: string;
  private recentEventsCache: Map<string, number> = new Map();

  constructor() {
    const anon = getOrGenerateAnonymousId();
    this.anonymousId = anon.id;
    this.isFirstSession = anon.isFirstSession;
    this.isReturningSession = anon.isReturningSession;

    const sess = getOrGenerateSessionId();
    this.sessionId = sess.id;
    this.utmParams = parseAndStoreUTM();

    // Fire session started if new session
    if (sess.isNewSession) {
      this.track('SESSION_STARTED', {
        metadata: {
          is_first_session: this.isFirstSession,
          is_returning_session: this.isReturningSession,
        },
      });
    }
  }

  public setAuthenticatedUser(
    userOrId?: string | { id: string; role?: string; sellerId?: string }
  ): void {
    if (!userOrId) {
      this.currentUserId = undefined;
      this.currentRole = 'ANONYMOUS';
      this.currentSellerId = undefined;
      return;
    }

    if (typeof userOrId === 'string') {
      this.currentUserId = userOrId;
      this.currentRole = 'BUYER';
      this.currentSellerId = undefined;
    } else {
      this.currentUserId = userOrId.id;
      this.currentRole = (userOrId.role?.toUpperCase() as ActorType) || 'BUYER';
      this.currentSellerId = userOrId.sellerId;
    }
  }

  public setTestMode(isTest: boolean): void {
    try {
      if (typeof localStorage !== 'undefined') {
        if (isTest) {
          localStorage.setItem(TEST_MODE_KEY, 'true');
        } else {
          localStorage.removeItem(TEST_MODE_KEY);
        }
      }
    } catch {}
  }

  public isTestMode(): boolean {
    try {
      return typeof localStorage !== 'undefined' && localStorage.getItem(TEST_MODE_KEY) === 'true';
    } catch {
      return false;
    }
  }

  /**
   * Core Event Ingestion & Validation Pipeline
   */
  public track(
    eventName: AnalyticsEventType,
    payload: {
      productId?: string;
      listingId?: string;
      sellerId?: string;
      categoryId?: string;
      speciesId?: string;
      varietyId?: string;
      purchaseRequestId?: string;
      availabilityRequestId?: string;
      demandRequestId?: string;
      locationId?: string;
      district?: string;
      taluk?: string;
      town?: string;
      locality?: string;
      latitudeCoarse?: number;
      longitudeCoarse?: number;
      searchQuery?: string;
      normalizedSearchQuery?: string;
      resultCount?: number;
      zeroResults?: boolean;
      price?: number;
      quantity?: number;
      priceRange?: { min?: number; max?: number };
      source?: string;
      pageUrl?: string;
      pageType?: PageType;
      eventSource?: 'ORGANIC' | 'SPONSORED';
      promotionId?: string;
      metadata?: Record<string, any>;
    } = {}
  ): void {
    try {
      // 1. Resolve entity IDs and enforce server-side truth against database
      let listingId = payload.listingId || payload.productId;
      let sellerId = payload.sellerId;
      let categoryId = payload.categoryId;
      let speciesId = payload.speciesId;
      let varietyId = payload.varietyId;
      let price = payload.price;

      if (listingId) {
        const verifiedListing = dbService.getListingById(listingId);
        if (verifiedListing) {
          sellerId = verifiedListing.seller_id;
          categoryId = categoryId || verifiedListing.category_id;
          speciesId = speciesId || verifiedListing.species_id;
          varietyId = varietyId || verifiedListing.variety_id;
          if (price === undefined) price = verifiedListing.selling_price;
        }
      }

      // 2. Check seller self-activity
      const isSelfActivity = Boolean(
        this.currentRole === 'SELLER' &&
        ((this.currentSellerId && sellerId === this.currentSellerId) ||
         (this.currentUserId && sellerId === this.currentUserId))
      );

      // 3. Deduplication & Throttling (15-second sliding window per entity)
      const dedupKey = `${eventName}_${listingId || categoryId || payload.searchQuery || payload.purchaseRequestId || ''}_${this.sessionId}`;
      const now = Date.now();
      const lastSeen = this.recentEventsCache.get(dedupKey) || 0;
      const isDuplicate = now - lastSeen < 15000;
      this.recentEventsCache.set(dedupKey, now);

      if (this.recentEventsCache.size > 200) {
        const oldestKey = this.recentEventsCache.keys().next().value;
        if (oldestKey) this.recentEventsCache.delete(oldestKey);
      }

      // 4. Determine organic vs sponsored attribution
      const eventSource = payload.eventSource || 
        (payload.promotionId || eventName.startsWith('PROMOTION_') ? 'SPONSORED' : 'ORGANIC');

      // 5. Search normalization & synonym tagging
      let rawQuery = payload.searchQuery;
      let normQuery = payload.normalizedSearchQuery;
      if (rawQuery && !normQuery) {
        const norm = normalizeSearchQuery(rawQuery);
        normQuery = norm.normalized;
      }

      const event: AnalyticsEvent = {
        event_id: 'evt_' + Date.now().toString(36) + '_' + Math.random().toString(36).substring(2, 7),
        event_name: eventName,
        event_type: eventName,
        event_version: 1,
        timestamp: new Date().toISOString(),

        session_id: this.sessionId,
        anonymous_id: this.anonymousId,
        anonymous_user_id: this.anonymousId,
        user_id: this.currentUserId,
        actor_type: this.currentRole,
        self_activity: isSelfActivity,

        is_test: this.isTestMode() || Boolean(this.currentUserId?.startsWith('usr_test')),
        is_admin: this.currentRole === 'ADMIN',
        is_seller: this.currentRole === 'SELLER',
        is_duplicate: isDuplicate,
        is_first_session: this.isFirstSession,
        is_returning_session: this.isReturningSession,

        page_url: payload.pageUrl || (typeof window !== 'undefined' ? window.location.pathname : undefined),
        page_type: payload.pageType,
        referrer: this.utmParams.referrer,
        traffic_source: this.utmParams.traffic_source,
        utm_source: this.utmParams.utm_source,
        utm_medium: this.utmParams.utm_medium,
        utm_campaign: this.utmParams.utm_campaign,
        utm_term: this.utmParams.utm_term,
        utm_content: this.utmParams.utm_content,

        device_type: detectDevice(),
        browser: detectBrowser(),
        operating_system: detectOS(),

        location_id: payload.locationId,
        district: payload.district,
        taluk: payload.taluk,
        town: payload.town,
        locality: payload.locality,
        latitude_coarse: payload.latitudeCoarse,
        longitude_coarse: payload.longitudeCoarse,

        listing_id: listingId,
        product_id: listingId,
        seller_id: sellerId,
        category_id: categoryId,
        species_id: speciesId,
        variety_id: varietyId,
        purchase_request_id: payload.purchaseRequestId,
        availability_request_id: payload.availabilityRequestId,
        demand_request_id: payload.demandRequestId,

        search_query: rawQuery,
        normalized_search_query: normQuery,
        result_count: payload.resultCount,
        zero_results: payload.zeroResults,

        price: price !== undefined ? Math.max(0, price) : undefined,
        quantity: payload.quantity !== undefined ? Math.max(0, payload.quantity) : undefined,
        price_range: payload.priceRange,

        promotion_id: payload.promotionId || payload.metadata?.promotion_id,
        event_source: eventSource,
        source: payload.source || (typeof window !== 'undefined' ? window.location.pathname : 'APP'),
        metadata: sanitizeMetadata(payload.metadata),
      };

      // 6. Persist to authoritative local event repository
      dbService.logAnalyticsEvent(event);

      // 7. Push to centralized Supabase backend asynchronously
      if (isSupabaseConfigured()) {
        const supabase = getSupabaseClient();
        if (supabase) {
          supabase.from('analytics_events').insert({
            event_name: event.event_name,
            event_version: event.event_version || 1,
            timestamp: event.timestamp,
            session_id: event.session_id,
            anonymous_id: event.anonymous_id,
            user_id: event.user_id || null,
            actor_type: event.actor_type,
            event_source: event.event_source || 'ORGANIC',
            is_test: event.is_test ?? false,
            is_admin: event.is_admin ?? false,
            self_activity: event.self_activity ?? false,
            page_url: event.page_url || null,
            page_type: event.page_type || null,
            traffic_source: event.traffic_source || null,
            device_type: event.device_type || null,
            browser: event.browser || null,
            operating_system: event.operating_system || null,
            district: event.district || null,
            taluk: event.taluk || null,
            locality: event.locality || null,
            listing_id: event.listing_id || null,
            seller_id: event.seller_id || null,
            category_id: event.category_id || null,
            species_id: event.species_id || null,
            variety_id: event.variety_id || null,
            search_query: event.search_query || null,
            normalized_search_query: event.normalized_search_query || null,
            result_count: event.result_count || null,
            zero_results: event.zero_results || null,
            price: event.price || null,
            quantity: event.quantity || null,
            promotion_id: event.promotion_id || null,
            metadata: event.metadata || null,
          } as any).then(({ error }) => {
            if (error) console.warn('Supabase analytics insert notice:', error);
          });
        }
      }
    } catch (err: any) {
      console.warn('Analytics non-blocking error:', err);
      try {
        dbService.recordAnalyticsWriteError(err?.message || 'Unknown tracking error');
      } catch {
        // fail silently
      }
    }
  }

  // Navigation & Page Views
  public trackPageView(path: string, pageType?: PageType, metadata?: Record<string, any>): void {
    this.track('PAGE_VIEW', { pageUrl: path, pageType, source: path, metadata });
  }

  public trackLocationSelected(taluk: string, locality?: string, locationId?: string, district?: string): void {
    this.track('LOCATION_SELECTED', { taluk, locality, locationId, district });
  }

  // Discovery & Search with Synonyms & Zero Results
  public trackSearch(
    keyword: string,
    metadata: {
      result_count?: number;
      zero_results?: boolean;
      category_id?: string;
      species_id?: string;
      taluk?: string;
      district?: string;
      sort?: string;
      radius_km?: number;
    } = {}
  ): void {
    const isZero = Boolean(metadata.zero_results || metadata.result_count === 0);
    const { normalized } = normalizeSearchQuery(keyword);

    this.track('SEARCH', {
      searchQuery: keyword,
      normalizedSearchQuery: normalized,
      resultCount: metadata.result_count,
      zeroResults: isZero,
      categoryId: metadata.category_id,
      speciesId: metadata.species_id,
      taluk: metadata.taluk,
      district: metadata.district,
      metadata: {
        sort: metadata.sort,
        radius_km: metadata.radius_km,
      },
    });

    if (isZero) {
      this.track('ZERO_RESULT_SEARCH', {
        searchQuery: keyword,
        normalizedSearchQuery: normalized,
        categoryId: metadata.category_id,
        taluk: metadata.taluk,
      });
    }
  }

  public trackSearchFilterApplied(filterType: string, filterValue: any, context?: { categoryId?: string; taluk?: string }): void {
    this.track('SEARCH_FILTER_APPLIED', {
      categoryId: context?.categoryId,
      taluk: context?.taluk,
      metadata: {
        filter_type: filterType,
        filter_value: filterValue,
      },
    });
  }

  public trackSortApplied(sortOption: string, categoryId?: string): void {
    this.track('SORT_APPLIED', {
      categoryId,
      metadata: { sort_option: sortOption },
    });
  }

  public trackProductView(
    productId: string,
    payload: {
      sellerId?: string;
      categoryId?: string;
      speciesId?: string;
      varietyId?: string;
      price?: number;
      taluk?: string;
      locality?: string;
      inStock?: boolean;
    } = {}
  ): void {
    if (payload.inStock === false) {
      this.track('OUT_OF_STOCK_VIEW', {
        productId,
        sellerId: payload.sellerId,
        categoryId: payload.categoryId,
        speciesId: payload.speciesId,
        varietyId: payload.varietyId,
        price: payload.price,
        taluk: payload.taluk,
        locality: payload.locality,
      });
    }

    this.track('PRODUCT_VIEW', {
      productId,
      sellerId: payload.sellerId,
      categoryId: payload.categoryId,
      speciesId: payload.speciesId,
      varietyId: payload.varietyId,
      price: payload.price,
      taluk: payload.taluk,
      locality: payload.locality,
    });
  }

  public trackCategoryView(categoryId: string, metadata?: Record<string, any>): void {
    this.track('CATEGORY_VIEW', { categoryId, metadata });
  }

  public trackSpeciesView(speciesId: string, categoryId?: string, metadata?: Record<string, any>): void {
    this.track('SPECIES_VIEW', { speciesId, categoryId, metadata });
  }

  public trackVarietyView(varietyId: string, speciesId?: string, metadata?: Record<string, any>): void {
    this.track('VARIETY_VIEW', { varietyId, speciesId, metadata });
  }

  public trackSellerView(sellerId: string, metadata?: Record<string, any>): void {
    this.track('SELLER_VIEW', { sellerId, metadata });
  }

  // Interest: Wishlist & Cart
  public trackWishlist(
    action: 'ADD' | 'REMOVE',
    payload: {
      productId: string;
      sellerId?: string;
      categoryId?: string;
      speciesId?: string;
      varietyId?: string;
      price?: number;
      taluk?: string;
    }
  ): void {
    this.track(action === 'ADD' ? 'WISHLIST_ADD' : 'WISHLIST_REMOVE', {
      productId: payload.productId,
      sellerId: payload.sellerId,
      categoryId: payload.categoryId,
      speciesId: payload.speciesId,
      varietyId: payload.varietyId,
      price: payload.price,
      taluk: payload.taluk,
    });
  }

  public trackCart(
    action: 'ADD' | 'REMOVE' | 'QUANTITY' | 'VIEW',
    payload: {
      productId?: string;
      sellerId?: string;
      categoryId?: string;
      price?: number;
      quantity?: number;
      cartTotal?: number;
      itemCount?: number;
    } = {}
  ): void {
    if (action === 'ADD') {
      this.track('CART_ADD', {
        productId: payload.productId,
        sellerId: payload.sellerId,
        categoryId: payload.categoryId,
        price: payload.price,
        quantity: payload.quantity || 1,
      });
    } else if (action === 'REMOVE') {
      this.track('CART_REMOVE', {
        productId: payload.productId,
        sellerId: payload.sellerId,
      });
    } else if (action === 'QUANTITY') {
      this.track('CART_QUANTITY_CHANGE', {
        productId: payload.productId,
        quantity: payload.quantity,
        price: payload.price,
      });
    } else if (action === 'VIEW') {
      this.track('CART_VIEW', {
        metadata: {
          cart_total: payload.cartTotal,
          item_count: payload.itemCount,
        },
      });
    }
  }

  // Purchase Intent & Workflow
  public trackBuyNowClick(payload: {
    productId: string;
    sellerId?: string;
    categoryId?: string;
    speciesId?: string;
    varietyId?: string;
    price?: number;
    quantity?: number;
    taluk?: string;
  }): void {
    this.track('BUY_NOW_CLICK', {
      productId: payload.productId,
      sellerId: payload.sellerId,
      categoryId: payload.categoryId,
      speciesId: payload.speciesId,
      varietyId: payload.varietyId,
      price: payload.price,
      quantity: payload.quantity || 1,
      taluk: payload.taluk,
    });
  }

  public trackPurchaseRequestStarted(payload: {
    productId: string;
    sellerId?: string;
    categoryId?: string;
    price?: number;
  }): void {
    this.track('PURCHASE_REQUEST_STARTED', {
      productId: payload.productId,
      sellerId: payload.sellerId,
      categoryId: payload.categoryId,
      price: payload.price,
    });
  }

  public trackPurchaseRequestCreated(payload: {
    purchaseRequestId: string;
    productId: string;
    sellerId: string;
    categoryId?: string;
    speciesId?: string;
    varietyId?: string;
    price: number;
    quantity: number;
    taluk?: string;
    locality?: string;
    district?: string;
  }): void {
    this.track('PURCHASE_REQUEST_CREATED', {
      purchaseRequestId: payload.purchaseRequestId,
      productId: payload.productId,
      sellerId: payload.sellerId,
      categoryId: payload.categoryId,
      speciesId: payload.speciesId,
      varietyId: payload.varietyId,
      price: payload.price,
      quantity: payload.quantity,
      taluk: payload.taluk,
      locality: payload.locality,
      district: payload.district,
      metadata: {
        total_value: payload.price * payload.quantity,
      },
    });
  }

  public trackPurchaseRequestStatusChange(
    status: 'VIEWED' | 'ACCEPTED' | 'REJECTED' | 'CANCELLED' | 'COMPLETED',
    payload: {
      purchaseRequestId: string;
      productId?: string;
      sellerId?: string;
      price?: number;
      quantity?: number;
      note?: string;
    }
  ): void {
    const eventMap: Record<string, AnalyticsEventType> = {
      VIEWED: 'PURCHASE_REQUEST_VIEWED',
      ACCEPTED: 'PURCHASE_REQUEST_ACCEPTED',
      REJECTED: 'PURCHASE_REQUEST_REJECTED',
      CANCELLED: 'PURCHASE_REQUEST_CANCELLED',
      COMPLETED: 'PURCHASE_REQUEST_COMPLETED',
    };

    this.track(eventMap[status], {
      purchaseRequestId: payload.purchaseRequestId,
      productId: payload.productId,
      sellerId: payload.sellerId,
      price: payload.price,
      quantity: payload.quantity,
      metadata: { note: payload.note },
    });
  }

  // Direct Breeder Channels
  public trackWhatsAppClick(payload: {
    sellerId: string;
    productId?: string;
    purchaseRequestId?: string;
    source?: string;
    categoryId?: string;
    speciesId?: string;
    price?: number;
    taluk?: string;
  }): void {
    this.track('WHATSAPP_CLICK', {
      sellerId: payload.sellerId,
      productId: payload.productId,
      purchaseRequestId: payload.purchaseRequestId,
      categoryId: payload.categoryId,
      speciesId: payload.speciesId,
      price: payload.price,
      taluk: payload.taluk,
      source: payload.source || 'MARKETPLACE',
    });
  }

  public trackSellerPhoneClick(payload: {
    sellerId: string;
    productId?: string;
    purchaseRequestId?: string;
    source?: string;
  }): void {
    this.track('SELLER_PHONE_CLICK', {
      sellerId: payload.sellerId,
      productId: payload.productId,
      purchaseRequestId: payload.purchaseRequestId,
      source: payload.source || 'MARKETPLACE',
    });
  }

  // Availability & Demand Requests
  public trackAvailabilityRequest(payload: {
    productId?: string;
    productTitle?: string;
    speciesId?: string;
    quantity: number;
    taluk?: string;
    maxBudget?: number;
  }): void {
    this.track('AVAILABILITY_REQUEST_CREATED', {
      productId: payload.productId,
      speciesId: payload.speciesId,
      taluk: payload.taluk,
      quantity: payload.quantity,
      price: payload.maxBudget,
      metadata: {
        product_title: payload.productTitle,
      },
    });
  }

  public trackDemandRequest(payload: {
    productName: string;
    categoryId?: string;
    speciesId?: string;
    quantity: number;
    taluk?: string;
    minBudget?: number;
    maxBudget?: number;
  }): void {
    this.track('DEMAND_REQUEST_CREATED', {
      categoryId: payload.categoryId,
      speciesId: payload.speciesId,
      taluk: payload.taluk,
      quantity: payload.quantity,
      price: payload.maxBudget,
      priceRange: {
        min: payload.minBudget,
        max: payload.maxBudget,
      },
      metadata: {
        product_name: payload.productName,
      },
    });
  }

  public trackDemandMatched(demandRequestId: string, listingId: string, sellerId: string): void {
    this.track('DEMAND_REQUEST_MATCHED', {
      demandRequestId,
      listingId,
      sellerId,
    });
  }

  // Operational, Auth & Notifications
  public trackAuthEvent(type: 'LOGIN' | 'LOGOUT' | 'SIGNUP_STARTED' | 'SIGNUP_COMPLETED' | 'PHONE_VERIFIED' | 'SIGNUP', role?: string): void {
    this.track(type as AnalyticsEventType, {
      metadata: { role },
    });
  }

  public trackReportCreated(reportId: string, targetType: string, targetId: string, reason: string): void {
    this.track('REPORT_CREATED', {
      metadata: {
        report_id: reportId,
        target_type: targetType,
        target_id: targetId,
        reason,
      },
    });
  }

  public trackNotification(action: 'OPEN' | 'CLICK', notificationId: string, notificationType?: string): void {
    this.track(action === 'OPEN' ? 'NOTIFICATION_OPENED' : 'NOTIFICATION_CLICKED', {
      metadata: {
        notification_id: notificationId,
        notification_type: notificationType,
      },
    });
  }

  // ================= MONETIZATION & SPONSORED TELEMETRY (PHASE 8) =================
  public trackPromotionImpression(
    promotionId: string,
    listingId?: string,
    sellerId?: string,
    placement: string = 'HOMEPAGE',
    metadata?: Record<string, any>
  ): void {
    this.track('PROMOTION_IMPRESSION', {
      listingId,
      sellerId,
      eventSource: 'SPONSORED',
      promotionId,
      metadata: {
        ...metadata,
        promotion_id: promotionId,
        placement,
      },
    });
  }

  public trackPromotionClick(
    promotionId: string,
    listingId?: string,
    sellerId?: string,
    placement: string = 'HOMEPAGE',
    metadata?: Record<string, any>
  ): void {
    this.track('PROMOTION_CLICK', {
      listingId,
      sellerId,
      eventSource: 'SPONSORED',
      promotionId,
      metadata: {
        ...metadata,
        promotion_id: promotionId,
        placement,
      },
    });
  }

  public trackPromotionDetailView(promotionId: string, listingId: string, sellerId?: string): void {
    this.track('PROMOTION_DETAIL_VIEW', {
      listingId,
      sellerId,
      eventSource: 'SPONSORED',
      promotionId,
      metadata: {
        promotion_id: promotionId,
      },
    });
  }

  public trackPromotionContactClick(
    promotionId: string,
    listingId?: string,
    sellerId?: string,
    channel: 'WHATSAPP' | 'PHONE' = 'WHATSAPP'
  ): void {
    const eventName = channel === 'WHATSAPP' ? 'PROMOTION_WHATSAPP_CLICK' : 'PROMOTION_CONTACT_CLICK';
    this.track(eventName, {
      listingId,
      sellerId,
      eventSource: 'SPONSORED',
      promotionId,
      metadata: {
        promotion_id: promotionId,
        channel,
      },
    });
  }

  public trackPromotionBuyNow(promotionId: string, listingId: string, sellerId?: string): void {
    this.track('PROMOTION_BUY_NOW', {
      listingId,
      sellerId,
      eventSource: 'SPONSORED',
      promotionId,
      metadata: {
        promotion_id: promotionId,
      },
    });
  }

  public trackPromotionPurchaseRequest(
    promotionId: string,
    purchaseRequestId: string,
    listingId: string,
    sellerId?: string
  ): void {
    this.track('PROMOTION_PURCHASE_REQUEST', {
      purchaseRequestId,
      listingId,
      sellerId,
      eventSource: 'SPONSORED',
      promotionId,
      metadata: {
        promotion_id: promotionId,
      },
    });
  }
}

export const analyticsService = new AnalyticsService();
