export type ListingUnitType =
  | 'SINGLE'
  | 'MALE'
  | 'FEMALE'
  | 'PAIR'
  | 'TRIO'
  | '1M_2F'
  | 'GROUP'
  | 'PACK'
  | 'SET';

export const UNIT_TYPE_LABELS: Record<ListingUnitType, string> = {
  SINGLE: 'Single Unit',
  MALE: 'Single Male',
  FEMALE: 'Single Female',
  PAIR: 'Pair (1 Male + 1 Female)',
  TRIO: 'Trio (1M + 2F or 2M + 1F)',
  '1M_2F': 'Breeder Set (1 Male + 2 Females)',
  GROUP: 'Group / Colony',
  PACK: 'Quantity Pack',
  SET: 'Complete Set',
};

export type ListingStatus =
  | 'DRAFT'
  | 'PENDING_REVIEW'
  | 'APPROVED'
  | 'REJECTED'
  | 'REQUEST_CHANGES'
  | 'SUSPENDED'
  | 'OUT_OF_STOCK';

export interface SupportingDocument {
  id: string;
  name: string;
  url: string;
  uploaded_at: string;
  document_type: string; // e.g. 'Permit', 'Source Verification', 'CITES/Wildlife Certificate'
  verification_status: 'PENDING' | 'VERIFIED' | 'REJECTED';
  admin_notes?: string;
  verified_by?: string;
  verified_at?: string;
}

export interface ModerationHistoryEvent {
  date: string;
  action: string;
  note?: string;
  admin_id?: string;
  admin_name?: string;
}

export interface Listing {
  id: string;
  seller_id: string;
  category_id: string;
  species_id?: string;
  variety_id?: string;
  title: string;
  description: string;
  original_price?: number;
  selling_price: number;
  stock_quantity: number;
  unit_type: ListingUnitType;

  // Media
  images: string[];
  video_url?: string;

  // Boosting (Admin / System)
  is_boosted?: boolean;
  boost_start?: string;
  boost_end?: string;

  // Moderation notes & Phase 3 extensions
  admin_notes?: string;
  rejection_reason?: string;
  change_request_notes?: string;
  suspension_reason?: string;
  reviewed_by?: string;
  reviewed_at?: string;
  previous_status?: ListingStatus;
  last_edited_at?: string;
  moderation_history?: ModerationHistoryEvent[];

  // Restricted species documentation
  requires_documentation?: boolean;
  supporting_documents?: SupportingDocument[];

  // Soft delete flag
  is_deleted?: boolean;
  deleted_at?: string;
  deleted_by?: string;

  // Location & Logistics
  location_id: string;
  district?: string;
  taluk?: string;
  town?: string;
  locality?: string;
  latitude?: number;
  longitude?: number;
  pickup_available: boolean;
  delivery_available: boolean;

  // Category-specific specifications
  // --- Fish Specs ---
  gender?: string;
  age?: string;
  size?: string;
  grade?: string;
  strain?: string;
  water_type?: string;
  temperature?: string;
  ph?: string;
  hardness?: string;
  diet?: string;
  compatibility?: string;
  breeding_info?: string;

  // --- Accessories Specs ---
  brand?: string;
  model?: string;
  condition?: 'NEW' | 'USED';
  warranty?: string;

  // --- Food Specs ---
  food_type?: string;
  weight?: string;
  protein_pct?: string;
  fat_pct?: string;
  fiber_pct?: string;
  moisture_pct?: string;
  ingredients?: string;

  // --- Plants Specs ---
  difficulty?: 'EASY' | 'MODERATE' | 'ADVANCED';
  light_req?: string;
  co2_req?: string;
  growth_rate?: string;

  // --- Services Specs ---
  service_type?: string;
  price_type?: 'FIXED' | 'STARTING_FROM' | 'QUOTE_BASED';
  service_radius?: number;
  working_days?: string;
  working_hours?: string;
  home_visit?: boolean;
  emergency_service?: boolean;

  // Status & metadata
  status: ListingStatus;
  views_count?: number;
  created_at: string;
  updated_at: string;
}
