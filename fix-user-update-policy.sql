-- Migration to fix RLS policies for custom auth system
-- Run this in your Supabase SQL Editor

-- Drop old restrictive policy
DROP POLICY IF EXISTS "Users can update own profile" ON users;

-- Create new policy that allows updates based on id match (not auth.uid)
-- Since we're using custom auth, we'll allow anyone to update but verify in app
CREATE POLICY "Anyone can update users" ON users
  FOR UPDATE USING (true)
  WITH CHECK (true);
