export type DistrictName = 'Dakshina Kannada' | 'Udupi';

export interface LocationItem {
  id: string;
  district: DistrictName;
  taluk: string;
  town: string;
  locality: string;
  pincode: string;
  latitude: number;
  longitude: number;
  active: boolean;
}

export interface UserSelectedLocation {
  district?: DistrictName | 'ALL';
  taluk?: string;
  locality?: string;
  pincode?: string;
  latitude?: number;
  longitude?: number;
  is_gps?: boolean;
  is_all?: boolean;
}
