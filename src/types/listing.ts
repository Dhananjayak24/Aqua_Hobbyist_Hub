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

export type ListingStatus =
  | 'DRAFT'
  | 'PENDING_REVIEW'
  | 'APPROVED'
  | 'REJECTED'
  | 'REQUEST_CHANGES'
  | 'SUSPENDED'
  | 'OUT_OF_STOCK';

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

  // Moderation notes
  admin_notes?: string;
  reviewed_by?: string;
  reviewed_at?: string;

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
  color?: string;
  strain?: string;
  water_type?: string;
  temperature?: string;
  ph?: string;
  hardness?: string;
  diet?: string;
  compatibility?: string;
  breeding_info?: string;
  seller_notes?: string;

  // --- Fish Food Specs ---
  brand?: string;
  food_type?: string;
  target_species?: string;
  weight?: string;
  protein_pct?: string;
  fat_pct?: string;
  fiber_pct?: string;
  moisture_pct?: string;
  ingredients?: string;
  stage?: string;

  // --- Accessory Specs ---
  model?: string;
  condition?: 'NEW' | 'USED';
  warranty?: string;

  // --- Plant Specs ---
  difficulty?: string;
  light_req?: string;
  co2_req?: string;
  growth_rate?: string;

  // --- Service Specs ---
  service_type?: string;
  price_type?: 'FIXED' | 'STARTING_FROM';
  service_radius?: number;
  working_days?: string;
  working_hours?: string;
  home_visit?: boolean;
  emergency_service?: boolean;

  status: ListingStatus;
  views_count?: number;
  created_at: string;
  updated_at: string;
}

export const UNIT_TYPE_LABELS: Record<ListingUnitType, string> = {
  SINGLE: 'Single Piece',
  MALE: 'Male Only',
  FEMALE: 'Female Only',
  PAIR: 'Pair (1 Male + 1 Female)',
  TRIO: 'Trio (1 Male + 2 Female)',
  '1M_2F': '1 Male + 2 Female Breeding Trio',
  GROUP: 'Group / Colony',
  PACK: 'Pack',
  SET: 'Set / Combo',
};
