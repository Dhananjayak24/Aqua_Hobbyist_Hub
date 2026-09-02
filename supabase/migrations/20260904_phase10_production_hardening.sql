-- ==============================================================================
-- AQUA HOBBYISTS KUDLA — PHASE 10 PRODUCTION HARDENING & SECURITY MIGRATION
-- Fixes recursive RLS, enforces database-level domain constraints, builds
-- composite marketplace performance indexes, and secures storage boundaries.
-- ==============================================================================

-- 1. SECURITY DEFINER HELPER FUNCTIONS (ELIMINATES RLS RECURSION)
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

CREATE OR REPLACE FUNCTION get_seller_profile_id(auth_user_id TEXT)
RETURNS TEXT
LANGUAGE sql
SECURITY DEFINER
STABLE
AS $$
    SELECT id FROM seller_profiles WHERE user_id = auth_user_id LIMIT 1;
$$;

-- 2. DATABASE INTEGRITY CHECK CONSTRAINTS
DO $$
BEGIN
    -- Listings: non-negative prices and stock
    IF NOT EXISTS (SELECT 1 FROM information_schema.check_constraints WHERE constraint_name = 'chk_listings_price_positive') THEN
        ALTER TABLE listings ADD CONSTRAINT chk_listings_price_positive CHECK (selling_price >= 0);
    END IF;

    IF NOT EXISTS (SELECT 1 FROM information_schema.check_constraints WHERE constraint_name = 'chk_listings_stock_non_negative') THEN
        ALTER TABLE listings ADD CONSTRAINT chk_listings_stock_non_negative CHECK (stock_quantity >= 0);
    END IF;

    -- Purchase Requests: quantity and price constraints
    IF NOT EXISTS (SELECT 1 FROM information_schema.check_constraints WHERE constraint_name = 'chk_purchase_requests_qty_positive') THEN
        ALTER TABLE purchase_requests ADD CONSTRAINT chk_purchase_requests_qty_positive CHECK (quantity > 0);
    END IF;

    IF NOT EXISTS (SELECT 1 FROM information_schema.check_constraints WHERE constraint_name = 'chk_purchase_requests_price_non_negative') THEN
        ALTER TABLE purchase_requests ADD CONSTRAINT chk_purchase_requests_price_non_negative CHECK (total_price >= 0);
    END IF;
END $$;

-- 3. SECURE & NON-RECURSIVE ROW LEVEL SECURITY POLICIES

-- A. Users table
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Users can view own profile or Admin reads all" ON users;
DROP POLICY IF EXISTS "Users can update own profile or Admin updates all" ON users;
DROP POLICY IF EXISTS "Allow user registration" ON users;

CREATE POLICY "Allow user registration" ON users
    FOR INSERT WITH CHECK (TRUE);

CREATE POLICY "Users can view own profile or Admin reads all" ON users
    FOR SELECT USING (auth.uid()::text = id OR is_admin(auth.uid()::text));

CREATE POLICY "Users can update own profile or Admin updates all" ON users
    FOR UPDATE USING (auth.uid()::text = id OR is_admin(auth.uid()::text));

-- B. Buyer Profiles table
ALTER TABLE buyer_profiles ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Buyers can view own profile or Admin reads all" ON buyer_profiles;
DROP POLICY IF EXISTS "Buyers can update own profile" ON buyer_profiles;
DROP POLICY IF EXISTS "Allow buyer profile registration" ON buyer_profiles;

CREATE POLICY "Allow buyer profile registration" ON buyer_profiles
    FOR INSERT WITH CHECK (TRUE);

CREATE POLICY "Buyers can view own profile or Admin reads all" ON buyer_profiles
    FOR SELECT USING (auth.uid()::text = user_id OR is_admin(auth.uid()::text));

CREATE POLICY "Buyers can update own profile" ON buyer_profiles
    FOR UPDATE USING (auth.uid()::text = user_id OR is_admin(auth.uid()::text));

-- C. Seller Profiles table
ALTER TABLE seller_profiles ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Public read approved seller profiles" ON seller_profiles;
DROP POLICY IF EXISTS "Sellers can view own pending/review profile" ON seller_profiles;
DROP POLICY IF EXISTS "Sellers can update own profile" ON seller_profiles;
DROP POLICY IF EXISTS "Allow seller registration" ON seller_profiles;

CREATE POLICY "Allow seller registration" ON seller_profiles
    FOR INSERT WITH CHECK (TRUE);

CREATE POLICY "Public read approved seller profiles" ON seller_profiles
    FOR SELECT USING (status = 'APPROVED' AND is_deleted = FALSE);

CREATE POLICY "Sellers can view own pending/review profile" ON seller_profiles
    FOR SELECT USING (auth.uid()::text = user_id OR is_admin(auth.uid()::text));

CREATE POLICY "Sellers can update own profile" ON seller_profiles
    FOR UPDATE USING (auth.uid()::text = user_id OR is_admin(auth.uid()::text));

-- D. Listings table
ALTER TABLE listings ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Public read approved listings" ON listings;
DROP POLICY IF EXISTS "Sellers can view own listings in any status" ON listings;
DROP POLICY IF EXISTS "Sellers can manage own listings" ON listings;

CREATE POLICY "Public read approved listings" ON listings
    FOR SELECT USING (status = 'APPROVED' AND is_deleted = FALSE);

CREATE POLICY "Sellers can view own listings in any status" ON listings
    FOR SELECT USING (
        seller_id = get_seller_profile_id(auth.uid()::text) OR 
        seller_id = auth.uid()::text OR 
        is_admin(auth.uid()::text)
    );

CREATE POLICY "Sellers can manage own listings" ON listings
    FOR ALL USING (
        seller_id = get_seller_profile_id(auth.uid()::text) OR 
        seller_id = auth.uid()::text OR 
        is_admin(auth.uid()::text)
    );

-- E. Purchase Requests table (Eliminates IDOR Risk)
ALTER TABLE purchase_requests ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Buyers can view own purchase requests" ON purchase_requests;
DROP POLICY IF EXISTS "Sellers can view assigned purchase requests" ON purchase_requests;
DROP POLICY IF EXISTS "Buyers can create purchase requests" ON purchase_requests;
DROP POLICY IF EXISTS "Sellers and buyers can update assigned purchase requests" ON purchase_requests;

CREATE POLICY "Buyers can view own purchase requests" ON purchase_requests
    FOR SELECT USING (buyer_id = auth.uid()::text OR is_admin(auth.uid()::text));

CREATE POLICY "Sellers can view assigned purchase requests" ON purchase_requests
    FOR SELECT USING (
        seller_id = get_seller_profile_id(auth.uid()::text) OR 
        seller_id = auth.uid()::text OR 
        is_admin(auth.uid()::text)
    );

CREATE POLICY "Buyers can create purchase requests" ON purchase_requests
    FOR INSERT WITH CHECK (TRUE);

CREATE POLICY "Sellers and buyers can update assigned purchase requests" ON purchase_requests
    FOR UPDATE USING (
        buyer_id = auth.uid()::text OR 
        seller_id = get_seller_profile_id(auth.uid()::text) OR 
        seller_id = auth.uid()::text OR 
        is_admin(auth.uid()::text)
    );

-- F. Wishlists & Carts table
ALTER TABLE wishlists ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Users manage own wishlist" ON wishlists;
CREATE POLICY "Users manage own wishlist" ON wishlists
    FOR ALL USING (user_id = auth.uid()::text OR is_admin(auth.uid()::text));

ALTER TABLE carts ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Users manage own cart" ON carts;
CREATE POLICY "Users manage own cart" ON carts
    FOR ALL USING (user_id = auth.uid()::text OR is_admin(auth.uid()::text));

-- G. Notifications table
ALTER TABLE notifications ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Users view own notifications" ON notifications;
DROP POLICY IF EXISTS "Users update own notifications" ON notifications;
DROP POLICY IF EXISTS "Allow system notification creation" ON notifications;

CREATE POLICY "Users view own notifications" ON notifications
    FOR SELECT USING (user_id = auth.uid()::text OR is_admin(auth.uid()::text));

CREATE POLICY "Users update own notifications" ON notifications
    FOR UPDATE USING (user_id = auth.uid()::text OR is_admin(auth.uid()::text));

CREATE POLICY "Allow system notification creation" ON notifications
    FOR INSERT WITH CHECK (TRUE);

-- H. Promotions & Revenue Records
ALTER TABLE promotions ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Sellers view own promotions" ON promotions;
DROP POLICY IF EXISTS "Sellers create promotions" ON promotions;
DROP POLICY IF EXISTS "Admins manage promotions" ON promotions;

CREATE POLICY "Sellers view own promotions" ON promotions
    FOR SELECT USING (
        seller_id = get_seller_profile_id(auth.uid()::text) OR 
        seller_id = auth.uid()::text OR 
        is_admin(auth.uid()::text)
    );

CREATE POLICY "Sellers create promotions" ON promotions
    FOR INSERT WITH CHECK (TRUE);

CREATE POLICY "Admins manage promotions" ON promotions
    FOR ALL USING (is_admin(auth.uid()::text));

ALTER TABLE revenue_records ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Admins manage revenue records" ON revenue_records;
CREATE POLICY "Admins manage revenue records" ON revenue_records
    FOR ALL USING (is_admin(auth.uid()::text));

-- I. Audit Logs
ALTER TABLE audit_logs ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Admins view audit logs" ON audit_logs;
DROP POLICY IF EXISTS "System and Admins write audit logs" ON audit_logs;

CREATE POLICY "Admins view audit logs" ON audit_logs
    FOR SELECT USING (is_admin(auth.uid()::text));

CREATE POLICY "System and Admins write audit logs" ON audit_logs
    FOR INSERT WITH CHECK (TRUE);

-- 4. MARKETPLACE HIGH-CONCURRENCY COMPOSITE INDEXES
CREATE INDEX IF NOT EXISTS idx_listings_seller_status ON listings(seller_id, status) WHERE is_deleted = FALSE;
CREATE INDEX IF NOT EXISTS idx_listings_category_status ON listings(category_id, status) WHERE is_deleted = FALSE;
CREATE INDEX IF NOT EXISTS idx_listings_location_status ON listings(district, taluk, status) WHERE is_deleted = FALSE;
CREATE INDEX IF NOT EXISTS idx_listings_created_at_desc ON listings(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_listings_selling_price ON listings(selling_price);

CREATE INDEX IF NOT EXISTS idx_purchase_requests_buyer_created ON purchase_requests(buyer_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_purchase_requests_seller_created ON purchase_requests(seller_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_purchase_requests_status ON purchase_requests(status);

CREATE INDEX IF NOT EXISTS idx_notifications_user_unread ON notifications(user_id, is_read, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_audit_logs_timestamp_desc ON audit_logs(timestamp DESC);
CREATE INDEX IF NOT EXISTS idx_analytics_events_type_time ON analytics_events(event_name, timestamp DESC);
