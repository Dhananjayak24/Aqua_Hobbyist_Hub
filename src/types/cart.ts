import { Listing } from './listing';
import { SellerProfile } from './seller';

export interface CartItem {
  id: string; // Unique cart item ID
  listing_id: string;
  quantity: number;
  added_at: string;
  user_id?: string;
}

export interface CartItemWithDetails extends CartItem {
  listing?: Listing;
  seller?: SellerProfile;
}

export interface SellerCartGroup {
  seller: SellerProfile;
  items: CartItemWithDetails[];
  subtotal: number;
}
