# Kandytime HUB - Setup Instructions

## Environment Variables Setup

### Required: WalletConnect Project ID

1. **Get your WalletConnect Project ID:**
   - Go to [https://cloud.walletconnect.com](https://cloud.walletconnect.com)
   - Sign up or log in to your account
   - Create a new project
   - Copy your Project ID

2. **Configure your `.env` file:**
   - Open the `.env` file in the root directory
   - Replace `your_project_id_here` with your actual Project ID:
   ```
   VITE_WALLETCONNECT_PROJECT_ID=abc123xyz456...
   ```

3. **Save the file** and restart your development server

### Environment Variables Explained

| Variable | Required | Description | Example |
|----------|----------|-------------|---------|
| `VITE_WALLETCONNECT_PROJECT_ID` | **Yes** | Your WalletConnect Cloud Project ID | `abc123xyz...` |
| `VITE_DEFAULT_CHAIN_ID` | No | Default blockchain network (1 = Ethereum) | `1` |

## Running the Application

```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview
```

## Features

### Forum Page
- **Search**: Search posts by title, description, author, or tags
- **Filtering**: Filter posts by category
- **Sorting**: Sort by newest, oldest, title, or popularity
- **Responsive Design**: Works beautifully on all devices

### Wallet Connect
- **Multi-chain Support**: Ethereum, Polygon, BSC, Avalanche
- **Session Persistence**: Wallet stays connected across page refreshes
- **Event Listeners**: Handles account changes, chain changes, and disconnects
- **Admin Access**: Connect wallet to access admin features (if address is whitelisted)

## Admin Access

To add admin addresses, edit `src/auth.js`:

```javascript
export const adminAddresses = [
  "0xYourAddressHere",
  "0xAnotherAdminAddress",
];
```

## Troubleshooting

### WalletConnect not working
- Make sure you've added a valid Project ID to `.env`
- Restart your development server after changing `.env`
- Clear your browser cache and cookies

### Forum search not working
- Check that your posts have the required fields (title, description, etc.)
- Ensure JavaScript is enabled in your browser

## Support

For issues or questions, please create an issue in the repository.
