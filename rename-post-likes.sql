-- Workaround: Rename post_likes to user_post_likes
-- This forces Supabase PostgREST to recognize it as a new table

-- 1. Drop old table
DROP TABLE IF EXISTS post_likes CASCADE;

-- 2. Create with new name
CREATE TABLE user_post_likes (
  id BIGSERIAL PRIMARY KEY,
  post_id BIGINT NOT NULL,
  user_id UUID NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(post_id, user_id)
);

-- 3. Disable RLS
ALTER TABLE user_post_likes DISABLE ROW LEVEL SECURITY;

-- 4. Grant permissions
GRANT ALL ON TABLE user_post_likes TO postgres, anon, authenticated, service_role;
GRANT ALL ON SEQUENCE user_post_likes_id_seq TO postgres, anon, authenticated, service_role;

-- 5. Reload schema
NOTIFY pgrst, 'reload schema';
