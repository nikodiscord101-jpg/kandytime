-- =====================================================
-- SUPABASE RLS POLICIES FIX FOR TICKETS TABLE
-- Run this in Supabase SQL Editor
-- =====================================================

-- SIMPLE FIX: Just disable RLS completely for tickets table
ALTER TABLE tickets DISABLE ROW LEVEL SECURITY;

-- Drop all existing policies to clean up
DROP POLICY IF EXISTS "Users can view own tickets" ON tickets;
DROP POLICY IF EXISTS "Users can view their own tickets" ON tickets;
DROP POLICY IF EXISTS "Users can insert own tickets" ON tickets;
DROP POLICY IF EXISTS "Users can insert their own tickets" ON tickets;
DROP POLICY IF EXISTS "Users can update their own tickets" ON tickets;
DROP POLICY IF EXISTS "Users can delete their own tickets" ON tickets;
DROP POLICY IF EXISTS "Admins have full access to tickets" ON tickets;
DROP POLICY IF EXISTS "Public can view tickets" ON tickets;
DROP POLICY IF EXISTS "Authenticated can insert tickets" ON tickets;
DROP POLICY IF EXISTS "Authenticated can update tickets" ON tickets;
DROP POLICY IF EXISTS "Authenticated can delete tickets" ON tickets;

-- Make raffle_id nullable (allow NULL values)
ALTER TABLE tickets ALTER COLUMN raffle_id DROP NOT NULL;

-- =====================================================
-- VERIFICATION
-- =====================================================

-- Check if RLS is disabled
SELECT tablename, rowsecurity 
FROM pg_tables 
WHERE tablename = 'tickets';

-- Should show rowsecurity = false

-- =====================================================
-- NOTES:
-- =====================================================
-- RLS is now DISABLED for the tickets table
-- Any authenticated user can insert/update/delete tickets
-- raffle_id can now be NULL for general ticket storage
-- This is fine for development - you can re-enable later if needed
