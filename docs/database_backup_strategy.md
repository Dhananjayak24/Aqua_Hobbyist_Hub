# Aqua Hobbyists Kudla — Database Backup & Disaster Recovery Strategy

## 1. Executive Summary
This document defines the production backup, disaster recovery, and data retention architecture for the **Aqua Hobbyists Kudla** coastal aquaculture marketplace.

---

## 2. Protected Data Assets

| Priority Tier | Database Tables / Objects | Recovery Point Objective (RPO) | Recovery Time Objective (RTO) |
|---|---|:---:|:---:|
| **Tier 1 (Critical)** | `users`, `buyer_profiles`, `seller_profiles`, `listings`, `purchase_requests` | < 1 Hour | < 30 Minutes |
| **Tier 2 (Monetization & Audit)** | `promotions`, `revenue_records`, `promotion_audits`, `audit_logs`, `opportunity_snapshots` | < 4 Hours | < 1 Hour |
| **Tier 3 (Telemetry & Cache)** | `analytics_events`, `analytics_write_errors`, `wishlists`, `carts` | < 24 Hours | < 2 Hours |
| **Media Assets** | Supabase Storage (`listing-media`, `seller-verification`, `promotion-media`) | Continuous / Multi-Zone | < 1 Hour |

---

## 3. Supabase Infrastructure Backup Capabilities

### A. Managed Automated Backups (Supabase Native)
- **Daily Physical Backups**: Supabase automatically captures daily physical snapshots of the underlying PostgreSQL cluster (stored in encrypted multi-region object storage).
- **Point-In-Time Recovery (PITR)**: Available on Supabase Pro/Team tiers for continuous Write-Ahead Log (WAL) archiving down to the minute.
- **High Availability**: PostgreSQL compute is separated from storage, allowing instant restarts and failovers without data corruption.

### B. Logical Backup Script (Automated CLI / Workflow)
For independent off-site retention, logical database dumps can be generated using PostgreSQL standard utilities:

```bash
# 1. Full Logical Schema & Data Export
pg_dump "postgresql://postgres:[YOUR-DB-PASSWORD]@db.jvdwzmijbkcsladftwim.supabase.co:5432/postgres" \
  --format=custom \
  --no-owner \
  --no-privileges \
  --file="backup_ahk_$(date +%Y%m%d_%H%M%S).dump"

# 2. Schema-Only Export (DDL Reference)
pg_dump "postgresql://postgres:[YOUR-DB-PASSWORD]@db.jvdwzmijbkcsladftwim.supabase.co:5432/postgres" \
  --schema-only \
  --file="schema_ahk_$(date +%Y%m%d).sql"
```

---

## 4. Disaster Recovery & Restoration Procedure

### Step 1: Provision Clean Target Environment
If the primary database is lost or compromised:
1. Initialize a new PostgreSQL database instance in the South Asia (Mumbai) region.
2. Execute the initial DDL migrations:
   - [`supabase/migrations/20260901_initial_schema.sql`](file:///c:/Users/dkula/aqua_hobbyists_kudla_webpages/website_2_chatgpt/supabase/migrations/20260901_initial_schema.sql)
   - [`supabase/migrations/20260902_phase9b_realtime_and_auth.sql`](file:///c:/Users/dkula/aqua_hobbyists_kudla_webpages/website_2_chatgpt/supabase/migrations/20260902_phase9b_realtime_and_auth.sql)

### Step 2: Restore Logical Data Dump
```bash
pg_restore \
  --dbname="postgresql://postgres:[NEW-DB-PASSWORD]@db.[NEW-PROJECT-REF].supabase.co:5432/postgres" \
  --clean \
  --if-exists \
  --no-owner \
  "backup_ahk_20260902.dump"
```

### Step 3: Verify Integrity & Sync Frontend
1. Execute the verification suite: `npx tsx --import ./scratch/setup_env.js scratch/phase9b_verification.ts`.
2. Update `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` in the application environment.

---

## 5. Media Recovery (Supabase Storage)
1. Media uploads to `listing-media` and `promotion-media` use deterministic object paths: `listings/{seller_id}/{listing_id}/{media_id}.webp`.
2. Bucket replication and CDN caching ensure uploaded photos remain durable across regional edge locations.

---

## 6. Retention Policy
- **Database Snapshots**: Retained for 30 days rolling.
- **Audit Logs & Invoices**: Retained permanently in `audit_logs` and `revenue_records`.
- **Analytics Events**: Capped/pruned at 50,000 historical rows with aggregate summaries preserved.
