import React, { createContext, useContext, useState, useEffect, useCallback, useMemo } from 'react';
import { dbService } from '../services/dbService';
import { analyticsService } from '../services/analyticsService';
import { useAuth } from './AuthContext';
import { WishlistItemWithDetails } from '../types/wishlist';
import { useToast } from './ToastContext';

interface WishlistContextType {
  wishlistItems: WishlistItemWithDetails[];
  wishlistCount: number;
  toggleWishlist: (listingId: string) => void;
  isInWishlist: (listingId: string) => boolean;
  removeFromWishlist: (listingId: string) => void;
}

const WishlistContext = createContext<WishlistContextType | undefined>(undefined);

export const WishlistProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user } = useAuth();
  const { showToast } = useToast();
  const [rawWishlist, setRawWishlist] = useState(dbService.getWishlist(user?.id));

  const refreshWishlist = useCallback(() => {
    setRawWishlist(dbService.getWishlist(user?.id));
  }, [user?.id]);

  useEffect(() => {
    refreshWishlist();
  }, [refreshWishlist]);

  // Enrich items with listing and seller information
  const wishlistItems: WishlistItemWithDetails[] = useMemo(() => {
    const listings = dbService.getListings();
    const sellers = dbService.getSellers();
    const listingMap = new Map(listings.map((l) => [l.id, l]));
    const sellerMap = new Map(sellers.map((s) => [s.user_id, s]));

    return rawWishlist.map((item) => {
      const listing = listingMap.get(item.listing_id);
      const seller = listing ? sellerMap.get(listing.seller_id) : undefined;
      return {
        ...item,
        listing,
        seller,
      };
    });
  }, [rawWishlist]);

  const wishlistCount = wishlistItems.length;

  const isInWishlist = useCallback(
    (listingId: string) => {
      return rawWishlist.some((w) => w.listing_id === listingId);
    },
    [rawWishlist]
  );

  const toggleWishlist = (listingId: string) => {
    const alreadyIn = isInWishlist(listingId);
    const listing = dbService.getListingById(listingId);

    if (alreadyIn) {
      dbService.removeFromWishlist(listingId, user?.id);
      refreshWishlist();

      if (listing) {
        analyticsService.track('WISHLIST_REMOVE', {
          productId: listing.id,
          sellerId: listing.seller_id,
          categoryId: listing.category_id,
          price: listing.selling_price,
        });
      }

      showToast({
        type: 'info',
        title: 'Removed from Wishlist',
        message: 'Item removed from your saved list.',
      });
    } else {
      dbService.addToWishlist(listingId, user?.id);
      refreshWishlist();

      if (listing) {
        analyticsService.track('WISHLIST_ADD', {
          productId: listing.id,
          sellerId: listing.seller_id,
          categoryId: listing.category_id,
          speciesId: listing.species_id,
          price: listing.selling_price,
        });
      }

      showToast({
        type: 'success',
        title: 'Added to Wishlist',
        message: `${listing?.title || 'Item'} saved to your wishlist.`,
      });
    }
  };

  const removeFromWishlist = (listingId: string) => {
    const listing = dbService.getListingById(listingId);
    dbService.removeFromWishlist(listingId, user?.id);
    refreshWishlist();

    if (listing) {
      analyticsService.track('WISHLIST_REMOVE', {
        productId: listing.id,
        sellerId: listing.seller_id,
        categoryId: listing.category_id,
        price: listing.selling_price,
      });
    }
  };

  return (
    <WishlistContext.Provider
      value={{
        wishlistItems,
        wishlistCount,
        toggleWishlist,
        isInWishlist,
        removeFromWishlist,
      }}
    >
      {children}
    </WishlistContext.Provider>
  );
};

export const useWishlist = () => {
  const context = useContext(WishlistContext);
  if (!context) {
    throw new Error('useWishlist must be used within a WishlistProvider');
  }
  return context;
};
