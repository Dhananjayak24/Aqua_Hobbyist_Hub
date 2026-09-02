-- ==============================================================================
-- AQUA HOBBYISTS KUDLA — PHASE 9B REALTIME & AUTHENTICATION MIGRATION
-- Enables Supabase Realtime Publications, Server-Side Role Guards & Multi-Tenant Sync
-- ==============================================================================

-- 1. REALTIME PUBLICATIONS
-- Add tables to the supabase_realtime publication for WebSocket event streaming
DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM pg_publication_tables 
        WHERE pubname = 'supabase_realtime' AND tablename = 'purchase_requests'
    ) THEN
        ALTER PUBLICATION supabase_realtime ADD TABLE purchase_requests;
    END IF;

    IF NOT EXISTS (
        SELECT 1 FROM pg_publication_tables 
        WHERE pubname = 'supabase_realtime' AND tablename = 'notifications'
    ) THEN
        ALTER PUBLICATION supabase_realtime ADD TABLE notifications;
    END IF;

    IF NOT EXISTS (
        SELECT 1 FROM pg_publication_tables 
        WHERE pubname = 'supabase_realtime' AND tablename = 'listings'
    ) THEN
        ALTER PUBLICATION supabase_realtime ADD TABLE listings;
    END IF;
END $$;

-- 2. REPLICA IDENTITY FOR FULL PAYLOAD BROADCAST
-- Set REPLICA IDENTITY FULL so update events send the complete row data to subscribers
ALTER TABLE purchase_requests REPLICA IDENTITY FULL;
ALTER TABLE notifications REPLICA IDENTITY FULL;
ALTER TABLE listings REPLICA IDENTITY FULL;

-- 3. ENSURE RLS FOR REALTIME SECURITY
-- Ensure notifications can be inserted by system / triggers and read by owner
DROP POLICY IF EXISTS "Users view own notifications" ON notifications;
CREATE POLICY "Users view own notifications" ON notifications
    FOR SELECT USING (
        user_id = auth.uid()::text OR 
        (SELECT role FROM users WHERE id = auth.uid()::text) = 'ADMIN' OR
        user_id = 'ADMIN'
    );

DROP POLICY IF EXISTS "Allow system notification creation" ON notifications;
CREATE POLICY "Allow system notification creation" ON notifications
    FOR INSERT WITH CHECK (TRUE);

DROP POLICY IF EXISTS "Users update own notifications" ON notifications;
CREATE POLICY "Users update own notifications" ON notifications
    FOR UPDATE USING (
        user_id = auth.uid()::text OR 
        (SELECT role FROM users WHERE id = auth.uid()::text) = 'ADMIN' OR
        user_id = 'ADMIN'
    );
