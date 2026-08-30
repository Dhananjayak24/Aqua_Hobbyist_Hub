export interface Category {
  id: string;
  name: string;
  slug: string;
  icon: string;
  description: string;
  image_url?: string;
  display_order: number;
  active: boolean;
  disabled_reason?: string;
}

export type WaterType = 'FRESHWATER' | 'BRACKISH' | 'SALTWATER';
export type Temperament = 'COMMUNITY' | 'SEMI_AGGRESSIVE' | 'AGGRESSIVE';
export type CareLevel = 'EASY' | 'MODERATE' | 'ADVANCED';

export type SpeciesRestrictionLevel =
  | 'NORMAL'
  | 'RESTRICTED'
  | 'REQUIRES_DOCUMENTATION'
  | 'NOT_ALLOWED';

export interface Species {
  id: string;
  name: string;
  scientific_name: string;
  category_id: string;
  water_type: WaterType;
  temperament: Temperament;
  care_level: CareLevel;
  is_restricted: boolean;
  restriction_level?: SpeciesRestrictionLevel;
  restriction_notes?: string;
  active: boolean;
  image_url?: string;
  description?: string;
}

export interface Variety {
  id: string;
  species_id: string;
  name: string;
  morphs: string[];
  active: boolean;
  disabled_reason?: string;
}
