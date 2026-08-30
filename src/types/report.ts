export type ReportReason =
  | 'INCORRECT_INFO'
  | 'WRONG_SPECIES'
  | 'MISLEADING_IMAGE'
  | 'SUSPICIOUS_SELLER'
  | 'INCORRECT_PRICE'
  | 'UNAVAILABLE_PRODUCT'
  | 'INAPPROPRIATE_CONTENT'
  | 'PROHIBITED_ITEM'
  | 'DUPLICATE_LISTING'
  | 'OTHER';

export type ReportStatus = 'OPEN' | 'INVESTIGATING' | 'RESOLVED' | 'DISMISSED';
export type ReportPriority = 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
export type ReportTargetType = 'LISTING' | 'SELLER' | 'USER';

export interface Report {
  id: string;
  reporter_id?: string;
  reporter_name?: string;
  reporter_contact?: string;
  target_type: ReportTargetType;
  target_id: string;
  target_name: string;
  seller_id?: string;
  seller_name?: string;
  reason: ReportReason;
  description?: string;
  evidence_images?: string[];
  status: ReportStatus;
  priority: ReportPriority;
  admin_internal_notes?: string;
  seller_facing_message?: string;
  action_taken?: string;
  investigated_by?: string;
  resolved_by?: string;
  resolved_at?: string;
  created_at: string;
  updated_at: string;
}

export const REPORT_REASON_LABELS: Record<ReportReason, string> = {
  INCORRECT_INFO: 'Incorrect or inaccurate product details',
  WRONG_SPECIES: 'Wrong species or variety identified',
  MISLEADING_IMAGE: 'Stock photo, misleading, or low-quality image',
  SUSPICIOUS_SELLER: 'Suspicious seller behavior or scam risk',
  INCORRECT_PRICE: 'Misleading pricing or hidden fees',
  UNAVAILABLE_PRODUCT: 'Product out of stock or seller unresponsive',
  INAPPROPRIATE_CONTENT: 'Inappropriate or abusive language/media',
  PROHIBITED_ITEM: 'Restricted, banned, or illegal wildlife species',
  DUPLICATE_LISTING: 'Duplicate or spam listing',
  OTHER: 'Other violation or concern',
};
