export interface BuyerProfile {
  user_id: string;
  location_id?: string;
  district?: 'Dakshina Kannada' | 'Udupi';
  taluk?: string;
  locality?: string;
  pincode?: string;
  latitude?: number; // Protected coordinate - never publicly exposed
  longitude?: number; // Protected coordinate
  created_at: string;
  updated_at: string;
}
