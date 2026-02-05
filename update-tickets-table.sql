-- Add tier tracking columns to existing tickets table
-- This is a simpler approach than creating a new table

ALTER TABLE tickets 
ADD COLUMN IF NOT EXISTS nft_data JSONB DEFAULT '[]'::jsonb;

-- The nft_data column will store an array of NFT tier info like:
-- [
--   {
--     "token_id": 1582,
--     "tier": 2,
--     "start_time": "2026-02-05T10:00:00Z",
--     "last_checked": "2026-02-05T10:00:00Z",
--     "is_listed": false
--   },
--   ...
-- ]

-- Add index for faster JSONB queries
CREATE INDEX IF NOT EXISTS idx_tickets_nft_data ON tickets USING gin(nft_data);
