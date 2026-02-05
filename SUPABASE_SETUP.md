# Supabase Authentication & Raffle System Setup

## Overview
This system implements a dual authentication and raffle system:
- **Web2**: Email/password authentication for traditional raffles
- **Web3**: Wallet-based authentication with NFT tier system
- Users can link both methods to access all raffle types

## Setup Instructions

### 1. Supabase Project Setup

1. **Create Supabase Project**
   - Go to https://app.supabase.com
   - Create a new project
   - Note your project URL and anon key

2. **Run Database Schema**
   - Open SQL Editor in Supabase dashboard
   - Copy and paste contents of `supabase-schema.sql`
   - Click "Run" to execute

3. **Create Storage Bucket**
   - Go to Storage section
   - Create a bucket named `avatars`
   - Make it public
   - Set max file size to 5MB

4. **Configure Environment Variables**
   - Copy `.env.example` to `.env.local`
   - Add your Supabase credentials:
     ```
     VITE_SUPABASE_URL=https://your-project.supabase.co
     VITE_SUPABASE_ANON_KEY=your-anon-key
     ```

### 2. Admin Configuration

Update `src/auth.js` to include admin wallets and emails:

```javascript
export const adminAddresses = [
  "0xYourAdminWallet",
];

export const adminEmails = [
  "admin@kandytime.com",
];
```

### 3. Database Tables Created

#### `users`
- Stores both email and wallet-based users
- Unique usernames (3-20 chars, alphanumeric + underscore)
- Optional profile pictures (supports GIFs)
- Can have email, wallet, or both

#### `raffles`
- Category: `web2` or `web3`
- Multiple prizes stored as JSON
- Active/inactive status
- Start and end dates

#### `tickets`
- Tracks tickets per user per raffle
- Source: `web2` (manual) or `web3` (from NFTs)
- Admin-managed for Web2
- Auto-calculated for Web3 based on NFT levels

#### `raffle_entries`
- User entries into specific raffles
- Tracks tickets used
- One entry per user per raffle

#### `raffle_winners`
- Stores raffle results
- Prize details and winner information

## Features

### Authentication

**Email/Password:**
- Standard registration with username
- Secure password hashing (bcrypt)
- Can optionally link wallet later

**Wallet:**
- Connect with any Web3 wallet
- Choose username on first connection
- Can optionally link email later

**Combined:**
- Link both methods for full access
- Single profile with both auth methods
- Access both Web2 and Web3 raffles

### Raffle System

**Web2 Raffles:**
- Open to email-registered users
- Tickets awarded manually by admins
- Can earn through Discord events, social tasks, etc.

**Web3 Raffles:**
- Requires wallet connection
- Automatic ticket calculation based on NFT ownership
- Rarity-based system:
  - Common: 1 ticket/week
  - Rare: 2 tickets/week
  - Epic: 4 tickets/week
  - Legendary: 5 tickets/week
  - Mythic: 8 tickets/week
- Weekly level-up system: Tickets = Rarity × (Level + 1)
- Listed NFTs reset to Level 0 and earn 0 tickets

**Raffle Drawing:**
- Random selection weighted by ticket count
- More tickets = higher probability
- Multiple prizes per raffle
- Each winner selected randomly

### Forum Integration

- Works without login
- Shows username + profile picture if logged in
- Supports animated GIFs as avatars
- Display name priority: Username > Wallet address

## Admin Functions

Admins can:
1. Create/manage Web2 and Web3 raffles
2. Manually award Web2 tickets to users
3. View all user profiles and ticket counts
4. Draw raffle winners
5. Manage raffle prizes

## API Endpoints (Supabase Auto-generated)

All CRUD operations handled through Supabase client:
- `supabase.from('users')` - User management
- `supabase.from('raffles')` - Raffle management
- `supabase.from('tickets')` - Ticket management
- `supabase.from('raffle_entries')` - Entry management
- `supabase.storage.from('avatars')` - Profile pictures

## Security

- Row Level Security (RLS) enabled on all tables
- Users can only modify their own data
- Public read access for raffles and winners
- Password hashing with bcrypt (10 rounds)
- Wallet signature verification for Web3 auth

## Next Steps

1. Run `npm install` to ensure all dependencies are installed
2. Set up your `.env.local` file
3. Run the SQL schema in Supabase
4. Configure admin addresses
5. Start the dev server: `npm run dev`
6. Test authentication flow
7. Create your first raffle!

## Troubleshooting

**Authentication fails:**
- Check Supabase URL and anon key
- Verify database schema is properly executed
- Check browser console for errors

**Profile pictures not uploading:**
- Verify `avatars` bucket exists and is public
- Check file size (max 5MB recommended)
- Ensure storage policies are set

**Tickets not calculating:**
- For Web3: Ensure wallet is connected
- Check NFT metadata API (Alchemy)
- Verify tier data in localStorage

**Username already taken:**
- Usernames must be globally unique
- Check database for existing username
- Try a different username

## Support

For issues or questions, contact the development team or check the documentation.
