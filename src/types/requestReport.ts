export type RequestReportReason =
  | 'SELLER_UNRESPONSIVE'
  | 'SELLER_CHANGED_PRICE'
  | 'PRODUCT_MISMATCH'
  | 'DISEASE_OR_UNHEALTHY_STOCK'
  | 'SELLER_UNAVAILABLE'
  | 'HARASSMENT_OR_SPAM'
  | 'OTHER';

export type RequestReportStatus =
  | 'OPEN'
  | 'INVESTIGATING'
  | 'RESOLVED'
  | 'DISMISSED';

export interface RequestReport {
  id: string;
  purchase_request_id: string;
  public_request_id: string;
  listing_id: string;
  listing_title: string;
  seller_id: string;
  seller_name: string;
  
  reporter_id: string;
  reporter_name: string;
  reporter_phone?: string;
  reporter_role: 'BUYER' | 'SELLER';

  reason: RequestReportReason;
  description?: string;
  status: RequestReportStatus;

  admin_notes?: string;
  resolved_by_admin_id?: string;
  created_at: string;
  updated_at: string;
  resolved_at?: string;
}

export const REQUEST_REPORT_REASON_LABELS: Record<RequestReportReason, string> = {
  SELLER_UNRESPONSIVE: 'Breeder is not responding to calls/messages',
  SELLER_CHANGED_PRICE: 'Breeder quoted higher price than listing snapshot',
  PRODUCT_MISMATCH: 'Specimen offered differs from listing photos/description',
  DISEASE_OR_UNHEALTHY_STOCK: 'Observed signs of disease, fin rot or distress',
  SELLER_UNAVAILABLE: 'Breeder farm or pickup address unreachable',
  HARASSMENT_OR_SPAM: 'Inappropriate communication or spam',
  OTHER: 'Other problem',
};
