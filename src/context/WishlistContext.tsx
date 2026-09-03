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
  refreshWishlist: () => Promise<void>;
}

const WishlistContext = createContext<WishlistContextType | undefined>(undefined);

export const WishlistProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user } = useAuth();
  const { showToast } = useToast();
  const [rawWishlist, setRawWishlist] = useState(dbService.getWishlist(user?.id));

  // Reload and synchronize wishlist with Supabase on user change
  const refreshWishlist = useCallback(async () => {
    if (user?.id) {
      await dbService.migrateAnonymousWishlist(user.id);
      const remote = await dbService.syncWishlistWithSupabase(user.id);
      setRawWishlist(remote);
    } else {
      setRawWishlist(dbService.getWishlist());
    }
  }, [user?.id]);

  useEffect(() => {
    let isMounted = true;
    const initializeWishlist = async () => {
      if (user?.id) {
        await dbService.migrateAnonymousWishlist(user.id);
        const remote = await dbService.syncWishlistWithSupabase(user.id);
        if (isMounted) setRawWishlist(remote);
      } else {
        if (isMounted) setRawWishlist(dbService.getWishlist());
      }
    };
    initializeWishlist();
    return () => {
      isMounted = false;
    };
  }, [user?.id]);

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

    try {
      if (alreadyIn) {
        dbService.removeFromWishlist(listingId, user?.id);
        setRawWishlist(dbService.getWishlist(user?.id));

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
        setRawWishlist(dbService.getWishlist(user?.id));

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
    } catch (err) {
      console.warn('Wishlist toggle failure:', err);
      showToast({
        type: 'error',
        title: 'Wishlist Error',
        message: 'Could not update wishlist. Please try again.',
      });
    }
  };

  const removeFromWishlist = (listingId: string) => {
    const listing = dbService.getListingById(listingId);
    try {
      dbService.removeFromWishlist(listingId, user?.id);
      setRawWishlist(dbService.getWishlist(user?.id));

      if (listing) {
        analyticsService.track('WISHLIST_REMOVE', {
          productId: listing.id,
          sellerId: listing.seller_id,
          categoryId: listing.category_id,
          price: listing.selling_price,
        });
      }
    } catch (err) {
      console.warn('Wishlist remove failure:', err);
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
        refreshWishlist,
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
