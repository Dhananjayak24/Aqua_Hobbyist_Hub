export type AuditAction =
  | 'SELLER_REGISTERED'
  | 'SELLER_APPROVED'
  | 'SELLER_REJECTED'
  | 'SELLER_SUSPENDED'
  | 'SELLER_UNSUSPENDED'
  | 'SELLER_INFO_REQUESTED'
  | 'LISTING_APPROVED'
  | 'LISTING_REJECTED'
  | 'LISTING_CHANGES_REQUESTED'
  | 'LISTING_SUSPENDED'
  | 'LISTING_RESUBMITTED'
  | 'LISTING_CREATED'
  | 'LISTING_UPDATED'
  | 'USER_STATUS_CHANGE'
  | 'USER_SUSPENDED'
  | 'USER_UNSUSPENDED'
  | 'USER_BANNED'
  | 'USER_DELETED'
  | 'REPORT_INVESTIGATED'
  | 'REPORT_RESOLVED'
  | 'REPORT_DISMISSED'
  | 'REQUEST_REPORT_INVESTIGATED'
  | 'REQUEST_REPORT_RESOLVED'
  | 'REQUEST_REPORT_DISMISSED'
  | 'DEMAND_REQUEST_MATCHED'
  | 'DEMAND_REQUEST_CANCELLED'
  | 'AVAILABILITY_ALERT_SENT'
  | 'SPECIES_ADDED'
  | 'SPECIES_MODIFIED'
  | 'SPECIES_RESTRICTED'
  | 'DOCUMENT_VERIFIED'
  | 'DOCUMENT_REJECTED'
  | 'LOCATION_ADDED'
  | 'LOCATION_MODIFIED'
  | 'CATEGORY_UPDATED';

export type AuditTargetType =
  | 'SELLER'
  | 'LISTING'
  | 'USER'
  | 'REPORT'
  | 'REQUEST_REPORT'
  | 'PURCHASE_REQUEST'
  | 'DEMAND_REQUEST'
  | 'AVAILABILITY_REQUEST'
  | 'SPECIES'
  | 'LOCATION'
  | 'CATEGORY'
  | 'DOCUMENT';

export interface AuditLog {
  id: string;
  action: AuditAction;
  target_type: AuditTargetType;
  target_id: string;
  target_name?: string;
  admin_id: string;
  admin_name: string;
  notes?: string;
  reason?: string;
  old_status?: string;
  new_status?: string;
  before_state?: Record<string, any>;
  after_state?: Record<string, any>;
  created_at?: string;
  timestamp?: string;
}
