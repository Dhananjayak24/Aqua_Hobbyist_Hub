# Aqua Hobbyists Kudla — Analytics Data Dictionary (Phase 5 Canonical Specification)

This document is the official technical reference for the Phase 5 analytics telemetry engine. All behavioral logging, future Phase 6 Market Intelligence algorithms, and data warehouse ingestion pipelines must adhere to the taxonomy and schemas defined here.

---

## 1. Core Principles

1. **First-Party Telemetry**: All events are collected directly within the Aqua Hobbyists Kudla domain. No third-party ad networks or surveillance trackers are loaded.
2. **Privacy by Design**: No passwords, OTPs, raw authentication tokens, plain phone numbers, plain emails, or fine GPS coordinates are ever stored in behavioral analytics event records.
3. **Actor Segregation**: All records carry `actor_type` (`BUYER`, `SELLER`, `ADMIN`, `ANONYMOUS`) and `self_activity: true` flags so that future market intelligence algorithms can strictly filter out internal and seller-self operations from buyer demand.
4. **Immutability & Snapshots**: Commercial events (`BUY_NOW_CLICK`, `PURCHASE_REQUEST_CREATED`, `AVAILABILITY_REQUEST_CREATED`) capture the exact price snapshot at the time of interaction to prevent future price changes from corrupting historical analysis.
5. **Non-Blocking Resilience**: Analytics failures must never interrupt or degrade the core marketplace experience.

---

## 2. Canonical Event Taxonomy

### A. Session & Traffic
| Event Name | Version | Description | Key Actors |
| :--- | :--- | :--- | :--- |
| `SESSION_STARTED` | 1 | Triggered when a new browser session starts. | `ANONYMOUS`, `BUYER`, `SELLER`, `ADMIN` |
| `PAGE_VIEW` | 1 | Triggered on client-side route navigation. | `ANONYMOUS`, `BUYER`, `SELLER`, `ADMIN` |
| `SESSION_ENDED` | 1 | Triggered when a session cleanly terminates. | `ANONYMOUS`, `BUYER`, `SELLER`, `ADMIN` |

### B. Authentication & Profile
| Event Name | Version | Description | Key Actors |
| :--- | :--- | :--- | :--- |
| `SIGNUP_STARTED` | 1 | Buyer/Seller opens registration flow. | `ANONYMOUS` |
| `SIGNUP_COMPLETED`| 1 | Account successfully created. | `BUYER`, `SELLER` |
| `LOGIN` | 1 | User signs in with OTP or admin credentials. | `BUYER`, `SELLER`, `ADMIN` |
| `LOGOUT` | 1 | User signs out. | `BUYER`, `SELLER`, `ADMIN` |
| `PHONE_VERIFIED` | 1 | Mobile OTP successfully validated. | `BUYER`, `SELLER` |
| `LOCATION_SELECTED` | 1 | User selects global or taluk browsing region. | `ANONYMOUS`, `BUYER` |

### C. Discovery & Navigation
| Event Name | Version | Description | Key Actors |
| :--- | :--- | :--- | :--- |
| `SEARCH` | 1 | Keyword search performed on marketplace. | `ANONYMOUS`, `BUYER` |
| `SEARCH_RESULT_VIEW` | 1 | Search results rendered. | `ANONYMOUS`, `BUYER` |
| `ZERO_RESULT_SEARCH` | 1 | Search yielded 0 listings (Unmet Demand). | `ANONYMOUS`, `BUYER` |
| `SEARCH_FILTER_APPLIED` | 1 | Specific filter applied (e.g. price, taluk). | `ANONYMOUS`, `BUYER` |
| `SORT_APPLIED` | 1 | Sort order modified (e.g. lowest price, nearest).| `ANONYMOUS`, `BUYER` |
| `CATEGORY_VIEW` | 1 | Category browse page viewed. | `ANONYMOUS`, `BUYER` |
| `SPECIES_VIEW` | 1 | Species directory or pill clicked. | `ANONYMOUS`, `BUYER` |
| `VARIETY_VIEW` | 1 | Specific morph / strain selected. | `ANONYMOUS`, `BUYER` |
| `SELLER_VIEW` | 1 | Breeder public profile visited. | `ANONYMOUS`, `BUYER`, `SELLER` |
| `PRODUCT_VIEW` | 1 | Product details page visited. | `ANONYMOUS`, `BUYER`, `SELLER` (self), `ADMIN` |
| `OUT_OF_STOCK_VIEW` | 1 | Out-of-stock specimen viewed. | `ANONYMOUS`, `BUYER` |

### D. Consideration & Interest
| Event Name | Version | Description | Key Actors |
| :--- | :--- | :--- | :--- |
| `WISHLIST_ADD` | 1 | Specimen added to buyer wishlist. | `ANONYMOUS`, `BUYER` |
| `WISHLIST_REMOVE` | 1 | Specimen removed from wishlist. | `ANONYMOUS`, `BUYER` |
| `CART_ADD` | 1 | Item added to temporary cart. | `ANONYMOUS`, `BUYER` |
| `CART_REMOVE` | 1 | Item removed from cart. | `ANONYMOUS`, `BUYER` |
| `CART_QUANTITY_CHANGE` | 1 | Cart item quantity modified. | `ANONYMOUS`, `BUYER` |
| `CART_VIEW` | 1 | Cart summary page viewed. | `ANONYMOUS`, `BUYER` |

### E. Purchase Intent & Direct Breeder Contacts
| Event Name | Version | Description | Key Actors |
| :--- | :--- | :--- | :--- |
| `BUY_NOW_CLICK` | 1 | Buyer clicks Buy Now to initiate request. | `ANONYMOUS`, `BUYER` |
| `PURCHASE_REQUEST_STARTED` | 1 | Request modal opened with price snapshot. | `BUYER` |
| `PURCHASE_REQUEST_CREATED` | 1 | Purchase request submitted with public ID. | `BUYER` |
| `PURCHASE_REQUEST_VIEWED` | 1 | Breeder views incoming inquiry. | `SELLER` |
| `PURCHASE_REQUEST_ACCEPTED`| 1 | Breeder accepts inquiry for coordination. | `SELLER` |
| `PURCHASE_REQUEST_REJECTED`| 1 | Breeder declines inquiry with reason. | `SELLER` |
| `PURCHASE_REQUEST_CANCELLED`| 1 | Buyer cancels request. | `BUYER` |
| `PURCHASE_REQUEST_COMPLETED`| 1 | Transaction marked completed by breeder. | `SELLER` |
| `WHATSAPP_CLICK` | 1 | Direct WhatsApp inquiry initiated. | `ANONYMOUS`, `BUYER` |
| `SELLER_PHONE_CLICK` | 1 | Direct call action clicked. | `ANONYMOUS`, `BUYER` |

### F. Unfulfilled Coastal Demand
| Event Name | Version | Description | Key Actors |
| :--- | :--- | :--- | :--- |
| `AVAILABILITY_REQUEST_CREATED` | 1 | "Notify Me When Available" restock alert. | `ANONYMOUS`, `BUYER` |
| `AVAILABILITY_REQUEST_CANCELLED` | 1 | Restock alert cancelled. | `BUYER` |
| `DEMAND_REQUEST_CREATED` | 1 | "I Want This" demand broadcast submitted. | `ANONYMOUS`, `BUYER` |
| `DEMAND_REQUEST_MATCHED` | 1 | New seller listing matches open demand. | `SYSTEM` |

---

## 3. Canonical Event JSON Schema

```typescript
export interface AnalyticsEvent {
  // Core Identifiers & Version
  event_id: string;                    // Unique string: evt_<timestamp>_<random>
  event_name: AnalyticsEventType;       // Canonical event name
  event_version: number;               // Integer: 1
  timestamp: string;                   // ISO 8601 UTC timestamp

  // Session & Identity (No raw PII)
  session_id: string;                  // Transient session: sess_<random>
  anonymous_id: string;                // Persistent anonymized cookie: anon_<random>
  user_id?: string;                    // Internal User ID (e.g. usr_buyer_001)
  actor_type: 'BUYER' | 'SELLER' | 'ADMIN' | 'ANONYMOUS';
  self_activity?: boolean;             // True if seller views own listing or inquiry

  // Analytical Quality Flags
  is_test?: boolean;                   // Flagged if generated from test account
  is_admin?: boolean;                  // Flagged if performed by administrator
  is_seller?: boolean;                 // Flagged if performed by breeder
  is_duplicate?: boolean;              // Flagged if rapid repeat view (<15s)
  is_first_session?: boolean;          // True on initial visitor onboarding
  is_returning_session?: boolean;      // True on repeat visits

  // Navigation & Attribution
  page_url?: string;                   // Relative path
  page_type?: PageType;                // HOME | SEARCH | PRODUCT_DETAIL | etc.
  referrer?: string;                   // Referrer domain only
  traffic_source?: TrafficSource;      // DIRECT | ORGANIC | SOCIAL | REFERRAL | CAMPAIGN | UNKNOWN
  utm_source?: string;                 // e.g. instagram
  utm_medium?: string;                 // e.g. social
  utm_campaign?: string;               // e.g. monsoon_guppy_fest
  utm_term?: string;
  utm_content?: string;

  // Technical Environment
  device_type: 'MOBILE' | 'TABLET' | 'DESKTOP';
  browser?: string;                    // e.g. Chrome, Safari, Edge, Firefox
  operating_system?: string;           // e.g. Android, iOS, Windows, macOS

  // Geographic Minimization (Coarse references only)
  location_id?: string;                // Canonical location ID (e.g. loc_dk_01)
  district?: string;                   // Dakshina Kannada | Udupi
  taluk?: string;                      // Mangalore, Puttur, Bantwal, Udupi, etc.
  town?: string;                       // Town or Municipality
  locality?: string;                   // Coarse neighborhood
  latitude_coarse?: number;            // Rounded coarse coordinate
  longitude_coarse?: number;           // Rounded coarse coordinate

  // Canonical Entity IDs
  listing_id?: string;                 // e.g. lst_001
  seller_id?: string;                  // e.g. usr_seller_001
  category_id?: string;                // e.g. cat_fish
  species_id?: string;                 // e.g. sp_guppy
  variety_id?: string;                 // e.g. var_blue_moscow
  purchase_request_id?: string;        // e.g. pr_001
  availability_request_id?: string;    // e.g. avl_001
  demand_request_id?: string;          // e.g. dem_001

  // Search Context
  search_query?: string;               // Exact user-typed query
  normalized_search_query?: string;    // Trimmed and lowercased query
  result_count?: number;               // Number of matching listings
  zero_results?: boolean;              // True if result_count === 0

  // Commercial Snapshot
  price?: number;                      // Price at time of action
  quantity?: number;                   // Requested or ordered quantity
  price_range?: { min?: number; max?: number };

  // Sanitized Metadata
  metadata?: Record<string, any>;      // Max size: 4KB JSON limit
}
```

---

## 4. Real Event Examples

### Search Event
```json
{
  "event_id": "evt_m891kl_4x9",
  "event_name": "SEARCH",
  "event_version": 1,
  "timestamp": "2025-01-20T08:16:00.000Z",
  "session_id": "sess_k39f_8x",
  "anonymous_id": "anon_849f_2w",
  "actor_type": "ANONYMOUS",
  "is_first_session": true,
  "device_type": "MOBILE",
  "browser": "Chrome",
  "operating_system": "Android",
  "traffic_source": "DIRECT",
  "search_query": "Blue Moscow Guppy",
  "normalized_search_query": "blue moscow guppy",
  "result_count": 3,
  "zero_results": false,
  "category_id": "cat_fish",
  "species_id": "sp_guppy",
  "district": "Dakshina Kannada",
  "taluk": "Mangalore",
  "page_url": "/search?q=Blue+Moscow+Guppy",
  "page_type": "SEARCH"
}
```

### Purchase Request Submission Event
```json
{
  "event_id": "evt_94k20_p01",
  "event_name": "PURCHASE_REQUEST_CREATED",
  "event_version": 1,
  "timestamp": "2025-01-20T08:19:30.000Z",
  "session_id": "sess_k39f_8x",
  "anonymous_id": "anon_849f_2w",
  "user_id": "usr_buyer_001",
  "actor_type": "BUYER",
  "device_type": "MOBILE",
  "purchase_request_id": "pr_001",
  "listing_id": "lst_001",
  "seller_id": "usr_seller_001",
  "category_id": "cat_fish",
  "species_id": "sp_guppy",
  "variety_id": "var_blue_moscow",
  "price": 450,
  "quantity": 1,
  "district": "Dakshina Kannada",
  "taluk": "Mangalore",
  "locality": "Kadri",
  "metadata": {
    "total_value": 450
  }
}
```

---

## 5. Phase 6 Market Intelligence Metrics Reference

### A. Core Metric Formulas & Sources
| Metric Name | Mathematical Formula | Data Sources | Exclusions | Confidence Threshold |
| :--- | :--- | :--- | :--- | :--- |
| **Market Pulse Sessions** | `COUNT(DISTINCT session_id)` | `SESSION_STARTED`, `PAGE_VIEW` | Admin, Test accounts | N/A |
| **Product Attention** | `COUNT(PRODUCT_VIEW + OUT_OF_STOCK_VIEW)` | `PRODUCT_VIEW`, `OUT_OF_STOCK_VIEW` | Admin audits, Test events, Seller self-views | $N \ge 10$ views |
| **Purchase Intent Inquiries** | `COUNT(PURCHASE_REQUEST_CREATED)` | Operational purchase requests | Test requests, Self-requests | $N \ge 5$ requests |
| **Unfulfilled Demand Volume** | `COUNT(ZERO_RESULT_SEARCH + AVAILABILITY_REQUEST_CREATED + DEMAND_REQUEST_CREATED)` | Zero-result searches, restock alerts, "I Want This" broadcasts | Admin tests | $N \ge 5$ events |
| **Normalized Intent Rate** | `(Purchase Requests / Sessions in Location) * 100` | Operational requests & location sessions | Admin sessions | Denominator $\ge 20$ |
| **Observed Listing Price Range** | `MIN(selling_price), MEDIAN(selling_price), MAX(selling_price)` | Active approved listings table | Suspended/rejected listings | $\ge 3$ observations |
| **WhatsApp & Phone Leads** | `COUNT(WHATSAPP_CLICK + SELLER_PHONE_CLICK)` | Direct breeder contact buttons | Breeder self-clicks | N/A |

### B. Analytical Limitations & Disclaimers
1. **Analytics ≠ Confirmed Sales**: Aqua Hobbyists Kudla is a localized discovery and peer inquiry platform. We do not process direct card/gateway payments. Purchase requests and WhatsApp clicks represent buyer intent and peer leads, not verified settlement.
2. **Descriptive, Not Predictive**: Phase 6 provides factual historical reporting of observed buyer and breeder behavior. It does not predict future stock yields or guarantee commercial return.
3. **Small Sample Warnings**: Any conversion rate or location metric with fewer than 20 observations ($N < 20$) must be treated with caution.

---

## 6. Phase 9C Centralized Intelligence & Data Quality Addendum

### A. Aquaculture Search Synonyms & Normalization Dictionary
The platform implements a deterministic coastal aquaculture dictionary that normalizes keyword queries while preserving raw input logs:
- **Guppy**: `guppies`, `fancy guppy`, `show guppy`, `poecilia reticulata`, `gupy`
- **Betta**: `bettas`, `fighter`, `siamese fighter`, `halfmoon`, `plakat`, `crowntail`
- **Molly**: `mollies`, `balloon molly`, `black molly`, `sailfin molly`
- **Tetra**: `tetras`, `neon tetra`, `cardinal tetra`, `glowlight tetra`
- **Angelfish**: `angel fish`, `scalare`, `pterophyllum`
- **Cichlid**: `cichlids`, `african cichlid`, `oscar`, `discus`, `flowerhorn`
- **Shrimp**: `shrimps`, `neocaridina`, `cherry shrimp`, `caridina`, `crystal shrimp`
- **Snail**: `snails`, `apple snail`, `nerite`, `mystery snail`
- **Plants**: `aquatic plants`, `planted`, `anubias`, `java moss`, `rotala`
- **Cleaning Services**: `aquarium cleaning`, `tank cleaning`, `fish tank service`, `water change`, `maintenance`
- **Aquascaping**: `tank setup`, `plant setup`, `hardscape setup`, `aquarium design`
- **Fish Food**: `pellets`, `flakes`, `feed`, `aquarium food`, `artemia`, `bloodworms`, `optimum`, `hikari`, `taiyo`

### B. Search-to-Interest Funnel Definition
1. `SEARCH` (or browse)
2. `SEARCH_RESULT_VIEW`
3. `PRODUCT_VIEW`
4. `WISHLIST_ADD`
5. `CART_ADD`
6. `BUY_NOW_CLICK` (High purchase intent)
7. `PURCHASE_REQUEST_CREATED` (Formal inquiry)
8. `PURCHASE_REQUEST_ACCEPTED` (Breeder acceptance)
9. `PURCHASE_REQUEST_COMPLETED` (Peer handover)

*Note: In all admin interfaces, stages 1-7 represent **Interest / Intent**, stage 8 represents **Breeder Agreement**, and stage 9 represents **Breeder-Reported Handover**.*

### C. Organic vs. Sponsored Attribution Rule
- Promoted listings and banner impressions are explicitly tagged with `event_source = 'SPONSORED'`.
- All standard marketplace discovery interactions are tagged with `event_source = 'ORGANIC'`.
- Sponsored exposure is strictly segregated from organic demand metrics to prevent paid campaigns from artificially skewing biological organic demand signals.

### D. Daily Aggregate Tables (Derived & Rebuildable)
- `daily_search_metrics`
- `daily_listing_metrics`
- `daily_location_metrics`
- `daily_demand_metrics`
*(Raw `analytics_events` remains the permanent immutable source of truth).*


