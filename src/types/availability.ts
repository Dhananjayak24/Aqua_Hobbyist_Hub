export type AvailabilityRequestStatus =
  | 'ACTIVE'
  | 'NOTIFIED'
  | 'FULFILLED'
  | 'CANCELLED'
  | 'EXPIRED';

export interface AvailabilityRequest {
  id: string;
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
  
  // Coarse Location
  location_id?: string;
  district?: string;
  taluk?: string;
  locality?: string;

  note?: string;
  status: AvailabilityRequestStatus;
  
  created_at: string;
  updated_at: string;
  notified_at?: string;
  fulfilled_at?: string;
}

export const AVAILABILITY_STATUS_LABELS: Record<AvailabilityRequestStatus, string> = {
  ACTIVE: 'Waiting for Stock',
  NOTIFIED: 'Notified (Stock Restocked)',
  FULFILLED: 'Fulfilled',
  CANCELLED: 'Cancelled',
  EXPIRED: 'Expired',
};
