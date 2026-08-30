import { Listing } from './listing';
import { SellerProfile } from './seller';

export interface WishlistItem {
  id: string;
  listing_id: string;
  user_id?: string;
  created_at: string;
}

export interface WishlistItemWithDetails extends WishlistItem {
  listing?: Listing;
  seller?: SellerProfile;
}
