# NFT Tier System - Database Migration

## What Changed

The NFT tier/level system has been migrated from **localStorage** to **database storage** for persistence and reliability.

### Before:
- Tier data stored in browser localStorage
- Tier progress reset when clearing browser data
- Not synchronized across devices

### After:
- Tier data stored in Supabase database (`nft_tiers` table)
- Persistent across devices and browsers
- Synchronized with user account
- Proper tracking of listing status changes

## Database Setup

**Run this SQL in your Supabase SQL Editor:**

```sql
-- NFT Tier Tracking Table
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

-- Optional: Disable RLS if you want (currently enabled with policies)
-- ALTER TABLE nft_tiers DISABLE ROW LEVEL SECURITY;
```

## How It Works

### Tier Progression
1. When an NFT is **delisted**, a timer starts
2. Every **7 days** (1 week), the NFT levels up (+1 tier)
3. Tickets earned = `Base Rarity Tickets × (Tier + 1)`
   - Example: Rare NFT (2 tickets/week) at Tier 2 = 2 × 3 = **6 tickets**

### Listing Detection
- System checks OpenSea API for active listings
- If NFT gets **listed**, tier resets to 0
- Timer starts fresh when **delisted** again

### Database Storage
- Each user's NFT tier data is stored in `nft_tiers` table
- Tracks: tier level, start time, last check time, listing status
- Automatically updates when NFTs are checked
- Persists across sessions and devices

## Code Changes

### Files Modified:
1. **src/utils/raffleSystem.js**
   - Added `supabase` import
   - Changed `getNFTTierData()` to async database query
   - Changed `saveNFTTierData()` to async database upsert
   - Changed `calculateTierInfo()` to async with database storage
   - Updated `calculateUserTickets()` to accept `userId` parameter

2. **src/utils/raffleApi.js**
   - Updated `calculateAndUpdateWeb3Tickets()` to pass `userId` to `calculateUserTickets()`

3. **src/pages/Workshop.jsx**
   - Updated `loadUserTickets()` to pass `user.id` to `calculateUserTickets()`

## Testing Checklist

- [ ] Run the SQL script in Supabase
- [ ] Clear localStorage (to remove old tier data)
- [ ] Connect wallet on Workshop page
- [ ] Verify NFTs show correct tier levels
- [ ] Check countdown timers display correctly
- [ ] Refresh page - tiers should persist
- [ ] Test listing/delisting NFT - tier should reset/restart

## Ticket Calculation Formula

```
For each delisted NFT:
  base_tickets = RARITY_TICKETS[rarity]  // 1, 2, 4, 5, or 8
  weeks_delisted = floor(time_since_delist / 7 days)
  tier = weeks_delisted
  tickets_earned = base_tickets × (tier + 1)

Total tickets = sum of all delisted NFT tickets
```

## Benefits

✅ **Persistent** - Tier progress saved permanently  
✅ **Synchronized** - Works across multiple devices  
✅ **Accurate** - Database timestamps ensure precise tier calculations  
✅ **Scalable** - Can query tier data for analytics/leaderboards  
✅ **Reliable** - No data loss from browser clearing  

## Migration Notes

- Old localStorage data will be ignored (not migrated)
- All NFTs will start fresh when first checked in new system
- Users may see tier reset to 0 initially - this is expected
- Tiers will rebuild automatically as time passes
