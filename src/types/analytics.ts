export type AnalyticsEventType =
  | 'PAGE_VIEW'
  | 'SEARCH'
  | 'PRODUCT_VIEW'
  | 'CATEGORY_VIEW'
  | 'SELLER_VIEW'
  | 'LOGIN'
  | 'SIGNUP'
  | 'LOCATION_SELECTED'
  | 'WISHLIST_ADD'
  | 'WISHLIST_REMOVE'
  | 'CART_ADD'
  | 'CART_REMOVE'
  | 'CART_QUANTITY_CHANGE'
  | 'CART_VIEW'
  | 'BUY_NOW'
  | 'SELLER_CONTACT'
  | 'WHATSAPP_CLICK';

export type DeviceType = 'MOBILE' | 'TABLET' | 'DESKTOP';

export interface AnalyticsEvent {
  event_id: string;
  event_type: AnalyticsEventType;
  timestamp: string; // ISO 8601
  anonymous_user_id: string;
  session_id: string;
  user_id?: string;
  product_id?: string;
  seller_id?: string;
  category_id?: string;
  species_id?: string;
  variety_id?: string;
  location_id?: string;
  taluk?: string;
  locality?: string;
  price?: number;
  device_type: DeviceType;
  source?: string;
  metadata?: Record<string, any>;
}
