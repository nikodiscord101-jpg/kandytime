import { http, createConfig, createStorage } from 'wagmi'
import { mainnet, polygon, bsc, avalanche } from 'wagmi/chains'
import { walletConnect, injected, coinbaseWallet } from 'wagmi/connectors'
import { createWeb3Modal } from '@web3modal/wagmi/react'

// 1. Get projectId
const projectId = import.meta.env.VITE_WALLETCONNECT_PROJECT_ID || 'cf07050cad10c6e61da89a6a7ea8df8b'

// 2. Create wagmiConfig
const metadata = {
  name: 'Kandytime HUB',
  description: 'Connect your wallet to Kandytime HUB',
  url: typeof window !== 'undefined' ? window.location.origin : 'https://kandytimehub.com',
  icons: ['https://kandytimehub.com/icon.png']
}

// Get RPC URL with fallback to public endpoints
const getRpcUrl = () => {
  const alchemyKey = import.meta.env.VITE_ALCHEMY_API_KEY;
  if (alchemyKey && alchemyKey !== 'your-alchemy-api-key-here' && alchemyKey.trim() !== '') {
    return `https://eth-mainnet.g.alchemy.com/v2/${alchemyKey}`;
  }
  return 'https://cloudflare-eth.com';
};

export const config = createConfig({
  chains: [mainnet, polygon, bsc, avalanche],
  transports: {
    [mainnet.id]: http(getRpcUrl()),
    [polygon.id]: http('https://polygon-rpc.com'),
    [bsc.id]: http('https://bsc-dataseed.binance.org'),
    [avalanche.id]: http('https://api.avax.network/ext/bc/C/rpc'),
  },
  connectors: [
    walletConnect({ projectId, metadata, showQrModal: false }),
    injected({ shimDisconnect: true }),
    coinbaseWallet({
      appName: metadata.name,
      appLogoUrl: metadata.icons[0]
    })
  ],
  // Use sessionStorage instead of localStorage to clear wallet connection on browser close
  storage: createStorage({
    storage: typeof window !== 'undefined' ? window.sessionStorage : undefined,
  }),
})

// 3. Create modal
createWeb3Modal({
  wagmiConfig: config,
  projectId,
  enableAnalytics: true,
  enableOnramp: true
})
