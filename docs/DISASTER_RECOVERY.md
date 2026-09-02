# Aqua Hobbyists Kudla — Production Disaster Recovery & Operational Runbook

This document outlines the standard operational recovery protocols for the Aqua Hobbyists Kudla production deployment on Supabase PostgreSQL and Object Storage.

---

## 1. Disaster Scenarios & Recovery Procedures

### Scenario A: Database Cluster / Supabase Outage
1. **Diagnosis**: Health check probe fails with `500/503` database connection refused.
2. **Action**:
   - Check Supabase status page and cloud dashboard.
   - If cluster restart is required, trigger point-in-time recovery (PITR) to the last healthy transaction log timestamp.
   - Client applications automatically activate localized offline read cache with `NetworkStatusBanner` notification until reconnected.

### Scenario B: Accidental Data Deletion / Corrupted Migration
1. **Diagnosis**: Table dropped, corrupted schema, or invalid bulk modification.
2. **Action**:
   - Restore PostgreSQL state from the most recent automatic daily backup or execute point-in-time recovery via Supabase Dashboard -> Database -> Backups.
   - Re-apply sequential SQL migration files:
     1. `supabase/migrations/20260901_initial_schema.sql`
     2. `supabase/migrations/20260902_phase9b_realtime_and_auth.sql`
     3. `supabase/migrations/20260903_phase9c_analytics_and_data_quality.sql`
     4. `supabase/migrations/20260904_phase10_production_hardening.sql`

### Scenario C: Compromised Admin Account
1. **Diagnosis**: Unauthorized administrative access or leaked administrator session.
2. **Action**:
   - Immediately access Supabase Authentication Dashboard.
   - Revoke active session tokens for the compromised administrator.
   - Rotate administrator password via Supabase Auth Admin API.
   - Audit `audit_logs` table filtered by `user_id = 'compromised_admin_id'` to review and reverse any malicious status modifications.

### Scenario D: Storage Bucket Asset Loss / Deletion
1. **Diagnosis**: Listing images or breeder KYC documents fail to load with `404 Not Found`.
2. **Action**:
   - Run the automated referential integrity scanner in Admin UI -> Storage Integrity.
   - Missing assets will be flagged. Request sellers to re-upload required photos via their dashboard notification prompt.

---

## 2. Production Launch Checklist Verification

- [x] **Zero Secret Leakage**: Service-role keys and database passwords are never exposed to browser bundles.
- [x] **Rate Limiting Active**: OTP requests (3/min), purchase inquiries (10/min), and search queries (40/min) are throttled.
- [x] **XSS & Injection Protection**: User inputs sanitized, raw HTML rendering avoided, plain text prioritized.
- [x] **Storage MIME & Size Bounded**: 5MB max for listing photos with client-side WebP compression.
- [x] **Error Recovery UI Active**: React `ErrorBoundary` and `NetworkStatusBanner` prevent application crashes.
- [x] **Non-Recursive RLS Enforced**: PostgreSQL policies use `is_admin()` and `get_seller_profile_id()` helper functions.
- [x] **Audit Logging Active**: All administrative actions (seller verification, listing moderation) logged immutably.
