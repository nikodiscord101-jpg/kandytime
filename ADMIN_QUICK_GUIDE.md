# Admin Dashboard - Quick Reference Guide

## Navigation Flow

```
Admin Dashboard (/admin)
├── Raffles Tab
│   └── Click "Create Raffle" → /admin/create
│       └── Submit → Back to /admin
│
└── Tickets Tab
    └── Click "Award Tickets" → /admin/award-tickets
        └── Submit → Back to /admin
```

## Create Raffle Page Layout

```
┌─────────────────────────────────────────────────────────┐
│ [← Back]  Create New Raffle                             │
├─────────────────────────────────────────────────────────┤
│                                                          │
│  BASIC INFORMATION                                       │
│  ┌────────────────────────────────────────────────────┐ │
│  │ Title: [___________________________________]        │ │
│  │ Description: [____________________________]         │ │
│  │ Max Entries: [___]                                 │ │
│  └────────────────────────────────────────────────────┘ │
│                                                          │
│  CATEGORY                                                │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐             │
│  │  Web2    │  │  Web3    │  │   Both   │             │
│  │  Email   │  │  Wallet  │  │ Everyone │             │
│  └──────────┘  └──────────┘  └──────────┘             │
│                                                          │
│  PRIZES                                                  │
│  ┌────────────────────────────────────────────────────┐ │
│  │ Prize 1                          [Remove]          │ │
│  │ Name: [___________________________________]         │ │
│  │ Description: [____________________________]         │ │
│  │ Image URL: [______________________________]         │ │
│  │ [Image Preview]                                     │ │
│  └────────────────────────────────────────────────────┘ │
│  [+ Add Another Prize]                                   │
│                                                          │
│                        [Cancel] [Submit]                 │
└─────────────────────────────────────────────────────────┘
```

## Award Tickets Page Layout

```
┌─────────────────────────────────────────────────────────────────────────────┐
│ [← Back]  Award Tickets                                                     │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                              │
│  ┌─────────────────────────────┐  ┌─────────────────────────────────────┐  │
│  │ SELECT USER                 │  │ AWARD TICKETS                       │  │
│  │                             │  │                                     │  │
│  │ Search: [_____________]     │  │ Selected User                       │  │
│  │                             │  │ ┌─────────────────────────────────┐ │  │
│  │ ┌───┐ ┌───┐ ┌───┐ ┌───┐   │  │ │ 👤 username                     │ │  │
│  │ │ 👤│ │ 👤│ │ 👤│ │ 👤│   │  │ │    user@email.com               │ │  │
│  │ │ U1│ │ U2│ │ U3│ │ U4│   │  │ └─────────────────────────────────┘ │  │
│  │ └───┘ └───┘ └───┘ └───┘   │  │                                     │  │
│  │ ┌───┐ ┌───┐ ┌───┐ ┌───┐   │  │ Ticket Amount                       │  │
│  │ │ 👤│ │ 👤│ │ 👤│ │ 👤│   │  │ [_______]                           │  │
│  │ │ U5│ │ U6│ │ U7│ │ U8│   │  │                                     │  │
│  │ └───┘ └───┘ └───┘ └───┘   │  │ Ticket Type                         │  │
│  │ ┌───┐ ┌───┐ ┌───┐ ┌───┐   │  │ ┌────────────┐  ┌────────────┐     │  │
│  │ │ 👤│ │ 👤│ │ 👤│ │ 👤│   │  │ │  📧 Web2  │  │  🔗 Web3  │     │  │
│  │ │ U9│ │U10│ │U11│ │U12│   │  │ └────────────┘  └────────────┘     │  │
│  │ └───┘ └───┘ └───┘ └───┘   │  │                                     │  │
│  │                             │  │ Reason (Optional)                   │  │
│  │ [More users...]             │  │ [_____________________________]     │  │
│  │                             │  │                                     │  │
│  └─────────────────────────────┘  │ ┌─────────────────────────────────┐ │  │
│                                    │ │ SUMMARY                         │ │  │
│                                    │ │ User: username                  │ │  │
│                                    │ │ Amount: 10 tickets              │ │  │
│                                    │ │ Type: Web2                      │ │  │
│                                    │ └─────────────────────────────────┘ │  │
│                                    │                                     │  │
│                                    │           [Award Tickets]           │  │
│                                    └─────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────────────────────┘
```

## Button Actions

### Admin Dashboard

**Raffles Tab:**
- `Create Raffle` → Navigate to `/admin/create`
- `Toggle Status` → Activate/deactivate raffle (in-place)
- `Delete` → Delete raffle (in-place, with confirmation)

**Tickets Tab:**
- `Award Tickets` → Navigate to `/admin/award-tickets`

### Create Raffle Page

- `← Back` → Navigate to `/admin`
- `Add Another Prize` → Add new prize card
- `Remove` (on prize card) → Remove that prize
- `Cancel` → Navigate to `/admin` without saving
- `Submit` → Save raffle and navigate to `/admin`

### Award Tickets Page

- `← Back` → Navigate to `/admin`
- User cards → Select user (only one at a time)
- Web2/Web3 buttons → Select ticket type
- `Award Tickets` → Save and navigate to `/admin`

## Color Coding

**Category Badges:**
- 🔵 Blue → Web2 (email users)
- 🟣 Purple → Web3 (wallet users)
- 🟢 Green → Both (all users)

**Status Badges:**
- 🟢 Green → Active raffle
- 🔴 Red → Inactive raffle

**Ticket Types:**
- 📧 Web2 → Earned via email account
- 🔗 Web3 → Earned via wallet connection

## Form Validation

### Create Raffle
Required fields:
- ✅ Title
- ✅ Description
- ✅ Category selection
- ✅ At least one complete prize (name + description)

Optional:
- Max entries (defaults to unlimited)
- Prize images (can be added later)

### Award Tickets
Required:
- ✅ User selection
- ✅ Ticket amount (> 0)
- ✅ Ticket type selection

Optional:
- Reason/note

## Tips

### Creating Raffles

1. **Choose category carefully:**
   - Web2: Best for Discord events, social engagement
   - Web3: Best for NFT holder exclusives
   - Both: Maximum participation

2. **Add multiple prizes:**
   - First prize is most valuable
   - Additional prizes increase excitement
   - Each prize can have unique image

3. **Use image previews:**
   - Add image URL to see preview
   - Verify image loads correctly
   - Use high-quality images

### Awarding Tickets

1. **Search efficiently:**
   - Type username, email, or wallet
   - Grid filters in real-time
   - Click to select user

2. **Choose correct type:**
   - Web2 tickets: Email account actions
   - Web3 tickets: Wallet-based rewards
   - Affects which raffles user can enter

3. **Add reasons:**
   - Helps track why tickets awarded
   - Useful for audit trail
   - Optional but recommended

## Keyboard Shortcuts

- `Esc` → Close any modal/form (if applicable)
- `Enter` → Submit form when in text field
- Browser back button → Navigate to previous page

## Mobile Responsiveness

Both pages are fully responsive:
- Single column layout on mobile
- Touch-friendly buttons
- Optimized grid sizes
- Readable text sizing

## Performance Notes

- User grid loads all users (pagination coming soon)
- Prize images load as you add URLs
- Form state persists during editing
- Auto-save not implemented (manual submit required)
