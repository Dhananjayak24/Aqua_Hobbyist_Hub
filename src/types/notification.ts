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
  | 'SYSTEM_ALERT';

export interface NotificationItem {
  id: string;
  recipient_user_id: string; // user ID or 'ADMIN'
  type: NotificationType;
  title: string;
  message: string;
  related_entity_type?: 'LISTING' | 'SELLER' | 'REPORT' | 'USER' | 'SPECIES';
  related_entity_id?: string;
  read: boolean;
  action_url?: string;
  created_at: string;
}
