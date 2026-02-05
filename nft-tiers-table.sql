-- NFT Tier Tracking Table
-- Stores tier progression data for each user's NFTs in the database

-- Drop existing table if you're recreating
-- DROP TABLE IF EXISTS nft_tiers CASCADE;

CREATE TABLE IF NOT EXISTS nft_tiers (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  wallet_address TEXT NOT NULL,
  token_id INTEGER NOT NULL,
  contract_address TEXT NOT NULL DEFAULT '0x0bcc509282a5fb44c32c59e2fa1ce613f51c86a2',
  tier INTEGER NOT NULL DEFAULT 0,
  start_time TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
  last_checked TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
  is_listed BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(user_id, token_id, contract_address)
);

-- Index for faster lookups
CREATE INDEX IF NOT EXISTS idx_nft_tiers_user_wallet ON nft_tiers(user_id, wallet_address);
CREATE INDEX IF NOT EXISTS idx_nft_tiers_token ON nft_tiers(token_id, contract_address);

-- Disable RLS completely
ALTER TABLE nft_tiers DISABLE ROW LEVEL SECURITY;

-- Grant full API access to all roles
GRANT ALL ON TABLE nft_tiers TO anon, authenticated, service_role;

-- Grant sequence access
GRANT USAGE ON ALL SEQUENCES IN SCHEMA public TO anon, authenticated, service_role;
