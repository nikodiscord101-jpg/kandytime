-- =====================================================
-- SUPABASE RLS POLICIES FIX FOR TICKETS TABLE
-- Run this in Supabase SQL Editor
-- =====================================================

-- Step 1: Enable RLS on tickets table (if not already enabled)
ALTER TABLE tickets ENABLE ROW LEVEL SECURITY;

-- Step 2: Drop ALL existing policies
DROP POLICY IF EXISTS "Users can view own tickets" ON tickets;
DROP POLICY IF EXISTS "Users can view their own tickets" ON tickets;
DROP POLICY IF EXISTS "Users can insert own tickets" ON tickets;
DROP POLICY IF EXISTS "Users can insert their own tickets" ON tickets;
DROP POLICY IF EXISTS "Users can update their own tickets" ON tickets;
DROP POLICY IF EXISTS "Users can delete their own tickets" ON tickets;
DROP POLICY IF EXISTS "Admins have full access to tickets" ON tickets;

-- Step 3: Create simplified policies that work with your auth setup

-- Allow PUBLIC to view all tickets (for leaderboard/display)
CREATE POLICY "Users can view own tickets"
ON tickets
FOR SELECT
TO public
USING (true);

-- Allow AUTHENTICATED users to insert their own tickets
-- This is the critical one that was failing with 401
-- Cast auth.uid() to text since user_id is TEXT type
CREATE POLICY "Users can insert their own tickets"
ON tickets
FOR INSERT
TO authenticated
WITH CHECK (auth.uid()::text = user_id);

-- Allow AUTHENTICATED users to update their own tickets
CREATE POLICY "Users can update their own tickets"
ON tickets
FOR UPDATE
TO authenticated
USING (auth.uid()::text = user_id)
WITH CHECK (auth.uid()::text = user_id);

-- Allow AUTHENTICATED users to delete their own tickets
CREATE POLICY "Users can delete their own tickets"
ON tickets
FOR DELETE
TO authenticated
USING (auth.uid()::text = user_id);

-- Step 4: Admin policy for full access
CREATE POLICY "Admins have full access to tickets"
ON tickets
FOR ALL
TO authenticated
USING (
  (auth.jwt() -> 'user_metadata' ->> 'role') = 'admin'
)
WITH CHECK (
  (auth.jwt() -> 'user_metadata' ->> 'role') = 'admin'
);

-- =====================================================
-- VERIFICATION QUERIES
-- =====================================================

-- Check if RLS is enabled
SELECT tablename, rowsecurity 
FROM pg_tables 
WHERE tablename = 'tickets';

-- List all policies on tickets table
SELECT schemaname, tablename, policyname, permissive, roles, cmd, qual
FROM pg_policies
WHERE tablename = 'tickets';

-- =====================================================
-- NOTES:
-- =====================================================
-- 1. Run this entire script in Supabase SQL Editor
-- 2. Make sure you're authenticated as a superuser or owner
-- 3. After running, test by trying to insert a ticket from the app
-- 4. If auth.uid() doesn't match your user_id column type, 
--    you may need to cast: auth.uid()::text or auth.uid()::uuid
