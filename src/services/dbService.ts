import { User } from '../types/auth';
import { BuyerProfile } from '../types/buyer';
import { SellerProfile } from '../types/seller';
import { LocationItem } from '../types/location';
import { Category, Species, Variety, SpeciesRestrictionLevel } from '../types/catalog';
import { Listing } from '../types/listing';
import { WishlistItem } from '../types/wishlist';
import { CartItem } from '../types/cart';
import { AuditLog } from '../types/audit';
import { AnalyticsEvent, AnalyticsHealthReport, AnalyticsFilterParams } from '../types/analytics';
import { Report } from '../types/report';
import { NotificationItem } from '../types/notification';
import { PurchaseRequest, PurchaseRequestStatus } from '../types/purchaseRequest';
import { AvailabilityRequest, AvailabilityRequestStatus } from '../types/availability';
import { DemandRequest, DemandRequestStatus, AggregatedDemandItem } from '../types/demand';
import { RequestReport, RequestReportStatus } from '../types/requestReport';
import {
  OpportunityRecord,
  OpportunitySnapshot,
  OpportunityStatus,
  ScoringWeightsConfig,
  WeightAuditLog,
} from '../types/opportunity';
import {
  PromotionPackage,
  PromotionRecord,
  PromotionStatus,
  MonetizationSettings,
  RevenueRecord,
  PromotionAuditLog,
  SellerPromotionFeedback,
  PromotionType,
  PromotionPlacement,
} from '../types/monetization';
import {
  SEED_ADMIN_USER,
  SEED_USERS,
  SEED_SELLERS,
  SEED_CATEGORIES,
  SEED_LOCATIONS,
  SEED_SPECIES,
  SEED_VARIETIES,
  SEED_LISTINGS,
  SEED_AUDIT_LOGS,
  SEED_REPORTS,
  SEED_NOTIFICATIONS,
  SEED_PURCHASE_REQUESTS,
  SEED_AVAILABILITY_REQUESTS,
  SEED_DEMAND_REQUESTS,
  SEED_REQUEST_REPORTS,
  SEED_ANALYTICS_EVENTS,
} from './seedData';
import { getSupabaseClient, isSupabaseConfigured } from '../lib/supabase';

const STORAGE_KEYS = {
  USERS: 'ahh_users',
  BUYERS: 'ahh_buyers',
  SELLERS: 'ahh_sellers',
  CATEGORIES: 'ahh_categories',
  LOCATIONS: 'ahh_locations',
  SPECIES: 'ahh_species',
  VARIETIES: 'ahh_varieties',
  LISTINGS: 'ahh_listings',
  WISHLIST: 'ahh_wishlist',
  CART: 'ahh_cart',
  AUDIT_LOGS: 'ahh_audit_logs',
  ANALYTICS_EVENTS: 'ahh_analytics_events',
  ANALYTICS_WRITE_ERRORS: 'ahh_analytics_write_errors',
  REPORTS: 'ahh_reports',
  NOTIFICATIONS: 'ahh_notifications',
  PURCHASE_REQUESTS: 'ahh_purchase_requests',
  AVAILABILITY_REQUESTS: 'ahh_availability_requests',
  DEMAND_REQUESTS: 'ahh_demand_requests',
  REQUEST_REPORTS: 'ahh_request_reports',
  OPPORTUNITY_SETTINGS: 'ahh_opportunity_settings',
  OPPORTUNITY_RECORDS: 'ahh_opportunity_records',
  OPPORTUNITY_SNAPSHOTS: 'ahh_opportunity_snapshots',
  OPPORTUNITY_WEIGHT_AUDITS: 'ahh_opportunity_weight_audits',
  PROMOTION_PACKAGES: 'ahh_promotion_packages',
  PROMOTIONS: 'ahh_promotions',
  MONETIZATION_SETTINGS: 'ahh_monetization_settings',
  REVENUE_RECORDS: 'ahh_revenue_records',
  PROMOTION_AUDITS: 'ahh_promotion_audits',
  SELLER_PROMOTION_FEEDBACK: 'ahh_seller_promotion_feedback',
};

// Safe LocalStorage helpers
function getItem<T>(key: string, defaultVal: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return defaultVal;
    return JSON.parse(raw);
  } catch {
    return defaultVal;
  }
}

function setItem<T>(key: string, value: T): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (err) {
    console.error('LocalStorage write error for key:', key, err);
  }
}

const DEFAULT_PROMOTION_PACKAGES: PromotionPackage[] = [
  {
    id: 'pkg_boost_7d',
    name: 'Search & Category Boost',
    promotion_type: 'BOOST_LISTING',
    duration_days: 7,
    base_price_inr: 99,
    description: 'Boost your listing visibility in search results and relevant category browse lists.',
    placement: 'SEARCH_RESULTS',
    badge_label: 'Boosted',
    is_active: true,
    features: [
      'Priority placement in search results for related species',
      'Distinctive highlighted card border',
      '7 days guaranteed boosted discovery',
      'Direct buyer lead telemetry',
    ],
  },
  {
    id: 'pkg_featured_7d',
    name: 'Featured Category Spotlight',
    promotion_type: 'FEATURED_LISTING',
    duration_days: 7,
    base_price_inr: 199,
    description: 'Top-tier pinned placement inside dedicated category showcase rows.',
    placement: 'CATEGORY_PAGE',
    badge_label: 'Featured',
    is_active: true,
    features: [
      'Pinned at top of category showcase',
      'Prominent gold "Sponsored" badge',
      '7 days category dominance',
      'Full inquiry and purchase request metrics',
    ],
  },
  {
    id: 'pkg_home_7d',
    name: 'Homepage Prime Spotlight',
    promotion_type: 'HOMEPAGE_FEATURE',
    duration_days: 7,
    base_price_inr: 499,
    description: 'Prime exposure on the Aqua Hobbyists Kudla homepage "Featured from Local Sellers" row.',
    placement: 'HOMEPAGE',
    badge_label: 'Homepage Spotlight',
    is_active: true,
    features: [
      'High-impact showcase directly on main homepage',
      'Maximum visibility across all coastal visitors',
      '7 days featured campaign',
      'Full funnel attribution & telemetry',
    ],
  },
  {
    id: 'pkg_seller_14d',
    name: 'Featured Hobbyist & Breeder Profile',
    promotion_type: 'FEATURED_SELLER',
    duration_days: 14,
    base_price_inr: 399,
    description: 'Showcase your breeding farm or store in the "Featured Hobbyists & Sellers" carousel.',
    placement: 'HOMEPAGE',
    badge_label: 'Featured Breeder',
    is_active: true,
    features: [
      'Featured Farm card with specialties on Homepage',
      'Direct WhatsApp and profile visit leads',
      '14 days sustained breeder branding',
      'Verified Breeder badge emphasis',
    ],
  },
  {
    id: 'pkg_location_7d',
    name: 'Coastal Taluk Geo-Spotlight',
    promotion_type: 'LOCATION_SPOTLIGHT',
    duration_days: 7,
    base_price_inr: 149,
    description: 'Targeted top placement for buyers searching within specific taluks (Mangalore, Puttur, Ullal, etc.).',
    placement: 'LOCATION_PAGE',
    badge_label: 'Local Spotlight',
    is_active: true,
    features: [
      'Hyperlocal coastal targeting in selected taluk',
      'Top placement on taluk discovery grids',
      '7 days targeted reach',
      'Local phone & WhatsApp inquiry tracking',
    ],
  },
];

const DEFAULT_MONETIZATION_SETTINGS: MonetizationSettings = {
  sponsored_listings_enabled: true,
  seller_promotions_enabled: true,
  ads_enabled: false,
  seller_premium_enabled: false,
  manual_payments_enabled: true,

  max_homepage_sponsored_listings: 3,
  max_search_sponsored_listings: 2,
  max_category_sponsored_listings: 2,
  max_featured_sellers: 5,
  max_active_promotions_per_seller: 3,

  min_sample_impressions_threshold: 100,

  adsense_publisher_id: '',
  adsense_auto_ads_enabled: false,
  adsense_status: 'NOT_CONFIGURED',
  adsense_ad_slots: {
    homepage_banner_slot_id: '',
    category_sidebar_slot_id: '',
    search_bottom_slot_id: '',
    product_detail_slot_id: '',
  },

  business_name: 'Aqua Hobbyists Kudla',
  support_email: 'support@aquakudla.in',
  business_contact: '+91 98451 12233',
  currency: 'INR',

  updated_at: new Date().toISOString(),
  updated_by: 'System Seed',
};

const SEED_PROMOTIONS: PromotionRecord[] = [
  {
    id: 'prm_101',
    seller_id: 'usr_seller_001',
    seller_name: 'Rajesh Kumar',
    seller_business_name: 'Coastal Aqua Farms',
    listing_id: 'lst_001',
    listing_title: 'Blue Moscow Guppy (Breeding Trio: 1M + 2F)',
    category_id: 'cat_fish',
    category_name: 'Live Fish',
    species_name: 'Guppy',
    variety_name: 'Blue Moscow Guppy',
    district: 'Dakshina Kannada',
    taluk: 'Mangalore',
    promotion_type: 'HOMEPAGE_FEATURE',
    placement: 'HOMEPAGE',
    duration_days: 7,
    requested_amount_inr: 499,
    approved_amount_inr: 499,
    discount_inr: 0,
    is_free_grant: false,
    payment_status: 'MANUAL_CONFIRMED',
    payment_reference: 'UPI_REC_98451122_01',
    payment_notes: 'Paid via GPay to admin contact',
    payment_confirmed_at: new Date(Date.now() - 4 * 86400000).toISOString(),
    payment_confirmed_by: 'Super Admin',
    status: 'ACTIVE',
    priority: 1,
    start_at: new Date(Date.now() - 4 * 86400000).toISOString(),
    end_at: new Date(Date.now() + 3 * 86400000).toISOString(),
    created_at: new Date(Date.now() - 5 * 86400000).toISOString(),
    updated_at: new Date(Date.now() - 4 * 86400000).toISOString(),
    seller_note: 'Promote high-quality imported Blue Moscow trio stock for coastal hobbyists.',
    approved_by: 'Super Admin',
    approved_at: new Date(Date.now() - 4 * 86400000).toISOString(),
  },
  {
    id: 'prm_102',
    seller_id: 'usr_seller_002',
    seller_name: 'Kavitha Shetty',
    seller_business_name: 'Kudla Betta Studio',
    listing_id: 'lst_002',
    listing_title: 'Dumbo Ear Halfmoon Betta (Show Grade Male)',
    category_id: 'cat_fish',
    category_name: 'Live Fish',
    species_name: 'Betta',
    variety_name: 'Dumbo Ear Halfmoon Betta',
    district: 'Dakshina Kannada',
    taluk: 'Puttur',
    promotion_type: 'BOOST_LISTING',
    placement: 'SEARCH_RESULTS',
    duration_days: 7,
    requested_amount_inr: 99,
    approved_amount_inr: 99,
    discount_inr: 0,
    is_free_grant: false,
    payment_status: 'MANUAL_CONFIRMED',
    payment_reference: 'CASH_REC_PUTTUR_02',
    payment_notes: 'Cash verified during farm visit',
    payment_confirmed_at: new Date(Date.now() - 2 * 86400000).toISOString(),
    payment_confirmed_by: 'Super Admin',
    status: 'ACTIVE',
    priority: 2,
    start_at: new Date(Date.now() - 2 * 86400000).toISOString(),
    end_at: new Date(Date.now() + 5 * 86400000).toISOString(),
    created_at: new Date(Date.now() - 3 * 86400000).toISOString(),
    updated_at: new Date(Date.now() - 2 * 86400000).toISOString(),
    seller_note: 'Boost visibility for show-grade Dumbo Ear Bettas in Puttur & Mangalore.',
    approved_by: 'Super Admin',
    approved_at: new Date(Date.now() - 2 * 86400000).toISOString(),
  },
  {
    id: 'prm_103',
    seller_id: 'usr_seller_001',
    seller_name: 'Rajesh Kumar',
    seller_business_name: 'Coastal Aqua Farms',
    listing_id: 'lst_003',
    listing_title: 'Black Lace Angelfish (Breeder Pair)',
    category_id: 'cat_fish',
    category_name: 'Live Fish',
    species_name: 'Angelfish',
    variety_name: 'Black Lace Angelfish',
    district: 'Dakshina Kannada',
    taluk: 'Mangalore',
    promotion_type: 'FEATURED_LISTING',
    placement: 'CATEGORY_PAGE',
    duration_days: 7,
    requested_amount_inr: 199,
    approved_amount_inr: 199,
    discount_inr: 0,
    is_free_grant: false,
    payment_status: 'PENDING',
    status: 'REQUESTED',
    priority: 3,
    created_at: new Date(Date.now() - 12 * 3600000).toISOString(),
    updated_at: new Date(Date.now() - 12 * 3600000).toISOString(),
    seller_note: 'Requesting category spotlight for our mature Angelfish breeding pair.',
  },
  {
    id: 'prm_104',
    seller_id: 'usr_seller_003',
    seller_name: 'Anand Rao',
    seller_business_name: 'Udupi Shrimp & Planted Lab',
    listing_id: 'lst_004',
    listing_title: 'Fire Red Cherry Shrimp (Pack of 10 + 2 Free)',
    category_id: 'cat_fish',
    category_name: 'Live Fish',
    species_name: 'Shrimp',
    variety_name: 'Fire Red Shrimp',
    district: 'Udupi',
    taluk: 'Udupi',
    promotion_type: 'BOOST_LISTING',
    placement: 'SEARCH_RESULTS',
    duration_days: 7,
    requested_amount_inr: 99,
    approved_amount_inr: 0,
    discount_inr: 99,
    is_free_grant: true,
    payment_status: 'NOT_REQUIRED',
    status: 'EXPIRED',
    priority: 5,
    start_at: new Date(Date.now() - 16 * 86400000).toISOString(),
    end_at: new Date(Date.now() - 9 * 86400000).toISOString(),
    created_at: new Date(Date.now() - 17 * 86400000).toISOString(),
    updated_at: new Date(Date.now() - 9 * 86400000).toISOString(),
    seller_note: 'Community pilot campaign grant for Udupi shrimp breeder.',
    admin_notes: 'Free promotion grant for verified breeder launch.',
    approved_by: 'Super Admin',
    approved_at: new Date(Date.now() - 16 * 86400000).toISOString(),
  },
];

const SEED_REVENUE_RECORDS: RevenueRecord[] = [
  {
    id: 'rev_101',
    revenue_source: 'PROMOTION',
    promotion_id: 'prm_101',
    seller_id: 'usr_seller_001',
    seller_name: 'Coastal Aqua Farms',
    amount_inr: 499,
    currency: 'INR',
    payment_status: 'PAID',
    recorded_at: new Date(Date.now() - 4 * 86400000).toISOString(),
    payment_date: new Date(Date.now() - 4 * 86400000).toISOString().split('T')[0],
    recorded_by: 'Super Admin',
    reference_note: 'UPI_REC_98451122_01 (GPay)',
    invoice_number: 'INV-2026-001',
  },
  {
    id: 'rev_102',
    revenue_source: 'PROMOTION',
    promotion_id: 'prm_102',
    seller_id: 'usr_seller_002',
    seller_name: 'Kudla Betta Studio',
    amount_inr: 99,
    currency: 'INR',
    payment_status: 'PAID',
    recorded_at: new Date(Date.now() - 2 * 86400000).toISOString(),
    payment_date: new Date(Date.now() - 2 * 86400000).toISOString().split('T')[0],
    recorded_by: 'Super Admin',
    reference_note: 'CASH_REC_PUTTUR_02',
    invoice_number: 'INV-2026-002',
  },
];

const SEED_PROMOTION_AUDITS: PromotionAuditLog[] = [
  {
    id: 'paud_001',
    promotion_id: 'prm_101',
    action: 'PROMOTION_ACTIVATED',
    old_status: 'UNDER_REVIEW',
    new_status: 'ACTIVE',
    changed_by: 'Super Admin',
    timestamp: new Date(Date.now() - 4 * 86400000).toISOString(),
    reason: 'Manual payment verified (GPay ₹499)',
  },
  {
    id: 'paud_002',
    promotion_id: 'prm_102',
    action: 'PROMOTION_ACTIVATED',
    old_status: 'REQUESTED',
    new_status: 'ACTIVE',
    changed_by: 'Super Admin',
    timestamp: new Date(Date.now() - 2 * 86400000).toISOString(),
    reason: 'Cash verified during Puttur farm audit (₹99)',
  },
];

class DatabaseService {
  private initialized = false;
  private listeners = new Set<() => void>();
  private syncInFlight: Promise<{ success: boolean; error?: string }> | null = null;
  private lastSyncedAt: string | null = null;
  private lastSyncError: string | null = null;

  constructor() {
    this.initDatabase();
  }

  public subscribe(listener: () => void): () => void {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  }

  private emitChange(): void {
    this.listeners.forEach((listener) => {
      try {
        listener();
      } catch (err) {
        console.warn('DatabaseService listener error:', err);
      }
    });
  }

  public getSyncStatus(): { lastSyncedAt: string | null; lastError: string | null; isSyncing: boolean } {
    return {
      lastSyncedAt: this.lastSyncedAt,
      lastError: this.lastSyncError,
      isSyncing: this.syncInFlight !== null,
    };
  }

  public initDatabase(): void {
    if (this.initialized) return;

    const DB_VERSION_KEY = 'ahh_db_version_v8';
    const hasV8 = localStorage.getItem(DB_VERSION_KEY);

    if (!localStorage.getItem(STORAGE_KEYS.USERS) || !hasV8) {
      setItem(STORAGE_KEYS.USERS, SEED_USERS);
    } else {
      // Ensure admin user record is updated to current SEED_ADMIN_USER
      const existingUsers = getItem<User[]>(STORAGE_KEYS.USERS, []);
      const adminIdx = existingUsers.findIndex((u) => u.email === 'admin@aquakudla.com' || u.id === 'usr_admin_001' || u.role === 'ADMIN');
      if (adminIdx >= 0) {
        existingUsers[adminIdx] = SEED_ADMIN_USER;
        setItem(STORAGE_KEYS.USERS, existingUsers);
      } else {
        existingUsers.unshift(SEED_ADMIN_USER);
        setItem(STORAGE_KEYS.USERS, existingUsers);
      }
    }
    if (!localStorage.getItem(STORAGE_KEYS.SELLERS) || !hasV8) {
      setItem(STORAGE_KEYS.SELLERS, SEED_SELLERS);
    }
    if (!localStorage.getItem(STORAGE_KEYS.BUYERS)) {
      const initialBuyers: BuyerProfile[] = [
        {
          user_id: 'usr_buyer_001',
          location_id: 'loc_dk_01',
          district: 'Dakshina Kannada',
          taluk: 'Mangalore',
          locality: 'Kadri',
          pincode: '575002',
          latitude: 12.8752,
          longitude: 74.8560,
          created_at: '2025-01-15T12:00:00.000Z',
          updated_at: '2025-01-15T12:00:00.000Z',
        },
      ];
      setItem(STORAGE_KEYS.BUYERS, initialBuyers);
    }

    if (!hasV8 || !localStorage.getItem(STORAGE_KEYS.CATEGORIES)) {
      setItem(STORAGE_KEYS.CATEGORIES, SEED_CATEGORIES);
    }
    if (!localStorage.getItem(STORAGE_KEYS.LOCATIONS) || getItem<LocationItem[]>(STORAGE_KEYS.LOCATIONS, []).length < SEED_LOCATIONS.length) {
      setItem(STORAGE_KEYS.LOCATIONS, SEED_LOCATIONS);
    }
    if (!hasV8 || !localStorage.getItem(STORAGE_KEYS.SPECIES)) {
      setItem(STORAGE_KEYS.SPECIES, SEED_SPECIES);
    }
    if (!hasV8 || !localStorage.getItem(STORAGE_KEYS.VARIETIES)) {
      setItem(STORAGE_KEYS.VARIETIES, SEED_VARIETIES);
    }
    if (!hasV8 || !localStorage.getItem(STORAGE_KEYS.LISTINGS) || getItem<Listing[]>(STORAGE_KEYS.LISTINGS, []).length === 0) {
      setItem(STORAGE_KEYS.LISTINGS, SEED_LISTINGS);
    }
    if (!hasV8 || !localStorage.getItem(STORAGE_KEYS.AUDIT_LOGS)) {
      setItem(STORAGE_KEYS.AUDIT_LOGS, SEED_AUDIT_LOGS);
    }
    if (!hasV8 || !localStorage.getItem(STORAGE_KEYS.REPORTS)) {
      setItem(STORAGE_KEYS.REPORTS, SEED_REPORTS);
    }
    if (!hasV8 || !localStorage.getItem(STORAGE_KEYS.NOTIFICATIONS)) {
      setItem(STORAGE_KEYS.NOTIFICATIONS, SEED_NOTIFICATIONS);
    }
    if (!hasV8 || !localStorage.getItem(STORAGE_KEYS.PURCHASE_REQUESTS)) {
      setItem(STORAGE_KEYS.PURCHASE_REQUESTS, SEED_PURCHASE_REQUESTS);
    }
    if (!hasV8 || !localStorage.getItem(STORAGE_KEYS.AVAILABILITY_REQUESTS)) {
      setItem(STORAGE_KEYS.AVAILABILITY_REQUESTS, SEED_AVAILABILITY_REQUESTS);
    }
    if (!hasV8 || !localStorage.getItem(STORAGE_KEYS.DEMAND_REQUESTS)) {
      setItem(STORAGE_KEYS.DEMAND_REQUESTS, SEED_DEMAND_REQUESTS);
    }
    if (!hasV8 || !localStorage.getItem(STORAGE_KEYS.REQUEST_REPORTS)) {
      setItem(STORAGE_KEYS.REQUEST_REPORTS, SEED_REQUEST_REPORTS);
    }
    if (!localStorage.getItem(STORAGE_KEYS.WISHLIST)) {
      setItem(STORAGE_KEYS.WISHLIST, []);
    }
    if (!localStorage.getItem(STORAGE_KEYS.CART)) {
      setItem(STORAGE_KEYS.CART, []);
    }
    if (!localStorage.getItem(STORAGE_KEYS.ANALYTICS_EVENTS)) {
      setItem(STORAGE_KEYS.ANALYTICS_EVENTS, SEED_ANALYTICS_EVENTS);
    }
    if (!localStorage.getItem(STORAGE_KEYS.ANALYTICS_WRITE_ERRORS)) {
      setItem(STORAGE_KEYS.ANALYTICS_WRITE_ERRORS, []);
    }
    if (!hasV8 || !localStorage.getItem(STORAGE_KEYS.PROMOTION_PACKAGES)) {
      setItem(STORAGE_KEYS.PROMOTION_PACKAGES, DEFAULT_PROMOTION_PACKAGES);
    }
    if (!hasV8 || !localStorage.getItem(STORAGE_KEYS.MONETIZATION_SETTINGS)) {
      setItem(STORAGE_KEYS.MONETIZATION_SETTINGS, DEFAULT_MONETIZATION_SETTINGS);
    }
    if (!hasV8 || !localStorage.getItem(STORAGE_KEYS.PROMOTIONS)) {
      setItem(STORAGE_KEYS.PROMOTIONS, SEED_PROMOTIONS);
    }
    if (!hasV8 || !localStorage.getItem(STORAGE_KEYS.REVENUE_RECORDS)) {
      setItem(STORAGE_KEYS.REVENUE_RECORDS, SEED_REVENUE_RECORDS);
    }
    if (!hasV8 || !localStorage.getItem(STORAGE_KEYS.PROMOTION_AUDITS)) {
      setItem(STORAGE_KEYS.PROMOTION_AUDITS, SEED_PROMOTION_AUDITS);
    }

    localStorage.setItem(DB_VERSION_KEY, '8.0.0');
    this.initialized = true;

    // Trigger non-blocking cloud sync if Supabase is active
    if (isSupabaseConfigured()) {
      this.syncWithSupabase().catch((e) => console.warn('Background Supabase sync notice:', e));
    }
  }

  // ================= CLOUD SYNCHRONIZATION (PHASE 9A & MULTI-DEVICE) =================
  public async syncWithSupabase(): Promise<{ success: boolean; error?: string }> {
    if (!isSupabaseConfigured()) {
      return { success: false, error: 'Supabase is not configured' };
    }

    if (this.syncInFlight) {
      return this.syncInFlight;
    }

    this.syncInFlight = this.performSyncWithSupabase().finally(() => {
      this.syncInFlight = null;
    });

    return this.syncInFlight;
  }

  private normalizeImages(raw: any): string[] {
    if (Array.isArray(raw)) {
      return raw.filter((item) => typeof item === 'string' && item.trim().length > 0);
    }
    if (typeof raw === 'string' && raw.trim()) {
      try {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) {
          return parsed.filter((item) => typeof item === 'string' && item.trim().length > 0);
        }
      } catch {
        return [raw];
      }
    }
    return ['/assets/other ornamental fishes.jpg'];
  }

  private async performSyncWithSupabase(): Promise<{ success: boolean; error?: string }> {
    const supabase = getSupabaseClient();
    if (!supabase) return { success: false, error: 'Supabase client unavailable' };

    const syncErrors: string[] = [];

    try {
      // 1. Sync categories
      const { data: remoteCategories, error: catErr } = await supabase.from('categories').select('*').order('display_order');
      if (catErr) syncErrors.push(`categories: ${catErr.message}`);
      else if (remoteCategories && remoteCategories.length > 0) {
        setItem(STORAGE_KEYS.CATEGORIES, remoteCategories);
      }

      // 2. Sync locations without dropping seed coastal localities
      const { data: remoteLocations, error: locErr } = await supabase.from('locations').select('*');
      if (locErr) syncErrors.push(`locations: ${locErr.message}`);
      else if (remoteLocations && remoteLocations.length > 0) {
        const currentLocs = this.getLocations();
        const merged = [...SEED_LOCATIONS];
        currentLocs.forEach((loc) => {
          if (!merged.some((m) => m.id === loc.id)) {
            merged.push(loc);
          }
        });
        remoteLocations.forEach((rl: any) => {
          const idx = merged.findIndex((m) => m.id === rl.id || (m.locality === rl.locality && m.taluk === rl.taluk));
          if (idx >= 0) {
            merged[idx] = { ...merged[idx], ...rl, active: rl.active ?? rl.is_serviceable ?? true };
          } else {
            merged.push({ ...rl, active: rl.active ?? rl.is_serviceable ?? true });
          }
        });
        setItem(STORAGE_KEYS.LOCATIONS, merged);
      }

      // 3. Sync species
      const { data: remoteSpecies, error: spErr } = await supabase.from('species').select('*').order('display_order');
      if (spErr) syncErrors.push(`species: ${spErr.message}`);
      else if (remoteSpecies && remoteSpecies.length > 0) {
        setItem(STORAGE_KEYS.SPECIES, remoteSpecies);
      }

      // 4. Sync varieties
      const { data: remoteVarieties, error: varErr } = await supabase.from('varieties').select('*').order('display_order');
      if (varErr) syncErrors.push(`varieties: ${varErr.message}`);
      else if (remoteVarieties && remoteVarieties.length > 0) {
        setItem(STORAGE_KEYS.VARIETIES, remoteVarieties);
      }

      // 5. Sync users (Authoritative from Supabase so deletions prune stale localStorage cache)
      const { data: remoteUsers, error: userErr } = await supabase.from('users').select('*');
      let syncedUsersAuthoritatively = false;
      let authoritativeUserIds: Set<string> | null = null;
      if (userErr) syncErrors.push(`users: ${userErr.message}`);
      else if (Array.isArray(remoteUsers) && remoteUsers.length > 0) {
        const localUsers = this.getUsers();
        const authoritativeUsers: User[] = remoteUsers.map((ru: any) => {
          const uId = ru.legacy_id || ru.id;
          const existing = localUsers.find(
            (u) =>
              u.id === uId ||
              u.id === ru.id ||
              (ru.phone && u.phone === ru.phone) ||
              (ru.email && u.email?.toLowerCase() === ru.email.toLowerCase())
          );
          const normalized: User = {
            id: uId,
            role: ru.role || 'BUYER',
            name: ru.name,
            phone: ru.phone,
            phone_verified: ru.phone_verified ?? true,
            email: ru.email || undefined,
            email_verified: ru.email_verified ?? false,
            password: ru.password || undefined,
            status: ru.status || 'ACTIVE',
            created_at: ru.created_at,
            updated_at: ru.updated_at,
            last_login_at: ru.last_login_at,
          };
          return existing ? { ...existing, ...normalized } : normalized;
        });

        // Guarantee admin record remains available as a safety fallback
        if (!authoritativeUsers.some((u) => u.role === 'ADMIN')) {
          authoritativeUsers.unshift(SEED_ADMIN_USER);
        }

        setItem(STORAGE_KEYS.USERS, authoritativeUsers);
        syncedUsersAuthoritatively = true;
        authoritativeUserIds = new Set(authoritativeUsers.map((u) => u.id));
      }

      // 6. Sync seller profiles (Authoritative when Supabase users synced so deleted sellers prune cleanly)
      const { data: remoteSellers, error: sellerErr } = await supabase.from('seller_profiles').select('*');
      if (sellerErr) syncErrors.push(`seller_profiles: ${sellerErr.message}`);
      else if (Array.isArray(remoteSellers) && (remoteSellers.length > 0 || syncedUsersAuthoritatively)) {
        const localSellers = this.getSellers();
        const authoritativeSellers: SellerProfile[] = remoteSellers.map((rs: any) => {
          const sId = rs.user_id || rs.legacy_id || rs.id;
          const existing = localSellers.find((s) => s.user_id === sId || (rs.phone && s.phone === rs.phone));
          const normalized: SellerProfile = {
            user_id: sId,
            business_name: rs.business_name,
            seller_type: rs.seller_type,
            description: rs.description || '',
            phone: rs.phone,
            email: rs.email || '',
            district: rs.district,
            taluk: rs.taluk,
            town: rs.town || '',
            locality: rs.locality,
            address: rs.address,
            location_id: rs.location_id || undefined,
            latitude: rs.latitude || undefined,
            longitude: rs.longitude || undefined,
            business_image: rs.business_image || undefined,
            gst_number: rs.gst_number || undefined,
            pan_number: rs.pan_number || undefined,
            website: rs.website || undefined,
            instagram: rs.instagram || undefined,
            facebook: rs.facebook || undefined,
            whatsapp: rs.whatsapp || undefined,
            years_of_experience: rs.years_of_experience || 0,
            delivery_radius: rs.delivery_radius || 15,
            pickup_available: rs.pickup_available ?? true,
            delivery_available: rs.delivery_available ?? true,
            service_radius: rs.service_radius || 15,
            status: rs.status || 'PENDING',
            verification_notes: rs.verification_notes || undefined,
            reviewed_by: rs.reviewed_by || undefined,
            reviewed_at: rs.reviewed_at || undefined,
            rejection_reason: rs.rejection_reason || undefined,
            suspension_reason: rs.suspension_reason || undefined,
            suspension_type: rs.suspension_type || undefined,
            suspension_start: rs.suspension_start || undefined,
            suspension_end: rs.suspension_end || undefined,
            info_request_note: rs.info_request_note || undefined,
            is_deleted: rs.is_deleted ?? false,
            created_at: rs.created_at,
            updated_at: rs.updated_at,
          };
          (normalized as any).rating_avg = rs.rating_avg || 5.0;
          (normalized as any).review_count = rs.review_count || 0;
          return existing ? { ...existing, ...normalized } : normalized;
        });
        setItem(STORAGE_KEYS.SELLERS, authoritativeSellers);
      }

      // 7. Sync buyer profiles (Authoritative when Supabase users synced so deleted buyers prune cleanly)
      const { data: remoteBuyers, error: buyerErr } = await supabase.from('buyer_profiles').select('*');
      if (buyerErr) syncErrors.push(`buyer_profiles: ${buyerErr.message}`);
      else if (Array.isArray(remoteBuyers) && (remoteBuyers.length > 0 || syncedUsersAuthoritatively)) {
        const localBuyers = this.getBuyers();
        const authoritativeBuyers: BuyerProfile[] = remoteBuyers.map((rb: any) => {
          const existing = localBuyers.find((b) => b.user_id === rb.user_id);
          const normalized: BuyerProfile = {
            user_id: rb.user_id,
            location_id: rb.location_id || undefined,
            district: rb.district || undefined,
            taluk: rb.taluk || undefined,
            locality: rb.locality || undefined,
            pincode: rb.pincode || undefined,
            latitude: rb.latitude || undefined,
            longitude: rb.longitude || undefined,
            created_at: rb.created_at,
            updated_at: rb.updated_at,
          };
          return existing ? { ...existing, ...normalized } : normalized;
        });
        setItem(STORAGE_KEYS.BUYERS, authoritativeBuyers);
      }

      // 8. Sync listings (fetch all including is_deleted so deletions propagate across devices)
      const { data: remoteListings, error: listErr } = await supabase
        .from('listings')
        .select('*')
        .order('created_at', { ascending: false });
      if (listErr) syncErrors.push(`listings: ${listErr.message}`);
      else if (remoteListings && remoteListings.length > 0) {
        const localListings = this.getAllListingsRaw();
        const mergedListings = [...localListings];
        remoteListings.forEach((rl: any) => {
          const lId = rl.legacy_id || rl.id;
          const idx = mergedListings.findIndex(
            (l) => l.id === lId || l.id === rl.id || (rl.legacy_id && l.id === rl.legacy_id)
          );
          const normalized: Listing = {
            ...(idx >= 0 ? mergedListings[idx] : {}),
            ...rl,
            id: lId,
            seller_id: rl.seller_id,
            category_id: rl.category_id || 'cat_fish',
            selling_price: Number(rl.selling_price ?? 0),
            original_price: rl.original_price != null ? Number(rl.original_price) : undefined,
            stock_quantity: Number(rl.stock_quantity ?? 0),
            images: this.normalizeImages(rl.images),
            location_id: rl.location_id || 'loc_dk_01',
            pickup_available: rl.pickup_available ?? true,
            delivery_available: rl.delivery_available ?? true,
            is_deleted: rl.is_deleted ?? false,
            moderation_history: Array.isArray(rl.moderation_history) ? rl.moderation_history : [],
            supporting_documents: Array.isArray(rl.supporting_documents) ? rl.supporting_documents : undefined,
            created_at: rl.created_at || new Date().toISOString(),
            updated_at: rl.updated_at || new Date().toISOString(),
          };
          if (idx >= 0) {
            mergedListings[idx] = normalized;
          } else {
            mergedListings.unshift(normalized);
          }
        });
        const finalListings = authoritativeUserIds
          ? mergedListings.filter((l) => authoritativeUserIds!.has(l.seller_id))
          : mergedListings;
        setItem(STORAGE_KEYS.LISTINGS, finalListings);
      }

      // 9. Sync purchase requests
      const { data: remoteRequests, error: prErr } = await supabase
        .from('purchase_requests')
        .select('*')
        .order('created_at', { ascending: false });
      if (prErr) syncErrors.push(`purchase_requests: ${prErr.message}`);
      else if (remoteRequests && remoteRequests.length > 0) {
        const localReqs = this.getPurchaseRequests();
        const mergedReqs = [...localReqs];
        remoteRequests.forEach((rr: any) => {
          const rId = rr.legacy_id || rr.id;
          const idx = mergedReqs.findIndex((r) => r.id === rId || r.id === rr.id);
          const normalized = {
            ...rr,
            id: rId,
            quantity: Number(rr.quantity ?? 1),
            price_at_request: Number(rr.price_at_request ?? 0),
            original_price_at_request:
              rr.original_price_at_request != null ? Number(rr.original_price_at_request) : undefined,
            discount_at_request:
              rr.discount_at_request != null ? Number(rr.discount_at_request) : undefined,
            timeline: Array.isArray(rr.timeline) ? rr.timeline : [],
          };
          if (idx >= 0) {
            mergedReqs[idx] = { ...mergedReqs[idx], ...normalized };
          } else {
            mergedReqs.unshift(normalized);
          }
        });
        setItem(STORAGE_KEYS.PURCHASE_REQUESTS, mergedReqs);
      }

      // 10. Sync notifications
      const { data: remoteNotifs, error: notifErr } = await supabase
        .from('notifications')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(200);
      if (notifErr) syncErrors.push(`notifications: ${notifErr.message}`);
      else if (remoteNotifs && remoteNotifs.length > 0) {
        const localNotifs = getItem<NotificationItem[]>(STORAGE_KEYS.NOTIFICATIONS, []);
        const mergedNotifs = [...localNotifs];
        remoteNotifs.forEach((rn: any) => {
          const normalized: NotificationItem = {
            id: rn.id,
            recipient_user_id: rn.recipient_user_id || rn.user_id || 'ADMIN',
            type: rn.type || 'SYSTEM_ALERT',
            title: rn.title || 'Notification',
            message: rn.message || '',
            related_entity_type: rn.related_entity_type || undefined,
            related_entity_id: rn.related_entity_id || undefined,
            read: rn.read ?? false,
            action_url: rn.action_url || rn.link || undefined,
            created_at: rn.created_at || new Date().toISOString(),
          };
          const idx = mergedNotifs.findIndex((n) => n.id === normalized.id);
          if (idx >= 0) {
            mergedNotifs[idx] = { ...mergedNotifs[idx], ...normalized };
          } else {
            mergedNotifs.unshift(normalized);
          }
        });
        mergedNotifs.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
        setItem(STORAGE_KEYS.NOTIFICATIONS, mergedNotifs.slice(0, 500));
      }

      // 11. Sync reports
      const { data: remoteReports } = await (supabase.from('reports').select('*').order('created_at', { ascending: false }) as any);
      if (remoteReports && remoteReports.length > 0) {
        const localReports = this.getReports();
        const mergedReports = [...localReports];
        remoteReports.forEach((rr: any) => {
          const normalized: Report = {
            id: rr.id,
            target_type: rr.target_type || 'LISTING',
            target_id: rr.target_id || '',
            target_name: rr.target_name || rr.target_title || 'Marketplace Item',
            seller_id: rr.seller_id || undefined,
            seller_name: rr.seller_name || undefined,
            reporter_id: rr.reporter_id || undefined,
            reporter_name: rr.reporter_name || undefined,
            reporter_contact: rr.reporter_contact || rr.reporter_phone || undefined,
            reason: rr.reason || 'OTHER',
            description: rr.description || rr.details || '',
            evidence_images: Array.isArray(rr.evidence_images) ? rr.evidence_images : [],
            status: rr.status === 'PENDING' ? 'OPEN' : rr.status || 'OPEN',
            priority: rr.priority || 'LOW',
            action_taken: rr.action_taken || undefined,
            admin_internal_notes: rr.admin_internal_notes || rr.admin_notes || undefined,
            seller_facing_message: rr.seller_facing_message || undefined,
            resolved_by: rr.resolved_by || undefined,
            resolved_at: rr.resolved_at || undefined,
            created_at: rr.created_at || new Date().toISOString(),
            updated_at: rr.updated_at || rr.created_at || new Date().toISOString(),
          };
          const idx = mergedReports.findIndex((r) => r.id === normalized.id);
          if (idx >= 0) mergedReports[idx] = { ...mergedReports[idx], ...normalized };
          else mergedReports.unshift(normalized);
        });
        setItem(STORAGE_KEYS.REPORTS, mergedReports);
      }

      // 12. Sync demand requests
      const { data: remoteDemands } = await (supabase.from('demand_requests').select('*').order('created_at', { ascending: false }) as any);
      if (remoteDemands && remoteDemands.length > 0) {
        const localDemands = getItem<DemandRequest[]>(STORAGE_KEYS.DEMAND_REQUESTS, []);
        const mergedDemands = [...localDemands];
        remoteDemands.forEach((rd: any) => {
          const dId = rd.legacy_id || rd.id;
          const idx = mergedDemands.findIndex((d) => d.id === dId || d.id === rd.id);
          const normalized = { ...rd, id: dId };
          if (idx >= 0) mergedDemands[idx] = { ...mergedDemands[idx], ...normalized };
          else mergedDemands.unshift(normalized);
        });
        setItem(STORAGE_KEYS.DEMAND_REQUESTS, mergedDemands);
      }

      // 13. Sync availability requests
      const { data: remoteAvail } = await (supabase.from('availability_requests').select('*').order('created_at', { ascending: false }) as any);
      if (remoteAvail && remoteAvail.length > 0) {
        const localAvail = getItem<AvailabilityRequest[]>(STORAGE_KEYS.AVAILABILITY_REQUESTS, []);
        const mergedAvail = [...localAvail];
        remoteAvail.forEach((ra: any) => {
          const aId = ra.legacy_id || ra.id;
          const idx = mergedAvail.findIndex((a) => a.id === aId || a.id === ra.id);
          const normalized = { ...ra, id: aId };
          if (idx >= 0) mergedAvail[idx] = { ...mergedAvail[idx], ...normalized };
          else mergedAvail.unshift(normalized);
        });
        setItem(STORAGE_KEYS.AVAILABILITY_REQUESTS, mergedAvail);
      }

      // 14. Sync audit logs
      const { data: remoteAudits } = await (supabase.from('audit_logs').select('*').order('timestamp', { ascending: false }).limit(200) as any);
      if (remoteAudits && remoteAudits.length > 0) {
        const localAudits = this.getAuditLogs();
        const mergedAudits = [...localAudits];
        remoteAudits.forEach((ra: any) => {
          const normalized: AuditLog = {
            id: ra.id,
            admin_id: ra.admin_id || ra.actor_id || 'usr_admin_001',
            admin_name: ra.admin_name || ra.actor_name || 'Admin',
            action: ra.action,
            target_type: ra.target_type,
            target_id: ra.target_id,
            target_name: ra.target_name || undefined,
            old_status: ra.old_status || undefined,
            new_status: ra.new_status || undefined,
            reason: ra.reason || undefined,
            timestamp: ra.timestamp || ra.created_at || new Date().toISOString(),
            created_at: ra.created_at || ra.timestamp || new Date().toISOString(),
          };
          const idx = mergedAudits.findIndex((a) => a.id === normalized.id);
          if (idx >= 0) mergedAudits[idx] = { ...mergedAudits[idx], ...normalized };
          else mergedAudits.unshift(normalized);
        });
        setItem(STORAGE_KEYS.AUDIT_LOGS, mergedAudits.slice(0, 500));
      }

      this.lastSyncedAt = new Date().toISOString();
      this.lastSyncError = syncErrors.length > 0 ? syncErrors.join('; ') : null;
      this.emitChange();

      if (syncErrors.length > 0) {
        console.warn('Supabase partial sync warnings:', this.lastSyncError);
        return { success: false, error: this.lastSyncError || undefined };
      }
      return { success: true };
    } catch (err: any) {
      console.warn('Supabase sync error:', err);
      this.lastSyncError = err?.message || 'Sync failed';
      return { success: false, error: this.lastSyncError || 'Sync failed' };
    }
  }

  // ================= USERS =================
  public getUsers(): User[] {
    return getItem<User[]>(STORAGE_KEYS.USERS, []);
  }

  public getUserById(id: string): User | undefined {
    return this.getUsers().find((u) => u.id === id);
  }

  public getUserByPhone(phone: string): User | undefined {
    return this.getUsers().find((u) => u.phone === phone);
  }

  public getUserByEmail(email: string): User | undefined {
    return this.getUsers().find((u) => u.email?.toLowerCase() === email.toLowerCase());
  }

  private buildUserCloudPayload(user: User) {
    return {
      id: user.id,
      legacy_id: user.id,
      role: user.role,
      name: user.name,
      phone: user.phone,
      phone_verified: user.phone_verified ?? false,
      email: user.email || null,
      email_verified: user.email_verified ?? false,
      password: user.password || null,
      status: user.status || 'ACTIVE',
      last_login_at: user.last_login_at || null,
      created_at: user.created_at || new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };
  }

  public saveUser(user: User): void {
    const users = this.getUsers();
    const index = users.findIndex((u) => u.id === user.id);
    if (index >= 0) {
      users[index] = { ...user, updated_at: new Date().toISOString() };
    } else {
      users.push(user);
    }
    setItem(STORAGE_KEYS.USERS, users);
    this.emitChange();

    // Persist to Supabase if active
    if (isSupabaseConfigured()) {
      const supabase = getSupabaseClient();
      if (supabase) {
        supabase
          .from('users')
          .upsert(this.buildUserCloudPayload(user) as any)
          .then(({ error }) => {
            if (error) console.error('Supabase user upsert error:', error);
          });
      }
    }
  }

  public async saveUserAsync(user: User): Promise<{ success: boolean; error?: string }> {
    const updatedUser: User = { ...user, updated_at: new Date().toISOString() };

    if (isSupabaseConfigured()) {
      const supabase = getSupabaseClient();
      if (!supabase) return { success: false, error: 'Supabase client unavailable' };

      const { error } = await supabase.from('users').upsert(this.buildUserCloudPayload(updatedUser) as any);
      if (error) {
        console.error('Supabase user upsert error:', error);
        return { success: false, error: error.message };
      }
    }

    const users = this.getUsers();
    const index = users.findIndex((u) => u.id === updatedUser.id);
    if (index >= 0) {
      users[index] = updatedUser;
    } else {
      users.push(updatedUser);
    }
    setItem(STORAGE_KEYS.USERS, users);
    this.emitChange();
    return { success: true };
  }

  public suspendUser(userId: string, adminId: string, adminName: string, reason: string): boolean {
    const users = this.getUsers();
    const user = users.find((u) => u.id === userId);
    if (!user) return false;

    const oldStatus = user.status;
    user.status = 'SUSPENDED';
    user.updated_at = new Date().toISOString();
    this.saveUser(user);

    // If user is a seller, also suspend seller profile and listings
    if (user.role === 'SELLER') {
      this.suspendSeller(userId, adminId, adminName, reason);
    }

    this.addAuditLog({
      id: `aud_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
      admin_id: adminId,
      admin_name: adminName,
      action: 'USER_SUSPENDED',
      target_type: 'USER',
      target_id: userId,
      target_name: user.name,
      old_status: oldStatus,
      new_status: 'SUSPENDED',
      reason,
      timestamp: new Date().toISOString(),
    });

    return true;
  }

  public unsuspendUser(userId: string, adminId: string, adminName: string): boolean {
    const users = this.getUsers();
    const user = users.find((u) => u.id === userId);
    if (!user) return false;

    const oldStatus = user.status;
    user.status = 'ACTIVE';
    user.updated_at = new Date().toISOString();
    this.saveUser(user);

    // If user has a suspended seller profile, also lift seller suspension
    const seller =
      this.getSellerByUserId(userId) ||
      (user.phone ? this.getSellers().find((s) => s.phone === user.phone) : undefined);
    if (seller && seller.status === 'SUSPENDED') {
      this.unsuspendSeller(seller.user_id, adminId, adminName, 'User account reactivated by admin.');
    } else if (user.role === 'SELLER' && isSupabaseConfigured()) {
      const supabase = getSupabaseClient();
      if (supabase) {
        (supabase.from('seller_profiles') as any)
          .update({
            status: 'APPROVED',
            suspension_reason: null,
            suspension_type: null,
            suspension_start: null,
            suspension_end: null,
            updated_at: new Date().toISOString(),
          })
          .eq('user_id', userId)
          .eq('status', 'SUSPENDED')
          .then(({ error }: any) => {
            if (error) console.error('Supabase seller unsuspend fallback error:', error);
          });
      }
    }

    this.addAuditLog({
      id: `aud_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
      admin_id: adminId,
      admin_name: adminName,
      action: 'USER_UNSUSPENDED',
      target_type: 'USER',
      target_id: userId,
      target_name: user.name,
      old_status: oldStatus,
      new_status: 'ACTIVE',
      timestamp: new Date().toISOString(),
    });

    return true;
  }

  public banUser(userId: string, adminId: string, adminName: string, reason: string): boolean {
    const users = this.getUsers();
    const user = users.find((u) => u.id === userId);
    if (!user) return false;

    user.status = 'BANNED';
    user.updated_at = new Date().toISOString();
    this.saveUser(user);

    this.addAuditLog({
      id: `aud_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
      admin_id: adminId,
      admin_name: adminName,
      action: 'USER_BANNED',
      target_type: 'USER',
      target_id: userId,
      target_name: user.name,
      new_status: 'BANNED',
      reason,
      timestamp: new Date().toISOString(),
    });

    return true;
  }

  public async deleteUserAsync(
    userId: string,
    adminId: string,
    adminName: string,
    reason: string
  ): Promise<{ success: boolean; error?: string }> {
    const users = this.getUsers();
    const user = users.find((u) => u.id === userId);
    if (!user) return { success: false, error: 'User not found.' };
    if (user.role === 'ADMIN' || user.id === adminId) {
      return { success: false, error: 'Admin accounts cannot be deleted.' };
    }

    if (isSupabaseConfigured()) {
      const supabase = getSupabaseClient();
      if (!supabase) return { success: false, error: 'Supabase client unavailable.' };

      const cleanupErrors: string[] = [];

      // Delete linked records first
      const cleanupOps = [
        (supabase.from('seller_profiles') as any).delete().or(`user_id.eq.${userId},id.eq.${userId},legacy_id.eq.${userId}`),
        (supabase.from('buyer_profiles') as any).delete().eq('user_id', userId),
        (supabase.from('listings') as any).delete().eq('seller_id', userId),
        (supabase.from('wishlists') as any).delete().eq('user_id', userId),
        (supabase.from('carts') as any).delete().eq('user_id', userId),
        (supabase.from('notifications') as any).delete().or(`recipient_user_id.eq.${userId},user_id.eq.${userId}`),
        (supabase.from('promotions') as any).delete().eq('seller_id', userId),
      ];

      const cleanupResults = await Promise.all(cleanupOps);
      cleanupResults.forEach((res: any) => {
        if (res?.error) cleanupErrors.push(res.error.message);
      });

      // Delete user account row authoritatively
      const { error: userDelErr } = await (supabase.from('users') as any)
        .delete()
        .or(`id.eq.${userId},legacy_id.eq.${userId}`);

      if (userDelErr) {
        console.error('Supabase user delete error:', userDelErr);
        return { success: false, error: userDelErr.message };
      }

      if (cleanupErrors.length > 0) {
        console.warn('Partial linked record cleanup warnings during user deletion:', cleanupErrors);
      }
    }

    // Remove user and linked records from local cache
    setItem(
      STORAGE_KEYS.USERS,
      this.getUsers().filter((u) => u.id !== userId)
    );
    setItem(
      STORAGE_KEYS.SELLERS,
      this.getSellers().filter((s) => s.user_id !== userId)
    );
    setItem(
      STORAGE_KEYS.BUYERS,
      this.getBuyers().filter((b) => b.user_id !== userId)
    );
    setItem(
      STORAGE_KEYS.LISTINGS,
      this.getAllListingsRaw().filter((l) => l.seller_id !== userId)
    );
    setItem(
      STORAGE_KEYS.WISHLIST,
      getItem<WishlistItem[]>(STORAGE_KEYS.WISHLIST, []).filter((w) => w.user_id !== userId)
    );
    setItem(
      STORAGE_KEYS.CART,
      getItem<CartItem[]>(STORAGE_KEYS.CART, []).filter((c) => c.user_id !== userId)
    );
    setItem(
      STORAGE_KEYS.NOTIFICATIONS,
      getItem<NotificationItem[]>(STORAGE_KEYS.NOTIFICATIONS, []).filter(
        (n) => n.recipient_user_id !== userId
      )
    );
    setItem(
      STORAGE_KEYS.PROMOTIONS,
      getItem<PromotionRecord[]>(STORAGE_KEYS.PROMOTIONS, []).filter((p) => p.seller_id !== userId)
    );
    try {
      localStorage.removeItem(`ahh_pwd_${userId}`);
    } catch {
      // ignore storage access issues
    }

    this.addAuditLog({
      id: `aud_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
      admin_id: adminId,
      admin_name: adminName,
      action: 'USER_DELETED',
      target_type: 'USER',
      target_id: userId,
      target_name: `${user.name} (${user.phone})`,
      old_status: user.status,
      new_status: 'DELETED',
      reason,
      timestamp: new Date().toISOString(),
    });

    this.emitChange();
    return { success: true };
  }

  // ================= BUYERS =================
  public getBuyers(): BuyerProfile[] {
    return getItem<BuyerProfile[]>(STORAGE_KEYS.BUYERS, []);
  }

  public getBuyerByUserId(userId: string): BuyerProfile | undefined {
    return this.getBuyers().find((b) => b.user_id === userId);
  }

  private buildBuyerCloudPayload(buyer: BuyerProfile) {
    return {
      user_id: buyer.user_id,
      location_id: buyer.location_id || null,
      district: buyer.district || null,
      taluk: buyer.taluk || null,
      locality: buyer.locality || null,
      pincode: buyer.pincode || null,
      latitude: buyer.latitude || null,
      longitude: buyer.longitude || null,
      created_at: buyer.created_at || new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };
  }

  public saveBuyer(buyer: BuyerProfile): void {
    const buyers = this.getBuyers();
    const index = buyers.findIndex((b) => b.user_id === buyer.user_id);
    if (index >= 0) {
      buyers[index] = { ...buyer, updated_at: new Date().toISOString() };
    } else {
      buyers.push(buyer);
    }
    setItem(STORAGE_KEYS.BUYERS, buyers);
    this.emitChange();

    if (isSupabaseConfigured()) {
      const supabase = getSupabaseClient();
      if (supabase) {
        supabase
          .from('buyer_profiles')
          .upsert(this.buildBuyerCloudPayload(buyer) as any)
          .then(({ error }) => {
            if (error) console.error('Supabase buyer profile upsert error:', error);
          });
      }
    }
  }

  public async saveBuyerAsync(buyer: BuyerProfile): Promise<{ success: boolean; error?: string }> {
    const updatedBuyer: BuyerProfile = { ...buyer, updated_at: new Date().toISOString() };

    if (isSupabaseConfigured()) {
      const supabase = getSupabaseClient();
      if (!supabase) return { success: false, error: 'Supabase client unavailable' };

      const { error } = await supabase.from('buyer_profiles').upsert(this.buildBuyerCloudPayload(updatedBuyer) as any);
      if (error) {
        console.error('Supabase buyer profile upsert error:', error);
        return { success: false, error: error.message };
      }
    }

    const buyers = this.getBuyers();
    const index = buyers.findIndex((b) => b.user_id === updatedBuyer.user_id);
    if (index >= 0) {
      buyers[index] = updatedBuyer;
    } else {
      buyers.push(updatedBuyer);
    }
    setItem(STORAGE_KEYS.BUYERS, buyers);
    this.emitChange();
    return { success: true };
  }

  // ================= SELLERS =================
  public getSellers(): SellerProfile[] {
    return getItem<SellerProfile[]>(STORAGE_KEYS.SELLERS, []);
  }

  public getApprovedSellers(): SellerProfile[] {
    return this.getSellers().filter((s) => s.status === 'APPROVED' && !s.is_deleted);
  }

  public getSellerByUserId(userId: string): SellerProfile | undefined {
    return this.getSellers().find((s) => s.user_id === userId);
  }

  private buildSellerCloudPayload(seller: SellerProfile) {
    return {
      id: seller.user_id,
      legacy_id: seller.user_id,
      user_id: seller.user_id,
      business_name: seller.business_name,
      seller_type: seller.seller_type,
      description: seller.description || '',
      phone: seller.phone,
      email: seller.email || '',
      district: seller.district,
      taluk: seller.taluk,
      town: seller.town || '',
      locality: seller.locality,
      address: seller.address,
      location_id: seller.location_id || null,
      latitude: seller.latitude || null,
      longitude: seller.longitude || null,
      business_image: seller.business_image || null,
      gst_number: seller.gst_number || null,
      pan_number: seller.pan_number || null,
      website: seller.website || null,
      instagram: seller.instagram || null,
      facebook: seller.facebook || null,
      whatsapp: seller.whatsapp || null,
      years_of_experience: seller.years_of_experience || 0,
      delivery_radius: seller.delivery_radius || 15,
      pickup_available: seller.pickup_available ?? true,
      delivery_available: seller.delivery_available ?? true,
      service_radius: seller.service_radius || 15,
      status: seller.status || 'PENDING',
      verification_notes: seller.verification_notes || null,
      reviewed_by: seller.reviewed_by || null,
      reviewed_at: seller.reviewed_at || null,
      rejection_reason: seller.rejection_reason || null,
      suspension_reason: seller.suspension_reason || null,
      suspension_type: seller.suspension_type || null,
      suspension_start: seller.suspension_start || null,
      suspension_end: seller.suspension_end || null,
      info_request_note: seller.info_request_note || null,
      is_deleted: seller.is_deleted ?? false,
      rating_avg: (seller as any).rating_avg || 5.0,
      review_count: (seller as any).review_count || 0,
      created_at: seller.created_at || new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };
  }

  public saveSeller(seller: SellerProfile): void {
    const sellers = this.getSellers();
    const index = sellers.findIndex((s) => s.user_id === seller.user_id);
    if (index >= 0) {
      sellers[index] = { ...seller, updated_at: new Date().toISOString() };
    } else {
      sellers.unshift(seller);
    }
    setItem(STORAGE_KEYS.SELLERS, sellers);
    this.emitChange();

    if (isSupabaseConfigured()) {
      const supabase = getSupabaseClient();
      if (supabase) {
        supabase
          .from('seller_profiles')
          .upsert(this.buildSellerCloudPayload(seller) as any)
          .then(({ error }) => {
            if (error) console.error('Supabase seller profile upsert error:', error);
          });
      }
    }
  }

  public async saveSellerAsync(seller: SellerProfile): Promise<{ success: boolean; error?: string }> {
    const updatedSeller: SellerProfile = { ...seller, updated_at: new Date().toISOString() };

    if (isSupabaseConfigured()) {
      const supabase = getSupabaseClient();
      if (!supabase) return { success: false, error: 'Supabase client unavailable' };

      const { error } = await supabase
        .from('seller_profiles')
        .upsert(this.buildSellerCloudPayload(updatedSeller) as any);
      if (error) {
        console.error('Supabase seller profile upsert error:', error);
        return { success: false, error: error.message };
      }
    }

    const sellers = this.getSellers();
    const index = sellers.findIndex((s) => s.user_id === updatedSeller.user_id);
    if (index >= 0) {
      sellers[index] = updatedSeller;
    } else {
      sellers.unshift(updatedSeller);
    }
    setItem(STORAGE_KEYS.SELLERS, sellers);
    this.emitChange();
    return { success: true };
  }

  public findPotentialDuplicateSellers(seller: Partial<SellerProfile>): SellerProfile[] {
    const all = this.getSellers().filter((s) => s.user_id !== seller.user_id);
    return all.filter((s) => {
      const matchPhone = seller.phone && s.phone === seller.phone;
      const matchEmail = seller.email && s.email.toLowerCase() === seller.email.toLowerCase();
      const matchName =
        seller.business_name &&
        s.business_name.toLowerCase().trim() === seller.business_name.toLowerCase().trim();
      const matchAddress =
        seller.locality &&
        s.locality.toLowerCase().trim() === seller.locality.toLowerCase().trim() &&
        seller.taluk === s.taluk;
      return matchPhone || matchEmail || matchName || matchAddress;
    });
  }

  public approveSeller(
    userId: string,
    adminId: string,
    adminName: string,
    notes?: string
  ): boolean {
    const sellers = this.getSellers();
    const seller = sellers.find((s) => s.user_id === userId);
    if (!seller) return false;

    const oldStatus = seller.status;
    const now = new Date().toISOString();

    seller.status = 'APPROVED';
    seller.verification_notes = notes || 'Farm/shop verification passed.';
    seller.reviewed_by = adminId;
    seller.reviewed_at = now;
    seller.rejection_reason = undefined;
    seller.suspension_reason = undefined;
    seller.suspension_type = undefined;
    seller.suspension_start = undefined;
    seller.suspension_end = undefined;
    seller.updated_at = now;

    this.saveSeller(seller);

    // Update user status
    const user = this.getUserById(userId);
    if (user) {
      user.status = 'ACTIVE';
      this.saveUser(user);
    }

    // Add Audit Log
    this.addAuditLog({
      id: `aud_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
      admin_id: adminId,
      admin_name: adminName,
      action: 'SELLER_APPROVED',
      target_type: 'SELLER',
      target_id: userId,
      target_name: seller.business_name,
      old_status: oldStatus,
      new_status: 'APPROVED',
      reason: notes,
      timestamp: now,
    });

    // Send Notification
    this.createNotification({
      recipient_user_id: userId,
      type: 'SELLER_APPROVED',
      title: 'Seller Application Approved',
      message: `Congratulations! Your seller profile for "${seller.business_name}" is verified and active. You can now publish approved marketplace listings.`,
      related_entity_type: 'SELLER',
      related_entity_id: userId,
      action_url: '/seller/dashboard',
    });

    return true;
  }

  public rejectSeller(
    userId: string,
    adminId: string,
    adminName: string,
    reason: string
  ): boolean {
    const sellers = this.getSellers();
    const seller = sellers.find((s) => s.user_id === userId);
    if (!seller) return false;

    const oldStatus = seller.status;
    const now = new Date().toISOString();

    seller.status = 'REJECTED';
    seller.rejection_reason = reason;
    seller.reviewed_by = adminId;
    seller.reviewed_at = now;
    seller.updated_at = now;

    this.saveSeller(seller);

    this.addAuditLog({
      id: `aud_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
      admin_id: adminId,
      admin_name: adminName,
      action: 'SELLER_REJECTED',
      target_type: 'SELLER',
      target_id: userId,
      target_name: seller.business_name,
      old_status: oldStatus,
      new_status: 'REJECTED',
      reason,
      timestamp: now,
    });

    this.createNotification({
      recipient_user_id: userId,
      type: 'SELLER_REJECTED',
      title: 'Seller Application Update',
      message: `Your seller application for "${seller.business_name}" was not approved. Reason: ${reason}. You may update your details and resubmit.`,
      related_entity_type: 'SELLER',
      related_entity_id: userId,
      action_url: '/seller/profile',
    });

    return true;
  }

  public requestSellerInfo(
    userId: string,
    adminId: string,
    adminName: string,
    notes: string
  ): boolean {
    const sellers = this.getSellers();
    const seller = sellers.find((s) => s.user_id === userId);
    if (!seller) return false;

    const oldStatus = seller.status;
    const now = new Date().toISOString();

    seller.status = 'UNDER_REVIEW';
    seller.info_request_note = notes;
    seller.reviewed_by = adminId;
    seller.reviewed_at = now;
    seller.updated_at = now;

    this.saveSeller(seller);

    this.addAuditLog({
      id: `aud_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
      admin_id: adminId,
      admin_name: adminName,
      action: 'SELLER_INFO_REQUESTED',
      target_type: 'SELLER',
      target_id: userId,
      target_name: seller.business_name,
      old_status: oldStatus,
      new_status: 'UNDER_REVIEW',
      reason: notes,
      timestamp: now,
    });

    this.createNotification({
      recipient_user_id: userId,
      type: 'SELLER_INFO_REQUESTED',
      title: 'Additional Verification Info Required',
      message: `Admin has requested additional information for "${seller.business_name}": ${notes}`,
      related_entity_type: 'SELLER',
      related_entity_id: userId,
      action_url: '/seller/profile',
    });

    return true;
  }

  public suspendSeller(
    userId: string,
    adminId: string,
    adminName: string,
    reason: string,
    suspensionType: 'PERMANENT' | 'TEMPORARY' = 'PERMANENT',
    endDate?: string
  ): boolean {
    const sellers = this.getSellers();
    const seller = sellers.find((s) => s.user_id === userId);
    if (!seller) return false;

    const oldStatus = seller.status;
    const now = new Date().toISOString();

    seller.status = 'SUSPENDED';
    seller.suspension_reason = reason;
    seller.suspension_type = suspensionType;
    seller.suspension_start = now;
    seller.suspension_end = endDate;
    seller.reviewed_by = adminId;
    seller.reviewed_at = now;
    seller.updated_at = now;

    this.saveSeller(seller);

    // Hide all active listings from public marketplace
    const listings = this.getListings();
    listings.forEach((l) => {
      if (l.seller_id === userId && l.status === 'APPROVED') {
        l.previous_status = 'APPROVED';
        l.status = 'SUSPENDED';
        l.suspension_reason = `Seller suspended: ${reason}`;
        l.updated_at = now;
        this.saveListing(l);
      }
    });

    this.addAuditLog({
      id: `aud_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
      admin_id: adminId,
      admin_name: adminName,
      action: 'SELLER_SUSPENDED',
      target_type: 'SELLER',
      target_id: userId,
      target_name: seller.business_name,
      old_status: oldStatus,
      new_status: 'SUSPENDED',
      reason: `${reason} (${suspensionType}${endDate ? ` until ${endDate}` : ''})`,
      timestamp: now,
    });

    this.createNotification({
      recipient_user_id: userId,
      type: 'SELLER_SUSPENDED',
      title: 'Seller Account Suspended',
      message: `Your seller account has been suspended. Reason: ${reason}. All public listings are currently hidden.`,
      related_entity_type: 'SELLER',
      related_entity_id: userId,
      action_url: '/seller/dashboard',
    });

    return true;
  }

  public unsuspendSeller(
    userId: string,
    adminId: string,
    adminName: string,
    reason?: string
  ): boolean {
    const sellers = this.getSellers();
    const seller = sellers.find((s) => s.user_id === userId);
    if (!seller) return false;

    const oldStatus = seller.status;
    const now = new Date().toISOString();

    seller.status = 'APPROVED';
    seller.suspension_reason = undefined;
    seller.suspension_type = undefined;
    seller.suspension_start = undefined;
    seller.suspension_end = undefined;
    seller.updated_at = now;

    this.saveSeller(seller);

    // Also reactivate the associated user account if it was suspended
    const user = this.getUserById(userId);
    if (user && user.status === 'SUSPENDED') {
      user.status = 'ACTIVE';
      user.updated_at = now;
      this.saveUser(user);
    }

    // Restore previously approved listings
    const listings = this.getListings();
    listings.forEach((l) => {
      if (l.seller_id === userId && l.status === 'SUSPENDED' && l.previous_status === 'APPROVED') {
        l.status = 'APPROVED';
        l.suspension_reason = undefined;
        l.updated_at = now;
        this.saveListing(l);
      }
    });

    this.addAuditLog({
      id: `aud_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
      admin_id: adminId,
      admin_name: adminName,
      action: 'SELLER_UNSUSPENDED',
      target_type: 'SELLER',
      target_id: userId,
      target_name: seller.business_name,
      old_status: oldStatus,
      new_status: 'APPROVED',
      reason: reason || 'Suspension lifted by admin.',
      timestamp: now,
    });

    this.createNotification({
      recipient_user_id: userId,
      type: 'SELLER_APPROVED',
      title: 'Seller Account Re-activated',
      message: 'Your seller account suspension has been lifted. Your approved listings are now active.',
      related_entity_type: 'SELLER',
      related_entity_id: userId,
      action_url: '/seller/dashboard',
    });

    return true;
  }

  // ================= CATEGORIES =================
  public getCategories(): Category[] {
    const cats = getItem<Category[]>(STORAGE_KEYS.CATEGORIES, []);
    if (!cats || cats.length === 0) {
      setItem(STORAGE_KEYS.CATEGORIES, SEED_CATEGORIES);
      return SEED_CATEGORIES;
    }
    return cats;
  }

  public getCategoryBySlug(slug: string): Category | undefined {
    return this.getCategories().find((c) => c.slug === slug);
  }

  public saveCategory(category: Category): void {
    const categories = this.getCategories();
    const index = categories.findIndex((c) => c.id === category.id);
    if (index >= 0) {
      categories[index] = category;
    } else {
      categories.push(category);
    }
    setItem(STORAGE_KEYS.CATEGORIES, categories);
  }

  // ================= LOCATIONS =================
  public getLocations(): LocationItem[] {
    const locs = getItem<LocationItem[]>(STORAGE_KEYS.LOCATIONS, []);
    if (!locs || locs.length < SEED_LOCATIONS.length) {
      const merged = [...SEED_LOCATIONS];
      if (locs && locs.length > 0) {
        locs.forEach((l) => {
          const idx = merged.findIndex((m) => m.id === l.id);
          if (idx >= 0) merged[idx] = { ...merged[idx], ...l };
          else merged.push(l);
        });
      }
      setItem(STORAGE_KEYS.LOCATIONS, merged);
      return merged;
    }
    return locs;
  }

  public getActiveLocations(): LocationItem[] {
    return this.getLocations().filter((loc) => loc.active);
  }

  public getLocationById(id: string): LocationItem | undefined {
    return this.getLocations().find((l) => l.id === id);
  }

  public saveLocation(location: LocationItem): void {
    const locations = this.getLocations();
    const index = locations.findIndex((l) => l.id === location.id);
    if (index >= 0) {
      locations[index] = location;
    } else {
      locations.push(location);
    }
    setItem(STORAGE_KEYS.LOCATIONS, locations);
  }

  public toggleLocation(id: string): boolean {
    const locations = this.getLocations();
    const loc = locations.find((l) => l.id === id);
    if (!loc) return false;
    loc.active = !loc.active;
    setItem(STORAGE_KEYS.LOCATIONS, locations);
    return true;
  }

  // ================= SPECIES & VARIETIES =================
  public getSpecies(): Species[] {
    const list = getItem<Species[]>(STORAGE_KEYS.SPECIES, []);
    if (!list || list.length === 0) {
      setItem(STORAGE_KEYS.SPECIES, SEED_SPECIES);
      return SEED_SPECIES;
    }
    return list.map((sp) => {
      const seed = SEED_SPECIES.find((s) => s.id === sp.id || s.name.toLowerCase() === sp.name.toLowerCase());
      if (seed && (!sp.image_url || sp.image_url.includes('other ornamental fishes'))) {
        return { ...sp, image_url: seed.image_url };
      }
      return sp;
    });
  }

  public getSpeciesById(id: string): Species | undefined {
    return this.getSpecies().find((s) => s.id === id);
  }

  public saveSpecies(species: Species): void {
    const all = this.getSpecies();
    const index = all.findIndex((s) => s.id === species.id);
    if (index >= 0) {
      all[index] = species;
    } else {
      all.push(species);
    }
    setItem(STORAGE_KEYS.SPECIES, all);
  }

  public updateSpeciesRestriction(
    speciesId: string,
    level: SpeciesRestrictionLevel,
    notes?: string
  ): boolean {
    const all = this.getSpecies();
    const sp = all.find((s) => s.id === speciesId);
    if (!sp) return false;

    sp.restriction_level = level;
    sp.is_restricted = level !== 'NORMAL';
    if (notes !== undefined) sp.restriction_notes = notes;

    setItem(STORAGE_KEYS.SPECIES, all);
    return true;
  }

  public toggleSpeciesActive(id: string): boolean {
    const all = this.getSpecies();
    const sp = all.find((s) => s.id === id);
    if (!sp) return false;
    sp.active = !sp.active;
    setItem(STORAGE_KEYS.SPECIES, all);
    return true;
  }

  public toggleSpeciesRestricted(id: string): boolean {
    const all = this.getSpecies();
    const sp = all.find((s) => s.id === id);
    if (!sp) return false;
    sp.is_restricted = !sp.is_restricted;
    sp.restriction_level = sp.is_restricted ? 'RESTRICTED' : 'NORMAL';
    setItem(STORAGE_KEYS.SPECIES, all);
    return true;
  }

  public getVarieties(speciesId?: string): Variety[] {
    const varieties = getItem<Variety[]>(STORAGE_KEYS.VARIETIES, []);
    if (speciesId) {
      return varieties.filter((v) => v.species_id === speciesId);
    }
    return varieties;
  }

  public saveVariety(variety: Variety): void {
    const all = getItem<Variety[]>(STORAGE_KEYS.VARIETIES, []);
    const index = all.findIndex((v) => v.id === variety.id);
    if (index >= 0) {
      all[index] = variety;
    } else {
      all.push(variety);
    }
    setItem(STORAGE_KEYS.VARIETIES, all);
  }

  // ================= LISTINGS =================
  private getAllListingsRaw(): Listing[] {
    return getItem<Listing[]>(STORAGE_KEYS.LISTINGS, []);
  }

  public getListings(): Listing[] {
    return this.getAllListingsRaw().filter((l) => !l.is_deleted);
  }

  public getListingById(id: string): Listing | undefined {
    return this.getAllListingsRaw().find((l) => l.id === id && !l.is_deleted);
  }

  // Public Marketplace Visibility Rule:
  // seller.status == APPROVED && listing.status == APPROVED && stock_quantity > 0 && !listing.is_deleted && !listing.is_suspended
  public getApprovedPublicListings(): Listing[] {
    const approvedSellers = new Set(this.getApprovedSellers().map((s) => s.user_id));
    return this.getListings().filter(
      (l) =>
        l.status === 'APPROVED' &&
        approvedSellers.has(l.seller_id) &&
        l.stock_quantity > 0 &&
        !l.is_deleted
    );
  }

  public getListingsBySeller(sellerId: string): Listing[] {
    return this.getListings().filter((l) => l.seller_id === sellerId && !l.is_deleted);
  }

  private buildListingCloudPayload(listing: Listing) {
    return {
      id: listing.id,
      legacy_id: listing.id,
      seller_id: listing.seller_id,
      category_id: listing.category_id,
      species_id: listing.species_id || null,
      variety_id: listing.variety_id || null,
      title: listing.title,
      description: listing.description,
      original_price: listing.original_price ?? null,
      selling_price: listing.selling_price,
      stock_quantity: listing.stock_quantity ?? 1,
      unit_type: listing.unit_type || 'PAIR',
      images: listing.images || [],
      video_url: listing.video_url || null,
      is_boosted: listing.is_boosted ?? false,
      boost_start: listing.boost_start || null,
      boost_end: listing.boost_end || null,
      status: listing.status || 'PENDING_REVIEW',
      location_id: listing.location_id || null,
      district: listing.district || null,
      taluk: listing.taluk || null,
      town: listing.town || null,
      locality: listing.locality || null,
      latitude: listing.latitude ?? null,
      longitude: listing.longitude ?? null,
      pickup_available: listing.pickup_available ?? true,
      delivery_available: listing.delivery_available ?? true,
      strain: listing.strain || null,
      gender: listing.gender || null,
      age: listing.age || null,
      size: listing.size || null,
      grade: listing.grade || null,
      water_type: listing.water_type || null,
      temperature: listing.temperature || null,
      ph: listing.ph || null,
      hardness: listing.hardness || null,
      diet: listing.diet || null,
      brand: listing.brand || null,
      food_type: listing.food_type || null,
      weight: listing.weight || null,
      protein_pct: listing.protein_pct || null,
      ingredients: listing.ingredients || null,
      model: listing.model || null,
      condition: listing.condition || null,
      warranty: listing.warranty || null,
      difficulty: listing.difficulty || null,
      service_type: listing.service_type || null,
      service_radius: listing.service_radius ?? null,
      requires_documentation: listing.requires_documentation ?? false,
      supporting_documents: listing.supporting_documents || [],
      is_deleted: listing.is_deleted ?? false,
      deleted_at: listing.deleted_at || null,
      deleted_by: listing.deleted_by || null,
      views_count: listing.views_count || 0,
      inquiry_count: (listing as any).inquiry_count || 0,
      rejection_reason: listing.rejection_reason || null,
      admin_notes: listing.admin_notes || null,
      change_request_notes: listing.change_request_notes || null,
      reviewed_by: listing.reviewed_by || null,
      reviewed_at: listing.reviewed_at || null,
      suspension_reason: listing.suspension_reason || null,
      previous_status: listing.previous_status || null,
      moderation_history: listing.moderation_history || [],
      last_edited_at: listing.last_edited_at || null,
      created_at: listing.created_at || new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };
  }

  public saveListing(listing: Listing): void {
    const listings = this.getAllListingsRaw();
    const index = listings.findIndex((l) => l.id === listing.id);
    if (index >= 0) {
      listings[index] = { ...listing, updated_at: new Date().toISOString() };
    } else {
      listings.unshift(listing);
    }
    setItem(STORAGE_KEYS.LISTINGS, listings);
    this.emitChange();

    if (isSupabaseConfigured()) {
      const supabase = getSupabaseClient();
      if (supabase) {
        supabase
          .from('listings')
          .upsert(this.buildListingCloudPayload(listing) as any)
          .then(({ error }) => {
            if (error) console.error('Supabase listing upsert error:', error);
          });
      }
    }
  }

  public async saveListingAsync(listing: Listing): Promise<{ success: boolean; error?: string }> {
    const updatedListing: Listing = { ...listing, updated_at: new Date().toISOString() };

    if (isSupabaseConfigured()) {
      const supabase = getSupabaseClient();
      if (!supabase) return { success: false, error: 'Supabase client unavailable' };

      const { error } = await supabase
        .from('listings')
        .upsert(this.buildListingCloudPayload(updatedListing) as any);
      if (error) {
        console.error('Supabase listing upsert error:', error);
        return { success: false, error: error.message };
      }
    }

    const listings = this.getAllListingsRaw();
    const index = listings.findIndex((l) => l.id === updatedListing.id);
    if (index >= 0) {
      listings[index] = updatedListing;
    } else {
      listings.unshift(updatedListing);
    }
    setItem(STORAGE_KEYS.LISTINGS, listings);
    this.emitChange();
    return { success: true };
  }

  public async saveListingWithChangeCheckAsync(
    listingId: string,
    updates: Partial<Listing>
  ): Promise<{ success: boolean; listing?: Listing; statusChanged?: boolean; message: string; error?: string }> {
    const listings = this.getAllListingsRaw();
    const index = listings.findIndex((l) => l.id === listingId);
    if (index === -1) {
      return { success: false, message: 'Listing not found', error: 'Listing not found' };
    }

    const current = listings[index];
    const now = new Date().toISOString();

    const majorFieldsChanged =
      (updates.title && updates.title !== current.title) ||
      (updates.selling_price !== undefined && updates.selling_price !== current.selling_price) ||
      (updates.species_id && updates.species_id !== current.species_id) ||
      (updates.category_id && updates.category_id !== current.category_id) ||
      (updates.description && updates.description !== current.description) ||
      (updates.images && JSON.stringify(updates.images) !== JSON.stringify(current.images));

    let statusChanged = false;
    let message = 'Listing updated successfully.';

    const updatedListing: Listing = {
      ...current,
      ...updates,
      updated_at: now,
      last_edited_at: now,
    };

    if (current.status === 'APPROVED' && majorFieldsChanged) {
      updatedListing.previous_status = 'APPROVED';
      updatedListing.status = 'PENDING_REVIEW';
      statusChanged = true;
      message =
        'Major details were modified. The listing has been submitted for quick admin moderation review.';

      const history = updatedListing.moderation_history || [];
      history.unshift({
        date: now,
        action: 'EDITED_FOR_REVIEW',
        note: 'Major listing attributes edited by seller. Awaiting moderation.',
      });
      updatedListing.moderation_history = history;
    }

    const cloudRes = await this.saveListingAsync(updatedListing);
    if (!cloudRes.success) {
      return {
        success: false,
        message: 'Failed to sync listing update to cloud database.',
        error: cloudRes.error,
      };
    }

    if (statusChanged || updatedListing.status === 'PENDING_REVIEW') {
      this.createNotification({
        recipient_user_id: 'ADMIN',
        type: 'SYSTEM_ALERT',
        title: 'Listing Submitted for Review',
        message: `Seller updated listing "${updatedListing.title}". Admin review required.`,
        related_entity_type: 'LISTING',
        related_entity_id: listingId,
        action_url: `/admin/listings/review/${listingId}`,
      });
    }

    return { success: true, listing: updatedListing, statusChanged, message };
  }

  // Major vs Minor Edit Protection
  public saveListingWithChangeCheck(
    listingId: string,
    updates: Partial<Listing>
  ): { listing: Listing; statusChanged: boolean; message: string } {
    const listings = this.getListings();
    const index = listings.findIndex((l) => l.id === listingId);
    if (index === -1) {
      throw new Error('Listing not found');
    }

    const current = listings[index];
    const now = new Date().toISOString();

    // Check if major fields changed
    const majorFieldsChanged =
      (updates.title && updates.title !== current.title) ||
      (updates.selling_price !== undefined && updates.selling_price !== current.selling_price) ||
      (updates.species_id && updates.species_id !== current.species_id) ||
      (updates.category_id && updates.category_id !== current.category_id) ||
      (updates.description && updates.description !== current.description) ||
      (updates.images && JSON.stringify(updates.images) !== JSON.stringify(current.images));

    let statusChanged = false;
    let message = 'Listing updated successfully.';

    const updatedListing: Listing = {
      ...current,
      ...updates,
      updated_at: now,
      last_edited_at: now,
    };

    if (current.status === 'APPROVED' && majorFieldsChanged) {
      updatedListing.previous_status = 'APPROVED';
      updatedListing.status = 'PENDING_REVIEW';
      statusChanged = true;
      message =
        'Major details were modified. The listing has been submitted for quick admin moderation review.';

      // Add to moderation history
      const history = updatedListing.moderation_history || [];
      history.unshift({
        date: now,
        action: 'EDITED_FOR_REVIEW',
        note: 'Major listing attributes edited by seller. Awaiting moderation.',
      });
      updatedListing.moderation_history = history;

      // Notify admin
      this.createNotification({
        recipient_user_id: 'ADMIN',
        type: 'SYSTEM_ALERT',
        title: 'Listing Re-Submitted for Review',
        message: `Seller modified details for listing "${current.title}". Review required.`,
        related_entity_type: 'LISTING',
        related_entity_id: listingId,
        action_url: `/admin/listings/review/${listingId}`,
      });
    }

    this.saveListing(updatedListing);

    return { listing: updatedListing, statusChanged, message };
  }

  public deleteListing(id: string): boolean {
    const listings = this.getListings();
    const item = listings.find((l) => l.id === id);
    if (!item) return false;

    item.is_deleted = true;
    item.deleted_at = new Date().toISOString();
    this.saveListing(item);
    return true;
  }

  public approveListing(
    id: string,
    adminId: string,
    adminName: string,
    notes?: string
  ): boolean {
    const listings = this.getListings();
    const current = listings.find((l) => l.id === id);
    if (!current) return false;

    const oldStatus = current.status;
    const now = new Date().toISOString();

    current.status = 'APPROVED';
    current.admin_notes = notes;
    current.rejection_reason = undefined;
    current.change_request_notes = undefined;
    current.reviewed_by = adminId;
    current.reviewed_at = now;
    current.updated_at = now;

    const history = current.moderation_history || [];
    history.unshift({
      date: now,
      action: 'APPROVED',
      note: notes || 'Listing approved for public marketplace.',
      admin_id: adminId,
      admin_name: adminName,
    });
    current.moderation_history = history;

    this.saveListing(current);

    this.addAuditLog({
      id: `aud_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
      admin_id: adminId,
      admin_name: adminName,
      action: 'LISTING_APPROVED',
      target_type: 'LISTING',
      target_id: id,
      target_name: current.title,
      old_status: oldStatus,
      new_status: 'APPROVED',
      reason: notes,
      timestamp: now,
    });

    this.createNotification({
      recipient_user_id: current.seller_id,
      type: 'LISTING_APPROVED',
      title: 'Listing Approved',
      message: `Your listing "${current.title}" has been approved and is now live on the marketplace.`,
      related_entity_type: 'LISTING',
      related_entity_id: id,
      action_url: `/product/${id}`,
    });

    return true;
  }

  public rejectListing(
    id: string,
    adminId: string,
    adminName: string,
    reason: string
  ): boolean {
    const listings = this.getListings();
    const current = listings.find((l) => l.id === id);
    if (!current) return false;

    const oldStatus = current.status;
    const now = new Date().toISOString();

    current.status = 'REJECTED';
    current.rejection_reason = reason;
    current.admin_notes = reason;
    current.reviewed_by = adminId;
    current.reviewed_at = now;
    current.updated_at = now;

    const history = current.moderation_history || [];
    history.unshift({
      date: now,
      action: 'REJECTED',
      note: reason,
      admin_id: adminId,
      admin_name: adminName,
    });
    current.moderation_history = history;

    this.saveListing(current);

    this.addAuditLog({
      id: `aud_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
      admin_id: adminId,
      admin_name: adminName,
      action: 'LISTING_REJECTED',
      target_type: 'LISTING',
      target_id: id,
      target_name: current.title,
      old_status: oldStatus,
      new_status: 'REJECTED',
      reason,
      timestamp: now,
    });

    this.createNotification({
      recipient_user_id: current.seller_id,
      type: 'LISTING_REJECTED',
      title: 'Listing Not Approved',
      message: `Your listing "${current.title}" was not approved. Reason: ${reason}`,
      related_entity_type: 'LISTING',
      related_entity_id: id,
      action_url: '/seller/listings',
    });

    return true;
  }

  public requestListingChanges(
    id: string,
    adminId: string,
    adminName: string,
    notes: string
  ): boolean {
    const listings = this.getListings();
    const current = listings.find((l) => l.id === id);
    if (!current) return false;

    const oldStatus = current.status;
    const now = new Date().toISOString();

    current.status = 'REQUEST_CHANGES';
    current.change_request_notes = notes;
    current.admin_notes = notes;
    current.reviewed_by = adminId;
    current.reviewed_at = now;
    current.updated_at = now;

    const history = current.moderation_history || [];
    history.unshift({
      date: now,
      action: 'REQUEST_CHANGES',
      note: notes,
      admin_id: adminId,
      admin_name: adminName,
    });
    current.moderation_history = history;

    this.saveListing(current);

    this.addAuditLog({
      id: `aud_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
      admin_id: adminId,
      admin_name: adminName,
      action: 'LISTING_CHANGES_REQUESTED',
      target_type: 'LISTING',
      target_id: id,
      target_name: current.title,
      old_status: oldStatus,
      new_status: 'REQUEST_CHANGES',
      reason: notes,
      timestamp: now,
    });

    this.createNotification({
      recipient_user_id: current.seller_id,
      type: 'LISTING_CHANGES_REQUESTED',
      title: 'Listing Changes Requested',
      message: `Action needed on "${current.title}": ${notes}`,
      related_entity_type: 'LISTING',
      related_entity_id: id,
      action_url: `/seller/listings/new?edit=${id}`,
    });

    return true;
  }

  public suspendListing(
    id: string,
    adminId: string,
    adminName: string,
    reason: string
  ): boolean {
    const listings = this.getListings();
    const current = listings.find((l) => l.id === id);
    if (!current) return false;

    const oldStatus = current.status;
    const now = new Date().toISOString();

    current.previous_status = current.status;
    current.status = 'SUSPENDED';
    current.suspension_reason = reason;
    current.admin_notes = reason;
    current.reviewed_by = adminId;
    current.reviewed_at = now;
    current.updated_at = now;

    const history = current.moderation_history || [];
    history.unshift({
      date: now,
      action: 'SUSPENDED',
      note: reason,
      admin_id: adminId,
      admin_name: adminName,
    });
    current.moderation_history = history;

    this.saveListing(current);

    this.addAuditLog({
      id: `aud_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
      admin_id: adminId,
      admin_name: adminName,
      action: 'LISTING_SUSPENDED',
      target_type: 'LISTING',
      target_id: id,
      target_name: current.title,
      old_status: oldStatus,
      new_status: 'SUSPENDED',
      reason,
      timestamp: now,
    });

    this.createNotification({
      recipient_user_id: current.seller_id,
      type: 'LISTING_SUSPENDED',
      title: 'Listing Suspended',
      message: `Your listing "${current.title}" has been suspended from the marketplace. Reason: ${reason}`,
      related_entity_type: 'LISTING',
      related_entity_id: id,
      action_url: '/seller/listings',
    });

    return true;
  }

  public resubmitListing(id: string, updates: Partial<Listing>): boolean {
    const listings = this.getListings();
    const current = listings.find((l) => l.id === id);
    if (!current) return false;

    const now = new Date().toISOString();
    Object.assign(current, updates, {
      status: 'PENDING_REVIEW',
      change_request_notes: undefined,
      rejection_reason: undefined,
      updated_at: now,
    });

    const history = current.moderation_history || [];
    history.unshift({
      date: now,
      action: 'RESUBMITTED',
      note: 'Seller corrected details and resubmitted for admin review.',
    });
    current.moderation_history = history;

    this.saveListing(current);

    this.createNotification({
      recipient_user_id: 'ADMIN',
      type: 'SYSTEM_ALERT',
      title: 'Listing Resubmitted',
      message: `Listing "${current.title}" has been resubmitted after changes.`,
      related_entity_type: 'LISTING',
      related_entity_id: id,
      action_url: `/admin/listings/review/${id}`,
    });

    return true;
  }

  public updateListingStock(id: string, stock: number): Listing | null {
    const listings = this.getAllListingsRaw();
    const index = listings.findIndex((l) => l.id === id);
    if (index === -1) return null;

    const current = listings[index];
    current.stock_quantity = Math.max(0, stock);
    if (current.stock_quantity === 0 && current.status === 'APPROVED') {
      current.status = 'OUT_OF_STOCK';
    } else if (current.stock_quantity > 0 && current.status === 'OUT_OF_STOCK') {
      current.status = 'APPROVED';
    }
    current.updated_at = new Date().toISOString();

    this.saveListing(current);
    return current;
  }

  public toggleListingBoost(id: string): boolean {
    const listings = this.getAllListingsRaw();
    const item = listings.find((l) => l.id === id);
    if (!item) return false;

    item.is_boosted = !item.is_boosted;
    if (item.is_boosted) {
      item.boost_start = new Date().toISOString();
      const end = new Date();
      end.setDate(end.getDate() + 30);
      item.boost_end = end.toISOString();
    } else {
      item.boost_start = undefined;
      item.boost_end = undefined;
    }
    item.updated_at = new Date().toISOString();

    this.saveListing(item);
    return true;
  }

  public incrementListingViews(id: string): void {
    const listings = this.getListings();
    const item = listings.find((l) => l.id === id);
    if (!item) return;
    item.views_count = (item.views_count || 0) + 1;
    setItem(STORAGE_KEYS.LISTINGS, listings);
  }

  // ================= REPORTS =================
  public getReports(): Report[] {
    return getItem<Report[]>(STORAGE_KEYS.REPORTS, []).sort(
      (a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
    );
  }

  public getReportById(id: string): Report | undefined {
    return this.getReports().find((r) => r.id === id);
  }

  public getReportsByTargetId(targetId: string): Report[] {
    return this.getReports().filter((r) => r.target_id === targetId);
  }

  private upsertReportCloud(report: Report): void {
    if (!isSupabaseConfigured()) return;
    const supabase = getSupabaseClient();
    if (!supabase) return;
    (supabase.from('reports') as any)
      .upsert({
        id: report.id,
        target_type: report.target_type,
        target_id: report.target_id,
        target_name: report.target_name,
        target_title: report.target_name,
        seller_id: report.seller_id || null,
        seller_name: report.seller_name || null,
        reporter_id: report.reporter_id || null,
        reporter_name: report.reporter_name || null,
        reporter_contact: report.reporter_contact || null,
        reporter_phone: report.reporter_contact || null,
        reason: report.reason,
        description: report.description || '',
        details: report.description || '',
        evidence_images: report.evidence_images || [],
        status: report.status,
        priority: report.priority,
        action_taken: report.action_taken || null,
        admin_internal_notes: report.admin_internal_notes || null,
        admin_notes: report.admin_internal_notes || null,
        seller_facing_message: report.seller_facing_message || null,
        resolved_by: report.resolved_by || null,
        resolved_at: report.resolved_at || null,
        created_at: report.created_at,
        updated_at: report.updated_at,
      })
      .then(({ error }: any) => {
        if (error) console.warn('Supabase report upsert error:', error);
      });
  }

  public createReport(reportData: Partial<Report>): Report {
    const reports = this.getReports();
    const now = new Date().toISOString();

    // Check duplicate report within last 5 minutes from same reporter
    if (reportData.reporter_id && reportData.target_id) {
      const recent = reports.find(
        (r) =>
          r.reporter_id === reportData.reporter_id &&
          r.target_id === reportData.target_id &&
          new Date(now).getTime() - new Date(r.created_at).getTime() < 300000
      );
      if (recent) return recent;
    }

    const newReport: Report = {
      id: `rep_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
      target_type: reportData.target_type || 'LISTING',
      target_id: reportData.target_id || '',
      target_name: reportData.target_name || 'Marketplace Item',
      seller_id: reportData.seller_id,
      seller_name: reportData.seller_name,
      reporter_id: reportData.reporter_id,
      reporter_name: reportData.reporter_name,
      reporter_contact: reportData.reporter_contact,
      reason: reportData.reason || 'OTHER',
      description: reportData.description || '',
      evidence_images: reportData.evidence_images || [],
      status: 'OPEN',
      priority:
        reportData.reason === 'PROHIBITED_ITEM' || reportData.reason === 'SUSPICIOUS_SELLER'
          ? 'HIGH'
          : 'LOW',
      created_at: now,
      updated_at: now,
    };

    reports.unshift(newReport);
    setItem(STORAGE_KEYS.REPORTS, reports);
    this.upsertReportCloud(newReport);
    this.emitChange();

    // Notify Admin
    this.createNotification({
      recipient_user_id: 'ADMIN',
      type: 'REPORT_RECEIVED',
      title: 'New Marketplace Report',
      message: `Buyer reported ${newReport.target_name} (${newReport.reason})`,
      related_entity_type: 'REPORT',
      related_entity_id: newReport.id,
      action_url: `/admin/reports?id=${newReport.id}`,
    });

    return newReport;
  }

  public updateReport(id: string, updates: Partial<Report>): Report | undefined {
    const reports = this.getReports();
    const index = reports.findIndex((r) => r.id === id);
    if (index === -1) return undefined;

    const current = reports[index];
    const updated = {
      ...current,
      ...updates,
      updated_at: new Date().toISOString(),
    };

    reports[index] = updated;
    setItem(STORAGE_KEYS.REPORTS, reports);
    this.upsertReportCloud(updated);
    this.emitChange();
    return updated;
  }

  public resolveReport(
    id: string,
    adminId: string,
    adminName: string,
    actionTaken: string,
    internalNotes?: string,
    sellerMessage?: string
  ): boolean {
    const reports = this.getReports();
    const report = reports.find((r) => r.id === id);
    if (!report) return false;

    const now = new Date().toISOString();
    report.status = 'RESOLVED';
    report.action_taken = actionTaken;
    report.admin_internal_notes = internalNotes;
    report.seller_facing_message = sellerMessage;
    report.resolved_by = adminId;
    report.resolved_at = now;
    report.updated_at = now;

    setItem(STORAGE_KEYS.REPORTS, reports);
    this.upsertReportCloud(report);
    this.emitChange();

    this.addAuditLog({
      id: `aud_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
      admin_id: adminId,
      admin_name: adminName,
      action: 'REPORT_RESOLVED',
      target_type: 'REPORT',
      target_id: id,
      target_name: report.target_name,
      reason: actionTaken,
      timestamp: now,
    });

    if (report.reporter_id) {
      this.createNotification({
        recipient_user_id: report.reporter_id,
        type: 'REPORT_RESOLVED',
        title: 'Report Investigated',
        message: `Thank you for your report regarding "${report.target_name}". Our team has reviewed and resolved the matter.`,
        related_entity_type: 'REPORT',
        related_entity_id: id,
      });
    }

    return true;
  }

  public dismissReport(
    id: string,
    adminId: string,
    adminName: string,
    reason?: string
  ): boolean {
    const reports = this.getReports();
    const report = reports.find((r) => r.id === id);
    if (!report) return false;

    const now = new Date().toISOString();
    report.status = 'DISMISSED';
    report.admin_internal_notes = reason;
    report.resolved_by = adminId;
    report.resolved_at = now;
    report.updated_at = now;

    setItem(STORAGE_KEYS.REPORTS, reports);
    this.upsertReportCloud(report);
    this.emitChange();

    this.addAuditLog({
      id: `aud_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
      admin_id: adminId,
      admin_name: adminName,
      action: 'REPORT_DISMISSED',
      target_type: 'REPORT',
      target_id: id,
      target_name: report.target_name,
      reason: reason || 'Dismissed after review.',
      timestamp: now,
    });

    return true;
  }

  // ================= NOTIFICATIONS =================
  public getNotifications(userId?: string): NotificationItem[] {
    const all = getItem<NotificationItem[]>(STORAGE_KEYS.NOTIFICATIONS, []);
    if (!userId) return all;
    return all.filter(
      (n) =>
        n.recipient_user_id === userId ||
        n.recipient_user_id === 'ALL' ||
        (userId === 'ADMIN' && n.recipient_user_id === 'usr_admin_001') ||
        (userId === 'usr_admin_001' && n.recipient_user_id === 'ADMIN')
    );
  }

  public createNotification(notifData: Partial<NotificationItem>): NotificationItem {
    const notifs = getItem<NotificationItem[]>(STORAGE_KEYS.NOTIFICATIONS, []);
    const newNotif: NotificationItem = {
      id: `notif_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
      recipient_user_id: notifData.recipient_user_id || 'ADMIN',
      type: notifData.type || 'SYSTEM_ALERT',
      title: notifData.title || 'Marketplace Alert',
      message: notifData.message || '',
      related_entity_type: notifData.related_entity_type,
      related_entity_id: notifData.related_entity_id,
      read: false,
      action_url: notifData.action_url,
      created_at: new Date().toISOString(),
    };

    notifs.unshift(newNotif);
    if (notifs.length > 500) notifs.splice(500);
    setItem(STORAGE_KEYS.NOTIFICATIONS, notifs);
    this.emitChange();

    if (isSupabaseConfigured()) {
      const supabase = getSupabaseClient();
      if (supabase) {
        (supabase.from('notifications') as any)
          .upsert({
            id: newNotif.id,
            recipient_user_id: newNotif.recipient_user_id,
            user_id: newNotif.recipient_user_id,
            type: newNotif.type,
            title: newNotif.title,
            message: newNotif.message,
            action_url: newNotif.action_url || null,
            link: newNotif.action_url || null,
            read: false,
            related_entity_type: newNotif.related_entity_type || null,
            related_entity_id: newNotif.related_entity_id || null,
            created_at: newNotif.created_at,
          })
          .then(({ error }: any) => {
            if (error) console.warn('Supabase notification upsert error:', error);
          });
      }
    }

    return newNotif;
  }

  public markNotificationAsRead(id: string): boolean {
    const notifs = getItem<NotificationItem[]>(STORAGE_KEYS.NOTIFICATIONS, []);
    const item = notifs.find((n) => n.id === id);
    if (!item) return false;
    item.read = true;
    setItem(STORAGE_KEYS.NOTIFICATIONS, notifs);
    this.emitChange();

    if (isSupabaseConfigured()) {
      const supabase = getSupabaseClient();
      if (supabase) {
        (supabase.from('notifications') as any)
          .update({ read: true })
          .eq('id', id)
          .then(({ error }: any) => {
            if (error) console.warn('Supabase markNotificationAsRead error:', error);
          });
      }
    }

    return true;
  }

  public markAllNotificationsAsRead(userId: string): void {
    const notifs = getItem<NotificationItem[]>(STORAGE_KEYS.NOTIFICATIONS, []);
    const idsToMark: string[] = [];
    notifs.forEach((n) => {
      if (
        n.recipient_user_id === userId ||
        ((userId === 'usr_admin_001' || userId === 'ADMIN') &&
          (n.recipient_user_id === 'ADMIN' || n.recipient_user_id === 'usr_admin_001'))
      ) {
        if (!n.read) idsToMark.push(n.id);
        n.read = true;
      }
    });
    setItem(STORAGE_KEYS.NOTIFICATIONS, notifs);
    this.emitChange();

    if (isSupabaseConfigured() && idsToMark.length > 0) {
      const supabase = getSupabaseClient();
      if (supabase) {
        (supabase.from('notifications') as any)
          .update({ read: true })
          .in('id', idsToMark)
          .then(({ error }: any) => {
            if (error) console.warn('Supabase markAllNotificationsAsRead error:', error);
          });
      }
    }
  }

  // ================= WISHLIST (AUTHORITATIVE SUPABASE PERSISTENCE) =================
  public getWishlist(userId?: string): WishlistItem[] {
    const items = getItem<WishlistItem[]>(STORAGE_KEYS.WISHLIST, []);
    if (userId) {
      return items.filter((w) => w.user_id === userId || !w.user_id);
    }
    return items;
  }

  public async syncWishlistWithSupabase(userId: string): Promise<WishlistItem[]> {
    if (!userId || !isSupabaseConfigured()) {
      return this.getWishlist(userId);
    }

    const supabase = getSupabaseClient();
    if (!supabase) return this.getWishlist(userId);

    try {
      const { data, error } = await (supabase as any)
        .from('wishlists')
        .select('*')
        .eq('user_id', userId);

      if (error) {
        console.warn('Supabase wishlist fetch notice:', error);
        return this.getWishlist(userId);
      }

      if (data) {
        const localWishlist = getItem<WishlistItem[]>(STORAGE_KEYS.WISHLIST, []);
        const otherUsersWishlist = localWishlist.filter((w) => w.user_id && w.user_id !== userId);
        const remoteItems: WishlistItem[] = data.map((d: any) => ({
          id: d.id || `wsh_${d.listing_id}`,
          listing_id: d.listing_id,
          user_id: d.user_id,
          created_at: d.created_at || new Date().toISOString(),
        }));

        const merged = [...otherUsersWishlist, ...remoteItems];
        setItem(STORAGE_KEYS.WISHLIST, merged);
        return remoteItems;
      }
    } catch (err) {
      console.warn('Supabase wishlist sync exception:', err);
    }

    return this.getWishlist(userId);
  }

  public async migrateAnonymousWishlist(userId: string): Promise<void> {
    if (!userId) return;
    const localWishlist = getItem<WishlistItem[]>(STORAGE_KEYS.WISHLIST, []);
    const anonItems = localWishlist.filter((w) => !w.user_id);
    if (anonItems.length === 0) return;

    // Merge anonymous items into authenticated user
    const current = this.getWishlist(userId);
    for (const anon of anonItems) {
      if (!current.some((c) => c.listing_id === anon.listing_id)) {
        this.addToWishlist(anon.listing_id, userId);
      }
    }

    // Remove unauthenticated items from local cache
    const cleaned = localWishlist.filter((w) => Boolean(w.user_id));
    setItem(STORAGE_KEYS.WISHLIST, cleaned);
  }

  public addToWishlist(listingId: string, userId?: string): WishlistItem {
    const wishlist = getItem<WishlistItem[]>(STORAGE_KEYS.WISHLIST, []);
    const existing = wishlist.find(
      (w) => w.listing_id === listingId && (userId ? w.user_id === userId : !w.user_id)
    );
    if (existing) return existing;

    const newItem: WishlistItem = {
      id: `wsh_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
      listing_id: listingId,
      user_id: userId,
      created_at: new Date().toISOString(),
    };
    wishlist.unshift(newItem);
    setItem(STORAGE_KEYS.WISHLIST, wishlist);

    // Push to Supabase authoritative store
    if (isSupabaseConfigured() && userId) {
      const supabase = getSupabaseClient();
      if (supabase) {
        (supabase as any)
          .from('wishlists')
          .upsert(
            {
              id: newItem.id,
              user_id: userId,
              listing_id: listingId,
              created_at: newItem.created_at,
            },
            { onConflict: 'user_id,listing_id' }
          )
          .then(({ error }: any) => {
            if (error) console.warn('Supabase wishlist upsert notice:', error);
          });
      }
    }

    return newItem;
  }

  public removeFromWishlist(listingId: string, userId?: string): void {
    const wishlist = getItem<WishlistItem[]>(STORAGE_KEYS.WISHLIST, []);
    const filtered = wishlist.filter(
      (w) => !(w.listing_id === listingId && (userId ? w.user_id === userId : !w.user_id))
    );
    setItem(STORAGE_KEYS.WISHLIST, filtered);

    // Remove from Supabase authoritative store
    if (isSupabaseConfigured() && userId) {
      const supabase = getSupabaseClient();
      if (supabase) {
        (supabase as any)
          .from('wishlists')
          .delete()
          .eq('user_id', userId)
          .eq('listing_id', listingId)
          .then(({ error }: any) => {
            if (error) console.warn('Supabase wishlist delete notice:', error);
          });
      }
    }
  }

  public isInWishlist(listingId: string, userId?: string): boolean {
    const wishlist = this.getWishlist(userId);
    return wishlist.some((w) => w.listing_id === listingId);
  }

  // ================= CART (AUTHORITATIVE SUPABASE PERSISTENCE) =================
  public getCart(userId?: string): CartItem[] {
    const cart = getItem<CartItem[]>(STORAGE_KEYS.CART, []);
    if (userId) {
      return cart.filter((c) => c.user_id === userId || !c.user_id);
    }
    return cart;
  }

  public async syncCartWithSupabase(userId: string): Promise<CartItem[]> {
    if (!userId || !isSupabaseConfigured()) {
      return this.getCart(userId);
    }

    const supabase = getSupabaseClient();
    if (!supabase) return this.getCart(userId);

    try {
      const { data, error } = await (supabase as any)
        .from('carts')
        .select('*')
        .eq('user_id', userId);

      if (error) {
        console.warn('Supabase cart fetch notice:', error);
        return this.getCart(userId);
      }

      if (data) {
        const localCart = getItem<CartItem[]>(STORAGE_KEYS.CART, []);
        const otherUsersCart = localCart.filter((c) => c.user_id && c.user_id !== userId);
        const remoteItems: CartItem[] = data.map((d: any) => ({
          id: d.id || `crt_${d.listing_id}`,
          listing_id: d.listing_id,
          quantity: d.quantity || 1,
          added_at: d.created_at || d.updated_at || new Date().toISOString(),
          user_id: d.user_id,
        }));

        const merged = [...otherUsersCart, ...remoteItems];
        setItem(STORAGE_KEYS.CART, merged);
        return remoteItems;
      }
    } catch (err) {
      console.warn('Supabase cart sync exception:', err);
    }

    return this.getCart(userId);
  }

  public async migrateAnonymousCart(userId: string): Promise<void> {
    if (!userId) return;
    const localCart = getItem<CartItem[]>(STORAGE_KEYS.CART, []);
    const anonItems = localCart.filter((c) => !c.user_id);
    if (anonItems.length === 0) return;

    for (const anon of anonItems) {
      this.addToCart(anon.listing_id, anon.quantity, userId);
    }

    // Clean up local unassigned items
    const cleaned = localCart.filter((c) => Boolean(c.user_id));
    setItem(STORAGE_KEYS.CART, cleaned);
  }

  public addToCart(listingId: string, quantity: number, userId?: string): CartItem {
    const cart = getItem<CartItem[]>(STORAGE_KEYS.CART, []);
    const existing = cart.find(
      (c) => c.listing_id === listingId && (userId ? c.user_id === userId : !c.user_id)
    );

    const listing = this.getListingById(listingId);
    const maxStock = listing ? listing.stock_quantity : 99;

    let targetItem: CartItem;

    if (existing) {
      existing.quantity = Math.min(existing.quantity + quantity, maxStock);
      targetItem = existing;
      setItem(STORAGE_KEYS.CART, cart);
    } else {
      const newItem: CartItem = {
        id: `crt_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
        listing_id: listingId,
        quantity: Math.min(Math.max(1, quantity), maxStock),
        added_at: new Date().toISOString(),
        user_id: userId,
      };
      cart.unshift(newItem);
      targetItem = newItem;
      setItem(STORAGE_KEYS.CART, cart);
    }

    // Push to Supabase authoritative store
    if (isSupabaseConfigured() && userId) {
      const supabase = getSupabaseClient();
      if (supabase) {
        (supabase as any)
          .from('carts')
          .upsert(
            {
              id: targetItem.id,
              user_id: userId,
              listing_id: listingId,
              seller_id: listing?.seller_id || null,
              quantity: targetItem.quantity,
              unit_price: listing?.selling_price || 0,
              updated_at: new Date().toISOString(),
            },
            { onConflict: 'user_id,listing_id' }
          )
          .then(({ error }: any) => {
            if (error) console.warn('Supabase cart upsert notice:', error);
          });
      }
    }

    return targetItem;
  }

  public updateCartQuantity(cartItemId: string, quantity: number, userId?: string): CartItem | null {
    const cart = getItem<CartItem[]>(STORAGE_KEYS.CART, []);
    const item = cart.find((c) => c.id === cartItemId || (c.listing_id === cartItemId && (userId ? c.user_id === userId : true)));
    if (!item) return null;

    const listing = this.getListingById(item.listing_id);
    const maxStock = listing ? listing.stock_quantity : 99;
    const effectiveUserId = userId || item.user_id;

    if (quantity <= 0) {
      this.removeFromCart(item.id, effectiveUserId);
      return null;
    }

    item.quantity = Math.min(quantity, maxStock);
    setItem(STORAGE_KEYS.CART, cart);

    // Update in Supabase authoritative store
    if (isSupabaseConfigured() && effectiveUserId) {
      const supabase = getSupabaseClient();
      if (supabase) {
        (supabase as any)
          .from('carts')
          .update({
            quantity: item.quantity,
            updated_at: new Date().toISOString(),
          })
          .eq('user_id', effectiveUserId)
          .eq('listing_id', item.listing_id)
          .then(({ error }: any) => {
            if (error) console.warn('Supabase cart update notice:', error);
          });
      }
    }

    return item;
  }

  public removeFromCart(cartItemId: string, userId?: string): void {
    const cart = getItem<CartItem[]>(STORAGE_KEYS.CART, []);
    const itemToRemove = cart.find((c) => c.id === cartItemId || c.listing_id === cartItemId);
    const filtered = cart.filter((c) => c.id !== cartItemId && c.listing_id !== cartItemId);
    setItem(STORAGE_KEYS.CART, filtered);

    const effectiveUserId = userId || itemToRemove?.user_id;
    const listingId = itemToRemove?.listing_id;

    // Remove from Supabase authoritative store
    if (isSupabaseConfigured() && effectiveUserId && listingId) {
      const supabase = getSupabaseClient();
      if (supabase) {
        (supabase as any)
          .from('carts')
          .delete()
          .eq('user_id', effectiveUserId)
          .eq('listing_id', listingId)
          .then(({ error }: any) => {
            if (error) console.warn('Supabase cart item delete notice:', error);
          });
      }
    }
  }

  public clearCart(userId?: string): void {
    if (!userId) {
      setItem(STORAGE_KEYS.CART, []);
    } else {
      const cart = getItem<CartItem[]>(STORAGE_KEYS.CART, []);
      const filtered = cart.filter((c) => c.user_id !== userId);
      setItem(STORAGE_KEYS.CART, filtered);

      // Clear from Supabase authoritative store
      if (isSupabaseConfigured()) {
        const supabase = getSupabaseClient();
        if (supabase) {
          (supabase as any)
            .from('carts')
            .delete()
            .eq('user_id', userId)
            .then(({ error }: any) => {
              if (error) console.warn('Supabase clear cart notice:', error);
            });
        }
      }
    }
  }

  // ================= AUDIT LOGS =================
  public getAuditLogs(): AuditLog[] {
    const logs = getItem<AuditLog[]>(STORAGE_KEYS.AUDIT_LOGS, []);
    return logs.sort((a, b) => new Date(b.created_at || b.timestamp || '').getTime() - new Date(a.created_at || a.timestamp || '').getTime());
  }

  public addAuditLog(log: AuditLog): void {
    const logs = this.getAuditLogs();
    logs.unshift(log);
    setItem(STORAGE_KEYS.AUDIT_LOGS, logs);
    this.emitChange();

    if (isSupabaseConfigured()) {
      const supabase = getSupabaseClient();
      if (supabase) {
        (supabase.from('audit_logs') as any)
          .upsert({
            id: log.id,
            admin_id: log.admin_id,
            admin_name: log.admin_name,
            actor_id: log.admin_id,
            actor_name: log.admin_name,
            action: log.action,
            target_type: log.target_type,
            target_id: log.target_id,
            target_name: log.target_name || null,
            old_status: log.old_status || null,
            new_status: log.new_status || null,
            reason: log.reason || null,
            timestamp: log.timestamp || log.created_at || new Date().toISOString(),
            created_at: log.created_at || log.timestamp || new Date().toISOString(),
          })
          .then(({ error }: any) => {
            if (error) console.warn('Supabase audit log upsert error:', error);
          });
      }
    }
  }

  // ================= ANALYTICS EVENTS & DATA HEALTH =================
  public getAnalyticsEvents(
    filters?: AnalyticsFilterParams,
    page?: number,
    pageSize?: number
  ): { events: AnalyticsEvent[]; total: number } {
    let events = getItem<AnalyticsEvent[]>(STORAGE_KEYS.ANALYTICS_EVENTS, []);

    if (filters) {
      if (filters.event_name && filters.event_name !== 'ALL') {
        events = events.filter(
          (e) => e.event_name === filters.event_name || e.event_type === filters.event_name
        );
      }
      if (filters.actor_type && filters.actor_type !== 'ALL') {
        events = events.filter((e) => e.actor_type === filters.actor_type);
      }
      if (filters.district && filters.district !== 'ALL') {
        events = events.filter(
          (e) => e.district?.toLowerCase() === filters.district?.toLowerCase()
        );
      }
      if (filters.taluk && filters.taluk !== 'ALL') {
        events = events.filter(
          (e) => e.taluk?.toLowerCase() === filters.taluk?.toLowerCase()
        );
      }
      if (filters.category_id && filters.category_id !== 'ALL') {
        events = events.filter((e) => e.category_id === filters.category_id);
      }
      if (filters.species_id && filters.species_id !== 'ALL') {
        events = events.filter((e) => e.species_id === filters.species_id);
      }
      if (filters.is_test !== undefined) {
        events = events.filter((e) => Boolean(e.is_test) === filters.is_test);
      }
      if (filters.date_from) {
        const fromTs = new Date(filters.date_from).getTime();
        events = events.filter((e) => new Date(e.timestamp).getTime() >= fromTs);
      }
      if (filters.date_to) {
        const toTs = new Date(filters.date_to).getTime() + 86400000;
        events = events.filter((e) => new Date(e.timestamp).getTime() <= toTs);
      }
      if (filters.search_query) {
        const q = filters.search_query.toLowerCase();
        events = events.filter(
          (e) =>
            e.event_id.toLowerCase().includes(q) ||
            e.event_name?.toLowerCase().includes(q) ||
            e.event_type?.toLowerCase().includes(q) ||
            e.search_query?.toLowerCase().includes(q) ||
            e.listing_id?.toLowerCase().includes(q) ||
            e.seller_id?.toLowerCase().includes(q) ||
            e.session_id.toLowerCase().includes(q) ||
            e.taluk?.toLowerCase().includes(q)
        );
      }
    }

    // Sort newest first
    events.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());

    const total = events.length;
    if (page && pageSize) {
      const startIndex = (page - 1) * pageSize;
      events = events.slice(startIndex, startIndex + pageSize);
    }

    return { events, total };
  }

  public getAllAnalyticsEventsRaw(): AnalyticsEvent[] {
    return getItem<AnalyticsEvent[]>(STORAGE_KEYS.ANALYTICS_EVENTS, []);
  }

  public logAnalyticsEvent(event: AnalyticsEvent): void {
    const events = this.getAllAnalyticsEventsRaw();
    events.push(event);
    if (events.length > 5000) {
      events.splice(0, events.length - 5000);
    }
    setItem(STORAGE_KEYS.ANALYTICS_EVENTS, events);
  }

  public recordAnalyticsWriteError(errorMessage: string): void {
    const errors = getItem<{ timestamp: string; message: string }[]>(
      STORAGE_KEYS.ANALYTICS_WRITE_ERRORS,
      []
    );
    errors.push({ timestamp: new Date().toISOString(), message: errorMessage });
    if (errors.length > 200) {
      errors.splice(0, errors.length - 200);
    }
    setItem(STORAGE_KEYS.ANALYTICS_WRITE_ERRORS, errors);
  }

  public getAnalyticsWriteErrors(): { timestamp: string; message: string }[] {
    return getItem<{ timestamp: string; message: string }[]>(
      STORAGE_KEYS.ANALYTICS_WRITE_ERRORS,
      []
    );
  }

  // ================= STORAGE PRUNING & OPTIMIZATION =================
  public pruneAnalyticsEvents(keepRecent: number = 2000): { prunedCount: number; remainingCount: number } {
    const events = this.getAllAnalyticsEventsRaw();
    if (events.length <= keepRecent) {
      return { prunedCount: 0, remainingCount: events.length };
    }
    const initial = events.length;
    // Keep most recent events
    const pruned = events.slice(events.length - keepRecent);
    setItem(STORAGE_KEYS.ANALYTICS_EVENTS, pruned);
    return { prunedCount: initial - pruned.length, remainingCount: pruned.length };
  }

  public pruneOldNotifications(keepRecent: number = 200): void {
    const notifs = getItem<NotificationItem[]>(STORAGE_KEYS.NOTIFICATIONS, []);
    if (notifs.length > keepRecent) {
      setItem(STORAGE_KEYS.NOTIFICATIONS, notifs.slice(0, keepRecent));
    }
  }

  public pruneOldAuditLogs(keepRecent: number = 500): void {
    const logs = getItem<AuditLog[]>(STORAGE_KEYS.AUDIT_LOGS, []);
    if (logs.length > keepRecent) {
      setItem(STORAGE_KEYS.AUDIT_LOGS, logs.slice(0, keepRecent));
    }
  }

  public getStorageUsageSummary(): { totalBytes: number; totalKb: number; keyBreakdown: Record<string, number> } {
    let totalBytes = 0;
    const keyBreakdown: Record<string, number> = {};

    try {
      for (const [name, key] of Object.entries(STORAGE_KEYS)) {
        const item = localStorage.getItem(key);
        const bytes = item ? item.length * 2 : 0; // UTF-16 approx 2 bytes per char
        keyBreakdown[name] = Math.round(bytes / 1024);
        totalBytes += bytes;
      }
    } catch {
      // ignore
    }

    return {
      totalBytes,
      totalKb: Math.round(totalBytes / 1024),
      keyBreakdown,
    };
  }

  public getAnalyticsHealthReport(): AnalyticsHealthReport {
    const events = this.getAllAnalyticsEventsRaw();
    const writeErrors = this.getAnalyticsWriteErrors();

    const now = Date.now();
    const startOfToday = new Date();
    startOfToday.setHours(0, 0, 0, 0);
    const todayTs = startOfToday.getTime();
    const weekAgoTs = now - 7 * 24 * 60 * 60 * 1000;

    let eventsToday = 0;
    let eventsThisWeek = 0;
    let missingRequired = 0;
    let sellerSelfActivity = 0;
    let adminActivity = 0;
    let testEvents = 0;
    let duplicateWarnings = 0;
    let zeroResultSearches = 0;

    const eventTypesCount: Record<string, number> = {};
    const actorBreakdown = { buyer: 0, seller: 0, admin: 0, anonymous: 0 };

    for (const e of events) {
      const eTime = new Date(e.timestamp).getTime();
      if (eTime >= todayTs) eventsToday++;
      if (eTime >= weekAgoTs) eventsThisWeek++;

      // Type counter
      const typeKey = e.event_name || e.event_type || 'UNKNOWN';
      eventTypesCount[typeKey] = (eventTypesCount[typeKey] || 0) + 1;

      // Actor breakdown
      const actor = (e.actor_type || 'ANONYMOUS').toLowerCase() as keyof typeof actorBreakdown;
      if (actorBreakdown[actor] !== undefined) {
        actorBreakdown[actor]++;
      } else {
        actorBreakdown.anonymous++;
      }

      // Quality flags
      if (!e.event_id || !e.timestamp || !e.session_id || !(e.anonymous_user_id || e.anonymous_id)) {
        missingRequired++;
      }
      if (e.self_activity) sellerSelfActivity++;
      if (e.actor_type === 'ADMIN' || e.is_admin) adminActivity++;
      if (e.is_test) testEvents++;
      if (e.is_duplicate) duplicateWarnings++;
      if (e.zero_results || e.event_name === 'ZERO_RESULT_SEARCH') zeroResultSearches++;
    }

    // Identify anomalies
    const anomalies: AnalyticsHealthReport['anomalies'] = [];
    if (events.length === 0) {
      anomalies.push({
        id: 'no_events',
        level: 'INFO',
        title: 'Zero Data State',
        description: 'No analytics events have been logged yet.',
      });
    }
    if (writeErrors.length > 0) {
      anomalies.push({
        id: 'write_errors',
        level: 'ALERT',
        title: 'Event Ingestion Failures',
        description: `${writeErrors.length} failed event writes recorded in error log.`,
      });
    }
    if (missingRequired > 0) {
      anomalies.push({
        id: 'missing_fields',
        level: 'WARNING',
        title: 'Events with Missing Required Headers',
        description: `${missingRequired} events found missing event_id, timestamp, or session_id.`,
      });
    }
    if ((eventTypesCount['SEARCH'] || 0) > 0 && (eventTypesCount['PRODUCT_VIEW'] || 0) === 0 && events.length > 10) {
      anomalies.push({
        id: 'zero_product_views',
        level: 'WARNING',
        title: 'Potential Discovery Funnel Drop',
        description: 'Searches exist but 0 product view events recorded.',
      });
    }

    const latestEvent = events.length > 0
      ? events.reduce((latest, e) => new Date(e.timestamp).getTime() > new Date(latest.timestamp).getTime() ? e : latest, events[0])
      : undefined;

    return {
      total_events: events.length,
      events_today: eventsToday,
      events_this_week: eventsThisWeek,
      successful_writes: events.length,
      failed_writes: writeErrors.length,
      last_event_timestamp: latestEvent?.timestamp,
      event_types_count: eventTypesCount,
      actor_breakdown: actorBreakdown,
      quality_flags: {
        missing_required_fields: missingRequired,
        seller_self_activity: sellerSelfActivity,
        admin_activity: adminActivity,
        test_events: testEvents,
        duplicate_warnings: duplicateWarnings,
        zero_result_searches: zeroResultSearches,
      },
      anomalies,
    };
  }

  public exportAnalyticsEventsCSV(filters?: AnalyticsFilterParams): string {
    const { events } = this.getAnalyticsEvents(filters);
    const headers = [
      'Event ID',
      'Event Name',
      'Version',
      'Timestamp (UTC)',
      'Actor Type',
      'Is Self Activity',
      'Is Test',
      'Page Type',
      'Traffic Source',
      'Device',
      'Taluk',
      'District',
      'Category ID',
      'Species ID',
      'Listing ID',
      'Seller ID',
      'Search Query',
      'Result Count',
      'Price',
      'Quantity'
    ];

    const escapeCSV = (str?: any) => {
      if (str === undefined || str === null) return '""';
      const s = String(str).replace(/"/g, '""');
      return `"${s}"`;
    };

    const rows = events.map((e) => [
      escapeCSV(e.event_id),
      escapeCSV(e.event_name || e.event_type),
      escapeCSV(e.event_version || 1),
      escapeCSV(e.timestamp),
      escapeCSV(e.actor_type || 'ANONYMOUS'),
      escapeCSV(e.self_activity ? 'YES' : 'NO'),
      escapeCSV(e.is_test ? 'YES' : 'NO'),
      escapeCSV(e.page_type || ''),
      escapeCSV(e.traffic_source || ''),
      escapeCSV(e.device_type),
      escapeCSV(e.taluk || ''),
      escapeCSV(e.district || ''),
      escapeCSV(e.category_id || ''),
      escapeCSV(e.species_id || ''),
      escapeCSV(e.listing_id || e.product_id || ''),
      escapeCSV(e.seller_id || ''),
      escapeCSV(e.search_query || ''),
      escapeCSV(e.result_count !== undefined ? e.result_count : ''),
      escapeCSV(e.price !== undefined ? e.price : ''),
      escapeCSV(e.quantity !== undefined ? e.quantity : '')
    ].join(','));

    return [headers.join(','), ...rows].join('\n');
  }

  // ================= PHASE 9C CENTRALIZED MARKET INTELLIGENCE FOUNDATION =================

  public getOrphanedMediaReport(): {
    totalMediaReferences: number;
    orphanedReferences: { type: 'LISTING_IMAGE' | 'SELLER_DOC' | 'PROMO_MEDIA'; path: string; entityId: string; reason: string }[];
    validMediaCount: number;
  } {
    const listings = this.getListings();
    const sellers = this.getSellers();
    const promotions = this.getPromotions();

    const listingIds = new Set(listings.map((l) => l.id));
    const sellerIds = new Set(sellers.map((s) => s.user_id));

    const orphaned: { type: 'LISTING_IMAGE' | 'SELLER_DOC' | 'PROMO_MEDIA'; path: string; entityId: string; reason: string }[] = [];
    let totalMedia = 0;

    for (const l of listings) {
      if (l.images) {
        for (const img of l.images) {
          totalMedia++;
          if (!listingIds.has(l.id)) {
            orphaned.push({ type: 'LISTING_IMAGE', path: img, entityId: l.id, reason: 'Listing no longer exists' });
          }
        }
      }
    }

    for (const s of sellers) {
      if (s.business_image) {
        totalMedia++;
        if (!sellerIds.has(s.user_id)) {
          orphaned.push({ type: 'SELLER_DOC', path: s.business_image, entityId: s.user_id, reason: 'Seller profile no longer exists' });
        }
      }
      const farmPhotos = (s as any).farm_photos as string[] | undefined;
      if (Array.isArray(farmPhotos)) {
        for (const doc of farmPhotos) {
          totalMedia++;
          if (!sellerIds.has(s.user_id)) {
            orphaned.push({ type: 'SELLER_DOC', path: doc, entityId: s.user_id, reason: 'Seller profile no longer exists' });
          }
        }
      }
    }

    for (const p of promotions) {
      if (p.listing_id && !listingIds.has(p.listing_id)) {
        orphaned.push({ type: 'PROMO_MEDIA', path: p.listing_id, entityId: p.id, reason: 'Promoted listing no longer exists' });
      }
    }

    return {
      totalMediaReferences: totalMedia,
      orphanedReferences: orphaned,
      validMediaCount: totalMedia - orphaned.length,
    };
  }

  public getCentralizedSearchIntelligence(filters?: { taluk?: string; fromMs?: number; toMs?: number }): {
    totalSearches: number;
    uniqueSearchers: number;
    zeroResultSearches: number;
    zeroResultRate: number;
    topRawQueries: { query: string; count: number; zeroResults: number }[];
    topNormalizedQueries: { query: string; count: number; canonicalConcept?: string }[];
    searchesByTaluk: Record<string, number>;
  } {
    const rawEvents = this.getAllAnalyticsEventsRaw();
    const searchEvents = rawEvents.filter((e) => {
      if (e.actor_type === 'ADMIN' || e.is_admin || e.is_test || e.self_activity) return false;
      if (e.event_name !== 'SEARCH' && e.event_name !== 'ZERO_RESULT_SEARCH') return false;
      if (filters?.taluk && filters.taluk !== 'ALL' && e.taluk?.toLowerCase() !== filters.taluk.toLowerCase()) return false;
      if (filters?.fromMs || filters?.toMs) {
        const ts = new Date(e.timestamp).getTime();
        if (filters.fromMs && ts < filters.fromMs) return false;
        if (filters.toMs && ts > filters.toMs) return false;
      }
      return true;
    });

    const searchersSet = new Set<string>();
    const rawQueryCounts = new Map<string, { count: number; zeroResults: number }>();
    const normQueryCounts = new Map<string, { count: number; canonicalConcept?: string }>();
    const talukCounts: Record<string, number> = {};
    let zeroResultCount = 0;

    for (const e of searchEvents) {
      const userKey = e.user_id || e.anonymous_user_id || e.anonymous_id;
      if (userKey) searchersSet.add(userKey);

      const isZero = Boolean(e.zero_results || e.event_name === 'ZERO_RESULT_SEARCH' || e.result_count === 0);
      if (isZero) zeroResultCount++;

      const rawQ = (e.search_query || 'browse').trim();
      const normQ = (e.normalized_search_query || rawQ.toLowerCase()).trim();

      const currRaw = rawQueryCounts.get(rawQ) || { count: 0, zeroResults: 0 };
      currRaw.count++;
      if (isZero) currRaw.zeroResults++;
      rawQueryCounts.set(rawQ, currRaw);

      const currNorm = normQueryCounts.get(normQ) || { count: 0 };
      currNorm.count++;
      normQueryCounts.set(normQ, currNorm);

      const taluk = e.taluk || 'Unknown';
      talukCounts[taluk] = (talukCounts[taluk] || 0) + 1;
    }

    const topRawQueries = Array.from(rawQueryCounts.entries())
      .map(([query, data]) => ({ query, count: data.count, zeroResults: data.zeroResults }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 20);

    const topNormalizedQueries = Array.from(normQueryCounts.entries())
      .map(([query, data]) => ({ query, count: data.count, canonicalConcept: data.canonicalConcept }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 20);

    return {
      totalSearches: searchEvents.length,
      uniqueSearchers: searchersSet.size,
      zeroResultSearches: zeroResultCount,
      zeroResultRate: searchEvents.length > 0 ? Math.round((zeroResultCount / searchEvents.length) * 100) : 0,
      topRawQueries,
      topNormalizedQueries,
      searchesByTaluk: talukCounts,
    };
  }

  public getCentralizedInterestFunnel(filters?: { taluk?: string; fromMs?: number; toMs?: number }): {
    stages: { stage: string; count: number; conversionFromPrevious: number; conversionFromSearch: number }[];
  } {
    const rawEvents = this.getAllAnalyticsEventsRaw();
    const events = rawEvents.filter((e) => {
      if (e.actor_type === 'ADMIN' || e.is_admin || e.is_test || e.self_activity) return false;
      if (filters?.taluk && filters.taluk !== 'ALL' && e.taluk?.toLowerCase() !== filters.taluk.toLowerCase()) return false;
      if (filters?.fromMs || filters?.toMs) {
        const ts = new Date(e.timestamp).getTime();
        if (filters.fromMs && ts < filters.fromMs) return false;
        if (filters.toMs && ts > filters.toMs) return false;
      }
      return true;
    });

    let searches = 0;
    let productViews = 0;
    let wishlists = 0;
    let carts = 0;
    let buyNows = 0;
    let purchaseRequests = 0;
    let accepted = 0;
    let completed = 0;

    for (const e of events) {
      const type = e.event_name || e.event_type;
      switch (type) {
        case 'SEARCH':
        case 'ZERO_RESULT_SEARCH':
          searches++;
          break;
        case 'PRODUCT_VIEW':
        case 'OUT_OF_STOCK_VIEW':
          productViews++;
          break;
        case 'WISHLIST_ADD':
          wishlists++;
          break;
        case 'CART_ADD':
          carts++;
          break;
        case 'BUY_NOW_CLICK':
          buyNows++;
          break;
        case 'PURCHASE_REQUEST_CREATED':
          purchaseRequests++;
          break;
        case 'PURCHASE_REQUEST_ACCEPTED':
          accepted++;
          break;
        case 'PURCHASE_REQUEST_COMPLETED':
          completed++;
          break;
      }
    }

    const counts = [
      { stage: 'Search Queries', count: searches },
      { stage: 'Product Views', count: productViews },
      { stage: 'Wishlist Adds', count: wishlists },
      { stage: 'Cart Adds', count: carts },
      { stage: 'Buy Now Intent', count: buyNows },
      { stage: 'Purchase Requests', count: purchaseRequests },
      { stage: 'Seller Accepted', count: accepted },
      { stage: 'Completed Handover', count: completed },
    ];

    const baseSearch = searches || 1;
    const stages = counts.map((c, idx) => {
      const prev = idx === 0 ? c.count : counts[idx - 1].count || 1;
      return {
        stage: c.stage,
        count: c.count,
        conversionFromPrevious: idx === 0 ? 100 : Math.round((c.count / prev) * 100),
        conversionFromSearch: Math.round((c.count / baseSearch) * 100),
      };
    });

    return { stages };
  }

  public getLocationVarietyDemandMatrix(filters?: { fromMs?: number; toMs?: number }): {
    taluk: string;
    varieties: { varietyName: string; interestScore: number; demandLevel: 'HIGH' | 'MEDIUM' | 'LOW' }[];
  }[] {
    const rawEvents = this.getAllAnalyticsEventsRaw();
    const varieties = this.getVarieties();
    const varietiesMap = new Map(varieties.map((v) => [v.id, v.name]));

    const coastalTaluks = ['Mangalore', 'Ullal', 'Bantwal', 'Puttur', 'Sullia', 'Udupi'];
    const matrixMap: Record<string, Map<string, number>> = {};

    for (const t of coastalTaluks) {
      matrixMap[t] = new Map();
    }

    for (const e of rawEvents) {
      if (e.actor_type === 'ADMIN' || e.is_admin || e.is_test || e.self_activity) continue;
      if (!e.taluk) continue;
      if (filters?.fromMs || filters?.toMs) {
        const ts = new Date(e.timestamp).getTime();
        if (filters.fromMs && ts < filters.fromMs) continue;
        if (filters.toMs && ts > filters.toMs) continue;
      }

      const talukMatch = coastalTaluks.find((t) => t.toLowerCase() === e.taluk?.toLowerCase());
      if (!talukMatch) continue;

      const varName = e.variety_id ? varietiesMap.get(e.variety_id) : e.species_id || e.search_query;
      if (!varName) continue;

      const curr = matrixMap[talukMatch].get(varName) || 0;
      matrixMap[talukMatch].set(varName, curr + 1);
    }

    return coastalTaluks.map((t) => {
      const varEntries = Array.from(matrixMap[t].entries()).map(([vName, score]) => ({
        varietyName: vName,
        interestScore: score,
        demandLevel: (score >= 10 ? 'HIGH' : score >= 4 ? 'MEDIUM' : 'LOW') as 'HIGH' | 'MEDIUM' | 'LOW',
      }));
      varEntries.sort((a, b) => b.interestScore - a.interestScore);
      return {
        taluk: t,
        varieties: varEntries.slice(0, 10),
      };
    });
  }

  public getCentralizedPriceIntelligence(filters?: { taluk?: string; categoryId?: string }): {
    listedPriceStats: { min: number; max: number; median: number; average: number; sampleSize: number };
    observedIntentPriceStats: { min: number; max: number; median: number; average: number; sampleSize: number };
    priceRangeDistribution: { range: string; listedCount: number; intentCount: number }[];
  } {
    let listings = this.getApprovedPublicListings();
    if (filters?.taluk && filters.taluk !== 'ALL') {
      listings = listings.filter((l) => l.taluk?.toLowerCase() === filters.taluk?.toLowerCase());
    }
    if (filters?.categoryId && filters.categoryId !== 'ALL') {
      listings = listings.filter((l) => l.category_id === filters.categoryId);
    }

    const listedPrices = listings.map((l) => l.selling_price).sort((a, b) => a - b);
    const listedStats = {
      min: listedPrices.length > 0 ? listedPrices[0] : 0,
      max: listedPrices.length > 0 ? listedPrices[listedPrices.length - 1] : 0,
      median: listedPrices.length > 0 ? listedPrices[Math.floor(listedPrices.length / 2)] : 0,
      average: listedPrices.length > 0 ? Math.round(listedPrices.reduce((a, b) => a + b, 0) / listedPrices.length) : 0,
      sampleSize: listedPrices.length,
    };

    const rawEvents = this.getAllAnalyticsEventsRaw();
    const intentEvents = rawEvents.filter((e) => {
      if (e.actor_type === 'ADMIN' || e.is_admin || e.is_test || e.self_activity) return false;
      if (e.event_name !== 'BUY_NOW_CLICK' && e.event_name !== 'PURCHASE_REQUEST_CREATED') return false;
      if (filters?.taluk && filters.taluk !== 'ALL' && e.taluk?.toLowerCase() !== filters.taluk.toLowerCase()) return false;
      return typeof e.price === 'number' && e.price > 0;
    });

    const intentPrices = intentEvents.map((e) => e.price!).sort((a, b) => a - b);
    const intentStats = {
      min: intentPrices.length > 0 ? intentPrices[0] : 0,
      max: intentPrices.length > 0 ? intentPrices[intentPrices.length - 1] : 0,
      median: intentPrices.length > 0 ? intentPrices[Math.floor(intentPrices.length / 2)] : 0,
      average: intentPrices.length > 0 ? Math.round(intentPrices.reduce((a, b) => a + b, 0) / intentPrices.length) : 0,
      sampleSize: intentPrices.length,
    };

    const buckets = [
      { label: 'Under ₹200', min: 0, max: 200 },
      { label: '₹200 – ₹500', min: 200, max: 500 },
      { label: '₹500 – ₹1,000', min: 500, max: 1000 },
      { label: '₹1,000 – ₹2,500', min: 1000, max: 2500 },
      { label: 'Above ₹2,500', min: 2500, max: Infinity },
    ];

    const distribution = buckets.map((b) => ({
      range: b.label,
      listedCount: listedPrices.filter((p) => p >= b.min && p < b.max).length,
      intentCount: intentPrices.filter((p) => p >= b.min && p < b.max).length,
    }));

    return {
      listedPriceStats: listedStats,
      observedIntentPriceStats: intentStats,
      priceRangeDistribution: distribution,
    };
  }

  public getCentralizedSponsoredVsOrganic(filters?: { fromMs?: number; toMs?: number }): {
    organicImpressions: number;
    sponsoredImpressions: number;
    organicClicks: number;
    sponsoredClicks: number;
    organicRequests: number;
    sponsoredRequests: number;
  } {
    const rawEvents = this.getAllAnalyticsEventsRaw();
    const events = rawEvents.filter((e) => {
      if (e.actor_type === 'ADMIN' || e.is_admin || e.is_test || e.self_activity) return false;
      if (filters?.fromMs || filters?.toMs) {
        const ts = new Date(e.timestamp).getTime();
        if (filters.fromMs && ts < filters.fromMs) return false;
        if (filters.toMs && ts > filters.toMs) return false;
      }
      return true;
    });

    let orgImp = 0, sponImp = 0;
    let orgClicks = 0, sponClicks = 0;
    let orgReq = 0, sponReq = 0;

    for (const e of events) {
      const isSponsored = e.event_source === 'SPONSORED' || Boolean(e.promotion_id) || e.event_name?.startsWith('PROMOTION_');
      const name = e.event_name || e.event_type;

      if (name === 'PAGE_VIEW' || name === 'SEARCH_RESULT_VIEW' || name === 'PROMOTION_IMPRESSION') {
        if (isSponsored) sponImp++;
        else orgImp++;
      } else if (name === 'PRODUCT_VIEW' || name === 'PROMOTION_CLICK' || name === 'PROMOTION_DETAIL_VIEW') {
        if (isSponsored) sponClicks++;
        else orgClicks++;
      } else if (name === 'PURCHASE_REQUEST_CREATED' || name === 'PROMOTION_PURCHASE_REQUEST') {
        if (isSponsored) sponReq++;
        else orgReq++;
      }
    }

    return {
      organicImpressions: orgImp,
      sponsoredImpressions: sponImp,
      organicClicks: orgClicks,
      sponsoredClicks: sponClicks,
      organicRequests: orgReq,
      sponsoredRequests: sponReq,
    };
  }


  // ================= REAL ADMIN KPI METRICS =================
  public getAdminKpis() {
    const users = this.getUsers();
    const sellers = this.getSellers();
    const locations = this.getLocations();
    const categories = this.getCategories();
    const species = this.getSpecies();
    const varieties = this.getVarieties();
    const listings = this.getListings();
    const reports = this.getReports();
    const events = this.getAllAnalyticsEventsRaw();

    return {
      totalUsers: users.length,
      totalBuyers: users.filter((u) => u.role === 'BUYER').length,
      totalSellers: sellers.length,
      pendingSellers: sellers.filter((s) => s.status === 'PENDING').length,
      underReviewSellers: sellers.filter((s) => s.status === 'UNDER_REVIEW').length,
      approvedSellers: sellers.filter((s) => s.status === 'APPROVED').length,
      rejectedSellers: sellers.filter((s) => s.status === 'REJECTED').length,
      suspendedSellers: sellers.filter((s) => s.status === 'SUSPENDED').length,
      totalLocations: locations.length,
      activeLocations: locations.filter((l) => l.active).length,
      totalCategories: categories.length,
      totalSpecies: species.length,
      restrictedSpecies: species.filter((s) => s.restriction_level === 'REQUIRES_DOCUMENTATION' || s.restriction_level === 'NOT_ALLOWED' || s.is_restricted).length,
      totalVarieties: varieties.length,
      totalListings: listings.length,
      approvedListings: listings.filter((l) => l.status === 'APPROVED').length,
      pendingListings: listings.filter((l) => l.status === 'PENDING_REVIEW').length,
      changesRequestedListings: listings.filter((l) => l.status === 'REQUEST_CHANGES').length,
      rejectedListings: listings.filter((l) => l.status === 'REJECTED').length,
      suspendedListings: listings.filter((l) => l.status === 'SUSPENDED').length,
      outOfStockListings: listings.filter((l) => l.status === 'OUT_OF_STOCK' || l.stock_quantity === 0).length,
      totalReports: reports.length,
      openReports: reports.filter((r) => r.status === 'OPEN').length,
      investigatingReports: reports.filter((r) => r.status === 'INVESTIGATING').length,
      resolvedReports: reports.filter((r) => r.status === 'RESOLVED').length,
      totalLoggedEvents: events.length,
    };
  }

  // ================= PURCHASE REQUESTS (PHASE 4) =================
  public getPurchaseRequests(filter?: {
    buyerId?: string;
    sellerId?: string;
    listingId?: string;
    status?: string;
  }): PurchaseRequest[] {
    const all = getItem<PurchaseRequest[]>(STORAGE_KEYS.PURCHASE_REQUESTS, []);
    return all.filter((r) => {
      if (filter?.buyerId && r.buyer_id !== filter.buyerId) return false;
      if (filter?.sellerId && r.seller_id !== filter.sellerId) return false;
      if (filter?.listingId && r.listing_id !== filter.listingId) return false;
      if (filter?.status && filter.status !== 'ALL' && r.status !== filter.status) return false;
      return true;
    }).sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
  }

  public getPurchaseRequestById(id: string): PurchaseRequest | undefined {
    const all = getItem<PurchaseRequest[]>(STORAGE_KEYS.PURCHASE_REQUESTS, []);
    return all.find((r) => r.id === id || r.public_request_id === id);
  }

  public createPurchaseRequest(payload: {
    listing_id: string;
    seller_id: string;
    seller_name: string;
    seller_phone?: string;
    buyer_id: string;
    buyer_name: string;
    buyer_phone?: string;
    buyer_email?: string;
    product_title: string;
    product_image: string;
    category_id: string;
    species_id?: string;
    variety_id?: string;
    unit_type: any;
    quantity: number;
    price_at_request: number;
    original_price_at_request?: number;
    discount_at_request?: number;
    buyer_location_id?: string;
    buyer_district?: string;
    buyer_taluk?: string;
    buyer_locality?: string;
    buyer_message?: string;
  }): PurchaseRequest {
    const all = getItem<PurchaseRequest[]>(STORAGE_KEYS.PURCHASE_REQUESTS, []);
    const timestamp = new Date().toISOString();
    const count = all.length + 1001;
    const publicId = `AHK-${count}`;

    const newRequest: PurchaseRequest = {
      id: `pr_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
      public_request_id: publicId,
      listing_id: payload.listing_id,
      seller_id: payload.seller_id,
      seller_name: payload.seller_name,
      seller_phone: payload.seller_phone,
      buyer_id: payload.buyer_id,
      buyer_name: payload.buyer_name,
      buyer_phone: payload.buyer_phone,
      buyer_email: payload.buyer_email,
      product_title: payload.product_title,
      product_image: payload.product_image,
      category_id: payload.category_id,
      species_id: payload.species_id,
      variety_id: payload.variety_id,
      unit_type: payload.unit_type,
      quantity: payload.quantity,
      price_at_request: payload.price_at_request,
      original_price_at_request: payload.original_price_at_request,
      discount_at_request: payload.discount_at_request,
      buyer_location_id: payload.buyer_location_id,
      buyer_district: payload.buyer_district,
      buyer_taluk: payload.buyer_taluk,
      buyer_locality: payload.buyer_locality,
      buyer_message: payload.buyer_message,
      status: 'REQUESTED',
      created_at: timestamp,
      updated_at: timestamp,
      timeline: [
        {
          status: 'REQUESTED',
          date: timestamp,
          note: `Inquiry submitted by ${payload.buyer_name} for ${payload.quantity} units`,
          actor: 'BUYER',
        },
      ],
    };

    all.unshift(newRequest);
    setItem(STORAGE_KEYS.PURCHASE_REQUESTS, all);

    if (isSupabaseConfigured()) {
      const supabase = getSupabaseClient();
      if (supabase) {
        supabase.from('purchase_requests').upsert({
          id: newRequest.id,
          legacy_id: newRequest.id,
          public_request_id: newRequest.public_request_id,
          listing_id: newRequest.listing_id,
          seller_id: newRequest.seller_id,
          seller_name: newRequest.seller_name,
          seller_phone: newRequest.seller_phone || null,
          buyer_id: newRequest.buyer_id,
          buyer_name: newRequest.buyer_name,
          buyer_phone: newRequest.buyer_phone || null,
          buyer_email: newRequest.buyer_email || null,
          product_title: newRequest.product_title,
          product_image: newRequest.product_image,
          category_id: newRequest.category_id,
          species_id: newRequest.species_id || null,
          variety_id: newRequest.variety_id || null,
          unit_type: newRequest.unit_type,
          quantity: newRequest.quantity,
          price_at_request: newRequest.price_at_request,
          original_price_at_request: newRequest.original_price_at_request || null,
          discount_at_request: newRequest.discount_at_request || null,
          buyer_location_id: newRequest.buyer_location_id || null,
          buyer_district: newRequest.buyer_district || null,
          buyer_taluk: newRequest.buyer_taluk || null,
          buyer_locality: newRequest.buyer_locality || null,
          buyer_message: newRequest.buyer_message || null,
          status: newRequest.status,
          timeline: newRequest.timeline as any,
          updated_at: newRequest.updated_at,
        } as any).then(({ error }) => {
          if (error) console.warn('Supabase purchase request create error:', error);
        });
      }
    }

    // Notify seller
    this.createNotification({
      recipient_user_id: payload.seller_id,
      type: 'PURCHASE_REQUEST_RECEIVED',
      title: 'New Purchase Request Received 🐟',
      message: `Buyer ${payload.buyer_name} submitted inquiry #${publicId} for "${payload.product_title}" (${payload.quantity} units).`,
      related_entity_type: 'PURCHASE_REQUEST',
      related_entity_id: newRequest.id,
      action_url: `/seller/requests/${newRequest.id}`,
    });

    return newRequest;
  }

  public updatePurchaseRequestStatus(
    id: string,
    status: PurchaseRequestStatus,
    _actorId: string,
    actorRole: 'BUYER' | 'SELLER' | 'ADMIN' | 'SYSTEM',
    note?: string,
    reason?: string
  ): PurchaseRequest | null {
    const all = getItem<PurchaseRequest[]>(STORAGE_KEYS.PURCHASE_REQUESTS, []);
    const req = all.find((r) => r.id === id);
    if (!req) return null;

    const timestamp = new Date().toISOString();
    req.status = status;
    req.updated_at = timestamp;

    if (status === 'SELLER_VIEWED' && !req.seller_viewed_at) {
      req.seller_viewed_at = timestamp;
    }
    if (status === 'ACCEPTED' || status === 'REJECTED') {
      req.seller_response_at = timestamp;
      if (note) req.seller_response_note = note;
      if (reason) req.rejection_reason = reason;
    }
    if (status === 'CANCELLED_BY_BUYER' || status === 'CANCELLED_BY_SELLER') {
      req.cancelled_at = timestamp;
      req.cancelled_by = actorRole;
      if (reason) req.cancellation_reason = reason;
    }
    if (status === 'COMPLETED') {
      req.completed_at = timestamp;
    }

    req.timeline.push({
      status,
      date: timestamp,
      note: note || (reason ? `Reason: ${reason}` : undefined),
      actor: actorRole,
    });

    setItem(STORAGE_KEYS.PURCHASE_REQUESTS, all);

    if (isSupabaseConfigured()) {
      const supabase = getSupabaseClient();
      if (supabase) {
        (supabase as any).from('purchase_requests').update({
          status: req.status,
          seller_viewed_at: req.seller_viewed_at || null,
          seller_response_at: req.seller_response_at || null,
          seller_response_note: req.seller_response_note || null,
          rejection_reason: req.rejection_reason || null,
          cancellation_reason: req.cancellation_reason || null,
          cancelled_by: req.cancelled_by || null,
          completed_at: req.completed_at || null,
          cancelled_at: req.cancelled_at || null,
          timeline: req.timeline as any,
          updated_at: timestamp,
        }).or(`id.eq.${id},legacy_id.eq.${id}`).then(({ error }: any) => {
          if (error) console.warn('Supabase purchase request update error:', error);
        });
      }
    }

    // Notifications
    if (status === 'ACCEPTED') {
      this.createNotification({
        recipient_user_id: req.buyer_id,
        type: 'PURCHASE_REQUEST_ACCEPTED',
        title: 'Breeder Accepted Your Request! 🎉',
        message: `${req.seller_name} accepted request #${req.public_request_id} for "${req.product_title}". Contact breeder to coordinate collection.`,
        related_entity_type: 'PURCHASE_REQUEST',
        related_entity_id: req.id,
        action_url: `/account/requests/${req.id}`,
      });
    } else if (status === 'REJECTED') {
      this.createNotification({
        recipient_user_id: req.buyer_id,
        type: 'PURCHASE_REQUEST_REJECTED',
        title: 'Purchase Request Declined',
        message: `${req.seller_name} was unable to fulfill request #${req.public_request_id}: ${reason || 'Out of stock'}.`,
        related_entity_type: 'PURCHASE_REQUEST',
        related_entity_id: req.id,
        action_url: `/account/requests/${req.id}`,
      });
    } else if (status === 'CANCELLED_BY_BUYER') {
      this.createNotification({
        recipient_user_id: req.seller_id,
        type: 'PURCHASE_REQUEST_CANCELLED',
        title: 'Purchase Request Cancelled',
        message: `Buyer ${req.buyer_name} cancelled request #${req.public_request_id}.`,
        related_entity_type: 'PURCHASE_REQUEST',
        related_entity_id: req.id,
        action_url: `/seller/requests/${req.id}`,
      });
    }

    return req;
  }

  public sellerViewPurchaseRequest(id: string, sellerId: string): void {
    const all = getItem<PurchaseRequest[]>(STORAGE_KEYS.PURCHASE_REQUESTS, []);
    const req = all.find((r) => r.id === id && r.seller_id === sellerId);
    if (req && req.status === 'REQUESTED') {
      this.updatePurchaseRequestStatus(
        id,
        'SELLER_VIEWED',
        sellerId,
        'SELLER',
        'Breeder opened and reviewed inquiry'
      );
    }
  }

  // ================= AVAILABILITY REQUESTS (PHASE 4) =================
  public getAvailabilityRequests(filter?: {
    buyerId?: string;
    listingId?: string;
    speciesId?: string;
    status?: string;
  }): AvailabilityRequest[] {
    const all = getItem<AvailabilityRequest[]>(STORAGE_KEYS.AVAILABILITY_REQUESTS, []);
    return all.filter((r) => {
      if (filter?.buyerId && r.buyer_id !== filter.buyerId) return false;
      if (filter?.listingId && r.listing_id !== filter.listingId) return false;
      if (filter?.speciesId && r.species_id !== filter.speciesId) return false;
      if (filter?.status && filter.status !== 'ALL' && r.status !== filter.status) return false;
      return true;
    }).sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
  }

  public createAvailabilityRequest(payload: {
    buyer_id?: string;
    buyer_name?: string;
    buyer_phone?: string;
    buyer_email?: string;
    listing_id?: string;
    product_title?: string;
    category_id?: string;
    species_id?: string;
    variety_id?: string;
    quantity_wanted: number;
    max_budget?: number;
    location_id?: string;
    district?: string;
    taluk?: string;
    locality?: string;
    note?: string;
  }): AvailabilityRequest {
    const all = getItem<AvailabilityRequest[]>(STORAGE_KEYS.AVAILABILITY_REQUESTS, []);

    // Deduplication check: same buyer + same listing within 10 minutes
    const existing = all.find(
      (r) =>
        r.listing_id === payload.listing_id &&
        r.buyer_id === payload.buyer_id &&
        r.status === 'ACTIVE' &&
        Date.now() - new Date(r.created_at).getTime() < 10 * 60 * 1000
    );

    if (existing) {
      existing.quantity_wanted = payload.quantity_wanted;
      existing.max_budget = payload.max_budget;
      existing.updated_at = new Date().toISOString();
      setItem(STORAGE_KEYS.AVAILABILITY_REQUESTS, all);
      return existing;
    }

    const timestamp = new Date().toISOString();
    const newReq: AvailabilityRequest = {
      id: `av_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
      buyer_id: payload.buyer_id,
      buyer_name: payload.buyer_name,
      buyer_phone: payload.buyer_phone,
      buyer_email: payload.buyer_email,
      listing_id: payload.listing_id,
      product_title: payload.product_title,
      category_id: payload.category_id,
      species_id: payload.species_id,
      variety_id: payload.variety_id,
      quantity_wanted: payload.quantity_wanted,
      max_budget: payload.max_budget,
      location_id: payload.location_id,
      district: payload.district,
      taluk: payload.taluk,
      locality: payload.locality,
      note: payload.note,
      status: 'ACTIVE',
      created_at: timestamp,
      updated_at: timestamp,
    };

    all.unshift(newReq);
    setItem(STORAGE_KEYS.AVAILABILITY_REQUESTS, all);
    this.emitChange();

    if (isSupabaseConfigured()) {
      const supabase = getSupabaseClient();
      if (supabase) {
        (supabase.from('availability_requests') as any)
          .upsert({ ...newReq, legacy_id: newReq.id })
          .then(({ error }: any) => {
            if (error) console.warn('Supabase availability request upsert error:', error);
          });
      }
    }
    return newReq;
  }

  public updateAvailabilityRequestStatus(
    id: string,
    status: AvailabilityRequestStatus
  ): AvailabilityRequest | null {
    const all = getItem<AvailabilityRequest[]>(STORAGE_KEYS.AVAILABILITY_REQUESTS, []);
    const req = all.find((r) => r.id === id);
    if (!req) return null;

    req.status = status;
    req.updated_at = new Date().toISOString();
    if (status === 'NOTIFIED') req.notified_at = new Date().toISOString();
    if (status === 'FULFILLED') req.fulfilled_at = new Date().toISOString();

    setItem(STORAGE_KEYS.AVAILABILITY_REQUESTS, all);
    this.emitChange();

    if (isSupabaseConfigured()) {
      const supabase = getSupabaseClient();
      if (supabase) {
        (supabase.from('availability_requests') as any)
          .update({
            status: req.status,
            notified_at: req.notified_at || null,
            fulfilled_at: req.fulfilled_at || null,
            updated_at: req.updated_at,
          })
          .or(`id.eq.${id},legacy_id.eq.${id}`)
          .then(({ error }: any) => {
            if (error) console.warn('Supabase availability request update error:', error);
          });
      }
    }
    return req;
  }

  // ================= DEMAND REQUESTS ("I WANT THIS") =================
  public getDemandRequests(filter?: {
    buyerId?: string;
    categoryId?: string;
    speciesId?: string;
    taluk?: string;
    status?: string;
  }): DemandRequest[] {
    const all = getItem<DemandRequest[]>(STORAGE_KEYS.DEMAND_REQUESTS, []);
    return all.filter((r) => {
      if (filter?.buyerId && r.buyer_id !== filter.buyerId) return false;
      if (filter?.categoryId && filter.categoryId !== 'ALL' && r.category_id !== filter.categoryId) return false;
      if (filter?.speciesId && filter.speciesId !== 'ALL' && r.species_id !== filter.speciesId) return false;
      if (filter?.taluk && filter.taluk !== 'ALL' && r.taluk && r.taluk !== 'ALL' && r.taluk !== filter.taluk) return false;
      if (filter?.status && filter.status !== 'ALL' && r.status !== filter.status) return false;
      return true;
    }).sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
  }

  public createDemandRequest(payload: {
    buyer_id?: string;
    buyer_name?: string;
    buyer_phone?: string;
    buyer_email?: string;
    product_name: string;
    category_id: string;
    species_id?: string;
    species_name?: string;
    variety_id?: string;
    quantity_wanted: number;
    min_budget?: number;
    max_budget?: number;
    location_id?: string;
    district?: string;
    taluk?: string;
    locality?: string;
    description?: string;
  }): DemandRequest {
    const all = getItem<DemandRequest[]>(STORAGE_KEYS.DEMAND_REQUESTS, []);
    const timestamp = new Date().toISOString();

    const newDemand: DemandRequest = {
      id: `dem_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
      buyer_id: payload.buyer_id,
      buyer_name: payload.buyer_name,
      buyer_phone: payload.buyer_phone,
      buyer_email: payload.buyer_email,
      product_name: payload.product_name,
      category_id: payload.category_id,
      species_id: payload.species_id,
      species_name: payload.species_name,
      variety_id: payload.variety_id,
      quantity_wanted: payload.quantity_wanted,
      min_budget: payload.min_budget,
      max_budget: payload.max_budget,
      location_id: payload.location_id,
      district: payload.district,
      taluk: payload.taluk,
      locality: payload.locality,
      description: payload.description,
      status: 'OPEN',
      created_at: timestamp,
      updated_at: timestamp,
    };

    all.unshift(newDemand);
    setItem(STORAGE_KEYS.DEMAND_REQUESTS, all);
    this.emitChange();

    if (isSupabaseConfigured()) {
      const supabase = getSupabaseClient();
      if (supabase) {
        (supabase.from('demand_requests') as any)
          .upsert({ ...newDemand, legacy_id: newDemand.id })
          .then(({ error }: any) => {
            if (error) console.warn('Supabase demand request upsert error:', error);
          });
      }
    }

    // Operational Admin notification for unfulfilled local demand
    this.createNotification({
      recipient_user_id: 'ADMIN',
      type: 'SYSTEM_ALERT',
      title: 'New Unmet Buyer Demand Registered',
      message: `Buyer requested "${payload.product_name}" (${payload.quantity_wanted} units) in ${payload.taluk || 'DK'}.`,
      related_entity_type: 'DEMAND_REQUEST',
      related_entity_id: newDemand.id,
      action_url: '/admin/demand-requests',
    });

    return newDemand;
  }

  public updateDemandRequestStatus(
    id: string,
    status: DemandRequestStatus
  ): DemandRequest | null {
    const all = getItem<DemandRequest[]>(STORAGE_KEYS.DEMAND_REQUESTS, []);
    const req = all.find((r) => r.id === id);
    if (!req) return null;

    req.status = status;
    req.updated_at = new Date().toISOString();
    if (status === 'MATCHED') req.matched_at = new Date().toISOString();
    if (status === 'FULFILLED') req.fulfilled_at = new Date().toISOString();

    setItem(STORAGE_KEYS.DEMAND_REQUESTS, all);
    this.emitChange();

    if (isSupabaseConfigured()) {
      const supabase = getSupabaseClient();
      if (supabase) {
        (supabase.from('demand_requests') as any)
          .update({
            status: req.status,
            matched_at: req.matched_at || null,
            fulfilled_at: req.fulfilled_at || null,
            updated_at: req.updated_at,
          })
          .or(`id.eq.${id},legacy_id.eq.${id}`)
          .then(({ error }: any) => {
            if (error) console.warn('Supabase demand request update error:', error);
          });
      }
    }
    return req;
  }

  // Aggregated Demand Radar for Breeders (Privacy Preserving)
  public getAggregatedDemand(taluk?: string, categoryId?: string): AggregatedDemandItem[] {
    const demandList = this.getDemandRequests({ taluk, categoryId, status: 'OPEN' });
    const map = new Map<string, AggregatedDemandItem>();

    for (const d of demandList) {
      const cleanTaluk = !d.taluk || d.taluk === 'ALL' ? 'All Coastal Karnataka' : d.taluk;
      const cleanName = (d.product_name || 'Aquatic Specimen').trim();
      const groupKey = `${cleanName.toLowerCase()}_${cleanTaluk.toLowerCase()}`;
      const minBudget = d.min_budget != null ? Number(d.min_budget) : undefined;
      const maxBudget = d.max_budget != null ? Number(d.max_budget) : undefined;

      if (!map.has(groupKey)) {
        map.set(groupKey, {
          key: groupKey,
          product_name: cleanName,
          category_id: d.category_id,
          species_id: d.species_id,
          taluk: cleanTaluk,
          interested_buyers_count: 1,
          total_quantity_wanted: Number(d.quantity_wanted || 1),
          observed_min_budget: minBudget && !Number.isNaN(minBudget) ? minBudget : undefined,
          observed_max_budget: maxBudget && !Number.isNaN(maxBudget) ? maxBudget : undefined,
          latest_request_date: d.created_at,
        });
      } else {
        const item = map.get(groupKey)!;
        item.interested_buyers_count += 1;
        item.total_quantity_wanted += Number(d.quantity_wanted || 1);
        if (minBudget && !Number.isNaN(minBudget) && (!item.observed_min_budget || minBudget < item.observed_min_budget)) {
          item.observed_min_budget = minBudget;
        }
        if (maxBudget && !Number.isNaN(maxBudget) && (!item.observed_max_budget || maxBudget > item.observed_max_budget)) {
          item.observed_max_budget = maxBudget;
        }
      }
    }

    return Array.from(map.values()).sort(
      (a, b) => b.interested_buyers_count - a.interested_buyers_count
    );
  }

  // ================= REQUEST REPORTS / DISPUTES (PHASE 4) =================
  public getRequestReports(filter?: {
    status?: string;
    purchaseRequestId?: string;
    sellerId?: string;
  }): RequestReport[] {
    const all = getItem<RequestReport[]>(STORAGE_KEYS.REQUEST_REPORTS, []);
    return all.filter((r) => {
      if (filter?.status && filter.status !== 'ALL' && r.status !== filter.status) return false;
      if (filter?.purchaseRequestId && r.purchase_request_id !== filter.purchaseRequestId) return false;
      if (filter?.sellerId && r.seller_id !== filter.sellerId) return false;
      return true;
    }).sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
  }

  public createRequestReport(payload: {
    purchase_request_id: string;
    public_request_id: string;
    listing_id: string;
    listing_title: string;
    seller_id: string;
    seller_name: string;
    reporter_id: string;
    reporter_name: string;
    reporter_phone?: string;
    reporter_role: 'BUYER' | 'SELLER';
    reason: any;
    description?: string;
  }): RequestReport {
    const all = getItem<RequestReport[]>(STORAGE_KEYS.REQUEST_REPORTS, []);
    const timestamp = new Date().toISOString();

    const newReport: RequestReport = {
      id: `req_rep_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
      purchase_request_id: payload.purchase_request_id,
      public_request_id: payload.public_request_id,
      listing_id: payload.listing_id,
      listing_title: payload.listing_title,
      seller_id: payload.seller_id,
      seller_name: payload.seller_name,
      reporter_id: payload.reporter_id,
      reporter_name: payload.reporter_name,
      reporter_phone: payload.reporter_phone,
      reporter_role: payload.reporter_role,
      reason: payload.reason,
      description: payload.description,
      status: 'OPEN',
      created_at: timestamp,
      updated_at: timestamp,
    };

    all.unshift(newReport);
    setItem(STORAGE_KEYS.REQUEST_REPORTS, all);

    this.createNotification({
      recipient_user_id: 'ADMIN',
      type: 'REPORT_RECEIVED',
      title: `Purchase Request Dispute Logged (#${payload.public_request_id})`,
      message: `${payload.reporter_name} reported an issue with purchase request #${payload.public_request_id}.`,
      related_entity_type: 'REPORT',
      related_entity_id: newReport.id,
      action_url: '/admin/request-reports',
    });

    return newReport;
  }

  public resolveRequestReport(
    id: string,
    status: RequestReportStatus,
    adminId: string,
    adminNotes?: string
  ): RequestReport | null {
    const all = getItem<RequestReport[]>(STORAGE_KEYS.REQUEST_REPORTS, []);
    const rep = all.find((r) => r.id === id);
    if (!rep) return null;

    rep.status = status;
    rep.resolved_by_admin_id = adminId;
    rep.admin_notes = adminNotes;
    rep.updated_at = new Date().toISOString();
    rep.resolved_at = new Date().toISOString();

    setItem(STORAGE_KEYS.REQUEST_REPORTS, all);
    return rep;
  }

  // ================= OPPORTUNITY ENGINE STORAGE =================
  public getOpportunitySettings(): ScoringWeightsConfig {
    return getItem<ScoringWeightsConfig>(STORAGE_KEYS.OPPORTUNITY_SETTINGS, {
      demandWeight: 25,
      supplyScarcityWeight: 20,
      purchaseIntentWeight: 20,
      unfulfilledDemandWeight: 15,
      trendWeight: 10,
      priceWeight: 5,
      locationWeight: 5,
      minScoreThreshold: 60,
      minSampleThreshold: 5,
      algorithmVersion: 'v1.0',
      updatedAt: new Date().toISOString(),
      updatedBy: 'System Default',
    });
  }

  public saveOpportunitySettings(
    newSettings: ScoringWeightsConfig,
    changedBy: string = 'Admin',
    reason: string = 'Manual weight adjustment'
  ): ScoringWeightsConfig {
    const oldSettings = this.getOpportunitySettings();

    // Increment algorithm version if weights changed
    const currentVerNum = parseFloat(oldSettings.algorithmVersion.replace('v', '')) || 1.0;
    const nextVer = `v${(currentVerNum + 0.1).toFixed(1)}`;

    const updatedSettings: ScoringWeightsConfig = {
      ...newSettings,
      algorithmVersion: nextVer,
      updatedAt: new Date().toISOString(),
      updatedBy: changedBy,
    };

    setItem(STORAGE_KEYS.OPPORTUNITY_SETTINGS, updatedSettings);

    // Record audit log
    const audits = this.getOpportunityWeightAudits();
    const audit: WeightAuditLog = {
      id: `audit_w_${Date.now()}`,
      oldWeights: oldSettings,
      newWeights: updatedSettings,
      changedBy,
      timestamp: new Date().toISOString(),
      reason,
      algorithmVersion: nextVer,
    };
    audits.unshift(audit);
    setItem(STORAGE_KEYS.OPPORTUNITY_WEIGHT_AUDITS, audits);

    return updatedSettings;
  }

  public getOpportunityWeightAudits(): WeightAuditLog[] {
    return getItem<WeightAuditLog[]>(STORAGE_KEYS.OPPORTUNITY_WEIGHT_AUDITS, []);
  }

  public getOpportunityRecords(): OpportunityRecord[] {
    return getItem<OpportunityRecord[]>(STORAGE_KEYS.OPPORTUNITY_RECORDS, []);
  }

  public saveOpportunityRecords(records: OpportunityRecord[]): void {
    setItem(STORAGE_KEYS.OPPORTUNITY_RECORDS, records);
  }

  public updateOpportunityStatus(id: string, status: OpportunityStatus): OpportunityRecord | null {
    const records = this.getOpportunityRecords();
    const target = records.find((r) => r.id === id);
    if (!target) return null;

    target.status = status;
    target.updated_at = new Date().toISOString();
    setItem(STORAGE_KEYS.OPPORTUNITY_RECORDS, records);
    return target;
  }

  public toggleOpportunityWatch(id: string): OpportunityRecord | null {
    const records = this.getOpportunityRecords();
    const target = records.find((r) => r.id === id);
    if (!target) return null;

    target.is_watched = !target.is_watched;
    target.status = target.is_watched ? 'WATCHING' : 'NEW';
    target.updated_at = new Date().toISOString();
    setItem(STORAGE_KEYS.OPPORTUNITY_RECORDS, records);
    return target;
  }

  public addOpportunityNote(id: string, note: string): OpportunityRecord | null {
    const records = this.getOpportunityRecords();
    const target = records.find((r) => r.id === id);
    if (!target) return null;

    target.admin_notes = note;
    target.updated_at = new Date().toISOString();
    setItem(STORAGE_KEYS.OPPORTUNITY_RECORDS, records);
    return target;
  }

  public validateOpportunity(
    id: string,
    validatedBy: string,
    validationNote: string
  ): OpportunityRecord | null {
    const records = this.getOpportunityRecords();
    const target = records.find((r) => r.id === id);
    if (!target) return null;

    target.status = 'VALIDATED';
    target.validation_record = {
      validated_by: validatedBy,
      validated_at: new Date().toISOString(),
      validation_note: validationNote,
    };
    target.updated_at = new Date().toISOString();
    setItem(STORAGE_KEYS.OPPORTUNITY_RECORDS, records);
    return target;
  }

  public getOpportunitySnapshots(): OpportunitySnapshot[] {
    return getItem<OpportunitySnapshot[]>(STORAGE_KEYS.OPPORTUNITY_SNAPSHOTS, []);
  }

  public saveOpportunitySnapshots(snapshots: OpportunitySnapshot[]): void {
    const existing = this.getOpportunitySnapshots();
    const merged = [...existing, ...snapshots];
    // Keep max 500 snapshots
    setItem(STORAGE_KEYS.OPPORTUNITY_SNAPSHOTS, merged.slice(-500));
  }

  // ================= MONETIZATION & PROMOTIONS (PHASE 8) =================
  public getMonetizationSettings(): MonetizationSettings {
    return getItem<MonetizationSettings>(
      STORAGE_KEYS.MONETIZATION_SETTINGS,
      DEFAULT_MONETIZATION_SETTINGS
    );
  }

  public saveMonetizationSettings(
    settings: MonetizationSettings,
    updatedBy: string = 'Admin'
  ): MonetizationSettings {
    const updated: MonetizationSettings = {
      ...settings,
      updated_at: new Date().toISOString(),
      updated_by: updatedBy,
    };
    setItem(STORAGE_KEYS.MONETIZATION_SETTINGS, updated);
    return updated;
  }

  public getPromotionPackages(): PromotionPackage[] {
    return getItem<PromotionPackage[]>(
      STORAGE_KEYS.PROMOTION_PACKAGES,
      DEFAULT_PROMOTION_PACKAGES
    );
  }

  public savePromotionPackages(packages: PromotionPackage[]): void {
    setItem(STORAGE_KEYS.PROMOTION_PACKAGES, packages);
  }

  public getPromotions(): PromotionRecord[] {
    const promotions = getItem<PromotionRecord[]>(STORAGE_KEYS.PROMOTIONS, SEED_PROMOTIONS);
    const now = new Date().toISOString();
    let updated = false;

    // Automatic expiration check for active promotions past end_at
    const evaluated = promotions.map((p) => {
      if (p.status === 'ACTIVE' && p.end_at && p.end_at < now) {
        updated = true;
        this.logPromotionAudit(
          p.id,
          'PROMOTION_AUTO_EXPIRED',
          p.status,
          'EXPIRED',
          'System Auto-Scheduler',
          'Promotion duration completed'
        );
        return {
          ...p,
          status: 'EXPIRED' as PromotionStatus,
          updated_at: now,
        };
      }
      return p;
    });

    if (updated) {
      setItem(STORAGE_KEYS.PROMOTIONS, evaluated);
    }
    return evaluated;
  }

  public getPromotionById(id: string): PromotionRecord | undefined {
    return this.getPromotions().find((p) => p.id === id);
  }

  public getPromotionsBySeller(sellerId: string): PromotionRecord[] {
    return this.getPromotions().filter((p) => p.seller_id === sellerId);
  }

  public createPromotionRequest(data: {
    seller_id: string;
    listing_id?: string;
    promotion_type: PromotionType;
    placement: PromotionPlacement;
    duration_days: number;
    requested_amount_inr: number;
    seller_note?: string;
  }): PromotionRecord {
    const promotions = this.getPromotions();
    const seller = this.getSellerByUserId(data.seller_id);
    const listing = data.listing_id ? this.getListingById(data.listing_id) : undefined;
    const category = listing ? this.getCategories().find((c) => c.id === listing.category_id) : undefined;

    const newId = `prm_${Date.now()}`;
    const newPromotion: PromotionRecord = {
      id: newId,
      seller_id: data.seller_id,
      seller_name: seller?.business_name || 'Hobbyist Seller',
      seller_business_name: seller?.business_name,
      listing_id: data.listing_id,
      listing_title: listing?.title,
      category_id: listing?.category_id,
      category_name: category?.name,
      species_name: listing?.species_id ? this.getSpeciesById(listing.species_id)?.name : undefined,
      variety_name: listing?.variety_id ? this.getVarieties().find((v) => v.id === listing.variety_id)?.name : undefined,
      district: seller?.district || 'Dakshina Kannada',
      taluk: seller?.taluk || 'Mangalore',
      promotion_type: data.promotion_type,
      placement: data.placement,
      duration_days: data.duration_days,
      requested_amount_inr: data.requested_amount_inr,
      approved_amount_inr: data.requested_amount_inr,
      discount_inr: 0,
      is_free_grant: data.requested_amount_inr === 0,
      payment_status: data.requested_amount_inr === 0 ? 'NOT_REQUIRED' : 'PENDING',
      status: 'REQUESTED',
      priority: 5,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
      seller_note: data.seller_note,
    };

    promotions.unshift(newPromotion);
    setItem(STORAGE_KEYS.PROMOTIONS, promotions);

    if (isSupabaseConfigured()) {
      const supabase = getSupabaseClient();
      if (supabase) {
        supabase.from('promotions').upsert({
          legacy_id: newPromotion.id,
          seller_id: newPromotion.seller_id,
          listing_id: newPromotion.listing_id || null,
          package_id: (newPromotion as any).package_id || null,
          promotion_type: newPromotion.promotion_type,
          placement: newPromotion.placement,
          duration_days: newPromotion.duration_days,
          requested_amount_inr: newPromotion.requested_amount_inr,
          approved_amount_inr: newPromotion.approved_amount_inr || 0,
          discount_inr: newPromotion.discount_inr || 0,
          is_free_grant: newPromotion.is_free_grant ?? false,
          payment_status: newPromotion.payment_status || 'PENDING',
          payment_reference: newPromotion.payment_reference || null,
          status: newPromotion.status || 'REQUESTED',
          priority: newPromotion.priority || 5,
          start_at: newPromotion.start_at || null,
          end_at: newPromotion.end_at || null,
          seller_note: newPromotion.seller_note || null,
          updated_at: newPromotion.updated_at,
        } as any).then(({ error }) => {
          if (error) console.warn('Supabase promotion create error:', error);
        });
      }
    }

    this.logPromotionAudit(
      newId,
      'PROMOTION_REQUESTED',
      undefined,
      'REQUESTED',
      seller?.business_name || data.seller_id,
      'Seller requested promotion campaign'
    );

    // Notify admins
    this.createNotification({
      recipient_user_id: 'ADMIN',
      type: 'SYSTEM_ALERT',
      title: 'New Promotion Request',
      message: `${seller?.business_name || 'A seller'} requested a ${data.promotion_type} promotion for ₹${data.requested_amount_inr}.`,
      action_url: '/admin/monetization/requests',
    });

    return newPromotion;
  }

  public updatePromotion(
    id: string,
    updates: Partial<PromotionRecord>,
    changedBy: string = 'Admin',
    reason?: string
  ): PromotionRecord | null {
    const promotions = this.getPromotions();
    const index = promotions.findIndex((p) => p.id === id);
    if (index === -1) return null;

    const old = promotions[index];
    const updatedRecord: PromotionRecord = {
      ...old,
      ...updates,
      updated_at: new Date().toISOString(),
    };

    promotions[index] = updatedRecord;
    setItem(STORAGE_KEYS.PROMOTIONS, promotions);

    if (isSupabaseConfigured()) {
      const supabase = getSupabaseClient();
      if (supabase) {
        (supabase as any).from('promotions').update({
          approved_amount_inr: updatedRecord.approved_amount_inr,
          discount_inr: updatedRecord.discount_inr,
          is_free_grant: updatedRecord.is_free_grant,
          payment_status: updatedRecord.payment_status,
          payment_reference: updatedRecord.payment_reference || null,
          payment_notes: updatedRecord.payment_notes || null,
          payment_confirmed_at: updatedRecord.payment_confirmed_at || null,
          payment_confirmed_by: updatedRecord.payment_confirmed_by || null,
          status: updatedRecord.status,
          priority: updatedRecord.priority,
          start_at: updatedRecord.start_at || null,
          end_at: updatedRecord.end_at || null,
          admin_notes: updatedRecord.admin_notes || null,
          rejection_reason: updatedRecord.rejection_reason || null,
          approved_by: updatedRecord.approved_by || null,
          approved_at: updatedRecord.approved_at || null,
          updated_at: updatedRecord.updated_at,
        }).or(`id.eq.${id},legacy_id.eq.${id}`).then(({ error }: any) => {
          if (error) console.warn('Supabase promotion update error:', error);
        });
      }
    }

    if (updates.status && updates.status !== old.status) {
      this.logPromotionAudit(
        id,
        `STATUS_CHANGED_TO_${updates.status}`,
        old.status,
        updates.status,
        changedBy,
        reason
      );
    }

    return updatedRecord;
  }

  public approvePromotion(
    id: string,
    approvedAmount: number,
    isFree: boolean,
    adminNote: string,
    approvedBy: string = 'Admin'
  ): PromotionRecord | null {
    const target = this.getPromotionById(id);
    if (!target) return null;

    const now = new Date();
    const durationDays = target.duration_days || 7;
    const endAt = new Date(now.getTime() + durationDays * 86400000).toISOString();

    const willActivateDirectly = isFree || approvedAmount === 0 || target.payment_status === 'PAID' || target.payment_status === 'MANUAL_CONFIRMED';
    const newStatus: PromotionStatus = willActivateDirectly ? 'ACTIVE' : 'UNDER_REVIEW';

    const updated = this.updatePromotion(
      id,
      {
        approved_amount_inr: approvedAmount,
        discount_inr: isFree ? target.requested_amount_inr : Math.max(0, target.requested_amount_inr - approvedAmount),
        is_free_grant: isFree,
        payment_status: isFree || approvedAmount === 0 ? 'NOT_REQUIRED' : target.payment_status,
        status: newStatus,
        admin_notes: adminNote,
        approved_by: approvedBy,
        approved_at: now.toISOString(),
        start_at: willActivateDirectly ? now.toISOString() : undefined,
        end_at: willActivateDirectly ? endAt : undefined,
      },
      approvedBy,
      isFree ? 'Approved as Free Community Grant' : `Approved with fee ₹${approvedAmount}`
    );

    if (updated) {
      this.createNotification({
        recipient_user_id: updated.seller_id,
        type: 'SYSTEM_ALERT',
        title: 'Promotion Request Approved',
        message: isFree
          ? `Your promotion request for "${updated.listing_title || 'Listing'}" has been approved as a Free Grant and is now active!`
          : `Your promotion request for "${updated.listing_title || 'Listing'}" was approved for ₹${approvedAmount}. Please coordinate offline payment with Admin to activate.`,
        action_url: '/seller/promotions',
      });
    }

    return updated;
  }

  public recordManualPayment(
    promotionId: string,
    amount: number,
    reference: string,
    notes: string,
    adminName: string = 'Admin'
  ): PromotionRecord | null {
    const promotion = this.getPromotionById(promotionId);
    if (!promotion) return null;

    const now = new Date();
    const durationDays = promotion.duration_days || 7;
    const endAt = new Date(now.getTime() + durationDays * 86400000).toISOString();

    const updated = this.updatePromotion(
      promotionId,
      {
        payment_status: 'MANUAL_CONFIRMED',
        payment_reference: reference,
        payment_notes: notes,
        payment_confirmed_at: now.toISOString(),
        payment_confirmed_by: adminName,
        status: 'ACTIVE',
        start_at: promotion.start_at || now.toISOString(),
        end_at: promotion.end_at || endAt,
      },
      adminName,
      `Manual payment confirmed: ₹${amount} (${reference})`
    );

    // Write to Revenue Ledger
    this.addRevenueRecord({
      revenue_source: 'PROMOTION',
      promotion_id: promotionId,
      seller_id: promotion.seller_id,
      seller_name: promotion.seller_business_name || promotion.seller_name,
      amount_inr: amount,
      currency: 'INR',
      payment_status: 'PAID',
      payment_date: now.toISOString().split('T')[0],
      recorded_by: adminName,
      reference_note: reference ? `${reference} - ${notes}` : notes,
      invoice_number: `INV-${now.getFullYear()}-${String(Date.now()).slice(-4)}`,
    });

    if (updated) {
      this.createNotification({
        recipient_user_id: updated.seller_id,
        type: 'SYSTEM_ALERT',
        title: 'Promotion Payment Confirmed',
        message: `Your payment of ₹${amount} for "${updated.listing_title || 'Listing'}" has been confirmed. Your campaign is now ACTIVE!`,
        action_url: '/seller/promotions',
      });
    }

    return updated;
  }

  public pausePromotion(id: string, reason: string, adminName: string = 'Admin'): PromotionRecord | null {
    return this.updatePromotion(id, { status: 'PAUSED', paused_reason: reason }, adminName, `Paused: ${reason}`);
  }

  public resumePromotion(id: string, adminName: string = 'Admin'): PromotionRecord | null {
    return this.updatePromotion(id, { status: 'ACTIVE', paused_reason: undefined }, adminName, 'Resumed campaign');
  }

  public expirePromotion(id: string, adminName: string = 'Admin'): PromotionRecord | null {
    return this.updatePromotion(id, { status: 'EXPIRED' }, adminName, 'Manually expired campaign');
  }

  public cancelPromotion(id: string, reason: string, adminName: string = 'Admin'): PromotionRecord | null {
    return this.updatePromotion(id, { status: 'CANCELLED', cancellation_reason: reason }, adminName, `Cancelled: ${reason}`);
  }

  public refundPromotion(id: string, amount: number, reason: string, adminName: string = 'Admin'): PromotionRecord | null {
    const promotion = this.getPromotionById(id);
    if (!promotion) return null;

    const updated = this.updatePromotion(
      id,
      {
        payment_status: 'REFUNDED',
        status: 'CANCELLED',
        refund_amount_inr: amount,
        refund_reason: reason,
      },
      adminName,
      `Refunded ₹${amount}: ${reason}`
    );

    // Record negative ledger entry for refund
    this.addRevenueRecord({
      revenue_source: 'PROMOTION',
      promotion_id: id,
      seller_id: promotion.seller_id,
      seller_name: promotion.seller_business_name || promotion.seller_name,
      amount_inr: -Math.abs(amount),
      currency: 'INR',
      payment_status: 'REFUNDED',
      payment_date: new Date().toISOString().split('T')[0],
      recorded_by: adminName,
      reference_note: `Refund: ${reason}`,
      invoice_number: `REF-${new Date().getFullYear()}-${String(Date.now()).slice(-4)}`,
    });

    return updated;
  }

  // Retrieve active moderated promotions for marketplace public slots
  public getActivePromotionsByPlacement(
    placement: PromotionPlacement,
    categoryId?: string,
    taluk?: string
  ): PromotionRecord[] {
    const settings = this.getMonetizationSettings();
    if (!settings.sponsored_listings_enabled && !settings.seller_promotions_enabled) {
      return [];
    }

    const all = this.getPromotions();
    const approvedListings = this.getApprovedPublicListings();
    const approvedListingIds = new Set(approvedListings.map((l) => l.id));
    const approvedSellers = this.getApprovedSellers();
    const approvedSellerIds = new Set(approvedSellers.map((s) => s.user_id));

    return all.filter((p) => {
      if (p.status !== 'ACTIVE') return false;
      if (p.placement !== placement && p.placement !== 'HOMEPAGE') return false;

      // Ensure seller is approved
      if (!approvedSellerIds.has(p.seller_id)) return false;

      // If listing promotion, ensure listing is active, approved, and in stock
      if (p.listing_id) {
        if (!approvedListingIds.has(p.listing_id)) return false;
        const listing = approvedListings.find((l) => l.id === p.listing_id);
        if (!listing || listing.stock_quantity <= 0 || listing.status === 'OUT_OF_STOCK') {
          return false;
        }
      }

      // Category matching if specified
      if (categoryId && categoryId !== 'ALL' && p.category_id && p.category_id !== categoryId) {
        return false;
      }

      // Location matching if specified
      if (taluk && taluk !== 'ALL' && p.taluk && p.taluk.toLowerCase() !== taluk.toLowerCase()) {
        return false;
      }

      return true;
    }).sort((a, b) => (a.priority || 5) - (b.priority || 5));
  }

  // ================= REVENUE LEDGER =================
  public getRevenueRecords(): RevenueRecord[] {
    return getItem<RevenueRecord[]>(STORAGE_KEYS.REVENUE_RECORDS, SEED_REVENUE_RECORDS);
  }

  public addRevenueRecord(data: Omit<RevenueRecord, 'id' | 'recorded_at'>): RevenueRecord {
    const records = this.getRevenueRecords();
    const newRecord: RevenueRecord = {
      ...data,
      id: `rev_${Date.now()}`,
      recorded_at: new Date().toISOString(),
    };
    records.unshift(newRecord);
    setItem(STORAGE_KEYS.REVENUE_RECORDS, records);

    if (isSupabaseConfigured()) {
      const supabase = getSupabaseClient();
      if (supabase) {
        supabase.from('revenue_records').insert({
          legacy_id: newRecord.id,
          invoice_number: newRecord.invoice_number,
          promotion_id: newRecord.promotion_id || null,
          seller_id: newRecord.seller_id,
          amount_inr: newRecord.amount_inr,
          payment_method: 'MANUAL_UPI',
          payment_reference: newRecord.reference_note || 'UPI_OFFLINE',
          payment_status: newRecord.payment_status,
          revenue_source: newRecord.revenue_source || 'PROMOTION',
          issued_at: newRecord.recorded_at,
        } as any).then(({ error }) => {
          if (error) console.warn('Supabase revenue record insert error:', error);
        });
      }
    }

    return newRecord;
  }

  // ================= PROMOTION AUDIT LOGS =================
  public getPromotionAudits(): PromotionAuditLog[] {
    return getItem<PromotionAuditLog[]>(STORAGE_KEYS.PROMOTION_AUDITS, SEED_PROMOTION_AUDITS);
  }

  public logPromotionAudit(
    promotionId: string,
    action: string,
    oldStatus: PromotionStatus | undefined,
    newStatus: PromotionStatus | undefined,
    changedBy: string,
    reason?: string
  ): void {
    const audits = this.getPromotionAudits();
    const newAudit: PromotionAuditLog = {
      id: `paud_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
      promotion_id: promotionId,
      action,
      old_status: oldStatus,
      new_status: newStatus,
      changed_by: changedBy,
      timestamp: new Date().toISOString(),
      reason,
    };
    audits.unshift(newAudit);
    setItem(STORAGE_KEYS.PROMOTION_AUDITS, audits.slice(0, 500));
  }

  // ================= PROMOTION FEEDBACK =================
  public getPromotionFeedback(): SellerPromotionFeedback[] {
    return getItem<SellerPromotionFeedback[]>(STORAGE_KEYS.SELLER_PROMOTION_FEEDBACK, []);
  }

  public savePromotionFeedback(
    feedback: Omit<SellerPromotionFeedback, 'id' | 'submitted_at'>
  ): SellerPromotionFeedback {
    const all = this.getPromotionFeedback();
    const newFb: SellerPromotionFeedback = {
      ...feedback,
      id: `pfb_${Date.now()}`,
      submitted_at: new Date().toISOString(),
    };
    all.unshift(newFb);
    setItem(STORAGE_KEYS.SELLER_PROMOTION_FEEDBACK, all);
    return newFb;
  }

  // Reset database to seed
  public resetToSeed(): void {
    localStorage.removeItem(STORAGE_KEYS.USERS);
    localStorage.removeItem(STORAGE_KEYS.BUYERS);
    localStorage.removeItem(STORAGE_KEYS.SELLERS);
    localStorage.removeItem(STORAGE_KEYS.CATEGORIES);
    localStorage.removeItem(STORAGE_KEYS.LOCATIONS);
    localStorage.removeItem(STORAGE_KEYS.SPECIES);
    localStorage.removeItem(STORAGE_KEYS.VARIETIES);
    localStorage.removeItem(STORAGE_KEYS.AUDIT_LOGS);
    localStorage.removeItem(STORAGE_KEYS.LISTINGS);
    localStorage.removeItem(STORAGE_KEYS.WISHLIST);
    localStorage.removeItem(STORAGE_KEYS.CART);
    localStorage.removeItem(STORAGE_KEYS.ANALYTICS_EVENTS);
    localStorage.removeItem(STORAGE_KEYS.REPORTS);
    localStorage.removeItem(STORAGE_KEYS.NOTIFICATIONS);
    localStorage.removeItem(STORAGE_KEYS.PURCHASE_REQUESTS);
    localStorage.removeItem(STORAGE_KEYS.AVAILABILITY_REQUESTS);
    localStorage.removeItem(STORAGE_KEYS.DEMAND_REQUESTS);
    localStorage.removeItem(STORAGE_KEYS.REQUEST_REPORTS);
    this.initialized = false;
    this.initDatabase();
  }
}

export const dbService = new DatabaseService();

