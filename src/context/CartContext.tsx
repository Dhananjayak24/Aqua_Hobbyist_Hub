import React, { createContext, useContext, useState, useEffect, useCallback, useMemo } from 'react';
import { dbService } from '../services/dbService';
import { analyticsService } from '../services/analyticsService';
import { useAuth } from './AuthContext';
import { CartItemWithDetails, SellerCartGroup } from '../types/cart';
import { useToast } from './ToastContext';

interface CartContextType {
  cartItems: CartItemWithDetails[];
  cartCount: number;
  cartTotal: number;
  sellerGroups: SellerCartGroup[];
  addToCart: (listingId: string, quantity?: number) => void;
  updateQuantity: (cartItemId: string, quantity: number) => void;
  removeFromCart: (cartItemId: string) => void;
  clearCart: () => void;
  trackCartView: () => void;
  refreshCart: () => Promise<void>;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

export const CartProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user } = useAuth();
  const { showToast } = useToast();
  const [rawCart, setRawCart] = useState(dbService.getCart(user?.id));

  // Reload and synchronize cart with Supabase on user change
  const refreshCart = useCallback(async () => {
    if (user?.id) {
      await dbService.migrateAnonymousCart(user.id);
      const remote = await dbService.syncCartWithSupabase(user.id);
      setRawCart(remote);
    } else {
      setRawCart(dbService.getCart());
    }
  }, [user?.id]);

  useEffect(() => {
    let isMounted = true;
    const initializeCart = async () => {
      if (user?.id) {
        await dbService.migrateAnonymousCart(user.id);
        const remote = await dbService.syncCartWithSupabase(user.id);
        if (isMounted) setRawCart(remote);
      } else {
        if (isMounted) setRawCart(dbService.getCart());
      }
    };
    initializeCart();
    return () => {
      isMounted = false;
    };
  }, [user?.id]);

  // Enrich cart items with listing and seller details
  const cartItems: CartItemWithDetails[] = useMemo(() => {
    const listings = dbService.getListings();
    const sellers = dbService.getSellers();
    const listingMap = new Map(listings.map((l) => [l.id, l]));
    const sellerMap = new Map(sellers.map((s) => [s.user_id, s]));

    return rawCart
      .map((item) => {
        const listing = listingMap.get(item.listing_id);
        const seller = listing ? sellerMap.get(listing.seller_id) : undefined;
        return {
          ...item,
          listing,
          seller,
        };
      })
      .filter((item) => !!item.listing); // Filter deleted listings
  }, [rawCart]);

  // Multi-seller grouping
  const sellerGroups: SellerCartGroup[] = useMemo(() => {
    const groups: Record<string, SellerCartGroup> = {};

    cartItems.forEach((item) => {
      if (!item.listing || !item.seller) return;
      const sellerId = item.seller.user_id;

      if (!groups[sellerId]) {
        groups[sellerId] = {
          seller: item.seller,
          items: [],
          subtotal: 0,
        };
      }

      groups[sellerId].items.push(item);
      groups[sellerId].subtotal += item.listing.selling_price * item.quantity;
    });

    return Object.values(groups);
  }, [cartItems]);

  const cartCount = useMemo(() => {
    return cartItems.reduce((acc, item) => acc + item.quantity, 0);
  }, [cartItems]);

  const cartTotal = useMemo(() => {
    return cartItems.reduce(
      (acc, item) => acc + (item.listing ? item.listing.selling_price * item.quantity : 0),
      0
    );
  }, [cartItems]);

  const addToCart = (listingId: string, quantity: number = 1) => {
    const listing = dbService.getListingById(listingId);
    if (!listing) {
      showToast({
        type: 'error',
        title: 'Listing Unavailable',
        message: 'This product is no longer available.',
      });
      return;
    }

    if (listing.stock_quantity <= 0) {
      showToast({
        type: 'warning',
        title: 'Out of Stock',
        message: 'This item is currently out of stock.',
      });
      return;
    }

    try {
      dbService.addToCart(listingId, quantity, user?.id);
      setRawCart(dbService.getCart(user?.id));

      // Event Tracking
      analyticsService.track('CART_ADD', {
        productId: listingId,
        sellerId: listing.seller_id,
        categoryId: listing.category_id,
        speciesId: listing.species_id,
        price: listing.selling_price,
        metadata: { quantity },
      });

      showToast({
        type: 'success',
        title: 'Added to Cart',
        message: `${listing.title} added to your cart.`,
      });
    } catch (err) {
      console.warn('Cart addition failure:', err);
      showToast({
        type: 'error',
        title: 'Cart Error',
        message: 'Failed to update cart. Please try again.',
      });
    }
  };

  const updateQuantity = (cartItemId: string, quantity: number) => {
    const item = cartItems.find((c) => c.id === cartItemId);
    const listing = item?.listing;

    if (listing && quantity > listing.stock_quantity) {
      showToast({
        type: 'warning',
        title: 'Stock Limit Reached',
        message: `Only ${listing.stock_quantity} available in stock.`,
      });
      return;
    }

    try {
      dbService.updateCartQuantity(cartItemId, quantity, user?.id);
      setRawCart(dbService.getCart(user?.id));

      if (item && listing) {
        if (quantity <= 0) {
          analyticsService.track('CART_REMOVE', {
            productId: listing.id,
            sellerId: listing.seller_id,
            categoryId: listing.category_id,
            price: listing.selling_price,
          });
        } else {
          analyticsService.track('CART_QUANTITY_CHANGE', {
            productId: listing.id,
            sellerId: listing.seller_id,
            categoryId: listing.category_id,
            price: listing.selling_price,
            metadata: { new_quantity: quantity },
          });
        }
      }
    } catch (err) {
      console.warn('Quantity update failure:', err);
      showToast({
        type: 'error',
        title: 'Update Failed',
        message: 'Could not update item quantity.',
      });
    }
  };

  const removeFromCart = (cartItemId: string) => {
    const item = cartItems.find((c) => c.id === cartItemId);
    try {
      dbService.removeFromCart(cartItemId, user?.id);
      setRawCart(dbService.getCart(user?.id));

      if (item?.listing) {
        analyticsService.track('CART_REMOVE', {
          productId: item.listing.id,
          sellerId: item.listing.seller_id,
          categoryId: item.listing.category_id,
          price: item.listing.selling_price,
        });

        showToast({
          type: 'info',
          title: 'Item Removed',
          message: 'Product removed from your cart.',
        });
      }
    } catch (err) {
      console.warn('Remove item failure:', err);
      showToast({
        type: 'error',
        title: 'Remove Failed',
        message: 'Could not remove item from cart.',
      });
    }
  };

  const clearCart = () => {
    try {
      dbService.clearCart(user?.id);
      setRawCart(dbService.getCart(user?.id));
    } catch (err) {
      console.warn('Clear cart failure:', err);
    }
  };

  const trackCartView = () => {
    analyticsService.track('CART_VIEW', {
      metadata: {
        total_items: cartCount,
        total_value: cartTotal,
        seller_count: sellerGroups.length,
      },
    });
  };

  return (
    <CartContext.Provider
      value={{
        cartItems,
        cartCount,
        cartTotal,
        sellerGroups,
        addToCart,
        updateQuantity,
        removeFromCart,
        clearCart,
        trackCartView,
        refreshCart,
      }}
    >
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
};
