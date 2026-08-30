import { ListingUnitType } from './listing';

export type PurchaseRequestStatus =
  | 'REQUESTED'
  | 'SELLER_VIEWED'
  | 'SELLER_RESPONDED'
  | 'ACCEPTED'
  | 'REJECTED'
  | 'CANCELLED_BY_BUYER'
  | 'CANCELLED_BY_SELLER'
  | 'COMPLETED'
  | 'EXPIRED';

export interface PurchaseRequestTimelineEvent {
  status: PurchaseRequestStatus;
  date: string;
  note?: string;
  actor: 'BUYER' | 'SELLER' | 'ADMIN' | 'SYSTEM';
}

export interface PurchaseRequest {
  id: string;
  public_request_id: string; // e.g. AHK-1001
  listing_id: string;
  seller_id: string;
  seller_name: string;
  seller_phone?: string;
  buyer_id: string;
  buyer_name: string;
  buyer_phone?: string;
  buyer_email?: string;
  
  // Product Snapshot
  product_title: string;
  product_image: string;
  category_id: string;
  species_id?: string;
  variety_id?: string;
  unit_type: ListingUnitType;
  
  // Quantity & Financial Snapshot (Immutable price at request time)
  quantity: number;
  price_at_request: number; // Unit price when requested
  original_price_at_request?: number;
  discount_at_request?: number;

  // Buyer Coarse Location (Privacy Preserving)
  buyer_location_id?: string;
  buyer_district?: string;
  buyer_taluk?: string;
  buyer_locality?: string;

  // Message & Responses
  buyer_message?: string;
  seller_response_note?: string;
  rejection_reason?: string;
  cancellation_reason?: string;
  cancelled_by?: 'BUYER' | 'SELLER' | 'ADMIN' | 'SYSTEM';

  // Status & Timestamps
  status: PurchaseRequestStatus;
  created_at: string;
  updated_at: string;
  seller_viewed_at?: string;
  seller_response_at?: string;
  completed_at?: string;
  cancelled_at?: string;

  // Real-time Event Timeline Log
  timeline: PurchaseRequestTimelineEvent[];
}

export const PURCHASE_REQUEST_STATUS_LABELS: Record<PurchaseRequestStatus, string> = {
  REQUESTED: 'Purchase Requested',
  SELLER_VIEWED: 'Viewed by Breeder',
  SELLER_RESPONDED: 'Breeder Responded',
  ACCEPTED: 'Accepted by Breeder',
  REJECTED: 'Declined by Breeder',
  CANCELLED_BY_BUYER: 'Cancelled by Buyer',
  CANCELLED_BY_SELLER: 'Cancelled by Breeder',
  COMPLETED: 'Reported Completed',
  EXPIRED: 'Expired',
};
