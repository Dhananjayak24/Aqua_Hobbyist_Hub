export type NotificationType =
  | 'SELLER_APPROVED'
  | 'SELLER_REJECTED'
  | 'SELLER_SUSPENDED'
  | 'SELLER_INFO_REQUESTED'
  | 'LISTING_APPROVED'
  | 'LISTING_REJECTED'
  | 'LISTING_CHANGES_REQUESTED'
  | 'LISTING_SUSPENDED'
  | 'REPORT_RECEIVED'
  | 'REPORT_RESOLVED'
  | 'PURCHASE_REQUEST_RECEIVED'
  | 'PURCHASE_REQUEST_VIEWED'
  | 'PURCHASE_REQUEST_ACCEPTED'
  | 'PURCHASE_REQUEST_REJECTED'
  | 'PURCHASE_REQUEST_CANCELLED'
  | 'PURCHASE_REQUEST_COMPLETED'
  | 'AVAILABILITY_ALERT'
  | 'DEMAND_MATCHED'
  | 'SYSTEM_ALERT';

export interface NotificationItem {
  id: string;
  recipient_user_id: string; // user ID or 'ADMIN'
  type: NotificationType;
  title: string;
  message: string;
  related_entity_type?: 'LISTING' | 'SELLER' | 'REPORT' | 'USER' | 'SPECIES' | 'PURCHASE_REQUEST' | 'DEMAND_REQUEST' | 'AVAILABILITY_REQUEST';
  related_entity_id?: string;
  read: boolean;
  action_url?: string;
  created_at: string;
}
