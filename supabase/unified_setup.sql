-- ==============================================================================
-- AQUA HOBBYISTS KUDLA — UNIFIED MULTI-DEVICE SUPABASE SETUP & MIGRATION (V3)
-- Safe to run multiple times on BOTH fresh projects AND projects previously
-- initialized with 20260901_initial_schema.sql (UUID) / Phase 10 migrations.
-- Run this entire script in: Supabase Dashboard -> SQL Editor -> New Query -> Run
-- ==============================================================================

-- 1. EXTENSIONS
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- ==============================================================================
-- 2. PRE-MIGRATION CLEANUP (Drop old RLS policies & FK constraints so UUID -> TEXT
--    column upgrades succeed cleanly without dependency errors)
-- ==============================================================================
DO $$
DECLARE
    pol RECORD;
    con RECORD;
    target_tables TEXT[] := ARRAY[
        'categories', 'species', 'varieties', 'locations',
        'users', 'buyer_profiles', 'seller_profiles', 'listings',
        'listing_images', 'purchase_requests', 'availability_requests',
        'demand_requests', 'wishlists', 'carts', 'notifications',
        'reports', 'request_reports', 'promotions', 'revenue_records',
        'promotion_audits', 'seller_promotion_feedback',
        'audit_logs', 'analytics_events', 'analytics_write_errors',
        'opportunity_settings', 'opportunity_records',
        'opportunity_snapshots', 'opportunity_weight_audits'
    ];
BEGIN
    -- Drop all existing policies on application tables
    FOR pol IN
        SELECT schemaname, tablename, policyname
        FROM pg_policies
        WHERE schemaname = 'public'
          AND tablename = ANY(target_tables)
    LOOP
        EXECUTE format('DROP POLICY IF EXISTS %I ON %I.%I;', pol.policyname, pol.schemaname, pol.tablename);
    END LOOP;

    -- Drop all foreign key constraints on application tables
    FOR con IN
        SELECT tc.table_name, tc.constraint_name
        FROM information_schema.table_constraints tc
        WHERE tc.table_schema = 'public'
          AND tc.constraint_type = 'FOREIGN KEY'
          AND tc.table_name = ANY(target_tables)
    LOOP
        EXECUTE format('ALTER TABLE public.%I DROP CONSTRAINT IF EXISTS %I;', con.table_name, con.constraint_name);
    END LOOP;

    -- Drop known conflicting check constraints from earlier migrations
    IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_schema = 'public' AND table_name = 'purchase_requests') THEN
        ALTER TABLE public.purchase_requests DROP CONSTRAINT IF EXISTS chk_purchase_requests_price_non_negative;
        ALTER TABLE public.purchase_requests DROP CONSTRAINT IF EXISTS purchase_requests_status_check;
    END IF;
    IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_schema = 'public' AND table_name = 'species') THEN
        ALTER TABLE public.species DROP CONSTRAINT IF EXISTS species_restriction_level_check;
    END IF;
    IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_schema = 'public' AND table_name = 'reports') THEN
        ALTER TABLE public.reports DROP CONSTRAINT IF EXISTS reports_status_check;
    END IF;
END $$;

-- ==============================================================================
-- 3. TAXONOMY & CATALOG TABLES
-- ==============================================================================

CREATE TABLE IF NOT EXISTS public.categories (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    slug TEXT UNIQUE NOT NULL,
    description TEXT DEFAULT '',
    icon_name TEXT DEFAULT 'Fish',
    image_url TEXT DEFAULT '/assets/other ornamental fishes.jpg',
    display_order INTEGER DEFAULT 0,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.species (
    id TEXT PRIMARY KEY,
    category_id TEXT NOT NULL,
    name TEXT NOT NULL,
    scientific_name TEXT,
    care_level TEXT DEFAULT 'EASY',
    restriction_level TEXT DEFAULT 'NORMAL',
    is_restricted BOOLEAN DEFAULT FALSE,
    restriction_notes TEXT,
    image_url TEXT,
    active BOOLEAN DEFAULT TRUE,
    display_order INTEGER DEFAULT 0,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE public.species ADD COLUMN IF NOT EXISTS is_restricted BOOLEAN DEFAULT FALSE;
ALTER TABLE public.species ADD COLUMN IF NOT EXISTS restriction_notes TEXT;
ALTER TABLE public.species ADD COLUMN IF NOT EXISTS image_url TEXT;
ALTER TABLE public.species ADD COLUMN IF NOT EXISTS active BOOLEAN DEFAULT TRUE;

CREATE TABLE IF NOT EXISTS public.varieties (
    id TEXT PRIMARY KEY,
    species_id TEXT NOT NULL,
    name TEXT NOT NULL,
    grade TEXT,
    color_morph TEXT,
    display_order INTEGER DEFAULT 0,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.locations (
    id TEXT PRIMARY KEY,
    district TEXT NOT NULL,
    taluk TEXT NOT NULL,
    town TEXT,
    locality TEXT NOT NULL,
    pincode TEXT,
    latitude DOUBLE PRECISION,
    longitude DOUBLE PRECISION,
    is_serviceable BOOLEAN DEFAULT TRUE,
    active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE public.locations ADD COLUMN IF NOT EXISTS active BOOLEAN DEFAULT TRUE;

-- ==============================================================================
-- 4. USERS & PROFILES
-- ==============================================================================

CREATE TABLE IF NOT EXISTS public.users (
    id TEXT PRIMARY KEY DEFAULT gen_random_uuid()::text,
    legacy_id TEXT,
    role TEXT NOT NULL DEFAULT 'BUYER',
    name TEXT NOT NULL,
    phone TEXT UNIQUE NOT NULL,
    phone_verified BOOLEAN DEFAULT FALSE,
    email TEXT UNIQUE,
    email_verified BOOLEAN DEFAULT FALSE,
    password TEXT,
    status TEXT DEFAULT 'ACTIVE',
    last_login_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE public.users ADD COLUMN IF NOT EXISTS legacy_id TEXT;
ALTER TABLE public.users ADD COLUMN IF NOT EXISTS role TEXT DEFAULT 'BUYER';
ALTER TABLE public.users ADD COLUMN IF NOT EXISTS name TEXT;
ALTER TABLE public.users ADD COLUMN IF NOT EXISTS phone TEXT;
ALTER TABLE public.users ADD COLUMN IF NOT EXISTS phone_verified BOOLEAN DEFAULT FALSE;
ALTER TABLE public.users ADD COLUMN IF NOT EXISTS email TEXT;
ALTER TABLE public.users ADD COLUMN IF NOT EXISTS email_verified BOOLEAN DEFAULT FALSE;
ALTER TABLE public.users ADD COLUMN IF NOT EXISTS password TEXT;
ALTER TABLE public.users ADD COLUMN IF NOT EXISTS status TEXT DEFAULT 'ACTIVE';
ALTER TABLE public.users ADD COLUMN IF NOT EXISTS last_login_at TIMESTAMPTZ;
ALTER TABLE public.users ADD COLUMN IF NOT EXISTS created_at TIMESTAMPTZ DEFAULT NOW();
ALTER TABLE public.users ADD COLUMN IF NOT EXISTS updated_at TIMESTAMPTZ DEFAULT NOW();

CREATE TABLE IF NOT EXISTS public.buyer_profiles (
    user_id TEXT PRIMARY KEY,
    location_id TEXT,
    district TEXT,
    taluk TEXT,
    locality TEXT,
    pincode TEXT,
    latitude DOUBLE PRECISION,
    longitude DOUBLE PRECISION,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE public.buyer_profiles ADD COLUMN IF NOT EXISTS location_id TEXT;
ALTER TABLE public.buyer_profiles ADD COLUMN IF NOT EXISTS district TEXT;
ALTER TABLE public.buyer_profiles ADD COLUMN IF NOT EXISTS taluk TEXT;
ALTER TABLE public.buyer_profiles ADD COLUMN IF NOT EXISTS locality TEXT;
ALTER TABLE public.buyer_profiles ADD COLUMN IF NOT EXISTS pincode TEXT;
ALTER TABLE public.buyer_profiles ADD COLUMN IF NOT EXISTS latitude DOUBLE PRECISION;
ALTER TABLE public.buyer_profiles ADD COLUMN IF NOT EXISTS longitude DOUBLE PRECISION;
ALTER TABLE public.buyer_profiles ADD COLUMN IF NOT EXISTS created_at TIMESTAMPTZ DEFAULT NOW();
ALTER TABLE public.buyer_profiles ADD COLUMN IF NOT EXISTS updated_at TIMESTAMPTZ DEFAULT NOW();

CREATE TABLE IF NOT EXISTS public.seller_profiles (
    id TEXT PRIMARY KEY DEFAULT gen_random_uuid()::text,
    legacy_id TEXT,
    user_id TEXT UNIQUE,
    business_name TEXT NOT NULL,
    seller_type TEXT NOT NULL,
    description TEXT DEFAULT '',
    phone TEXT NOT NULL,
    email TEXT DEFAULT '',
    district TEXT NOT NULL,
    taluk TEXT NOT NULL,
    town TEXT DEFAULT '',
    locality TEXT NOT NULL,
    address TEXT NOT NULL,
    location_id TEXT,
    latitude DOUBLE PRECISION,
    longitude DOUBLE PRECISION,
    business_image TEXT,
    gst_number TEXT,
    pan_number TEXT,
    website TEXT,
    instagram TEXT,
    facebook TEXT,
    whatsapp TEXT,
    years_of_experience INTEGER DEFAULT 0,
    delivery_radius INTEGER DEFAULT 15,
    pickup_available BOOLEAN DEFAULT TRUE,
    delivery_available BOOLEAN DEFAULT TRUE,
    service_radius INTEGER DEFAULT 15,
    status TEXT DEFAULT 'PENDING',
    verification_notes TEXT,
    reviewed_by TEXT,
    reviewed_at TIMESTAMPTZ,
    rejection_reason TEXT,
    suspension_reason TEXT,
    suspension_type TEXT,
    suspension_start TIMESTAMPTZ,
    suspension_end TIMESTAMPTZ,
    info_request_note TEXT,
    is_deleted BOOLEAN DEFAULT FALSE,
    deleted_at TIMESTAMPTZ,
    deleted_by TEXT,
    rating_avg NUMERIC(3,2) DEFAULT 5.00,
    review_count INTEGER DEFAULT 0,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE public.seller_profiles ADD COLUMN IF NOT EXISTS legacy_id TEXT;
ALTER TABLE public.seller_profiles ADD COLUMN IF NOT EXISTS user_id TEXT;
ALTER TABLE public.seller_profiles ADD COLUMN IF NOT EXISTS business_name TEXT;
ALTER TABLE public.seller_profiles ADD COLUMN IF NOT EXISTS seller_type TEXT;
ALTER TABLE public.seller_profiles ADD COLUMN IF NOT EXISTS description TEXT DEFAULT '';
ALTER TABLE public.seller_profiles ADD COLUMN IF NOT EXISTS phone TEXT;
ALTER TABLE public.seller_profiles ADD COLUMN IF NOT EXISTS email TEXT DEFAULT '';
ALTER TABLE public.seller_profiles ADD COLUMN IF NOT EXISTS district TEXT;
ALTER TABLE public.seller_profiles ADD COLUMN IF NOT EXISTS taluk TEXT;
ALTER TABLE public.seller_profiles ADD COLUMN IF NOT EXISTS town TEXT DEFAULT '';
ALTER TABLE public.seller_profiles ADD COLUMN IF NOT EXISTS locality TEXT;
ALTER TABLE public.seller_profiles ADD COLUMN IF NOT EXISTS address TEXT;
ALTER TABLE public.seller_profiles ADD COLUMN IF NOT EXISTS location_id TEXT;
ALTER TABLE public.seller_profiles ADD COLUMN IF NOT EXISTS latitude DOUBLE PRECISION;
ALTER TABLE public.seller_profiles ADD COLUMN IF NOT EXISTS longitude DOUBLE PRECISION;
ALTER TABLE public.seller_profiles ADD COLUMN IF NOT EXISTS business_image TEXT;
ALTER TABLE public.seller_profiles ADD COLUMN IF NOT EXISTS gst_number TEXT;
ALTER TABLE public.seller_profiles ADD COLUMN IF NOT EXISTS pan_number TEXT;
ALTER TABLE public.seller_profiles ADD COLUMN IF NOT EXISTS website TEXT;
ALTER TABLE public.seller_profiles ADD COLUMN IF NOT EXISTS instagram TEXT;
ALTER TABLE public.seller_profiles ADD COLUMN IF NOT EXISTS facebook TEXT;
ALTER TABLE public.seller_profiles ADD COLUMN IF NOT EXISTS whatsapp TEXT;
ALTER TABLE public.seller_profiles ADD COLUMN IF NOT EXISTS years_of_experience INTEGER DEFAULT 0;
ALTER TABLE public.seller_profiles ADD COLUMN IF NOT EXISTS delivery_radius INTEGER DEFAULT 15;
ALTER TABLE public.seller_profiles ADD COLUMN IF NOT EXISTS pickup_available BOOLEAN DEFAULT TRUE;
ALTER TABLE public.seller_profiles ADD COLUMN IF NOT EXISTS delivery_available BOOLEAN DEFAULT TRUE;
ALTER TABLE public.seller_profiles ADD COLUMN IF NOT EXISTS service_radius INTEGER DEFAULT 15;
ALTER TABLE public.seller_profiles ADD COLUMN IF NOT EXISTS status TEXT DEFAULT 'PENDING';
ALTER TABLE public.seller_profiles ADD COLUMN IF NOT EXISTS verification_notes TEXT;
ALTER TABLE public.seller_profiles ADD COLUMN IF NOT EXISTS reviewed_by TEXT;
ALTER TABLE public.seller_profiles ADD COLUMN IF NOT EXISTS reviewed_at TIMESTAMPTZ;
ALTER TABLE public.seller_profiles ADD COLUMN IF NOT EXISTS rejection_reason TEXT;
ALTER TABLE public.seller_profiles ADD COLUMN IF NOT EXISTS suspension_reason TEXT;
ALTER TABLE public.seller_profiles ADD COLUMN IF NOT EXISTS suspension_type TEXT;
ALTER TABLE public.seller_profiles ADD COLUMN IF NOT EXISTS suspension_start TIMESTAMPTZ;
ALTER TABLE public.seller_profiles ADD COLUMN IF NOT EXISTS suspension_end TIMESTAMPTZ;
ALTER TABLE public.seller_profiles ADD COLUMN IF NOT EXISTS info_request_note TEXT;
ALTER TABLE public.seller_profiles ADD COLUMN IF NOT EXISTS is_deleted BOOLEAN DEFAULT FALSE;
ALTER TABLE public.seller_profiles ADD COLUMN IF NOT EXISTS deleted_at TIMESTAMPTZ;
ALTER TABLE public.seller_profiles ADD COLUMN IF NOT EXISTS deleted_by TEXT;
ALTER TABLE public.seller_profiles ADD COLUMN IF NOT EXISTS rating_avg NUMERIC(3,2) DEFAULT 5.00;
ALTER TABLE public.seller_profiles ADD COLUMN IF NOT EXISTS review_count INTEGER DEFAULT 0;

-- ==============================================================================
-- 5. MARKETPLACE LISTINGS (Including all fish/food/gear/service attributes)
-- ==============================================================================

CREATE TABLE IF NOT EXISTS public.listings (
    id TEXT PRIMARY KEY DEFAULT gen_random_uuid()::text,
    legacy_id TEXT,
    seller_id TEXT NOT NULL,
    category_id TEXT NOT NULL,
    species_id TEXT,
    variety_id TEXT,
    title TEXT NOT NULL,
    description TEXT NOT NULL,
    original_price NUMERIC(10,2),
    selling_price NUMERIC(10,2) NOT NULL,
    stock_quantity INTEGER DEFAULT 1,
    unit_type TEXT DEFAULT 'PAIR',
    images JSONB DEFAULT '[]'::jsonb,
    video_url TEXT,
    is_boosted BOOLEAN DEFAULT FALSE,
    boost_start TIMESTAMPTZ,
    boost_end TIMESTAMPTZ,
    status TEXT DEFAULT 'PENDING_REVIEW',
    location_id TEXT,
    district TEXT,
    taluk TEXT,
    town TEXT,
    locality TEXT,
    latitude DOUBLE PRECISION,
    longitude DOUBLE PRECISION,
    pickup_available BOOLEAN DEFAULT TRUE,
    delivery_available BOOLEAN DEFAULT TRUE,
    strain TEXT,
    gender TEXT,
    age TEXT,
    size TEXT,
    grade TEXT,
    water_type TEXT,
    temperature TEXT,
    ph TEXT,
    hardness TEXT,
    diet TEXT,
    brand TEXT,
    food_type TEXT,
    weight TEXT,
    protein_pct TEXT,
    ingredients TEXT,
    model TEXT,
    condition TEXT,
    warranty TEXT,
    difficulty TEXT,
    service_type TEXT,
    service_radius INTEGER,
    requires_documentation BOOLEAN DEFAULT FALSE,
    supporting_documents JSONB DEFAULT '[]'::jsonb,
    views_count INTEGER DEFAULT 0,
    inquiry_count INTEGER DEFAULT 0,
    is_deleted BOOLEAN DEFAULT FALSE,
    deleted_at TIMESTAMPTZ,
    deleted_by TEXT,
    rejection_reason TEXT,
    admin_notes TEXT,
    change_request_notes TEXT,
    reviewed_by TEXT,
    reviewed_at TIMESTAMPTZ,
    suspension_reason TEXT,
    previous_status TEXT,
    moderation_history JSONB DEFAULT '[]'::jsonb,
    last_edited_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE public.listings ADD COLUMN IF NOT EXISTS legacy_id TEXT;
ALTER TABLE public.listings ADD COLUMN IF NOT EXISTS seller_id TEXT;
ALTER TABLE public.listings ADD COLUMN IF NOT EXISTS category_id TEXT;
ALTER TABLE public.listings ADD COLUMN IF NOT EXISTS species_id TEXT;
ALTER TABLE public.listings ADD COLUMN IF NOT EXISTS variety_id TEXT;
ALTER TABLE public.listings ADD COLUMN IF NOT EXISTS original_price NUMERIC(10,2);
ALTER TABLE public.listings ADD COLUMN IF NOT EXISTS selling_price NUMERIC(10,2);
ALTER TABLE public.listings ADD COLUMN IF NOT EXISTS stock_quantity INTEGER DEFAULT 1;
ALTER TABLE public.listings ADD COLUMN IF NOT EXISTS unit_type TEXT DEFAULT 'PAIR';
ALTER TABLE public.listings ADD COLUMN IF NOT EXISTS video_url TEXT;
ALTER TABLE public.listings ADD COLUMN IF NOT EXISTS is_boosted BOOLEAN DEFAULT FALSE;
ALTER TABLE public.listings ADD COLUMN IF NOT EXISTS boost_start TIMESTAMPTZ;
ALTER TABLE public.listings ADD COLUMN IF NOT EXISTS boost_end TIMESTAMPTZ;
ALTER TABLE public.listings ADD COLUMN IF NOT EXISTS status TEXT DEFAULT 'PENDING_REVIEW';
ALTER TABLE public.listings ADD COLUMN IF NOT EXISTS location_id TEXT;
ALTER TABLE public.listings ADD COLUMN IF NOT EXISTS district TEXT;
ALTER TABLE public.listings ADD COLUMN IF NOT EXISTS taluk TEXT;
ALTER TABLE public.listings ADD COLUMN IF NOT EXISTS town TEXT;
ALTER TABLE public.listings ADD COLUMN IF NOT EXISTS locality TEXT;
ALTER TABLE public.listings ADD COLUMN IF NOT EXISTS latitude DOUBLE PRECISION;
ALTER TABLE public.listings ADD COLUMN IF NOT EXISTS longitude DOUBLE PRECISION;
ALTER TABLE public.listings ADD COLUMN IF NOT EXISTS pickup_available BOOLEAN DEFAULT TRUE;
ALTER TABLE public.listings ADD COLUMN IF NOT EXISTS delivery_available BOOLEAN DEFAULT TRUE;
ALTER TABLE public.listings ADD COLUMN IF NOT EXISTS strain TEXT;
ALTER TABLE public.listings ADD COLUMN IF NOT EXISTS gender TEXT;
ALTER TABLE public.listings ADD COLUMN IF NOT EXISTS age TEXT;
ALTER TABLE public.listings ADD COLUMN IF NOT EXISTS size TEXT;
ALTER TABLE public.listings ADD COLUMN IF NOT EXISTS grade TEXT;
ALTER TABLE public.listings ADD COLUMN IF NOT EXISTS water_type TEXT;
ALTER TABLE public.listings ADD COLUMN IF NOT EXISTS temperature TEXT;
ALTER TABLE public.listings ADD COLUMN IF NOT EXISTS ph TEXT;
ALTER TABLE public.listings ADD COLUMN IF NOT EXISTS hardness TEXT;
ALTER TABLE public.listings ADD COLUMN IF NOT EXISTS diet TEXT;
ALTER TABLE public.listings ADD COLUMN IF NOT EXISTS brand TEXT;
ALTER TABLE public.listings ADD COLUMN IF NOT EXISTS food_type TEXT;
ALTER TABLE public.listings ADD COLUMN IF NOT EXISTS weight TEXT;
ALTER TABLE public.listings ADD COLUMN IF NOT EXISTS protein_pct TEXT;
ALTER TABLE public.listings ADD COLUMN IF NOT EXISTS ingredients TEXT;
ALTER TABLE public.listings ADD COLUMN IF NOT EXISTS model TEXT;
ALTER TABLE public.listings ADD COLUMN IF NOT EXISTS condition TEXT;
ALTER TABLE public.listings ADD COLUMN IF NOT EXISTS warranty TEXT;
ALTER TABLE public.listings ADD COLUMN IF NOT EXISTS difficulty TEXT;
ALTER TABLE public.listings ADD COLUMN IF NOT EXISTS service_type TEXT;
ALTER TABLE public.listings ADD COLUMN IF NOT EXISTS service_radius INTEGER;
ALTER TABLE public.listings ADD COLUMN IF NOT EXISTS requires_documentation BOOLEAN DEFAULT FALSE;
ALTER TABLE public.listings ADD COLUMN IF NOT EXISTS supporting_documents JSONB DEFAULT '[]'::jsonb;
ALTER TABLE public.listings ADD COLUMN IF NOT EXISTS views_count INTEGER DEFAULT 0;
ALTER TABLE public.listings ADD COLUMN IF NOT EXISTS inquiry_count INTEGER DEFAULT 0;
ALTER TABLE public.listings ADD COLUMN IF NOT EXISTS is_deleted BOOLEAN DEFAULT FALSE;
ALTER TABLE public.listings ADD COLUMN IF NOT EXISTS deleted_at TIMESTAMPTZ;
ALTER TABLE public.listings ADD COLUMN IF NOT EXISTS deleted_by TEXT;
ALTER TABLE public.listings ADD COLUMN IF NOT EXISTS rejection_reason TEXT;
ALTER TABLE public.listings ADD COLUMN IF NOT EXISTS admin_notes TEXT;
ALTER TABLE public.listings ADD COLUMN IF NOT EXISTS change_request_notes TEXT;
ALTER TABLE public.listings ADD COLUMN IF NOT EXISTS reviewed_by TEXT;
ALTER TABLE public.listings ADD COLUMN IF NOT EXISTS reviewed_at TIMESTAMPTZ;
ALTER TABLE public.listings ADD COLUMN IF NOT EXISTS suspension_reason TEXT;
ALTER TABLE public.listings ADD COLUMN IF NOT EXISTS previous_status TEXT;
ALTER TABLE public.listings ADD COLUMN IF NOT EXISTS moderation_history JSONB DEFAULT '[]'::jsonb;
ALTER TABLE public.listings ADD COLUMN IF NOT EXISTS last_edited_at TIMESTAMPTZ;

-- Make location_id nullable on listings (if previously NOT NULL)
ALTER TABLE public.listings ALTER COLUMN location_id DROP NOT NULL;

-- ==============================================================================
-- 6. TRANSACTIONS, REQUESTS, REPORTS, NOTIFICATIONS, CARTS & WISHLISTS
-- ==============================================================================

CREATE TABLE IF NOT EXISTS public.purchase_requests (
    id TEXT PRIMARY KEY DEFAULT gen_random_uuid()::text,
    legacy_id TEXT,
    public_request_id TEXT,
    listing_id TEXT NOT NULL,
    seller_id TEXT NOT NULL,
    seller_name TEXT,
    seller_phone TEXT,
    buyer_id TEXT NOT NULL,
    buyer_name TEXT NOT NULL,
    buyer_phone TEXT,
    buyer_email TEXT,
    buyer_location_id TEXT,
    buyer_district TEXT,
    buyer_taluk TEXT,
    buyer_locality TEXT,
    species_id TEXT,
    variety_id TEXT,
    quantity INTEGER DEFAULT 1,
    price_at_request NUMERIC(10,2) NOT NULL,
    original_price_at_request NUMERIC(10,2),
    discount_at_request NUMERIC(5,2),
    buyer_message TEXT,
    seller_response_note TEXT,
    rejection_reason TEXT,
    cancellation_reason TEXT,
    cancelled_by TEXT,
    status TEXT DEFAULT 'REQUESTED',
    seller_viewed_at TIMESTAMPTZ,
    seller_response_at TIMESTAMPTZ,
    completed_at TIMESTAMPTZ,
    cancelled_at TIMESTAMPTZ,
    timeline JSONB DEFAULT '[]'::jsonb,
    product_title TEXT,
    product_image TEXT,
    category_id TEXT,
    unit_type TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE public.purchase_requests ADD COLUMN IF NOT EXISTS legacy_id TEXT;
ALTER TABLE public.purchase_requests ADD COLUMN IF NOT EXISTS seller_phone TEXT;
ALTER TABLE public.purchase_requests ADD COLUMN IF NOT EXISTS buyer_email TEXT;
ALTER TABLE public.purchase_requests ADD COLUMN IF NOT EXISTS buyer_location_id TEXT;
ALTER TABLE public.purchase_requests ADD COLUMN IF NOT EXISTS species_id TEXT;
ALTER TABLE public.purchase_requests ADD COLUMN IF NOT EXISTS variety_id TEXT;
ALTER TABLE public.purchase_requests ADD COLUMN IF NOT EXISTS original_price_at_request NUMERIC(10,2);
ALTER TABLE public.purchase_requests ADD COLUMN IF NOT EXISTS discount_at_request NUMERIC(5,2);
ALTER TABLE public.purchase_requests ADD COLUMN IF NOT EXISTS seller_viewed_at TIMESTAMPTZ;
ALTER TABLE public.purchase_requests ADD COLUMN IF NOT EXISTS seller_response_at TIMESTAMPTZ;
ALTER TABLE public.purchase_requests ADD COLUMN IF NOT EXISTS completed_at TIMESTAMPTZ;
ALTER TABLE public.purchase_requests ADD COLUMN IF NOT EXISTS cancelled_at TIMESTAMPTZ;
ALTER TABLE public.purchase_requests ALTER COLUMN buyer_phone DROP NOT NULL;

CREATE TABLE IF NOT EXISTS public.availability_requests (
    id TEXT PRIMARY KEY DEFAULT gen_random_uuid()::text,
    legacy_id TEXT,
    buyer_id TEXT,
    buyer_name TEXT,
    buyer_phone TEXT,
    buyer_email TEXT,
    listing_id TEXT,
    product_title TEXT,
    category_id TEXT,
    species_id TEXT,
    variety_id TEXT,
    quantity_wanted INTEGER DEFAULT 1,
    max_budget NUMERIC(10,2),
    location_id TEXT,
    district TEXT,
    taluk TEXT,
    locality TEXT,
    note TEXT,
    status TEXT DEFAULT 'ACTIVE',
    notified_at TIMESTAMPTZ,
    fulfilled_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.demand_requests (
    id TEXT PRIMARY KEY DEFAULT gen_random_uuid()::text,
    legacy_id TEXT,
    buyer_id TEXT,
    buyer_name TEXT,
    buyer_phone TEXT,
    buyer_email TEXT,
    product_name TEXT NOT NULL,
    category_id TEXT NOT NULL,
    species_id TEXT,
    species_name TEXT,
    variety_id TEXT,
    quantity_wanted INTEGER DEFAULT 1,
    min_budget NUMERIC(10,2),
    max_budget NUMERIC(10,2),
    location_id TEXT,
    district TEXT,
    taluk TEXT,
    locality TEXT,
    description TEXT,
    status TEXT DEFAULT 'OPEN',
    matched_at TIMESTAMPTZ,
    fulfilled_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.reports (
    id TEXT PRIMARY KEY DEFAULT gen_random_uuid()::text,
    target_type TEXT NOT NULL,
    target_id TEXT NOT NULL,
    target_name TEXT,
    target_title TEXT,
    seller_id TEXT,
    seller_name TEXT,
    reporter_id TEXT,
    reporter_name TEXT,
    reporter_contact TEXT,
    reporter_phone TEXT,
    reason TEXT NOT NULL,
    description TEXT,
    details TEXT,
    evidence_images JSONB DEFAULT '[]'::jsonb,
    status TEXT DEFAULT 'OPEN',
    priority TEXT DEFAULT 'LOW',
    action_taken TEXT,
    admin_internal_notes TEXT,
    admin_notes TEXT,
    seller_facing_message TEXT,
    resolved_by TEXT,
    resolved_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE public.reports ADD COLUMN IF NOT EXISTS target_name TEXT;
ALTER TABLE public.reports ADD COLUMN IF NOT EXISTS seller_id TEXT;
ALTER TABLE public.reports ADD COLUMN IF NOT EXISTS seller_name TEXT;
ALTER TABLE public.reports ADD COLUMN IF NOT EXISTS reporter_contact TEXT;
ALTER TABLE public.reports ADD COLUMN IF NOT EXISTS description TEXT;
ALTER TABLE public.reports ADD COLUMN IF NOT EXISTS evidence_images JSONB DEFAULT '[]'::jsonb;
ALTER TABLE public.reports ADD COLUMN IF NOT EXISTS priority TEXT DEFAULT 'LOW';
ALTER TABLE public.reports ADD COLUMN IF NOT EXISTS action_taken TEXT;
ALTER TABLE public.reports ADD COLUMN IF NOT EXISTS admin_internal_notes TEXT;
ALTER TABLE public.reports ADD COLUMN IF NOT EXISTS seller_facing_message TEXT;

CREATE TABLE IF NOT EXISTS public.request_reports (
    id TEXT PRIMARY KEY DEFAULT gen_random_uuid()::text,
    purchase_request_id TEXT,
    request_id TEXT,
    public_request_id TEXT,
    listing_id TEXT,
    seller_id TEXT,
    reporter_id TEXT,
    reporter_role TEXT,
    reason TEXT NOT NULL,
    description TEXT,
    details TEXT,
    status TEXT DEFAULT 'OPEN',
    admin_notes TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.wishlists (
    id TEXT PRIMARY KEY DEFAULT 'wsh_' || substr(md5(random()::text), 1, 16),
    user_id TEXT NOT NULL,
    listing_id TEXT NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE(user_id, listing_id)
);

CREATE TABLE IF NOT EXISTS public.carts (
    id TEXT PRIMARY KEY DEFAULT 'crt_' || substr(md5(random()::text), 1, 16),
    user_id TEXT NOT NULL,
    listing_id TEXT NOT NULL,
    seller_id TEXT,
    quantity INTEGER NOT NULL DEFAULT 1,
    unit_price NUMERIC(10,2) DEFAULT 0,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE(user_id, listing_id)
);

CREATE TABLE IF NOT EXISTS public.notifications (
    id TEXT PRIMARY KEY DEFAULT gen_random_uuid()::text,
    recipient_user_id TEXT,
    user_id TEXT,
    type TEXT NOT NULL DEFAULT 'SYSTEM_ALERT',
    title TEXT NOT NULL,
    message TEXT NOT NULL,
    action_url TEXT,
    link TEXT,
    read BOOLEAN DEFAULT FALSE,
    related_entity_type TEXT,
    related_entity_id TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE public.notifications ADD COLUMN IF NOT EXISTS recipient_user_id TEXT;
ALTER TABLE public.notifications ADD COLUMN IF NOT EXISTS user_id TEXT;
ALTER TABLE public.notifications ADD COLUMN IF NOT EXISTS action_url TEXT;
ALTER TABLE public.notifications ADD COLUMN IF NOT EXISTS link TEXT;
ALTER TABLE public.notifications ADD COLUMN IF NOT EXISTS related_entity_type TEXT;
ALTER TABLE public.notifications ADD COLUMN IF NOT EXISTS related_entity_id TEXT;
ALTER TABLE public.notifications ALTER COLUMN user_id DROP NOT NULL;

CREATE TABLE IF NOT EXISTS public.promotions (
    id TEXT PRIMARY KEY DEFAULT gen_random_uuid()::text,
    legacy_id TEXT,
    seller_id TEXT NOT NULL,
    listing_id TEXT,
    package_id TEXT,
    promotion_type TEXT NOT NULL,
    placement TEXT NOT NULL,
    duration_days INTEGER DEFAULT 7,
    requested_amount_inr NUMERIC(10,2) DEFAULT 0,
    approved_amount_inr NUMERIC(10,2) DEFAULT 0,
    discount_inr NUMERIC(10,2) DEFAULT 0,
    is_free_grant BOOLEAN DEFAULT FALSE,
    payment_status TEXT DEFAULT 'PENDING',
    payment_reference TEXT,
    payment_notes TEXT,
    payment_confirmed_at TIMESTAMPTZ,
    payment_confirmed_by TEXT,
    status TEXT DEFAULT 'REQUESTED',
    priority INTEGER DEFAULT 5,
    start_at TIMESTAMPTZ,
    end_at TIMESTAMPTZ,
    seller_note TEXT,
    admin_notes TEXT,
    rejection_reason TEXT,
    approved_by TEXT,
    approved_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.revenue_records (
    id TEXT PRIMARY KEY DEFAULT gen_random_uuid()::text,
    legacy_id TEXT,
    invoice_number TEXT,
    promotion_id TEXT,
    seller_id TEXT NOT NULL,
    seller_name TEXT,
    amount_inr NUMERIC(10,2) DEFAULT 0,
    currency TEXT DEFAULT 'INR',
    payment_method TEXT DEFAULT 'UPI',
    payment_reference TEXT,
    payment_status TEXT DEFAULT 'PAID',
    revenue_source TEXT DEFAULT 'PROMOTION',
    recorded_at TIMESTAMPTZ DEFAULT NOW(),
    recorded_by TEXT,
    reference_note TEXT
);

CREATE TABLE IF NOT EXISTS public.audit_logs (
    id TEXT PRIMARY KEY DEFAULT gen_random_uuid()::text,
    admin_id TEXT,
    admin_name TEXT,
    actor_id TEXT,
    actor_name TEXT,
    actor_role TEXT,
    action TEXT NOT NULL,
    target_type TEXT NOT NULL,
    target_id TEXT NOT NULL,
    target_name TEXT,
    old_status TEXT,
    new_status TEXT,
    reason TEXT,
    details JSONB,
    timestamp TIMESTAMPTZ DEFAULT NOW(),
    created_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE public.audit_logs ADD COLUMN IF NOT EXISTS admin_id TEXT;
ALTER TABLE public.audit_logs ADD COLUMN IF NOT EXISTS admin_name TEXT;
ALTER TABLE public.audit_logs ADD COLUMN IF NOT EXISTS target_name TEXT;
ALTER TABLE public.audit_logs ADD COLUMN IF NOT EXISTS old_status TEXT;
ALTER TABLE public.audit_logs ADD COLUMN IF NOT EXISTS new_status TEXT;
ALTER TABLE public.audit_logs ADD COLUMN IF NOT EXISTS reason TEXT;
ALTER TABLE public.audit_logs ADD COLUMN IF NOT EXISTS timestamp TIMESTAMPTZ DEFAULT NOW();
ALTER TABLE public.audit_logs ADD COLUMN IF NOT EXISTS created_at TIMESTAMPTZ DEFAULT NOW();

CREATE TABLE IF NOT EXISTS public.analytics_events (
    id TEXT PRIMARY KEY DEFAULT gen_random_uuid()::text,
    event_id TEXT,
    event_name TEXT NOT NULL,
    event_version INTEGER DEFAULT 1,
    category TEXT,
    timestamp TIMESTAMPTZ DEFAULT NOW(),
    session_id TEXT,
    anonymous_id TEXT,
    user_id TEXT,
    user_role TEXT,
    actor_type TEXT,
    event_source TEXT DEFAULT 'ORGANIC',
    is_test BOOLEAN DEFAULT FALSE,
    is_admin BOOLEAN DEFAULT FALSE,
    self_activity BOOLEAN DEFAULT FALSE,
    page_url TEXT,
    page_type TEXT,
    traffic_source TEXT,
    device_type TEXT,
    browser TEXT,
    operating_system TEXT,
    district TEXT,
    taluk TEXT,
    locality TEXT,
    listing_id TEXT,
    seller_id TEXT,
    category_id TEXT,
    species_id TEXT,
    variety_id TEXT,
    search_query TEXT,
    normalized_search_query TEXT,
    result_count INTEGER,
    zero_results BOOLEAN,
    price NUMERIC(10,2),
    quantity INTEGER,
    promotion_id TEXT,
    metadata JSONB DEFAULT '{}'::jsonb
);

ALTER TABLE public.analytics_events ADD COLUMN IF NOT EXISTS id TEXT;
ALTER TABLE public.analytics_events ADD COLUMN IF NOT EXISTS event_id TEXT;
ALTER TABLE public.analytics_events ADD COLUMN IF NOT EXISTS event_version INTEGER DEFAULT 1;
ALTER TABLE public.analytics_events ADD COLUMN IF NOT EXISTS category TEXT;
ALTER TABLE public.analytics_events ADD COLUMN IF NOT EXISTS session_id TEXT;
ALTER TABLE public.analytics_events ADD COLUMN IF NOT EXISTS anonymous_id TEXT;
ALTER TABLE public.analytics_events ADD COLUMN IF NOT EXISTS user_role TEXT;
ALTER TABLE public.analytics_events ADD COLUMN IF NOT EXISTS actor_type TEXT;
ALTER TABLE public.analytics_events ADD COLUMN IF NOT EXISTS event_source TEXT DEFAULT 'ORGANIC';
ALTER TABLE public.analytics_events ADD COLUMN IF NOT EXISTS is_test BOOLEAN DEFAULT FALSE;
ALTER TABLE public.analytics_events ADD COLUMN IF NOT EXISTS is_admin BOOLEAN DEFAULT FALSE;
ALTER TABLE public.analytics_events ADD COLUMN IF NOT EXISTS self_activity BOOLEAN DEFAULT FALSE;
ALTER TABLE public.analytics_events ADD COLUMN IF NOT EXISTS page_url TEXT;
ALTER TABLE public.analytics_events ADD COLUMN IF NOT EXISTS page_type TEXT;
ALTER TABLE public.analytics_events ADD COLUMN IF NOT EXISTS traffic_source TEXT;
ALTER TABLE public.analytics_events ADD COLUMN IF NOT EXISTS device_type TEXT;
ALTER TABLE public.analytics_events ADD COLUMN IF NOT EXISTS browser TEXT;
ALTER TABLE public.analytics_events ADD COLUMN IF NOT EXISTS operating_system TEXT;
ALTER TABLE public.analytics_events ADD COLUMN IF NOT EXISTS district TEXT;
ALTER TABLE public.analytics_events ADD COLUMN IF NOT EXISTS taluk TEXT;
ALTER TABLE public.analytics_events ADD COLUMN IF NOT EXISTS locality TEXT;
ALTER TABLE public.analytics_events ADD COLUMN IF NOT EXISTS listing_id TEXT;
ALTER TABLE public.analytics_events ADD COLUMN IF NOT EXISTS seller_id TEXT;
ALTER TABLE public.analytics_events ADD COLUMN IF NOT EXISTS category_id TEXT;
ALTER TABLE public.analytics_events ADD COLUMN IF NOT EXISTS species_id TEXT;
ALTER TABLE public.analytics_events ADD COLUMN IF NOT EXISTS variety_id TEXT;
ALTER TABLE public.analytics_events ADD COLUMN IF NOT EXISTS search_query TEXT;
ALTER TABLE public.analytics_events ADD COLUMN IF NOT EXISTS normalized_search_query TEXT;
ALTER TABLE public.analytics_events ADD COLUMN IF NOT EXISTS result_count INTEGER;
ALTER TABLE public.analytics_events ADD COLUMN IF NOT EXISTS zero_results BOOLEAN;
ALTER TABLE public.analytics_events ADD COLUMN IF NOT EXISTS price NUMERIC(10,2);
ALTER TABLE public.analytics_events ADD COLUMN IF NOT EXISTS quantity INTEGER;
ALTER TABLE public.analytics_events ADD COLUMN IF NOT EXISTS promotion_id TEXT;
ALTER TABLE public.analytics_events ADD COLUMN IF NOT EXISTS metadata JSONB DEFAULT '{}'::jsonb;

-- ==============================================================================
-- 7. AUTOMATIC UUID -> TEXT COLUMN UPGRADE & TYPE NORMALIZATION
--    Converts any legacy UUID columns created by 20260901_initial_schema.sql
--    so custom app IDs (usr_seller_..., lst_..., notif_..., etc.) write cleanly!
-- ==============================================================================
DO $$
DECLARE
    col RECORD;
    target_tables TEXT[] := ARRAY[
        'users', 'buyer_profiles', 'seller_profiles', 'listings',
        'listing_images', 'purchase_requests', 'availability_requests',
        'demand_requests', 'wishlists', 'carts', 'notifications',
        'reports', 'request_reports', 'promotions', 'revenue_records',
        'promotion_audits', 'seller_promotion_feedback',
        'audit_logs', 'analytics_events', 'analytics_write_errors',
        'opportunity_settings', 'opportunity_snapshots', 'opportunity_weight_audits'
    ];
BEGIN
    FOR col IN
        SELECT table_name, column_name, column_default
        FROM information_schema.columns
        WHERE table_schema = 'public'
          AND table_name = ANY(target_tables)
          AND data_type = 'uuid'
    LOOP
        -- Drop UUID default first if it exists
        IF col.column_default IS NOT NULL THEN
            EXECUTE format('ALTER TABLE public.%I ALTER COLUMN %I DROP DEFAULT;', col.table_name, col.column_name);
        END IF;

        -- Convert column from UUID to TEXT preserving existing data
        EXECUTE format(
            'ALTER TABLE public.%I ALTER COLUMN %I TYPE TEXT USING %I::text;',
            col.table_name, col.column_name, col.column_name
        );

        -- Restore a safe TEXT UUID default for primary key columns
        IF col.column_name IN ('id', 'event_id') THEN
            EXECUTE format(
                'ALTER TABLE public.%I ALTER COLUMN %I SET DEFAULT gen_random_uuid()::text;',
                col.table_name, col.column_name
            );
        END IF;
    END LOOP;

    -- Convert listings.images from TEXT[] to JSONB if it was created as an ARRAY
    IF EXISTS (
        SELECT 1 FROM information_schema.columns
        WHERE table_schema = 'public'
          AND table_name = 'listings'
          AND column_name = 'images'
          AND data_type = 'ARRAY'
    ) THEN
        ALTER TABLE public.listings ALTER COLUMN images DROP DEFAULT;
        ALTER TABLE public.listings ALTER COLUMN images TYPE JSONB USING to_jsonb(images);
        ALTER TABLE public.listings ALTER COLUMN images SET DEFAULT '[]'::jsonb;
    END IF;

    -- Relax optional NOT NULL constraints on analytics_events so inserts never fail
    IF EXISTS (SELECT 1 FROM information_schema.columns WHERE table_schema = 'public' AND table_name = 'analytics_events' AND column_name = 'category') THEN
        ALTER TABLE public.analytics_events ALTER COLUMN category DROP NOT NULL;
    END IF;
    IF EXISTS (SELECT 1 FROM information_schema.columns WHERE table_schema = 'public' AND table_name = 'analytics_events' AND column_name = 'session_id') THEN
        ALTER TABLE public.analytics_events ALTER COLUMN session_id DROP NOT NULL;
    END IF;
    IF EXISTS (SELECT 1 FROM information_schema.columns WHERE table_schema = 'public' AND table_name = 'analytics_events' AND column_name = 'anonymous_id') THEN
        ALTER TABLE public.analytics_events ALTER COLUMN anonymous_id DROP NOT NULL;
    END IF;
    IF EXISTS (SELECT 1 FROM information_schema.columns WHERE table_schema = 'public' AND table_name = 'analytics_events' AND column_name = 'actor_type') THEN
        ALTER TABLE public.analytics_events ALTER COLUMN actor_type DROP NOT NULL;
    END IF;
    IF EXISTS (SELECT 1 FROM information_schema.columns WHERE table_schema = 'public' AND table_name = 'analytics_events' AND column_name = 'id') THEN
        ALTER TABLE public.analytics_events ALTER COLUMN id SET DEFAULT gen_random_uuid()::text;
    END IF;
    IF EXISTS (SELECT 1 FROM information_schema.columns WHERE table_schema = 'public' AND table_name = 'analytics_events' AND column_name = 'event_id') THEN
        ALTER TABLE public.analytics_events ALTER COLUMN event_id SET DEFAULT gen_random_uuid()::text;
    END IF;
END $$;

-- ==============================================================================
-- 8. ROW LEVEL SECURITY (RLS) POLICIES — Multi-Device Access
--    NOTE: These permissive policies support the current custom OTP/password
--    pilot auth flow. Before public launch, migrate all accounts to Supabase Auth
--    and tighten per-role RLS policies.
-- ==============================================================================

DO $$
DECLARE
    tbl TEXT;
    app_tables TEXT[] := ARRAY[
        'categories', 'species', 'varieties', 'locations',
        'users', 'buyer_profiles', 'seller_profiles', 'listings',
        'purchase_requests', 'availability_requests', 'demand_requests',
        'wishlists', 'carts', 'notifications', 'reports', 'request_reports',
        'promotions', 'revenue_records', 'audit_logs', 'analytics_events'
    ];
BEGIN
    FOREACH tbl IN ARRAY app_tables
    LOOP
        IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_schema = 'public' AND table_name = tbl) THEN
            EXECUTE format('ALTER TABLE public.%I ENABLE ROW LEVEL SECURITY;', tbl);
            EXECUTE format('CREATE POLICY "Public full access %s" ON public.%I FOR ALL USING (TRUE) WITH CHECK (TRUE);', tbl, tbl);
        END IF;
    END LOOP;
END $$;

-- ==============================================================================
-- 9. SUPABASE STORAGE BUCKETS & POLICIES (For Listing & Farm Photo Uploads)
-- ==============================================================================

INSERT INTO storage.buckets (id, name, public)
VALUES
    ('listing-media', 'listing-media', true),
    ('seller-verification', 'seller-verification', true),
    ('promotion-media', 'promotion-media', true)
ON CONFLICT (id) DO UPDATE SET public = true;

DROP POLICY IF EXISTS "Public read marketplace media" ON storage.objects;
DROP POLICY IF EXISTS "Public upload marketplace media" ON storage.objects;
DROP POLICY IF EXISTS "Public update marketplace media" ON storage.objects;
DROP POLICY IF EXISTS "Public delete marketplace media" ON storage.objects;

CREATE POLICY "Public read marketplace media" ON storage.objects
    FOR SELECT USING (bucket_id IN ('listing-media', 'seller-verification', 'promotion-media'));

CREATE POLICY "Public upload marketplace media" ON storage.objects
    FOR INSERT WITH CHECK (bucket_id IN ('listing-media', 'seller-verification', 'promotion-media'));

CREATE POLICY "Public update marketplace media" ON storage.objects
    FOR UPDATE USING (bucket_id IN ('listing-media', 'seller-verification', 'promotion-media'));

CREATE POLICY "Public delete marketplace media" ON storage.objects
    FOR DELETE USING (bucket_id IN ('listing-media', 'seller-verification', 'promotion-media'));

-- ==============================================================================
-- 10. REALTIME BROADCASTING (Instant Multi-Device Sync)
-- ==============================================================================

DO $$
DECLARE
    rt_table TEXT;
    rt_tables TEXT[] := ARRAY[
        'users', 'seller_profiles', 'listings', 'purchase_requests',
        'notifications', 'reports', 'demand_requests', 'availability_requests'
    ];
BEGIN
    FOREACH rt_table IN ARRAY rt_tables
    LOOP
        IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_schema = 'public' AND table_name = rt_table) THEN
            IF NOT EXISTS (
                SELECT 1 FROM pg_publication_tables
                WHERE pubname = 'supabase_realtime' AND schemaname = 'public' AND tablename = rt_table
            ) THEN
                EXECUTE format('ALTER PUBLICATION supabase_realtime ADD TABLE public.%I;', rt_table);
            END IF;
            EXECUTE format('ALTER TABLE public.%I REPLICA IDENTITY FULL;', rt_table);
        END IF;
    END LOOP;
END $$;

-- ==============================================================================
-- 11. SEED SUPER ADMIN (Dakshith) — Safely handles prior UUID admin rows
-- ==============================================================================

DO $$
BEGIN
    -- Remove conflicting prior admin rows with different IDs
    DELETE FROM public.users
    WHERE (LOWER(email) = 'dkulal26@gmail.com' OR phone = '7795271948' OR email = 'admin@aquakudla.com')
      AND id <> 'usr_admin_001';

    INSERT INTO public.users (
        id, legacy_id, role, name, phone, phone_verified, email, email_verified, password, status, created_at, updated_at
    ) VALUES (
        'usr_admin_001', 'usr_admin_001', 'ADMIN', 'Dakshith', '7795271948', true, 'dkulal26@gmail.com', true, 'AaAaBbBb22##', 'ACTIVE', NOW(), NOW()
    )
    ON CONFLICT (id) DO UPDATE SET
        legacy_id = 'usr_admin_001',
        role = 'ADMIN',
        name = 'Dakshith',
        phone = '7795271948',
        email = 'dkulal26@gmail.com',
        password = 'AaAaBbBb22##',
        status = 'ACTIVE',
        phone_verified = true,
        email_verified = true,
        updated_at = NOW();
END $$;
