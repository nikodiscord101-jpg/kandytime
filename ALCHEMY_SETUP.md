# Setup SimpleHash API for NFT Listing Check

## Get Free SimpleHash API Key

1. Go to https://simplehash.com/
2. Click "Get API Key" or "Sign Up"
3. Create a free account
4. Free tier includes:
   - 100,000 requests/month
   - Access to all marketplace data (OpenSea, Blur, LooksRare, X2Y2, etc.)
   - Real-time listing status
5. Copy your API key from the dashboard

## Add to Environment Variables

1. Open `.env` file in your project root (create if it doesn't exist)
2. Add this line:
```
VITE_SIMPLEHASH_API_KEY=your_api_key_here
```
3. Replace `your_api_key_here` with your actual API key
4. Restart your dev server

## How It Works

SimpleHash provides comprehensive NFT data including:
- **Active listings** from all major marketplaces
- **Listing status** (active, valid, expired, cancelled)
- **Price data** in ETH and USD
- **Marketplace info** (OpenSea, Blur, LooksRare, etc.)

The system:
1. Calls SimpleHash API for each NFT
2. Checks `listings` array for active/valid listings
3. Listed → user gets NO tickets for that NFT
4. Delisted → user gets tickets based on rarity tier

## Why SimpleHash?

✅ **Aggregates all marketplaces** - OpenSea, Blur, LooksRare, X2Y2, etc.
✅ **Real listing status** - knows if NFT is actually listed
✅ **Free tier is generous** - 100k requests/month
✅ **No CORS issues** - works from browser
✅ **Fast & reliable** - optimized for real-time data

## Free Tier Limits

- 100,000 API calls/month
- ~3,333 requests/day
- More than enough for raffle ticket calculations

## Fallback Behavior

If API key is missing or API fails:
- System assumes NFT is **delisted** (benefits user)
- Warning logged to console
- User still gets calculated tickets
