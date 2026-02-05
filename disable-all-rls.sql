-- Disable RLS on all tables to fix 406 errors
-- Run this in Supabase SQL Editor

-- Disable RLS on all main tables
ALTER TABLE users DISABLE ROW LEVEL SECURITY;
ALTER TABLE tickets DISABLE ROW LEVEL SECURITY;
ALTER TABLE raffles DISABLE ROW LEVEL SECURITY;
ALTER TABLE raffle_entries DISABLE ROW LEVEL SECURITY;
ALTER TABLE raffle_winners DISABLE ROW LEVEL SECURITY;
ALTER TABLE posts DISABLE ROW LEVEL SECURITY;
ALTER TABLE post_likes DISABLE ROW LEVEL SECURITY;
ALTER TABLE post_comments DISABLE ROW LEVEL SECURITY;

-- Grant permissions to anon and authenticated roles
GRANT ALL ON TABLE users TO anon, authenticated, service_role;
GRANT ALL ON TABLE tickets TO anon, authenticated, service_role;
GRANT ALL ON TABLE raffles TO anon, authenticated, service_role;
GRANT ALL ON TABLE raffle_entries TO anon, authenticated, service_role;
GRANT ALL ON TABLE raffle_winners TO anon, authenticated, service_role;
GRANT ALL ON TABLE posts TO anon, authenticated, service_role;
GRANT ALL ON TABLE post_likes TO anon, authenticated, service_role;
GRANT ALL ON TABLE post_comments TO anon, authenticated, service_role;

-- Grant sequence access
GRANT USAGE ON ALL SEQUENCES IN SCHEMA public TO anon, authenticated, service_role;

-- Force PostgREST to reload schema
NOTIFY pgrst, 'reload schema';
