-- NUCLEAR OPTION: Complete reset of post_likes table
-- This should force Supabase to recognize the table

-- 1. Drop the table completely
DROP TABLE IF EXISTS post_likes CASCADE;

-- 2. Recreate with explicit permissions from the start
CREATE TABLE post_likes (
  id BIGSERIAL PRIMARY KEY,
  post_id BIGINT NOT NULL,
  user_id UUID NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(post_id, user_id)
);

-- 3. Explicitly set table owner to postgres
ALTER TABLE post_likes OWNER TO postgres;

-- 4. Disable RLS
ALTER TABLE post_likes DISABLE ROW LEVEL SECURITY;

-- 5. Grant ALL permissions to ALL roles
GRANT ALL ON TABLE post_likes TO postgres;
GRANT ALL ON TABLE post_likes TO anon;
GRANT ALL ON TABLE post_likes TO authenticated;
GRANT ALL ON TABLE post_likes TO service_role;

-- 6. Grant sequence permissions
GRANT ALL ON SEQUENCE post_likes_id_seq TO postgres;
GRANT ALL ON SEQUENCE post_likes_id_seq TO anon;
GRANT ALL ON SEQUENCE post_likes_id_seq TO authenticated;
GRANT ALL ON SEQUENCE post_likes_id_seq TO service_role;

-- 7. Force schema cache reload
NOTIFY pgrst, 'reload schema';
NOTIFY pgrst, 'reload config';

-- 8. Verify it worked
SELECT 
    tablename,
    tableowner,
    rowsecurity 
FROM pg_tables 
WHERE tablename = 'post_likes';
