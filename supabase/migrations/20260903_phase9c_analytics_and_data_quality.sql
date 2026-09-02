-- ==============================================================================
-- AQUA HOBBYISTS KUDLA — PHASE 9C CENTRALIZED ANALYTICS & DATA QUALITY MIGRATION
-- Generalizes analytics IDs, eliminates RLS recursion, creates daily aggregate tables
-- and builds high-performance indexes for coastal aquaculture market intelligence.
-- ==============================================================================

-- 1. SECURITY DEFINER HELPER TO PREVENT RLS INFINITE RECURSION
CREATE OR REPLACE FUNCTION is_admin(user_id TEXT)
RETURNS BOOLEAN
LANGUAGE sql
SECURITY DEFINER
STABLE
AS $$
    SELECT EXISTS (
        SELECT 1 FROM users WHERE id = user_id AND role = 'ADMIN'
    );
$$;

-- 2. GENERALIZE ANALYTICS EVENT FOREIGN KEYS & IDENTIFIERS
-- Enables seamless ingestion of application text IDs (usr_buyer_..., lst_...) and Supabase auth UUIDs
ALTER TABLE IF EXISTS analytics_events
    ALTER COLUMN user_id TYPE VARCHAR(64) USING user_id::VARCHAR(64),
    ALTER COLUMN listing_id TYPE VARCHAR(64) USING listing_id::VARCHAR(64),
    ALTER COLUMN seller_id TYPE VARCHAR(64) USING seller_id::VARCHAR(64);

-- Ensure event_source column exists with default 'ORGANIC'
DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_name = 'analytics_events' AND column_name = 'event_source'
    ) THEN
        ALTER TABLE analytics_events ADD COLUMN event_source VARCHAR(32) DEFAULT 'ORGANIC';
    END IF;
END $$;

-- 3. DAILY AGGREGATE TABLES (DERIVED & REBUILDABLE FROM RAW EVENTS)

-- A. Daily Search Metrics
CREATE TABLE IF NOT EXISTS daily_search_metrics (
    id BIGSERIAL PRIMARY KEY,
    metric_date DATE NOT NULL,
    taluk VARCHAR(64) NOT NULL DEFAULT 'ALL',
    normalized_search_query VARCHAR(255) NOT NULL,
    search_count INTEGER NOT NULL DEFAULT 1,
    zero_result_count INTEGER NOT NULL DEFAULT 0,
    unique_searchers INTEGER NOT NULL DEFAULT 1,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    CONSTRAINT uq_daily_search UNIQUE (metric_date, taluk, normalized_search_query)
);

-- B. Daily Listing Metrics
CREATE TABLE IF NOT EXISTS daily_listing_metrics (
    id BIGSERIAL PRIMARY KEY,
    metric_date DATE NOT NULL,
    listing_id VARCHAR(64) NOT NULL,
    variety_id VARCHAR(64),
    species_id VARCHAR(64),
    category_id VARCHAR(64),
    view_count INTEGER NOT NULL DEFAULT 0,
    unique_viewers INTEGER NOT NULL DEFAULT 0,
    wishlist_count INTEGER NOT NULL DEFAULT 0,
    cart_count INTEGER NOT NULL DEFAULT 0,
    buy_now_count INTEGER NOT NULL DEFAULT 0,
    purchase_request_count INTEGER NOT NULL DEFAULT 0,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    CONSTRAINT uq_daily_listing UNIQUE (metric_date, listing_id)
);

-- C. Daily Location Metrics
CREATE TABLE IF NOT EXISTS daily_location_metrics (
    id BIGSERIAL PRIMARY KEY,
    metric_date DATE NOT NULL,
    district VARCHAR(64) NOT NULL DEFAULT 'Dakshina Kannada',
    taluk VARCHAR(64) NOT NULL,
    locality VARCHAR(128) NOT NULL DEFAULT 'ALL',
    search_count INTEGER NOT NULL DEFAULT 0,
    view_count INTEGER NOT NULL DEFAULT 0,
    request_count INTEGER NOT NULL DEFAULT 0,
    active_sellers INTEGER NOT NULL DEFAULT 0,
    active_listings INTEGER NOT NULL DEFAULT 0,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    CONSTRAINT uq_daily_location UNIQUE (metric_date, district, taluk, locality)
);

-- D. Daily Demand & Supply Metrics
CREATE TABLE IF NOT EXISTS daily_demand_metrics (
    id BIGSERIAL PRIMARY KEY,
    metric_date DATE NOT NULL,
    category_id VARCHAR(64) NOT NULL,
    species_id VARCHAR(64),
    variety_id VARCHAR(64),
    search_count INTEGER NOT NULL DEFAULT 0,
    zero_result_count INTEGER NOT NULL DEFAULT 0,
    view_count INTEGER NOT NULL DEFAULT 0,
    purchase_request_count INTEGER NOT NULL DEFAULT 0,
    availability_request_count INTEGER NOT NULL DEFAULT 0,
    demand_request_count INTEGER NOT NULL DEFAULT 0,
    active_listings INTEGER NOT NULL DEFAULT 0,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    CONSTRAINT uq_daily_demand UNIQUE (metric_date, category_id, species_id, variety_id)
);

-- 4. PERFORMANCE INDEXES FOR ANALYTICS QUERY ENGINE
CREATE INDEX IF NOT EXISTS idx_analytics_event_name_ts ON analytics_events(event_name, timestamp DESC);
CREATE INDEX IF NOT EXISTS idx_analytics_normalized_search ON analytics_events(normalized_search_query, timestamp DESC) WHERE event_name IN ('SEARCH', 'ZERO_RESULT_SEARCH');
CREATE INDEX IF NOT EXISTS idx_analytics_taluk_locality ON analytics_events(taluk, locality, timestamp DESC);
CREATE INDEX IF NOT EXISTS idx_analytics_species_variety ON analytics_events(species_id, variety_id, timestamp DESC);
CREATE INDEX IF NOT EXISTS idx_analytics_listing_seller ON analytics_events(listing_id, seller_id, timestamp DESC);
CREATE INDEX IF NOT EXISTS idx_analytics_event_source ON analytics_events(event_source, timestamp DESC);
CREATE INDEX IF NOT EXISTS idx_analytics_actor_session ON analytics_events(actor_type, session_id, timestamp DESC);

CREATE INDEX IF NOT EXISTS idx_daily_search_date ON daily_search_metrics(metric_date DESC, search_count DESC);
CREATE INDEX IF NOT EXISTS idx_daily_listing_date ON daily_listing_metrics(metric_date DESC, view_count DESC);
CREATE INDEX IF NOT EXISTS idx_daily_location_date ON daily_location_metrics(metric_date DESC, taluk);
CREATE INDEX IF NOT EXISTS idx_daily_demand_date ON daily_demand_metrics(metric_date DESC, search_count DESC);

-- 5. RLS POLICIES FOR ANALYTICS AND AGGREGATE TABLES
ALTER TABLE daily_search_metrics ENABLE ROW LEVEL SECURITY;
ALTER TABLE daily_listing_metrics ENABLE ROW LEVEL SECURITY;
ALTER TABLE daily_location_metrics ENABLE ROW LEVEL SECURITY;
ALTER TABLE daily_demand_metrics ENABLE ROW LEVEL SECURITY;

-- Allow public/authenticated insert for telemetry ingestion into analytics_events
DROP POLICY IF EXISTS "Allow public telemetry ingestion" ON analytics_events;
CREATE POLICY "Allow public telemetry ingestion" ON analytics_events
    FOR INSERT WITH CHECK (TRUE);

-- Restrict read of raw analytics events to administrators only
DROP POLICY IF EXISTS "Admins read analytics events" ON analytics_events;
CREATE POLICY "Admins read analytics events" ON analytics_events
    FOR SELECT USING (is_admin(auth.uid()::text));

-- Restrict read of daily aggregates to administrators only
DROP POLICY IF EXISTS "Admins read daily search metrics" ON daily_search_metrics;
CREATE POLICY "Admins read daily search metrics" ON daily_search_metrics
    FOR SELECT USING (is_admin(auth.uid()::text));

DROP POLICY IF EXISTS "Admins read daily listing metrics" ON daily_listing_metrics;
CREATE POLICY "Admins read daily listing metrics" ON daily_listing_metrics
    FOR SELECT USING (is_admin(auth.uid()::text));

DROP POLICY IF EXISTS "Admins read daily location metrics" ON daily_location_metrics;
CREATE POLICY "Admins read daily location metrics" ON daily_location_metrics
    FOR SELECT USING (is_admin(auth.uid()::text));

DROP POLICY IF EXISTS "Admins read daily demand metrics" ON daily_demand_metrics;
CREATE POLICY "Admins read daily demand metrics" ON daily_demand_metrics
    FOR SELECT USING (is_admin(auth.uid()::text));

-- Allow service role / admin scripts to insert/update daily aggregates
DROP POLICY IF EXISTS "Admins manage daily search metrics" ON daily_search_metrics;
CREATE POLICY "Admins manage daily search metrics" ON daily_search_metrics
    FOR ALL USING (is_admin(auth.uid()::text));

DROP POLICY IF EXISTS "Admins manage daily listing metrics" ON daily_listing_metrics;
CREATE POLICY "Admins manage daily listing metrics" ON daily_listing_metrics
    FOR ALL USING (is_admin(auth.uid()::text));

DROP POLICY IF EXISTS "Admins manage daily location metrics" ON daily_location_metrics;
CREATE POLICY "Admins manage daily location metrics" ON daily_location_metrics
    FOR ALL USING (is_admin(auth.uid()::text));

DROP POLICY IF EXISTS "Admins manage daily demand metrics" ON daily_demand_metrics;
CREATE POLICY "Admins manage daily demand metrics" ON daily_demand_metrics
    FOR ALL USING (is_admin(auth.uid()::text));

-- 6. UPDATE USERS RLS POLICIES TO USE is_admin() TO PREVENT RECURSION
DROP POLICY IF EXISTS "Users can view own profile or Admin reads all" ON users;
CREATE POLICY "Users can view own profile or Admin reads all" ON users
    FOR SELECT USING (auth.uid()::text = id OR is_admin(auth.uid()::text));

DROP POLICY IF EXISTS "Users can update own profile or Admin updates all" ON users;
CREATE POLICY "Users can update own profile or Admin updates all" ON users
    FOR UPDATE USING (auth.uid()::text = id OR is_admin(auth.uid()::text));
