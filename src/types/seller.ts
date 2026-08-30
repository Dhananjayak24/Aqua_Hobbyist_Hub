export type SellerType =
  | 'FISH_BREEDER'
  | 'ORNAMENTAL_FARM'
  | 'AQUARIUM_SHOP'
  | 'SERVICE_PROVIDER'
  | 'AQUARIUM_DESIGNER'
  | 'PLANT_SELLER'
  | 'EQUIPMENT_SELLER'
  | 'FOOD_SELLER'
  | 'HOBBY_BREEDER'
  | 'OTHER';

export type SellerStatus =
  | 'PENDING'
  | 'UNDER_REVIEW'
  | 'APPROVED'
  | 'REJECTED'
  | 'SUSPENDED';

export type SuspensionType = 'PERMANENT' | 'TEMPORARY';

export interface SellerProfile {
  user_id: string;
  business_name: string;
  seller_type: SellerType;
  description: string;
  phone: string;
  email: string;
  district: 'Dakshina Kannada' | 'Udupi';
  taluk: string;
  town: string;
  locality: string;
  address: string;
  location_id?: string;
  latitude?: number;
  longitude?: number;
  business_image?: string;
  gst_number?: string;
  pan_number?: string;
  website?: string;
  instagram?: string;
  facebook?: string;
  whatsapp?: string;
  years_of_experience?: number;
  delivery_radius?: number; // in km
  pickup_available: boolean;
  delivery_available: boolean;
  service_radius?: number; // in km
  status: SellerStatus;
  verification_notes?: string;
  reviewed_by?: string; // admin user id
  reviewed_at?: string;
  
  // Phase 3 Moderation Extensions
  rejection_reason?: string;
  suspension_reason?: string;
  suspension_type?: SuspensionType;
  suspension_start?: string;
  suspension_end?: string;
  info_request_note?: string;
  is_deleted?: boolean;
  deleted_at?: string;
  deleted_by?: string;

  created_at: string;
  updated_at: string;
}

export const SELLER_TYPE_LABELS: Record<SellerType, string> = {
  FISH_BREEDER: 'Fish Breeder',
  ORNAMENTAL_FARM: 'Ornamental Fish Farm',
  AQUARIUM_SHOP: 'Aquarium Shop',
  SERVICE_PROVIDER: 'Aquarium Service Provider',
  AQUARIUM_DESIGNER: 'Aquarium Designer / Aquascaper',
  PLANT_SELLER: 'Aquatic Plants Specialist',
  EQUIPMENT_SELLER: 'Equipment & Tank Gear Seller',
  FOOD_SELLER: 'Fish Nutrition & Feeds Seller',
  HOBBY_BREEDER: 'Home Hobbyist / Breeder',
  OTHER: 'Other Aquatic Specialist',
};
