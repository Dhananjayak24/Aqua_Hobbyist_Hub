export type PromotionType =
  | 'BOOST_LISTING'
  | 'FEATURED_LISTING'
  | 'FEATURED_SELLER'
  | 'CATEGORY_SPOTLIGHT'
  | 'LOCATION_SPOTLIGHT'
  | 'HOMEPAGE_FEATURE';

export type PromotionStatus =
  | 'REQUESTED'
  | 'UNDER_REVIEW'
  | 'APPROVED'
  | 'ACTIVE'
  | 'PAUSED'
  | 'EXPIRED'
  | 'REJECTED'
  | 'CANCELLED';

export type PaymentStatus =
  | 'NOT_REQUIRED'
  | 'PENDING'
  | 'MANUAL_CONFIRMED'
  | 'PAID'
  | 'REFUNDED'
  | 'FAILED';

export type PromotionPlacement =
  | 'HOMEPAGE'
  | 'SEARCH_RESULTS'
  | 'CATEGORY_PAGE'
  | 'LOCATION_PAGE'
  | 'PRODUCT_DETAIL';

export interface PromotionPackage {
  id: string;
  name: string;
  promotion_type: PromotionType;
  duration_days: number;
  base_price_inr: number;
  description: string;
  placement: PromotionPlacement;
  badge_label: string;
  is_active: boolean;
  features: string[];
}

export interface PromotionRecord {
  id: string;
  seller_id: string;
  seller_name?: string;
  seller_business_name?: string;
  listing_id?: string;
  listing_title?: string;
  category_id?: string;
  category_name?: string;
  species_id?: string;
  species_name?: string;
  variety_id?: string;
  variety_name?: string;
  district?: string;
  taluk?: string;

  promotion_type: PromotionType;
  placement: PromotionPlacement;
  duration_days: number;

  requested_amount_inr: number;
  approved_amount_inr: number;
  discount_inr: number;
  is_free_grant: boolean;

  payment_status: PaymentStatus;
  payment_reference?: string;
  payment_notes?: string;
  payment_confirmed_at?: string;
  payment_confirmed_by?: string;

  status: PromotionStatus;
  priority: number; // 1 (highest) to 10

  start_at?: string;
  end_at?: string;
  created_at: string;
  updated_at: string;

  seller_note?: string;
  admin_notes?: string;
  rejection_reason?: string;
  paused_reason?: string;
  cancellation_reason?: string;
  refund_reason?: string;
  refund_amount_inr?: number;

  approved_by?: string;
  approved_at?: string;
}

export interface PromotionPerformance {
  promotion_id: string;
  impressions: number;
  clicks: number;
  ctr: number; // percentage, e.g. 3.4
  product_views: number;
  wishlist_adds: number;
  cart_adds: number;
  buy_now_clicks: number;
  purchase_requests: number;
  whatsapp_clicks: number;
  seller_phone_clicks: number;
  sample_size_limited: boolean; // true if impressions < 100
}

export interface MonetizationSettings {
  // Feature Flags
  sponsored_listings_enabled: boolean;
  seller_promotions_enabled: boolean;
  ads_enabled: boolean;
  seller_premium_enabled: boolean;
  manual_payments_enabled: boolean;

  // Placement Caps
  max_homepage_sponsored_listings: number;
  max_search_sponsored_listings: number;
  max_category_sponsored_listings: number;
  max_featured_sellers: number;
  max_active_promotions_per_seller: number;

  // Small Sample Warning Threshold
  min_sample_impressions_threshold: number; // default 100

  // AdSense Config
  adsense_publisher_id: string;
  adsense_auto_ads_enabled: boolean;
  adsense_status: 'NOT_CONFIGURED' | 'CONFIGURED' | 'ACTIVE' | 'PAUSED' | 'ERROR';
  adsense_ad_slots: {
    homepage_banner_slot_id?: string;
    category_sidebar_slot_id?: string;
    search_bottom_slot_id?: string;
    product_detail_slot_id?: string;
  };

  // Platform Business Identity
  business_name: string;
  support_email: string;
  business_contact: string;
  currency: string; // 'INR'

  updated_at: string;
  updated_by: string;
}

export type RevenueSource = 'PROMOTION' | 'ADSENSE' | 'OTHER';

export interface RevenueRecord {
  id: string;
  revenue_source: RevenueSource;
  promotion_id?: string;
  seller_id?: string;
  seller_name?: string;
  amount_inr: number;
  currency: string;
  payment_status: PaymentStatus;
  recorded_at: string;
  payment_date: string;
  recorded_by: string;
  reference_note?: string;
  invoice_number?: string;
}

export interface PromotionAuditLog {
  id: string;
  promotion_id: string;
  action: string;
  old_status?: PromotionStatus;
  new_status?: PromotionStatus;
  changed_by: string;
  timestamp: string;
  reason?: string;
}

export interface SellerPromotionFeedback {
  id: string;
  promotion_id: string;
  seller_id: string;
  was_useful: boolean;
  satisfaction_score: number; // 1 to 5
  feedback_note?: string;
  submitted_at: string;
}

export interface MonetizationOverviewStats {
  total_revenue_inr: number;
  promotion_revenue_inr: number;
  adsense_revenue_inr: number;
  active_promotions_count: number;
  pending_requests_count: number;
  expired_promotions_count: number;
  promoted_listings_count: number;
  featured_sellers_count: number;
  total_promotion_impressions: number;
  total_promotion_clicks: number;
  overall_promotion_ctr: number;
  total_purchase_requests_generated: number;
  total_whatsapp_clicks_generated: number;
  adsense_status: 'NOT_CONFIGURED' | 'CONFIGURED' | 'ACTIVE' | 'PAUSED' | 'ERROR';
}
