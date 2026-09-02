-- ==============================================================================
-- AQUA HOBBYISTS KUDLA — PHASE 9A INITIAL SUPABASE POSTGRESQL SCHEMA MIGRATION
-- Multi-Tenant Coastal Aquaculture Marketplace & Intelligence Architecture
-- ==============================================================================

-- 1. EXTENSIONS
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- ==============================================================================
-- 2. TAXONOMY & CATALOG TABLES
-- ==============================================================================

CREATE TABLE IF NOT EXISTS categories (
    id VARCHAR(64) PRIMARY KEY,
    name VARCHAR(128) NOT NULL,
    slug VARCHAR(128) UNIQUE NOT NULL,
    description TEXT DEFAULT '',
    icon_name VARCHAR(64) DEFAULT 'Fish',
    image_url VARCHAR(512) DEFAULT '/assets/other ornamental fishes.jpg',
    display_order INTEGER DEFAULT 0,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS species (
    id VARCHAR(64) PRIMARY KEY,
    category_id VARCHAR(64) NOT NULL REFERENCES categories(id) ON DELETE CASCADE,
    name VARCHAR(128) NOT NULL,
    scientific_name VARCHAR(128),
    care_level VARCHAR(32) DEFAULT 'EASY',
    restriction_level VARCHAR(32) DEFAULT 'NONE' CHECK (restriction_level IN ('NONE', 'DOCUMENT_REQUIRED', 'INVASIVE_RESTRICTED', 'BANNED')),
    display_order INTEGER DEFAULT 0,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS varieties (
    id VARCHAR(64) PRIMARY KEY,
    species_id VARCHAR(64) NOT NULL REFERENCES species(id) ON DELETE CASCADE,
    name VARCHAR(128) NOT NULL,
    grade VARCHAR(32),
    color_morph VARCHAR(64),
    display_order INTEGER DEFAULT 0,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS locations (
    id VARCHAR(64) PRIMARY KEY,
    district VARCHAR(64) NOT NULL,
    taluk VARCHAR(64) NOT NULL,
    town VARCHAR(64),
    locality VARCHAR(128) NOT NULL,
    pincode VARCHAR(10),
    latitude DOUBLE PRECISION,
    longitude DOUBLE PRECISION,
    is_serviceable BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ==============================================================================
-- 3. USERS & PROFILES
-- ==============================================================================

CREATE TABLE IF NOT EXISTS users (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    legacy_id VARCHAR(64) UNIQUE,
    role VARCHAR(32) NOT NULL DEFAULT 'BUYER' CHECK (role IN ('BUYER', 'SELLER', 'ADMIN')),
    name VARCHAR(128) NOT NULL,
    phone VARCHAR(15) UNIQUE NOT NULL,
    phone_verified BOOLEAN DEFAULT FALSE,
    email VARCHAR(255) UNIQUE,
    email_verified BOOLEAN DEFAULT FALSE,
    status VARCHAR(32) DEFAULT 'ACTIVE' CHECK (status IN ('ACTIVE', 'SUSPENDED', 'BANNED')),
    last_login_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS buyer_profiles (
    user_id UUID PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
    district VARCHAR(64),
    taluk VARCHAR(64),
    locality VARCHAR(128),
    pincode VARCHAR(10),
    latitude DOUBLE PRECISION,
    longitude DOUBLE PRECISION,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS seller_profiles (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    legacy_id VARCHAR(64) UNIQUE,
    user_id UUID UNIQUE REFERENCES users(id) ON DELETE CASCADE,
    business_name VARCHAR(128) NOT NULL,
    seller_type VARCHAR(32) NOT NULL,
    description TEXT DEFAULT '',
    phone VARCHAR(15) NOT NULL,
    email VARCHAR(255) DEFAULT '',
    district VARCHAR(64) NOT NULL,
    taluk VARCHAR(64) NOT NULL,
    town VARCHAR(64) DEFAULT '',
    locality VARCHAR(128) NOT NULL,
    address TEXT NOT NULL,
    location_id VARCHAR(64) REFERENCES locations(id),
    latitude DOUBLE PRECISION,
    longitude DOUBLE PRECISION,
    business_image VARCHAR(512),
    gst_number VARCHAR(32),
    pan_number VARCHAR(32),
    website VARCHAR(255),
    instagram VARCHAR(128),
    facebook VARCHAR(128),
    whatsapp VARCHAR(15),
    years_of_experience INTEGER DEFAULT 0,
    delivery_radius INTEGER DEFAULT 15,
    pickup_available BOOLEAN DEFAULT TRUE,
    delivery_available BOOLEAN DEFAULT TRUE,
    service_radius INTEGER DEFAULT 15,
    status VARCHAR(32) DEFAULT 'PENDING' CHECK (status IN ('PENDING', 'UNDER_REVIEW', 'APPROVED', 'REJECTED', 'SUSPENDED')),
    verification_notes TEXT,
    reviewed_by UUID REFERENCES users(id),
    reviewed_at TIMESTAMPTZ,
    rejection_reason TEXT,
    suspension_reason TEXT,
    suspension_type VARCHAR(32),
    suspension_start TIMESTAMPTZ,
    suspension_end TIMESTAMPTZ,
    info_request_note TEXT,
    is_deleted BOOLEAN DEFAULT FALSE,
    deleted_at TIMESTAMPTZ,
    deleted_by UUID REFERENCES users(id),
    rating_avg NUMERIC(3,2) DEFAULT 5.00,
    review_count INTEGER DEFAULT 0,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ==============================================================================
-- 4. MARKETPLACE LISTINGS & MEDIA
-- ==============================================================================

CREATE TABLE IF NOT EXISTS listings (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    legacy_id VARCHAR(64) UNIQUE,
    seller_id UUID NOT NULL REFERENCES seller_profiles(id) ON DELETE CASCADE,
    category_id VARCHAR(64) NOT NULL REFERENCES categories(id),
    species_id VARCHAR(64) REFERENCES species(id),
    variety_id VARCHAR(64) REFERENCES varieties(id),
    location_id VARCHAR(64) NOT NULL REFERENCES locations(id),
    title VARCHAR(255) NOT NULL,
    description TEXT NOT NULL,
    original_price NUMERIC(10,2) CHECK (original_price IS NULL OR original_price >= selling_price),
    selling_price NUMERIC(10,2) NOT NULL CHECK (selling_price > 0),
    stock_quantity INTEGER NOT NULL DEFAULT 1 CHECK (stock_quantity >= 0),
    unit_type VARCHAR(32) NOT NULL DEFAULT 'PAIR',
    images TEXT[] NOT NULL DEFAULT ARRAY[]::TEXT[],
    video_url VARCHAR(512),
    is_boosted BOOLEAN DEFAULT FALSE,
    status VARCHAR(32) DEFAULT 'PENDING_REVIEW' CHECK (status IN ('DRAFT', 'PENDING_REVIEW', 'APPROVED', 'REJECTED', 'REQUEST_CHANGES', 'SUSPENDED', 'OUT_OF_STOCK')),
    district VARCHAR(64),
    taluk VARCHAR(64),
    town VARCHAR(64),
    locality VARCHAR(128),
    latitude DOUBLE PRECISION,
    longitude DOUBLE PRECISION,
    is_deleted BOOLEAN DEFAULT FALSE,
    deleted_at TIMESTAMPTZ,
    deleted_by UUID REFERENCES users(id),
    views_count INTEGER DEFAULT 0,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS listing_images (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    listing_id UUID NOT NULL REFERENCES listings(id) ON DELETE CASCADE,
    storage_path VARCHAR(512) NOT NULL,
    public_url VARCHAR(512) NOT NULL,
    display_order INTEGER DEFAULT 0,
    width INTEGER,
    height INTEGER,
    file_size_bytes INTEGER,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ==============================================================================
-- 5. TRANSACTIONS & PURCHASE REQUESTS
-- ==============================================================================

CREATE TABLE IF NOT EXISTS purchase_requests (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    legacy_id VARCHAR(64) UNIQUE,
    public_request_id VARCHAR(32) NOT NULL UNIQUE, -- e.g. AHK-1001
    listing_id UUID NOT NULL REFERENCES listings(id),
    seller_id UUID NOT NULL REFERENCES seller_profiles(id),
    seller_name VARCHAR(128) NOT NULL,
    seller_phone VARCHAR(15),
    buyer_id UUID NOT NULL REFERENCES users(id),
    buyer_name VARCHAR(128) NOT NULL,
    buyer_phone VARCHAR(15),
    buyer_email VARCHAR(255),
    product_title VARCHAR(255) NOT NULL,
    product_image VARCHAR(512) NOT NULL,
    category_id VARCHAR(64) NOT NULL REFERENCES categories(id),
    species_id VARCHAR(64) REFERENCES species(id),
    variety_id VARCHAR(64) REFERENCES varieties(id),
    unit_type VARCHAR(32) NOT NULL DEFAULT 'PAIR',
    quantity INTEGER NOT NULL CHECK (quantity > 0),
    price_at_request NUMERIC(10,2) NOT NULL,
    original_price_at_request NUMERIC(10,2),
    discount_at_request NUMERIC(5,2),
    buyer_location_id VARCHAR(64) REFERENCES locations(id),
    buyer_district VARCHAR(64),
    buyer_taluk VARCHAR(64),
    buyer_locality VARCHAR(128),
    buyer_message TEXT,
    seller_response_note TEXT,
    rejection_reason TEXT,
    cancellation_reason TEXT,
    cancelled_by VARCHAR(32),
    status VARCHAR(32) DEFAULT 'REQUESTED' CHECK (status IN ('REQUESTED', 'SELLER_VIEWED', 'SELLER_RESPONDED', 'ACCEPTED', 'REJECTED', 'CANCELLED_BY_BUYER', 'CANCELLED_BY_SELLER', 'COMPLETED', 'EXPIRED')),
    seller_viewed_at TIMESTAMPTZ,
    seller_response_at TIMESTAMPTZ,
    completed_at TIMESTAMPTZ,
    cancelled_at TIMESTAMPTZ,
    timeline JSONB DEFAULT '[]'::jsonb,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS availability_requests (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    legacy_id VARCHAR(64) UNIQUE,
    buyer_id UUID REFERENCES users(id),
    buyer_name VARCHAR(128),
    buyer_phone VARCHAR(15),
    buyer_email VARCHAR(255),
    listing_id UUID REFERENCES listings(id),
    product_title VARCHAR(255),
    category_id VARCHAR(64) REFERENCES categories(id),
    species_id VARCHAR(64) REFERENCES species(id),
    variety_id VARCHAR(64) REFERENCES varieties(id),
    quantity_wanted INTEGER NOT NULL DEFAULT 1,
    max_budget NUMERIC(10,2),
    location_id VARCHAR(64) REFERENCES locations(id),
    district VARCHAR(64),
    taluk VARCHAR(64),
    locality VARCHAR(128),
    note TEXT,
    status VARCHAR(32) DEFAULT 'ACTIVE' CHECK (status IN ('ACTIVE', 'NOTIFIED', 'FULFILLED', 'CANCELLED', 'EXPIRED')),
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    notified_at TIMESTAMPTZ,
    fulfilled_at TIMESTAMPTZ
);

CREATE TABLE IF NOT EXISTS demand_requests (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    legacy_id VARCHAR(64) UNIQUE,
    buyer_id UUID REFERENCES users(id),
    buyer_name VARCHAR(128),
    buyer_phone VARCHAR(15),
    buyer_email VARCHAR(255),
    product_name VARCHAR(255) NOT NULL,
    category_id VARCHAR(64) NOT NULL REFERENCES categories(id),
    species_id VARCHAR(64) REFERENCES species(id),
    species_name VARCHAR(128),
    variety_id VARCHAR(64) REFERENCES varieties(id),
    quantity_wanted INTEGER NOT NULL DEFAULT 1,
    min_budget NUMERIC(10,2),
    max_budget NUMERIC(10,2),
    location_id VARCHAR(64) REFERENCES locations(id),
    district VARCHAR(64),
    taluk VARCHAR(64),
    locality VARCHAR(128),
    description TEXT,
    status VARCHAR(32) DEFAULT 'OPEN' CHECK (status IN ('OPEN', 'MATCHED', 'FULFILLED', 'CANCELLED', 'EXPIRED')),
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    matched_at TIMESTAMPTZ,
    fulfilled_at TIMESTAMPTZ
);

-- ==============================================================================
-- 6. WISHLISTS, CARTS & NOTIFICATIONS
-- ==============================================================================

CREATE TABLE IF NOT EXISTS wishlists (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    listing_id UUID NOT NULL REFERENCES listings(id) ON DELETE CASCADE,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE(user_id, listing_id)
);

CREATE TABLE IF NOT EXISTS carts (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    listing_id UUID NOT NULL REFERENCES listings(id) ON DELETE CASCADE,
    seller_id UUID NOT NULL REFERENCES seller_profiles(id) ON DELETE CASCADE,
    quantity INTEGER NOT NULL DEFAULT 1 CHECK (quantity > 0),
    unit_price NUMERIC(10,2) NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE(user_id, listing_id)
);

CREATE TABLE IF NOT EXISTS notifications (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    title VARCHAR(255) NOT NULL,
    message TEXT NOT NULL,
    type VARCHAR(32) DEFAULT 'INFO',
    read BOOLEAN DEFAULT FALSE,
    link VARCHAR(255),
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS reports (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    reporter_id UUID REFERENCES users(id),
    reporter_name VARCHAR(128),
    reporter_phone VARCHAR(15),
    target_type VARCHAR(32) NOT NULL, -- 'LISTING', 'SELLER', 'USER'
    target_id VARCHAR(64) NOT NULL,
    target_title VARCHAR(255),
    reason VARCHAR(64) NOT NULL,
    details TEXT,
    status VARCHAR(32) DEFAULT 'PENDING' CHECK (status IN ('PENDING', 'INVESTIGATING', 'RESOLVED', 'DISMISSED')),
    admin_notes TEXT,
    resolved_by UUID REFERENCES users(id),
    resolved_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS request_reports (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    request_id UUID REFERENCES purchase_requests(id),
    reporter_id UUID REFERENCES users(id),
    reason VARCHAR(64) NOT NULL,
    details TEXT,
    status VARCHAR(32) DEFAULT 'PENDING',
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ==============================================================================
-- 7. MONETIZATION & PROMOTIONS
-- ==============================================================================

CREATE TABLE IF NOT EXISTS promotion_packages (
    id VARCHAR(64) PRIMARY KEY,
    name VARCHAR(128) NOT NULL,
    promotion_type VARCHAR(32) NOT NULL,
    duration_days INTEGER NOT NULL,
    base_price_inr NUMERIC(10,2) NOT NULL,
    description TEXT,
    placement VARCHAR(32) NOT NULL,
    badge_label VARCHAR(64) DEFAULT 'Sponsored',
    is_active BOOLEAN DEFAULT TRUE,
    features TEXT[] DEFAULT ARRAY[]::TEXT[],
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS promotions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    legacy_id VARCHAR(64) UNIQUE,
    seller_id UUID NOT NULL REFERENCES seller_profiles(id),
    listing_id UUID REFERENCES listings(id),
    package_id VARCHAR(64) REFERENCES promotion_packages(id),
    promotion_type VARCHAR(32) NOT NULL,
    placement VARCHAR(32) NOT NULL,
    duration_days INTEGER NOT NULL,
    requested_amount_inr NUMERIC(10,2) NOT NULL,
    approved_amount_inr NUMERIC(10,2) NOT NULL DEFAULT 0,
    discount_inr NUMERIC(10,2) DEFAULT 0,
    is_free_grant BOOLEAN DEFAULT FALSE,
    payment_status VARCHAR(32) DEFAULT 'UNPAID' CHECK (payment_status IN ('NOT_REQUIRED', 'PENDING', 'MANUAL_CONFIRMED', 'PAID', 'REFUNDED', 'FAILED')),
    payment_reference VARCHAR(128),
    payment_notes TEXT,
    payment_confirmed_at TIMESTAMPTZ,
    payment_confirmed_by UUID REFERENCES users(id),
    status VARCHAR(32) DEFAULT 'REQUESTED' CHECK (status IN ('REQUESTED', 'UNDER_REVIEW', 'APPROVED', 'ACTIVE', 'PAUSED', 'EXPIRED', 'REJECTED', 'CANCELLED')),
    priority INTEGER DEFAULT 5,
    start_at TIMESTAMPTZ,
    end_at TIMESTAMPTZ,
    seller_note TEXT,
    admin_notes TEXT,
    rejection_reason TEXT,
    approved_by UUID REFERENCES users(id),
    approved_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS revenue_records (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    legacy_id VARCHAR(64) UNIQUE,
    invoice_number VARCHAR(64) UNIQUE NOT NULL,
    promotion_id UUID REFERENCES promotions(id),
    seller_id UUID NOT NULL REFERENCES seller_profiles(id),
    amount_inr NUMERIC(10,2) NOT NULL,
    payment_method VARCHAR(32) NOT NULL,
    payment_reference VARCHAR(128) NOT NULL,
    payment_status VARCHAR(32) NOT NULL,
    revenue_source VARCHAR(32) DEFAULT 'PROMOTION',
    issued_at TIMESTAMPTZ DEFAULT NOW(),
    confirmed_by UUID REFERENCES users(id)
);

CREATE TABLE IF NOT EXISTS promotion_audits (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    promotion_id UUID REFERENCES promotions(id),
    admin_id UUID REFERENCES users(id),
    action VARCHAR(64) NOT NULL,
    previous_status VARCHAR(32),
    new_status VARCHAR(32),
    notes TEXT,
    timestamp TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS seller_promotion_feedback (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    promotion_id UUID REFERENCES promotions(id),
    seller_id UUID REFERENCES seller_profiles(id),
    rating INTEGER CHECK (rating >= 1 AND rating <= 5),
    feedback_text TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS monetization_settings (
    id VARCHAR(32) PRIMARY KEY DEFAULT 'default',
    adsense_status VARCHAR(32) DEFAULT 'PLACEHOLDER_ONLY',
    adsense_publisher_id VARCHAR(64) DEFAULT 'ca-pub-0000000000000000',
    adsense_slots JSONB DEFAULT '{}'::jsonb,
    is_promotions_enabled BOOLEAN DEFAULT TRUE,
    manual_payment_upi_id VARCHAR(64) DEFAULT 'ahhkudla@okhdfcbank',
    manual_payment_qr_url VARCHAR(512) DEFAULT '/assets/upi_qr_placeholder.png',
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ==============================================================================
-- 8. CANONICAL ANALYTICS & DIAGNOSTICS
-- ==============================================================================

CREATE TABLE IF NOT EXISTS analytics_events (
    event_id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    event_name VARCHAR(64) NOT NULL,
    event_version INTEGER DEFAULT 1,
    timestamp TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    session_id VARCHAR(64) NOT NULL,
    anonymous_id VARCHAR(64) NOT NULL,
    user_id UUID REFERENCES users(id) ON DELETE SET NULL,
    actor_type VARCHAR(32) NOT NULL,
    event_source VARCHAR(32) DEFAULT 'ORGANIC',
    is_test BOOLEAN DEFAULT FALSE,
    is_admin BOOLEAN DEFAULT FALSE,
    self_activity BOOLEAN DEFAULT FALSE,
    page_url VARCHAR(512),
    page_type VARCHAR(64),
    traffic_source VARCHAR(32),
    device_type VARCHAR(32),
    browser VARCHAR(64),
    operating_system VARCHAR(64),
    district VARCHAR(64),
    taluk VARCHAR(64),
    locality VARCHAR(128),
    listing_id UUID REFERENCES listings(id) ON DELETE SET NULL,
    seller_id UUID REFERENCES seller_profiles(id) ON DELETE SET NULL,
    category_id VARCHAR(64),
    species_id VARCHAR(64),
    variety_id VARCHAR(64),
    search_query VARCHAR(255),
    normalized_search_query VARCHAR(255),
    result_count INTEGER,
    zero_results BOOLEAN,
    price NUMERIC(10,2),
    quantity INTEGER,
    promotion_id VARCHAR(64),
    metadata JSONB
);

CREATE TABLE IF NOT EXISTS analytics_write_errors (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    timestamp TIMESTAMPTZ DEFAULT NOW(),
    message TEXT NOT NULL
);

-- ==============================================================================
-- 9. OPPORTUNITY INTELLIGENCE ENGINE & AUDIT LOGS
-- ==============================================================================

CREATE TABLE IF NOT EXISTS opportunity_settings (
    id VARCHAR(32) PRIMARY KEY DEFAULT 'default',
    demand_weight NUMERIC(3,2) DEFAULT 0.25,
    supply_scarcity_weight NUMERIC(3,2) DEFAULT 0.20,
    purchase_intent_weight NUMERIC(3,2) DEFAULT 0.20,
    unfulfilled_demand_weight NUMERIC(3,2) DEFAULT 0.15,
    trend_growth_weight NUMERIC(3,2) DEFAULT 0.10,
    price_opportunity_weight NUMERIC(3,2) DEFAULT 0.05,
    location_weight NUMERIC(3,2) DEFAULT 0.05,
    algorithm_version VARCHAR(32) DEFAULT '1.0.0',
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    updated_by UUID REFERENCES users(id)
);

CREATE TABLE IF NOT EXISTS opportunity_records (
    id VARCHAR(128) PRIMARY KEY,
    opportunity_type VARCHAR(64) NOT NULL,
    entity_type VARCHAR(32) NOT NULL,
    entity_id VARCHAR(64) NOT NULL,
    entity_name VARCHAR(128) NOT NULL,
    title VARCHAR(255),
    district VARCHAR(64),
    taluk VARCHAR(64),
    locality VARCHAR(128),
    category_id VARCHAR(64),
    species_id VARCHAR(64),
    variety_id VARCHAR(64),
    opportunity_score NUMERIC(5,2) NOT NULL,
    confidence_level VARCHAR(32) NOT NULL,
    sample_size INTEGER NOT NULL,
    score_breakdown JSONB NOT NULL,
    demand_signals JSONB NOT NULL,
    supply_signals JSONB NOT NULL,
    price_signals JSONB NOT NULL,
    trend_signals JSONB NOT NULL,
    evidence_summary TEXT,
    status VARCHAR(32) DEFAULT 'ACTIVE',
    is_watched BOOLEAN DEFAULT FALSE,
    admin_notes TEXT,
    algorithm_version VARCHAR(32) NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS opportunity_snapshots (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    opportunity_id VARCHAR(128) REFERENCES opportunity_records(id) ON DELETE CASCADE,
    algorithm_version VARCHAR(32) NOT NULL,
    score NUMERIC(5,2) NOT NULL,
    confidence VARCHAR(32) NOT NULL,
    demand_volume INTEGER NOT NULL,
    supply_sellers INTEGER NOT NULL,
    supply_listings INTEGER NOT NULL,
    price_median NUMERIC(10,2),
    trend_direction VARCHAR(32),
    sample_size INTEGER NOT NULL,
    calculated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS opportunity_weight_audits (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    previous_weights JSONB NOT NULL,
    new_weights JSONB NOT NULL,
    reason TEXT,
    changed_by UUID REFERENCES users(id),
    timestamp TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS audit_logs (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    actor_id UUID REFERENCES users(id),
    actor_name VARCHAR(128),
    actor_role VARCHAR(32),
    action VARCHAR(64) NOT NULL,
    target_type VARCHAR(64) NOT NULL,
    target_id VARCHAR(64) NOT NULL,
    details JSONB,
    ip_address VARCHAR(45),
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ==============================================================================
-- 10. INDEXES FOR HIGH PERFORMANCE
-- ==============================================================================

-- Analytics Indexes
CREATE INDEX IF NOT EXISTS idx_analytics_event_name_ts ON analytics_events(event_name, timestamp DESC);
CREATE INDEX IF NOT EXISTS idx_analytics_taluk_species ON analytics_events(taluk, species_id) WHERE is_test = FALSE;
CREATE INDEX IF NOT EXISTS idx_analytics_search_query ON analytics_events(normalized_search_query) WHERE event_name = 'SEARCH';
CREATE INDEX IF NOT EXISTS idx_analytics_listing_seller ON analytics_events(listing_id, seller_id);
CREATE INDEX IF NOT EXISTS idx_analytics_promotion_id ON analytics_events(promotion_id) WHERE promotion_id IS NOT NULL;
CREATE INDEX IF NOT EXISTS idx_analytics_session_id ON analytics_events(session_id);

-- Marketplace Listings Indexes
CREATE INDEX IF NOT EXISTS idx_listings_approved_category ON listings(category_id, status) WHERE status = 'APPROVED' AND is_deleted = FALSE;
CREATE INDEX IF NOT EXISTS idx_listings_species_variety ON listings(species_id, variety_id) WHERE status = 'APPROVED';
CREATE INDEX IF NOT EXISTS idx_listings_seller_status ON listings(seller_id, status);
CREATE INDEX IF NOT EXISTS idx_listings_location_id ON listings(location_id);

-- Purchase Requests Indexes
CREATE INDEX IF NOT EXISTS idx_purchase_requests_buyer ON purchase_requests(buyer_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_purchase_requests_seller ON purchase_requests(seller_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_purchase_requests_listing ON purchase_requests(listing_id);

-- ==============================================================================
-- 11. ROW LEVEL SECURITY (RLS) POLICIES
-- ==============================================================================

-- Enable RLS on all tables
ALTER TABLE categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE species ENABLE ROW LEVEL SECURITY;
ALTER TABLE varieties ENABLE ROW LEVEL SECURITY;
ALTER TABLE locations ENABLE ROW LEVEL SECURITY;
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE buyer_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE seller_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE listings ENABLE ROW LEVEL SECURITY;
ALTER TABLE purchase_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE availability_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE demand_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE wishlists ENABLE ROW LEVEL SECURITY;
ALTER TABLE carts ENABLE ROW LEVEL SECURITY;
ALTER TABLE notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE promotions ENABLE ROW LEVEL SECURITY;
ALTER TABLE revenue_records ENABLE ROW LEVEL SECURITY;
ALTER TABLE audit_logs ENABLE ROW LEVEL SECURITY;

-- 0. CATALOG & REFERENCE TAXONOMY POLICIES
CREATE POLICY "Public read categories" ON categories FOR SELECT USING (TRUE);
CREATE POLICY "Allow catalog insert categories" ON categories FOR INSERT WITH CHECK (TRUE);
CREATE POLICY "Allow catalog update categories" ON categories FOR UPDATE USING (TRUE);

CREATE POLICY "Public read species" ON species FOR SELECT USING (TRUE);
CREATE POLICY "Allow catalog insert species" ON species FOR INSERT WITH CHECK (TRUE);
CREATE POLICY "Allow catalog update species" ON species FOR UPDATE USING (TRUE);

CREATE POLICY "Public read varieties" ON varieties FOR SELECT USING (TRUE);
CREATE POLICY "Allow catalog insert varieties" ON varieties FOR INSERT WITH CHECK (TRUE);
CREATE POLICY "Allow catalog update varieties" ON varieties FOR UPDATE USING (TRUE);

CREATE POLICY "Public read locations" ON locations FOR SELECT USING (TRUE);
CREATE POLICY "Allow catalog insert locations" ON locations FOR INSERT WITH CHECK (TRUE);
CREATE POLICY "Allow catalog update locations" ON locations FOR UPDATE USING (TRUE);

-- 1. USERS POLICIES
CREATE POLICY "Users can view own profile or Admin reads all" ON users
    FOR SELECT USING (auth.uid() = id OR (SELECT role FROM users WHERE id = auth.uid()) = 'ADMIN');

CREATE POLICY "Users can update own profile or Admin updates all" ON users
    FOR UPDATE USING (auth.uid() = id OR (SELECT role FROM users WHERE id = auth.uid()) = 'ADMIN');

-- 2. BUYER PROFILES POLICIES
CREATE POLICY "Buyers can view own profile or Admin reads all" ON buyer_profiles
    FOR SELECT USING (auth.uid() = user_id OR (SELECT role FROM users WHERE id = auth.uid()) = 'ADMIN');

CREATE POLICY "Buyers can update own profile" ON buyer_profiles
    FOR ALL USING (auth.uid() = user_id OR (SELECT role FROM users WHERE id = auth.uid()) = 'ADMIN');

-- 3. SELLER PROFILES POLICIES
CREATE POLICY "Public read approved seller profiles" ON seller_profiles
    FOR SELECT USING (status = 'APPROVED' AND is_deleted = FALSE);

CREATE POLICY "Sellers can view own pending/review profile" ON seller_profiles
    FOR SELECT USING (auth.uid() = user_id OR (SELECT role FROM users WHERE id = auth.uid()) = 'ADMIN');

CREATE POLICY "Sellers can update own profile" ON seller_profiles
    FOR UPDATE USING (auth.uid() = user_id OR (SELECT role FROM users WHERE id = auth.uid()) = 'ADMIN');

-- 4. LISTINGS POLICIES
CREATE POLICY "Public read approved listings" ON listings
    FOR SELECT USING (status = 'APPROVED' AND is_deleted = FALSE);

CREATE POLICY "Sellers can view own listings in any status" ON listings
    FOR SELECT USING (seller_id = (SELECT id FROM seller_profiles WHERE user_id = auth.uid()) OR (SELECT role FROM users WHERE id = auth.uid()) = 'ADMIN');

CREATE POLICY "Sellers can manage own listings" ON listings
    FOR ALL USING (seller_id = (SELECT id FROM seller_profiles WHERE user_id = auth.uid()) OR (SELECT role FROM users WHERE id = auth.uid()) = 'ADMIN');

-- 5. PURCHASE REQUESTS POLICIES (ELIMINATES IDOR RISK)
CREATE POLICY "Buyers can view own purchase requests" ON purchase_requests
    FOR SELECT USING (buyer_id = auth.uid() OR (SELECT role FROM users WHERE id = auth.uid()) = 'ADMIN');

CREATE POLICY "Sellers can view assigned purchase requests" ON purchase_requests
    FOR SELECT USING (seller_id = (SELECT id FROM seller_profiles WHERE user_id = auth.uid()) OR (SELECT role FROM users WHERE id = auth.uid()) = 'ADMIN');

CREATE POLICY "Buyers can create purchase requests" ON purchase_requests
    FOR INSERT WITH CHECK (buyer_id = auth.uid());

CREATE POLICY "Sellers and buyers can update assigned purchase requests" ON purchase_requests
    FOR UPDATE USING (
        buyer_id = auth.uid() OR 
        seller_id = (SELECT id FROM seller_profiles WHERE user_id = auth.uid()) OR 
        (SELECT role FROM users WHERE id = auth.uid()) = 'ADMIN'
    );

-- 6. WISHLISTS & CARTS POLICIES
CREATE POLICY "Users manage own wishlist" ON wishlists
    FOR ALL USING (user_id = auth.uid());

CREATE POLICY "Users manage own cart" ON carts
    FOR ALL USING (user_id = auth.uid());

-- 7. NOTIFICATIONS POLICIES
CREATE POLICY "Users view own notifications" ON notifications
    FOR ALL USING (user_id = auth.uid());

-- 8. PROMOTIONS & REVENUE POLICIES
CREATE POLICY "Sellers view own promotions" ON promotions
    FOR SELECT USING (seller_id = (SELECT id FROM seller_profiles WHERE user_id = auth.uid()) OR (SELECT role FROM users WHERE id = auth.uid()) = 'ADMIN');

CREATE POLICY "Sellers create promotions" ON promotions
    FOR INSERT WITH CHECK (seller_id = (SELECT id FROM seller_profiles WHERE user_id = auth.uid()));

CREATE POLICY "Admins manage revenue records" ON revenue_records
    FOR ALL USING ((SELECT role FROM users WHERE id = auth.uid()) = 'ADMIN');

-- 9. AUDIT LOGS POLICIES
CREATE POLICY "Admins view audit logs" ON audit_logs
    FOR SELECT USING ((SELECT role FROM users WHERE id = auth.uid()) = 'ADMIN');

CREATE POLICY "System and Admins write audit logs" ON audit_logs
    FOR INSERT WITH CHECK (TRUE);

-- 10. ANALYTICS EVENTS POLICIES (Open Insert for telemetry, Admin Select)
CREATE POLICY "Allow public telemetry ingestion" ON analytics_events
    FOR INSERT WITH CHECK (TRUE);

CREATE POLICY "Admins read analytics events" ON analytics_events
    FOR SELECT USING ((SELECT role FROM users WHERE id = auth.uid()) = 'ADMIN');
