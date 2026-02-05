# Relay API Setup Guide

## Overview
Relay API provides comprehensive NFT marketplace data aggregation across OpenSea, Blur, LooksRare, X2Y2, and other major platforms. This is used to check if Kandyland NFTs are listed for sale.

## Getting Your API Key

1. **Visit Relay Dashboard**
   - Go to: https://relay.link/
   - Click "Get Started" or "Dashboard"

2. **Create Account**
   - Sign up with email or connect wallet
   - Verify your account

3. **Access API Keys**
   - Navigate to Dashboard
   - Find "API Keys" section
   - Create a new API key for your project

4. **Copy Your API Key**
   - Copy the generated API key
   - Keep it secure - don't share publicly

## Setup in Your Project

1. **Add to `.env` file** in your project root:
   ```env
   VITE_RELAY_API_KEY=your_api_key_here
   ```

2. **Restart Development Server**
   ```bash
   npm run dev
   ```

## API Features Used

- **Tokens API v1**: Fetches token details including active listings
- Supports Ethereum mainnet (chainId: 1)
- Returns listings from OpenSea, Blur, LooksRare, X2Y2, etc.
- Filters for active/valid listings only

## How It Works

The raffle system:
1. Fetches your owned Kandyland NFTs
2. For each NFT, queries Relay API to check if it's listed for sale
3. **If DELISTED**: NFT earns raffle tickets based on rarity + tier bonuses
4. **If LISTED**: NFT earns 0 tickets (resets tier to 0)

## Token Format
Relay uses the format: `{chainId}:{contractAddress}:{tokenId}`
- Example: `1:0x0bcc509282a5fb44c32c59e2fa1ce613f51c86a2:1582`

## Tier System
- NFTs held unlisted earn tier upgrades every 7 days
- Each tier adds bonus tickets
- Listing an NFT resets the tier back to 0

## Pricing
- Relay offers a free tier for developers
- Check current pricing at: https://relay.link/pricing
- Free tier includes generous rate limits

## Troubleshooting

**"Relay API key not configured"**
- Make sure `.env` file exists in project root
- Verify the key is named exactly: `VITE_RELAY_API_KEY`
- Restart dev server after adding the key

**"Relay API error"**
- Check if your API key is valid
- Verify you haven't exceeded rate limits
- Check network connection

**"Listing check failed"**
- Network issues - the app will assume delisted (benefits you)
- Invalid contract/token - check console logs for details

## Support
- Relay Docs: https://docs.relay.link/
- Discord: https://discord.gg/relay
- Email: support@relay.link

## Advantages of Relay

✅ **Multi-marketplace aggregation** - OpenSea, Blur, LooksRare, X2Y2, etc.  
✅ **Free tier available** - Perfect for raffle checks  
✅ **Simple REST API** - Easy to integrate  
✅ **Fast response times** - Optimized for performance  
✅ **Active development** - Regular updates and improvements
