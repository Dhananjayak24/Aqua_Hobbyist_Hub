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
  | 'BUY_NOW_CLICK'
  | 'SELLER_CONTACT'
  | 'SELLER_PHONE_CLICK'
  | 'WHATSAPP_CLICK'
  | 'PURCHASE_REQUEST_CREATED'
  | 'PURCHASE_REQUEST_VIEWED'
  | 'PURCHASE_REQUEST_ACCEPTED'
  | 'PURCHASE_REQUEST_REJECTED'
  | 'PURCHASE_REQUEST_CANCELLED'
  | 'PURCHASE_REQUEST_COMPLETED'
  | 'AVAILABILITY_REQUEST_CREATED'
  | 'AVAILABILITY_REQUEST_CANCELLED'
  | 'DEMAND_REQUEST_CREATED'
  | 'DEMAND_REQUEST_MATCHED';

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
  purchase_request_id?: string;
  category_id?: string;
  species_id?: string;
  variety_id?: string;
  location_id?: string;
  taluk?: string;
  locality?: string;
  price?: number;
  quantity?: number;
  device_type: DeviceType;
  source?: string;
  metadata?: Record<string, any>;
}
