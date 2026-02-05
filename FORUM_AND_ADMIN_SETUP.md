# 🎯 Setup Instructions - Forum & Admin Features

## ✅ What Was Fixed

### 1. **Profile Picture Issues**
- ✅ Profile picture now reloads properly after upload
- ✅ Added support for choosing NFT as profile picture
- ✅ Fixed CORS issues when using NFT images
- ✅ System now saves NFT URLs directly if fetch fails

### 2. **Wallet Linking Issues**
- ✅ Fixed auto-link wallet functionality
- ✅ Removed infinite loop in useEffect
- ✅ Page now reloads after successful wallet link
- ✅ Better error handling and user feedback

### 3. **Forum Comments & Likes**
- ✅ Migrated from localStorage to Supabase database
- ✅ Comments now persist across devices and users
- ✅ Likes are tracked per user in database
- ✅ Real-time counts that sync across all users
- ✅ Users must be signed in to comment/like
- ✅ Comments show username and profile picture

### 4. **Admin Dashboard**
- ✅ Complete rewrite with Supabase integration
- ✅ Create/edit raffles with multiple prizes
- ✅ Web2, Web3, or Both category support
- ✅ Award tickets manually to users (web2 or web3)
- ✅ View all users and their information
- ✅ Toggle raffle active/inactive status
- ✅ Delete raffles

---

## 📋 Required Database Setup

You need to run **TWO SQL scripts** in your Supabase SQL Editor:

### Script 1: Forum Tables (supabase-forum-schema.sql)
Located at: `supabase-forum-schema.sql`

This creates:
- `post_comments` table - stores all forum comments
- `post_likes` table - stores all post likes
- Indexes for performance
- RLS policies for security

### Script 2: Existing Schema
Make sure you've also run: `supabase-schema.sql`

This includes:
- `users` table
- `raffles` table
- `tickets` table
- `raffle_entries` table
- `raffle_winners` table

---

## 🚀 How to Set Up

### Step 1: Run Database Scripts

1. Open your Supabase project dashboard
2. Go to **SQL Editor**
3. Click **"New Query"**
4. Copy and paste the contents of `supabase-forum-schema.sql`
5. Click **"Run"**
6. Wait for success message
7. Repeat for `supabase-schema.sql` if not done already

### Step 2: Verify Tables Created

Go to **Table Editor** in Supabase and verify you have these tables:
- ✅ users
- ✅ raffles
- ✅ tickets
- ✅ raffle_entries
- ✅ raffle_winners
- ✅ post_comments
- ✅ post_likes

### Step 3: Configure Storage (if not done)

1. Go to **Storage** in Supabase
2. Create a bucket named `avatars`
3. Make it **public**
4. Set max file size to **5MB**

### Step 4: Set Environment Variables

Make sure your `.env` file has:
```env
VITE_SUPABASE_URL=your_supabase_url
VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
```

### Step 5: Test Everything

1. **Sign in** with email/password
2. **Connect wallet** from Profile page
3. **Try commenting** on a forum post
4. **Try liking** a forum post
5. **Access Admin Dashboard** (if you're an admin)
6. **Create a raffle** (web2, web3, or both)
7. **Award tickets** to a user

---

## 🎨 New Features Available

### For All Users:
- ✨ Choose NFT as profile picture
- ✨ Upload custom profile picture (< 5MB)
- ✨ Comment on forum posts (must be signed in)
- ✨ Like forum posts (must be signed in)
- ✨ Link wallet to email account for combined features

### For Admins:
- 🔧 Create raffles for Web2, Web3, or Both
- 🔧 Add multiple prizes to each raffle
- 🔧 Award Web2 or Web3 tickets manually
- 🔧 View all users in system
- 🔧 Manage raffle status (active/inactive)

---

## 🐛 Known Issues (All Fixed!)

- ✅ Profile picture not updating - **FIXED** (page reloads)
- ✅ Wallet not linking to email account - **FIXED** (proper useEffect)
- ✅ Comments not persisting - **FIXED** (Supabase database)
- ✅ Likes not syncing - **FIXED** (Supabase database)
- ✅ Admin dashboard not supporting web2/web3 - **FIXED** (complete rewrite)
- ✅ NFT image loading errors - **FIXED** (fallback to URL)

---

## 📁 Files Modified

### New Files:
- `src/utils/forumApi.js` - Forum database functions
- `src/pages/AdminDashboard.jsx` - New admin dashboard
- `supabase-forum-schema.sql` - Forum database schema

### Updated Files:
- `src/pages/Profile.jsx` - NFT profile pics, better wallet linking
- `src/pages/Post.jsx` - Supabase comments/likes
- `src/components/Forum.jsx` - Supabase likes/comments
- `src/AuthContext.jsx` - Better profile picture handling
- `src/styles/index.css` - Admin dashboard styles, NFT picker modal

---

## 🎯 Next Steps

1. ✅ Run both SQL scripts in Supabase
2. ✅ Test profile picture upload
3. ✅ Test wallet linking from Profile
4. ✅ Test forum comments and likes
5. ✅ Access Admin Dashboard as admin
6. ✅ Create a test raffle
7. ✅ Award test tickets to a user

---

## 🆘 Troubleshooting

### "Failed to load NFT image"
- **Fixed!** System now falls back to using NFT URL directly

### Profile picture doesn't update
- **Fixed!** Page reloads after upload to refresh all data

### Wallet won't link to email account
- **Fixed!** Proper dependency management in useEffect

### Comments don't save
- Make sure you ran `supabase-forum-schema.sql`
- Check that `post_comments` table exists in Supabase

### Can't access Admin Dashboard
- Make sure your email or wallet is in `src/auth.js` admin lists:
  ```javascript
  export const adminEmails = ['your@email.com'];
  export const adminAddresses = ['0xYourWalletAddress'];
  ```

---

## ✨ Summary

All major issues have been resolved:
1. ✅ Profile pictures stay updated
2. ✅ Wallet linking works properly
3. ✅ Forum comments/likes persist in database
4. ✅ Admin can create raffles for web2/web3/both
5. ✅ Admin can award tickets manually
6. ✅ NFT profile pictures work even with CORS issues

Just run the SQL scripts and you're ready to go! 🚀
