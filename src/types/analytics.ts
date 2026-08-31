export type AnalyticsEventType =
  // Session / Traffic
  | 'SESSION_STARTED'
  | 'PAGE_VIEW'
  | 'SESSION_ENDED'

  // Authentication
  | 'SIGNUP_STARTED'
  | 'SIGNUP_COMPLETED'
  | 'LOGIN'
  | 'LOGOUT'
  | 'PHONE_VERIFIED'
  | 'LOCATION_SELECTED'

  // Discovery
  | 'SEARCH'
  | 'SEARCH_RESULT_VIEW'
  | 'ZERO_RESULT_SEARCH'
  | 'SEARCH_FILTER_APPLIED'
  | 'SORT_APPLIED'
  | 'CATEGORY_VIEW'
  | 'SPECIES_VIEW'
  | 'VARIETY_VIEW'
  | 'SELLER_VIEW'
  | 'PRODUCT_VIEW'
  | 'OUT_OF_STOCK_VIEW'

  // Interest
  | 'WISHLIST_ADD'
  | 'WISHLIST_REMOVE'
  | 'CART_ADD'
  | 'CART_REMOVE'
  | 'CART_QUANTITY_CHANGE'
  | 'CART_VIEW'

  // Purchase Intent
  | 'BUY_NOW_CLICK'
  | 'PURCHASE_REQUEST_STARTED'
  | 'PURCHASE_REQUEST_CREATED'

  // Seller Interaction
  | 'PURCHASE_REQUEST_VIEWED'
  | 'PURCHASE_REQUEST_ACCEPTED'
  | 'PURCHASE_REQUEST_REJECTED'
  | 'PURCHASE_REQUEST_CANCELLED'
  | 'PURCHASE_REQUEST_COMPLETED'
  | 'SELLER_PHONE_CLICK'
  | 'WHATSAPP_CLICK'

  // Demand
  | 'AVAILABILITY_REQUEST_CREATED'
  | 'AVAILABILITY_REQUEST_CANCELLED'
  | 'DEMAND_REQUEST_CREATED'
  | 'DEMAND_REQUEST_MATCHED'

  // Operational & Admin
  | 'REPORT_CREATED'
  | 'NOTIFICATION_OPENED'
  | 'NOTIFICATION_CLICKED'
  | 'LISTING_CREATED'
  | 'LISTING_SUBMITTED'
  | 'LISTING_EDITED'
  | 'STOCK_UPDATED'
  | 'LISTING_DEACTIVATED'

  // Monetization & Sponsored Placements (Phase 8)
  | 'PROMOTION_IMPRESSION'
  | 'PROMOTION_CLICK'
  | 'PROMOTION_DETAIL_VIEW'
  | 'PROMOTION_CONTACT_CLICK'
  | 'PROMOTION_WHATSAPP_CLICK'
  | 'PROMOTION_BUY_NOW'
  | 'PROMOTION_PURCHASE_REQUEST'

  // Backward Compatibility
  | 'BUY_NOW'
  | 'SELLER_CONTACT'
  | 'SIGNUP';

export type ActorType = 'BUYER' | 'SELLER' | 'ADMIN' | 'ANONYMOUS';

export type DeviceType = 'MOBILE' | 'TABLET' | 'DESKTOP';

export type PageType =
  | 'HOME'
  | 'SEARCH'
  | 'PRODUCT_DETAIL'
  | 'CATEGORY'
  | 'SELLER_PROFILE'
  | 'CART'
  | 'WISHLIST'
  | 'BUYER_DASHBOARD'
  | 'SELLER_DASHBOARD'
  | 'ADMIN'
  | 'OTHER';

export type TrafficSource =
  | 'DIRECT'
  | 'ORGANIC'
  | 'SOCIAL'
  | 'REFERRAL'
  | 'CAMPAIGN'
  | 'UNKNOWN';

export interface AnalyticsEvent {
  // Core Identifiers & Version
  event_id: string;
  event_name: AnalyticsEventType;
  event_type?: AnalyticsEventType; // Alias for backward compatibility
  event_version: number; // e.g. 1
  timestamp: string; // ISO 8601 UTC

  // Session & Identity
  session_id: string;
  anonymous_id?: string;
  anonymous_user_id: string; // Alias
  user_id?: string; // Internal user ID only - NEVER raw phone or email
  actor_type: ActorType;
  self_activity?: boolean; // True if seller views own item / request

  // Analytical Flags
  is_test?: boolean;
  is_admin?: boolean;
  is_seller?: boolean;
  is_duplicate?: boolean;
  is_first_session?: boolean;
  is_returning_session?: boolean;

  // Navigation & Traffic Context
  page_url?: string;
  page_type?: PageType;
  referrer?: string;
  traffic_source?: TrafficSource;
  utm_source?: string;
  utm_medium?: string;
  utm_campaign?: string;
  utm_term?: string;
  utm_content?: string;

  // Technical Environment
  device_type: DeviceType;
  browser?: string;
  operating_system?: string;

  // Geographic & Location Context (Minimally coarse)
  location_id?: string;
  district?: string;
  taluk?: string;
  town?: string;
  locality?: string;
  latitude_coarse?: number;
  longitude_coarse?: number;

  // Entity References
  listing_id?: string;
  product_id?: string; // Alias
  seller_id?: string;
  category_id?: string;
  species_id?: string;
  variety_id?: string;
  purchase_request_id?: string;
  availability_request_id?: string;
  demand_request_id?: string;

  // Search Context
  search_query?: string;
  normalized_search_query?: string;
  result_count?: number;
  zero_results?: boolean;

  // Commercial & Financial Snapshot
  price?: number;
  quantity?: number;
  price_range?: {
    min?: number;
    max?: number;
  };

  // Monetization & Sponsored Placements
  promotion_id?: string;
  placement?: string;
  event_source?: 'ORGANIC' | 'SPONSORED' | 'DIRECT' | 'REFERRAL' | 'UNKNOWN';
  attribution_type?: string;

  // Safe Size-Limited Metadata
  source?: string;
  metadata?: Record<string, any>;
}

export interface EventValidationIssue {
  code: string;
  message: string;
  severity: 'ERROR' | 'WARNING';
}

export interface AnalyticsHealthReport {
  total_events: number;
  events_today: number;
  events_this_week: number;
  successful_writes: number;
  failed_writes: number;
  last_event_timestamp?: string;
  event_types_count: Record<string, number>;
  actor_breakdown: {
    buyer: number;
    seller: number;
    admin: number;
    anonymous: number;
  };
  quality_flags: {
    missing_required_fields: number;
    seller_self_activity: number;
    admin_activity: number;
    test_events: number;
    duplicate_warnings: number;
    zero_result_searches: number;
  };
  anomalies: {
    id: string;
    level: 'INFO' | 'WARNING' | 'ALERT';
    title: string;
    description: string;
  }[];
}

export interface AnalyticsFilterParams {
  event_name?: string;
  actor_type?: string;
  district?: string;
  taluk?: string;
  category_id?: string;
  species_id?: string;
  is_test?: boolean;
  date_from?: string;
  date_to?: string;
  search_query?: string;
}
