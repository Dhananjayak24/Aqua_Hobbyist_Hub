/**
 * Aqua Hobbyists Kudla — Supabase Realtime Service
 * Manages WebSocket channels for live purchase requests, notifications, and moderation status updates.
 */

import { getSupabaseClient, isSupabaseConfigured } from '../lib/supabase';
import { PurchaseRequest } from '../types/purchaseRequest';
import { NotificationItem } from '../types/notification';
import { Listing } from '../types/listing';

export type UnsubscribeFn = () => void;

class RealtimeService {
  /**
   * Subscribes to live notifications for a specific user or admin inbox.
   */
  public subscribeToNotifications(
    userId: string,
    role: string | null,
    onNotification: (notification: NotificationItem) => void
  ): UnsubscribeFn {
    if (!isSupabaseConfigured()) return () => {};

    const supabase = getSupabaseClient();
    if (!supabase) return () => {};

    try {
      const channelName = `realtime-notifs-${userId}-${Date.now()}`;
      const channel = supabase
        .channel(channelName)
        .on(
          'postgres_changes',
          {
            event: 'INSERT',
            schema: 'public',
            table: 'notifications',
          },
          (payload: any) => {
            const row = payload.new;
            if (!row) return;

            // Match recipient across both unified (recipient_user_id) and legacy (user_id) schemas
            const recipient = row.recipient_user_id || row.user_id;
            const isMatch =
              recipient === userId ||
              recipient === 'ALL' ||
              (role === 'ADMIN' && (recipient === 'ADMIN' || recipient === 'usr_admin_001'));

            if (isMatch) {
              const item: NotificationItem = {
                id: row.id,
                recipient_user_id: recipient || userId,
                type: row.type || 'SYSTEM_ALERT',
                title: row.title || 'Notification',
                message: row.message || '',
                related_entity_type: row.related_entity_type,
                related_entity_id: row.related_entity_id,
                action_url: row.action_url || row.link,
                read: row.read ?? false,
                created_at: row.created_at || new Date().toISOString(),
              };
              onNotification(item);
            }
          }
        )
        .subscribe();

      return () => {
        supabase.removeChannel(channel);
      };
    } catch (err) {
      console.warn('Realtime notification subscription notice:', err);
      return () => {};
    }
  }

  /**
   * Subscribes to incoming purchase requests for a breeder/seller.
   */
  public subscribeToSellerPurchaseRequests(
    sellerId: string,
    onRequestChange: (request: PurchaseRequest, eventType: 'INSERT' | 'UPDATE') => void
  ): UnsubscribeFn {
    if (!isSupabaseConfigured()) return () => {};

    const supabase = getSupabaseClient();
    if (!supabase) return () => {};

    try {
      const channelName = `realtime-seller-requests-${sellerId}-${Date.now()}`;
      const channel = supabase
        .channel(channelName)
        .on(
          'postgres_changes',
          {
            event: '*',
            schema: 'public',
            table: 'purchase_requests',
          },
          (payload: any) => {
            const row = payload.new;
            if (!row || row.seller_id !== sellerId) return;

            const req: PurchaseRequest = {
              id: row.legacy_id || row.id,
              public_request_id: row.public_request_id,
              listing_id: row.listing_id,
              product_title: row.product_title || 'Marketplace Item',
              product_image: row.product_image || '/assets/guppy.jpg',
              category_id: row.category_id || 'cat_fish',
              unit_type: row.unit_type || 'PAIR',
              seller_id: row.seller_id,
              seller_name: row.seller_name || 'Breeder',
              buyer_id: row.buyer_id,
              buyer_name: row.buyer_name || 'Buyer',
              buyer_phone: row.buyer_phone || '',
              buyer_district: row.buyer_district,
              buyer_taluk: row.buyer_taluk,
              buyer_locality: row.buyer_locality,
              quantity: row.quantity || 1,
              price_at_request: row.price_at_request || 0,
              buyer_message: row.buyer_message,
              seller_response_note: row.seller_response_note,
              rejection_reason: row.rejection_reason,
              cancellation_reason: row.cancellation_reason,
              status: row.status,
              created_at: row.created_at,
              updated_at: row.updated_at,
              timeline: row.timeline || [],
            };

            onRequestChange(req, payload.eventType as 'INSERT' | 'UPDATE');
          }
        )
        .subscribe();

      return () => {
        supabase.removeChannel(channel);
      };
    } catch (err) {
      console.warn('Realtime seller request subscription notice:', err);
      return () => {};
    }
  }

  /**
   * Subscribes to status changes on purchase requests for a buyer.
   */
  public subscribeToBuyerPurchaseRequests(
    buyerId: string,
    onRequestChange: (request: PurchaseRequest) => void
  ): UnsubscribeFn {
    if (!isSupabaseConfigured()) return () => {};

    const supabase = getSupabaseClient();
    if (!supabase) return () => {};

    try {
      const channelName = `realtime-buyer-requests-${buyerId}-${Date.now()}`;
      const channel = supabase
        .channel(channelName)
        .on(
          'postgres_changes',
          {
            event: 'UPDATE',
            schema: 'public',
            table: 'purchase_requests',
          },
          (payload: any) => {
            const row = payload.new;
            if (!row || row.buyer_id !== buyerId) return;

            const req: PurchaseRequest = {
              id: row.legacy_id || row.id,
              public_request_id: row.public_request_id,
              listing_id: row.listing_id,
              product_title: row.product_title || 'Marketplace Item',
              product_image: row.product_image || '/assets/guppy.jpg',
              category_id: row.category_id || 'cat_fish',
              unit_type: row.unit_type || 'PAIR',
              seller_id: row.seller_id,
              seller_name: row.seller_name || 'Breeder',
              buyer_id: row.buyer_id,
              buyer_name: row.buyer_name || 'Buyer',
              buyer_phone: row.buyer_phone || '',
              buyer_district: row.buyer_district,
              buyer_taluk: row.buyer_taluk,
              buyer_locality: row.buyer_locality,
              quantity: row.quantity || 1,
              price_at_request: row.price_at_request || 0,
              buyer_message: row.buyer_message,
              seller_response_note: row.seller_response_note,
              rejection_reason: row.rejection_reason,
              cancellation_reason: row.cancellation_reason,
              status: row.status,
              created_at: row.created_at,
              updated_at: row.updated_at,
              timeline: row.timeline || [],
            };

            onRequestChange(req);
          }
        )
        .subscribe();

      return () => {
        supabase.removeChannel(channel);
      };
    } catch (err) {
      console.warn('Realtime buyer request subscription notice:', err);
      return () => {};
    }
  }

  /**
   * Subscribes to listing status updates for a specific seller.
   */
  public subscribeToListingUpdates(
    sellerId: string,
    onListingUpdate: (listing: Partial<Listing>, eventType: string) => void
  ): UnsubscribeFn {
    if (!isSupabaseConfigured()) return () => {};

    const supabase = getSupabaseClient();
    if (!supabase) return () => {};

    try {
      const channelName = `realtime-listings-${sellerId}-${Date.now()}`;
      const channel = supabase
        .channel(channelName)
        .on(
          'postgres_changes',
          {
            event: '*',
            schema: 'public',
            table: 'listings',
          },
          (payload: any) => {
            const row = payload.new || payload.old;
            if (!row || row.seller_id !== sellerId) return;

            onListingUpdate(
              {
                id: row.legacy_id || row.id,
                title: row.title,
                status: row.status,
                rejection_reason: row.rejection_reason,
                change_request_notes: row.change_request_notes,
                updated_at: row.updated_at,
              },
              payload.eventType || 'UPDATE'
            );
          }
        )
        .subscribe();

      return () => {
        supabase.removeChannel(channel);
      };
    } catch (err) {
      console.warn('Realtime listing update subscription notice:', err);
      return () => {};
    }
  }

  /**
   * Subscribes to all listing submissions & moderation changes (for Admin moderation dashboards & storefront).
   */
  public subscribeToAllListings(
    onListingChange: (listing: any, eventType: string) => void
  ): UnsubscribeFn {
    if (!isSupabaseConfigured()) return () => {};

    const supabase = getSupabaseClient();
    if (!supabase) return () => {};

    try {
      const channelName = `realtime-all-listings-${Date.now()}`;
      const channel = supabase
        .channel(channelName)
        .on(
          'postgres_changes',
          {
            event: '*',
            schema: 'public',
            table: 'listings',
          },
          (payload: any) => {
            const row = payload.new || payload.old;
            if (!row) return;
            onListingChange(row, payload.eventType || 'UPDATE');
          }
        )
        .subscribe();

      return () => {
        supabase.removeChannel(channel);
      };
    } catch (err) {
      console.warn('Realtime all-listings subscription notice:', err);
      return () => {};
    }
  }

  /**
   * Subscribes to new seller registrations or status changes for Admin live dashboard.
   */
  public subscribeToSellerRegistrations(
    onSellerChange: (seller: any, eventType?: string) => void
  ): UnsubscribeFn {
    if (!isSupabaseConfigured()) return () => {};

    const supabase = getSupabaseClient();
    if (!supabase) return () => {};

    try {
      const channelName = `realtime-admin-sellers-${Date.now()}`;
      const channel = supabase
        .channel(channelName)
        .on(
          'postgres_changes',
          {
            event: '*',
            schema: 'public',
            table: 'seller_profiles',
          },
          (payload: any) => {
            const row = payload.new || payload.old;
            if (!row) return;
            onSellerChange(row, payload.eventType);
          }
        )
        .subscribe();

      return () => {
        supabase.removeChannel(channel);
      };
    } catch (err) {
      console.warn('Realtime seller registration subscription notice:', err);
      return () => {};
    }
  }

  /**
   * Subscribes to a specific seller's profile status update (for the seller's mobile phone dashboard).
   */
  public subscribeToSellerProfileStatus(
    userId: string,
    onStatusChange: (updatedProfile: any) => void
  ): UnsubscribeFn {
    if (!isSupabaseConfigured()) return () => {};

    const supabase = getSupabaseClient();
    if (!supabase) return () => {};

    try {
      const channelName = `realtime-seller-profile-${userId}-${Date.now()}`;
      const channel = supabase
        .channel(channelName)
        .on(
          'postgres_changes',
          {
            event: 'UPDATE',
            schema: 'public',
            table: 'seller_profiles',
          },
          (payload: any) => {
            const row = payload.new;
            if (!row) return;
            if (row.user_id === userId || row.legacy_id === userId || row.id === userId) {
              onStatusChange(row);
            }
          }
        )
        .subscribe();

      return () => {
        supabase.removeChannel(channel);
      };
    } catch (err) {
      console.warn('Realtime seller profile subscription notice:', err);
      return () => {};
    }
  }

  /**
   * Subscribes to new or updated buyer demand requests ("I Want This") for Seller Demand Radar.
   */
  public subscribeToDemandRequests(
    onDemandChange: (demand: any, eventType?: string) => void
  ): UnsubscribeFn {
    if (!isSupabaseConfigured()) return () => {};

    const supabase = getSupabaseClient();
    if (!supabase) return () => {};

    try {
      const channelName = `realtime-demand-requests-${Date.now()}`;
      const channel = supabase
        .channel(channelName)
        .on(
          'postgres_changes',
          {
            event: '*',
            schema: 'public',
            table: 'demand_requests',
          },
          (payload: any) => {
            const row = payload.new || payload.old;
            if (!row) return;
            onDemandChange(row, payload.eventType);
          }
        )
        .subscribe();

      return () => {
        supabase.removeChannel(channel);
      };
    } catch (err) {
      console.warn('Realtime demand requests subscription notice:', err);
      return () => {};
    }
  }

  /**
   * Subscribes to user account inserts, status changes, and deletions for Admin Users directory.
   */
  public subscribeToUsers(
    onUserChange: (user: any, eventType?: string) => void
  ): UnsubscribeFn {
    if (!isSupabaseConfigured()) return () => {};

    const supabase = getSupabaseClient();
    if (!supabase) return () => {};

    try {
      const channelName = `realtime-admin-users-${Date.now()}`;
      const channel = supabase
        .channel(channelName)
        .on(
          'postgres_changes',
          {
            event: '*',
            schema: 'public',
            table: 'users',
          },
          (payload: any) => {
            const row = payload.new || payload.old;
            if (!row) return;
            onUserChange(row, payload.eventType);
          }
        )
        .subscribe();

      return () => {
        supabase.removeChannel(channel);
      };
    } catch (err) {
      console.warn('Realtime users subscription notice:', err);
      return () => {};
    }
  }
}

export const realtimeService = new RealtimeService();
