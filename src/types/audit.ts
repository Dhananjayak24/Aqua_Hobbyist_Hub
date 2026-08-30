export type AuditAction =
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
  | 'REPORT_INVESTIGATED'
  | 'REPORT_RESOLVED'
  | 'REPORT_DISMISSED'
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
  | 'SPECIES'
  | 'LOCATION'
  | 'CATEGORY'
  | 'DOCUMENT';

export interface AuditLog {
  id: string;
  admin_id: string;
  admin_name: string;
  action: AuditAction;
  target_type: AuditTargetType;
  target_id: string;
  target_name?: string;
  old_status?: string;
  new_status?: string;
  reason?: string;
  metadata?: Record<string, unknown>;
  timestamp: string; // ISO 8601
}
