# Sequence.build API Setup Guide

## Overview
Sequence.build provides comprehensive NFT marketplace data aggregation across OpenSea, Blur, LooksRare, and other major platforms. This is used to check if Kandyland NFTs are listed for sale.

## Getting Your API Key

1. **Visit Sequence.build Console**
   - Go to: https://sequence.build/
   - Click "Sign In" or "Get Started"

2. **Create Account**
   - Sign up with email or wallet
   - Verify your account

3. **Access API Keys**
   - Navigate to Console/Dashboard
   - Find "API Keys" or "Access Keys" section
   - Create a new API key for your project

4. **Copy Your API Key**
   - Copy the generated API key
   - Keep it secure - don't share publicly

## Setup in Your Project

1. **Create/Update `.env` file** in your project root:
   ```env
   VITE_SEQUENCE_API_KEY=your_api_key_here
   ```

2. **Restart Development Server**
   ```bash
   npm run dev
   ```

## API Features Used

- **GetCollectibleMarkets**: Fetches listing data for specific NFTs
- Supports Ethereum mainnet (chainID: 1)
- Returns active orders/listings from multiple marketplaces
- Filters for ASK orders (sell listings)

## How It Works

The raffle system:
1. Fetches your owned Kandyland NFTs
2. For each NFT, queries Sequence API to check if it's listed
3. **If DELISTED**: NFT earns raffle tickets based on rarity + tier bonuses
4. **If LISTED**: NFT earns 0 tickets (resets tier to 0)

## Tier System
- NFTs held unlisted earn tier upgrades every 7 days
- Each tier adds bonus tickets
- Listing resets the tier back to 0

## Pricing
- Sequence offers a free tier for developers
- Check current pricing at: https://sequence.build/pricing
- Free tier should be sufficient for raffle checks

## Troubleshooting

**"Sequence API key not configured"**
- Make sure `.env` file exists in project root
- Verify the key is named exactly: `VITE_SEQUENCE_API_KEY`
- Restart dev server after adding the key

**"Sequence API error"**
- Check if your API key is valid
- Verify you haven't exceeded rate limits
- Check Sequence status page for outages

**"Listing check failed"**
- Network issues - the app will assume delisted (benefits you)
- Invalid contract/token - check logs for details

## Support
- Sequence Docs: https://docs.sequence.build/
- Discord: https://discord.gg/sequence
- GitHub: https://github.com/0xsequence
