# Profile Feature Documentation

## Overview
The Profile page displays user wallet information and their Kandyland NFT collection with images, descriptions, and traits.

## Features

### 1. **Clickable Wallet Address**
- The wallet address in the navbar is now clickable
- Clicking it takes you to your profile page at `/profile`
- You can also view other users' profiles at `/profile/0x...`

### 2. **Profile Header**
- Avatar with wallet identifier
- Full wallet address (click to copy)
- NFT collection statistics

### 3. **NFT Gallery**
- Grid display of all owned Kandyland NFTs
- Displays NFT images (when available via Alchemy API)
- Shows NFT names and description previews
- Hover effects for better UX

### 4. **NFT Detail Modal**
- Click any NFT to see full details
- Full-size image display
- Complete description
- All traits and attributes
- Link to OpenSea

## How It Works

### Routes
- `/profile` - Your own profile (requires wallet connection)
- `/profile/:address` - View any wallet's profile

### Data Fetching

#### With Alchemy API Key:
1. Uses Alchemy's NFT API to fetch real metadata
2. Displays actual NFT images from IPFS/CDN
3. Shows real names, descriptions, and traits

#### Without Alchemy API Key:
1. Shows NFT count and placeholder cards
2. Displays generic information
3. Still functional, just without images/metadata

### Setup for Full Features

To enable full NFT metadata display:

1. Get a free Alchemy API key at https://www.alchemy.com/
2. Add it to your `.env` file:
   ```
   VITE_ALCHEMY_API_KEY=your_actual_api_key_here
   ```
3. Restart the dev server

## Files Created/Modified

### New Files:
- `src/pages/Profile.jsx` - Main profile page component
- `src/utils/nftMetadata.js` - NFT metadata fetching utilities

### Modified Files:
- `src/App.jsx` - Added Profile routes
- `src/components/Navbar.jsx` - Made address clickable
- `src/styles/index.css` - Added profile page styles

## Components

### Profile Page Structure:
```
Profile
├── Profile Header
│   ├── Avatar
│   ├── Address (clickable to copy)
│   └── Stats
├── NFT Gallery
│   └── NFT Cards (clickable)
└── NFT Detail Modal
    ├── Large Image
    ├── Description
    ├── Traits Grid
    └── External Links
```

## API Integration

### Alchemy NFT API
The app uses Alchemy's NFT API v3 endpoint:
```
https://eth-mainnet.g.alchemy.com/nft/v3/{apiKey}/getNFTsForOwner
```

Parameters:
- `owner` - Wallet address
- `contractAddresses[]` - NFT contract address
- `withMetadata=true` - Include metadata

Response includes:
- Token IDs
- Images (original, cached, thumbnail)
- Names and descriptions
- Attributes/traits
- External URLs

## Styling

### Design Features:
- Glass morphism effects
- Smooth transitions and animations
- Responsive grid layouts
- Modal overlay system
- Hover states and micro-interactions

### Responsive Breakpoints:
- Desktop: 3-4 columns
- Tablet: 2-3 columns
- Mobile: 1-2 columns

## User Experience

### Navigation Flow:
1. User connects wallet
2. Address appears in navbar
3. Click address → Profile page
4. View NFT collection
5. Click NFT → See details
6. Click outside modal → Close

### Copy Address:
- Click the address box in profile header
- Address copied to clipboard
- Alert confirmation

### View Other Profiles:
- Share profile link: `/profile/0xYourAddress`
- Anyone can view (no authentication required)
- Shows public NFT collection

## Future Enhancements

Potential additions:
- [ ] NFT transfer history
- [ ] Floor price and rarity data
- [ ] Collection statistics
- [ ] Social features (follow, like)
- [ ] Profile customization
- [ ] Achievement badges
- [ ] Activity timeline
- [ ] ENS name display

## Troubleshooting

### NFTs not displaying images:
- Check if Alchemy API key is set in `.env`
- Verify API key is valid
- Check browser console for errors

### Profile page blank:
- Ensure wallet is connected
- Check route is correct (`/profile` or `/profile/0x...`)
- Verify contract address in `.env`

### Modal not closing:
- Click outside the modal
- Click the X button
- Press Escape key (if implemented)

## Technical Notes

### Performance:
- NFT metadata fetched in parallel (Promise.all)
- Images lazy-loaded
- Modal content rendered on demand

### State Management:
- Local state with useState
- useEffect for data fetching
- Loading states for better UX

### Error Handling:
- Graceful fallbacks for API failures
- Placeholder data when metadata unavailable
- User-friendly error messages
