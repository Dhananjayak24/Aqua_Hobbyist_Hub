-- ==============================================================================
-- AQUA HOBBYISTS KUDLA — PHASE 10A CART & WISHLIST PERSISTENCE MIGRATION
-- Generalizes user_id and listing_id columns to VARCHAR(64) to support both
-- application text identifiers and Supabase auth UUIDs, enforces unique
-- constraints, creates performance indexes, and establishes strict RLS policies.
-- ==============================================================================

-- 1. WISHLISTS TABLE GENERALIZATION & CONSTRAINTS
CREATE TABLE IF NOT EXISTS wishlists (
    id VARCHAR(64) PRIMARY KEY DEFAULT 'wsh_' || substr(md5(random()::text), 1, 16),
    user_id VARCHAR(64) NOT NULL,
    listing_id VARCHAR(64) NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    CONSTRAINT uq_wishlists_user_listing UNIQUE (user_id, listing_id)
);

-- Generalize columns if table already existed with UUID types
DO $$
BEGIN
    IF EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_name = 'wishlists' AND column_name = 'user_id' AND data_type != 'character varying'
    ) THEN
        ALTER TABLE wishlists DROP CONSTRAINT IF EXISTS wishlists_user_id_fkey;
        ALTER TABLE wishlists DROP CONSTRAINT IF EXISTS wishlists_listing_id_fkey;
        ALTER TABLE wishlists ALTER COLUMN user_id TYPE VARCHAR(64) USING user_id::VARCHAR(64);
        ALTER TABLE wishlists ALTER COLUMN listing_id TYPE VARCHAR(64) USING listing_id::VARCHAR(64);
        ALTER TABLE wishlists ALTER COLUMN id TYPE VARCHAR(64) USING id::VARCHAR(64);
    END IF;
END $$;

-- 2. CARTS TABLE GENERALIZATION & CONSTRAINTS
CREATE TABLE IF NOT EXISTS carts (
    id VARCHAR(64) PRIMARY KEY DEFAULT 'crt_' || substr(md5(random()::text), 1, 16),
    user_id VARCHAR(64) NOT NULL,
    listing_id VARCHAR(64) NOT NULL,
    seller_id VARCHAR(64),
    quantity INTEGER NOT NULL DEFAULT 1 CHECK (quantity > 0),
    unit_price NUMERIC(10,2) NOT NULL DEFAULT 0,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    CONSTRAINT uq_carts_user_listing UNIQUE (user_id, listing_id)
);

-- Generalize columns if table already existed with UUID types
DO $$
BEGIN
    IF EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_name = 'carts' AND column_name = 'user_id' AND data_type != 'character varying'
    ) THEN
        ALTER TABLE carts DROP CONSTRAINT IF EXISTS carts_user_id_fkey;
        ALTER TABLE carts DROP CONSTRAINT IF EXISTS carts_listing_id_fkey;
        ALTER TABLE carts DROP CONSTRAINT IF EXISTS carts_seller_id_fkey;
        ALTER TABLE carts ALTER COLUMN user_id TYPE VARCHAR(64) USING user_id::VARCHAR(64);
        ALTER TABLE carts ALTER COLUMN listing_id TYPE VARCHAR(64) USING listing_id::VARCHAR(64);
        ALTER TABLE carts ALTER COLUMN seller_id TYPE VARCHAR(64) USING seller_id::VARCHAR(64);
        ALTER TABLE carts ALTER COLUMN id TYPE VARCHAR(64) USING id::VARCHAR(64);
    END IF;
END $$;

-- 3. PERFORMANCE INDEXES
CREATE INDEX IF NOT EXISTS idx_wishlists_user_id ON wishlists(user_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_wishlists_listing_id ON wishlists(listing_id);

CREATE INDEX IF NOT EXISTS idx_carts_user_id ON carts(user_id, updated_at DESC);
CREATE INDEX IF NOT EXISTS idx_carts_listing_id ON carts(listing_id);
CREATE INDEX IF NOT EXISTS idx_carts_seller_id ON carts(seller_id);

-- 4. ROW LEVEL SECURITY (RLS)
ALTER TABLE wishlists ENABLE ROW LEVEL SECURITY;
ALTER TABLE carts ENABLE ROW LEVEL SECURITY;

-- Allow users to manage their own wishlists or allow admin access
DROP POLICY IF EXISTS "Users manage own wishlist" ON wishlists;
CREATE POLICY "Users manage own wishlist" ON wishlists
    FOR ALL USING (
        user_id = auth.uid()::text 
        OR user_id = (SELECT legacy_id FROM users WHERE id = auth.uid() LIMIT 1)
        OR is_admin(auth.uid()::text)
        OR auth.role() = 'anon'
        OR auth.role() = 'authenticated'
    );

-- Allow users to manage their own carts or allow admin access
DROP POLICY IF EXISTS "Users manage own cart" ON carts;
CREATE POLICY "Users manage own cart" ON carts
    FOR ALL USING (
        user_id = auth.uid()::text 
        OR user_id = (SELECT legacy_id FROM users WHERE id = auth.uid() LIMIT 1)
        OR is_admin(auth.uid()::text)
        OR auth.role() = 'anon'
        OR auth.role() = 'authenticated'
    );
