export type DemandRequestStatus =
  | 'OPEN'
  | 'MATCHED'
  | 'FULFILLED'
  | 'CANCELLED'
  | 'EXPIRED';

export interface DemandRequest {
  id: string;
  buyer_id?: string;
  buyer_name?: string;
  buyer_phone?: string;
  buyer_email?: string;

  product_name: string; // e.g. "Blue Moscow Guppy Show Pair", "Tissue Culture Cryptocoryne"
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
  status: DemandRequestStatus;

  created_at: string;
  updated_at: string;
  matched_at?: string;
  fulfilled_at?: string;
}

export const DEMAND_STATUS_LABELS: Record<DemandRequestStatus, string> = {
  OPEN: 'Open Demand',
  MATCHED: 'Matched with Local Stock',
  FULFILLED: 'Fulfilled by Breeder',
  CANCELLED: 'Cancelled',
  EXPIRED: 'Expired',
};

// Aggregated demand summary for Seller "Demand Near You" radar (Privacy-Preserving)
export interface AggregatedDemandItem {
  key: string;
  product_name: string;
  category_id: string;
  species_id?: string;
  taluk: string;
  interested_buyers_count: number;
  total_quantity_wanted: number;
  observed_min_budget?: number;
  observed_max_budget?: number;
  latest_request_date: string;
}
