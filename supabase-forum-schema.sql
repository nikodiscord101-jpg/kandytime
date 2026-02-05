-- Forum Comments and Likes Tables
-- Run this in your Supabase SQL Editor

-- Post Comments Table
CREATE TABLE IF NOT EXISTS post_comments (
  id BIGSERIAL PRIMARY KEY,
  post_id INTEGER NOT NULL,
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  comment_text TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Post Likes Table
CREATE TABLE IF NOT EXISTS post_likes (
  id BIGSERIAL PRIMARY KEY,
  post_id INTEGER NOT NULL,
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(post_id, user_id) -- One like per user per post
);

-- Indexes for better performance
CREATE INDEX IF NOT EXISTS idx_post_comments_post_id ON post_comments(post_id);
CREATE INDEX IF NOT EXISTS idx_post_comments_user_id ON post_comments(user_id);
CREATE INDEX IF NOT EXISTS idx_post_likes_post_id ON post_likes(post_id);
CREATE INDEX IF NOT EXISTS idx_post_likes_user_id ON post_likes(user_id);

-- Enable Row Level Security
ALTER TABLE post_comments ENABLE ROW LEVEL SECURITY;
ALTER TABLE post_likes ENABLE ROW LEVEL SECURITY;

-- Drop existing policies if they exist
DROP POLICY IF EXISTS "Anyone can view comments" ON post_comments;
DROP POLICY IF EXISTS "Authenticated users can add comments" ON post_comments;
DROP POLICY IF EXISTS "Users can delete own comments" ON post_comments;
DROP POLICY IF EXISTS "Anyone can add comments" ON post_comments;
DROP POLICY IF EXISTS "Anyone can delete comments" ON post_comments;

DROP POLICY IF EXISTS "Anyone can view likes" ON post_likes;
DROP POLICY IF EXISTS "Authenticated users can add likes" ON post_likes;
DROP POLICY IF EXISTS "Users can delete own likes" ON post_likes;
DROP POLICY IF EXISTS "Anyone can add likes" ON post_likes;
DROP POLICY IF EXISTS "Anyone can delete likes" ON post_likes;

-- RLS Policies for post_comments
-- Everyone can view comments
CREATE POLICY "Anyone can view comments"
  ON post_comments FOR SELECT
  USING (true);

-- Anyone can insert comments (user_id must exist in users table)
CREATE POLICY "Anyone can add comments"
  ON post_comments FOR INSERT
  WITH CHECK (true);

-- Anyone can delete comments (for now - can restrict later)
CREATE POLICY "Anyone can delete comments"
  ON post_comments FOR DELETE
  USING (true);

-- RLS Policies for post_likes
-- Everyone can view likes
CREATE POLICY "Anyone can view likes"
  ON post_likes FOR SELECT
  USING (true);

-- Anyone can add likes
CREATE POLICY "Anyone can add likes"
  ON post_likes FOR INSERT
  WITH CHECK (true);

-- Anyone can delete likes
CREATE POLICY "Anyone can delete likes"
  ON post_likes FOR DELETE
  USING (true);
