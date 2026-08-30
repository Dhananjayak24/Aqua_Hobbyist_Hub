import { AnalyticsEvent, AnalyticsEventType, DeviceType } from '../types/analytics';
import { dbService } from './dbService';

function getOrGenerateAnonymousId(): string {
  const KEY = 'ahh_anonymous_uid';
  let uid = localStorage.getItem(KEY);
  if (!uid) {
    uid = 'anon_' + Math.random().toString(36).substring(2, 15) + Date.now().toString(36);
    localStorage.setItem(KEY, uid);
  }
  return uid;
}

function getOrGenerateSessionId(): string {
  const KEY = 'ahh_session_id';
  let sid = sessionStorage.getItem(KEY);
  if (!sid) {
    sid = 'sess_' + Math.random().toString(36).substring(2, 11) + Date.now().toString(36);
    sessionStorage.setItem(KEY, sid);
  }
  return sid;
}

function detectDevice(): DeviceType {
  const width = window.innerWidth;
  if (width < 768) return 'MOBILE';
  if (width < 1024) return 'TABLET';
  return 'DESKTOP';
}

class AnalyticsService {
  private anonymousId: string;
  private sessionId: string;
  private currentUserId?: string;

  constructor() {
    this.anonymousId = getOrGenerateAnonymousId();
    this.sessionId = getOrGenerateSessionId();
  }

  public setAuthenticatedUser(userId?: string): void {
    this.currentUserId = userId;
  }

  public track(
    eventType: AnalyticsEventType,
    payload: {
      productId?: string;
      sellerId?: string;
      categoryId?: string;
      speciesId?: string;
      varietyId?: string;
      locationId?: string;
      taluk?: string;
      locality?: string;
      price?: number;
      source?: string;
      metadata?: Record<string, any>;
    } = {}
  ): void {
    try {
      const event: AnalyticsEvent = {
        event_id: 'evt_' + Date.now().toString(36) + '_' + Math.random().toString(36).substring(2, 7),
        event_type: eventType,
        timestamp: new Date().toISOString(),
        anonymous_user_id: this.anonymousId,
        session_id: this.sessionId,
        user_id: this.currentUserId, // Safe user ID, never email or phone
        product_id: payload.productId,
        seller_id: payload.sellerId,
        category_id: payload.categoryId,
        species_id: payload.speciesId,
        variety_id: payload.varietyId,
        location_id: payload.locationId,
        taluk: payload.taluk,
        locality: payload.locality,
        price: payload.price,
        device_type: detectDevice(),
        source: payload.source || window.location.pathname,
        metadata: payload.metadata,
      };

      dbService.logAnalyticsEvent(event);
    } catch (err) {
      console.warn('Analytics tracking error:', err);
    }
  }

  public trackPageView(path: string, metadata?: Record<string, any>): void {
    this.track('PAGE_VIEW', { source: path, metadata });
  }

  public trackLocationSelected(taluk: string, locality?: string, locationId?: string): void {
    this.track('LOCATION_SELECTED', { taluk, locality, locationId });
  }

  public trackProductView(
    productId: string,
    payload: { sellerId?: string; categoryId?: string; speciesId?: string; price?: number } = {}
  ): void {
    this.track('PRODUCT_VIEW', {
      productId,
      sellerId: payload.sellerId,
      categoryId: payload.categoryId,
      speciesId: payload.speciesId,
      price: payload.price,
    });
  }

  public trackSearch(
    keyword: string,
    metadata: {
      results_count?: number;
      zero_results?: boolean;
      category_id?: string;
      taluk?: string;
      sort?: string;
      radius_km?: number;
    } = {}
  ): void {
    this.track('SEARCH', {
      metadata: {
        search_keyword: keyword,
        normalized_keyword: keyword.trim().toLowerCase(),
        ...metadata,
      },
    });
  }

  public trackSellerView(sellerId: string, metadata?: Record<string, any>): void {
    this.track('SELLER_VIEW', { sellerId, metadata });
  }

  public trackCategoryView(categoryId: string): void {
    this.track('CATEGORY_VIEW', { categoryId });
  }

  public trackAuthEvent(type: 'LOGIN' | 'SIGNUP', role: string): void {
    this.track(type, { metadata: { role } });
  }

  public trackBuyNowClick(payload: {
    productId: string;
    sellerId: string;
    categoryId?: string;
    speciesId?: string;
    price?: number;
    quantity?: number;
  }): void {
    this.track('BUY_NOW_CLICK', {
      productId: payload.productId,
      sellerId: payload.sellerId,
      categoryId: payload.categoryId,
      speciesId: payload.speciesId,
      price: payload.price,
      metadata: { quantity: payload.quantity },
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
  }): void {
    this.track('PURCHASE_REQUEST_CREATED', {
      productId: payload.productId,
      sellerId: payload.sellerId,
      categoryId: payload.categoryId,
      speciesId: payload.speciesId,
      varietyId: payload.varietyId,
      price: payload.price,
      taluk: payload.taluk,
      metadata: {
        purchase_request_id: payload.purchaseRequestId,
        quantity: payload.quantity,
        total_value: payload.price * payload.quantity,
      },
    });
  }

  public trackWhatsAppClick(payload: {
    sellerId: string;
    productId?: string;
    purchaseRequestId?: string;
    source?: string;
  }): void {
    this.track('WHATSAPP_CLICK', {
      sellerId: payload.sellerId,
      productId: payload.productId,
      source: payload.source || 'MARKETPLACE',
      metadata: { purchase_request_id: payload.purchaseRequestId },
    });
  }

  public trackSellerPhoneClick(payload: {
    sellerId: string;
    productId?: string;
    purchaseRequestId?: string;
  }): void {
    this.track('SELLER_PHONE_CLICK', {
      sellerId: payload.sellerId,
      productId: payload.productId,
      metadata: { purchase_request_id: payload.purchaseRequestId },
    });
  }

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
      price: payload.maxBudget,
      metadata: {
        product_title: payload.productTitle,
        quantity: payload.quantity,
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
      price: payload.maxBudget,
      metadata: {
        product_name: payload.productName,
        quantity: payload.quantity,
        min_budget: payload.minBudget,
        max_budget: payload.maxBudget,
      },
    });
  }
}

export const analyticsService = new AnalyticsService();

