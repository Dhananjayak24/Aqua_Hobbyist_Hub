# Aqua Hobbyists Kudla — Data Governance & Privacy Framework

This document outlines the internal data governance, privacy policies, data access boundaries, and retention guidelines for Aqua Hobbyists Kudla (Dakshina Kannada & Udupi).

---

## 1. Data Collection & Purpose Limitation

1. **Purpose**: Data is collected exclusively to facilitate regional ornamental fish discovery, connect local hobbyists with verified coastal breeders, measure regional strain demand, and detect unmet market gaps across coastal Karnataka.
2. **First-Party Only**: All analytics telemetry operates natively within the application. No external third-party advertising or surveillance SDKs (e.g. Facebook Pixel, Google Ads, TikTok Pixel) are integrated.
3. **Data Minimization**: We collect only the minimum data points necessary to fulfill platform operations and verify ethical trade.

---

## 2. Privacy & PII Handling in Behavioral Analytics

| Field Category | Policy in Event Telemetry | Enforcement Mechanism |
| :--- | :--- | :--- |
| **Passwords & OTPs** | **NEVER COLLECTED** | Strict client/server validation scrubber. |
| **Auth Tokens** | **NEVER COLLECTED** | Excluded from event schemas. |
| **Phone Numbers** | **NEVER STORED IN EVENTS** | Events reference internal `user_id` only. |
| **Email Addresses** | **NEVER STORED IN EVENTS** | Events reference internal `user_id` only. |
| **GPS Coordinates** | **COARSE ONLY** | Exact GPS coordinates are never stored in telemetry; coarse taluk/locality is stored. |
| **WhatsApp Messages**| **NEVER INTERCEPTED** | Conversations take place external to the platform directly on WhatsApp. |

---

## 3. Actor Segregation & Market Intelligence Integrity

To prepare for Phase 6 Market Intelligence without skewing data:
- **Buyer Traffic**: Pure hobbyist discovery and purchase requests.
- **Seller Self-Activity**: Automatically tagged with `self_activity: true` when breeders view their own listings or requests.
- **Admin Activity**: Automatically tagged with `actor_type: 'ADMIN'` and `is_admin: true` to prevent moderator audits from being counted as market demand.
- **Test Accounts**: Sessions with `is_test: true` are isolated from production aggregations.

---

## 4. Access Control & Authorization

- **Raw Event Explorer**: Accessible strictly by authenticated administrators (`ADMIN` role) at `/admin/analytics/events`.
- **Sellers**: Sellers do not have access to individual raw buyer browsing histories, search queries, or private request logs. Sellers only receive operational purchase requests directed to their listings and aggregated demand signals via the Coastal Demand Radar.
- **Buyers**: Buyers cannot view other users' search logs, carts, wishlists, or personal inquiries.

---

## 5. Data Retention & Erasure Guidelines

- **Behavioral Telemetry**: Retained in active analytics storage for up to 5,000 recent events in local buffer, with support for batch archival.
- **Session Keys**: Ephemeral session storage keys are cleared automatically when browser sessions close.
- **Right to Erasure (Account Deletion)**: If a user deletes their account, all personal registration credentials (name, phone, email, farm documents) are permanently deleted. Historical behavioral logs retain non-identifying aggregate metrics (e.g., search keywords and category views) with stripped `user_id`.
