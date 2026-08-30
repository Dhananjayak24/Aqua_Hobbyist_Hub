export type AuditAction =
  | 'SELLER_APPROVED'
  | 'SELLER_REJECTED'
  | 'SELLER_SUSPENDED'
  | 'LISTING_APPROVED'
  | 'LISTING_REJECTED'
  | 'LISTING_CHANGES_REQUESTED'
  | 'LISTING_SUSPENDED'
  | 'LISTING_CREATED'
  | 'LISTING_UPDATED'
  | 'USER_STATUS_CHANGE'
  | 'SPECIES_ADDED'
  | 'SPECIES_MODIFIED'
  | 'LOCATION_ADDED'
  | 'LOCATION_MODIFIED'
  | 'CATEGORY_UPDATED';

export type AuditTargetType = 'SELLER' | 'LISTING' | 'USER' | 'SPECIES' | 'LOCATION' | 'CATEGORY';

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
  timestamp: string; // ISO 8601
}
