import { createPublicClient, http } from 'viem';
import { mainnet } from 'viem/chains';

// NFT Contract Address - Get from environment variable
// Set VITE_NFT_CONTRACT_ADDRESS in your .env file to your Kandyland NFT contract
const NFT_CONTRACT_ADDRESS = import.meta.env.VITE_NFT_CONTRACT_ADDRESS || '0xBC4CA0EdA7647A8aB7C2061c2E118A18a936f13D';

console.log('Using NFT Contract Address:', NFT_CONTRACT_ADDRESS);

// Simple ERC-721 ABI
const ERC721_ABI = [
  {
    inputs: [{ name: 'owner', type: 'address' }],
    name: 'balanceOf',
    outputs: [{ name: 'balance', type: 'uint256' }],
    stateMutability: 'view',
    type: 'function',
  },
  {
    inputs: [
      { name: 'owner', type: 'address' },
      { name: 'index', type: 'uint256' },
    ],
    name: 'tokenOfOwnerByIndex',
    outputs: [{ name: 'tokenId', type: 'uint256' }],
    stateMutability: 'view',
    type: 'function',
  },
  {
    inputs: [{ name: 'tokenId', type: 'uint256' }],
    name: 'tokenURI',
    outputs: [{ name: '', type: 'string' }],
    stateMutability: 'view',
    type: 'function',
  },
];

// Create public client for reading from blockchain
// Using Cloudflare's public RPC endpoint (no CORS issues)
// Alternative: Get free API key from Alchemy or Infura and use environment variable
const getRpcUrl = () => {
  const alchemyKey = import.meta.env.VITE_ALCHEMY_API_KEY;
  if (alchemyKey && alchemyKey !== 'your-alchemy-api-key-here') {
    return `https://eth-mainnet.g.alchemy.com/v2/${alchemyKey}`;
  }
  // Fallback to public Cloudflare RPC endpoint
  return 'https://cloudflare-eth.com';
};

const publicClient = createPublicClient({
  chain: mainnet,
  transport: http(getRpcUrl(), {
    retryCount: 3,
    timeout: 30000,
  }),
});

/**
 * Get the number of NFTs owned by an address
 * @param {string} ownerAddress - The wallet address to check
 * @returns {Promise<number>} Number of NFTs owned
 */
export async function getNFTBalance(ownerAddress) {
  try {
    console.log('Checking NFT balance for:', ownerAddress);
    console.log('Contract Address:', NFT_CONTRACT_ADDRESS);
    console.log('RPC URL:', getRpcUrl());
    
    const balance = await publicClient.readContract({
      address: NFT_CONTRACT_ADDRESS,
      abi: ERC721_ABI,
      functionName: 'balanceOf',
      args: [ownerAddress],
    });
    
    console.log('Raw balance result:', balance);
    const balanceNumber = Number(balance);
    console.log('Converted balance:', balanceNumber);
    
    return balanceNumber;
  } catch (error) {
    console.error('Error getting NFT balance:', error);
    console.error('Error details:', {
      message: error.message,
      code: error.code,
      data: error.data
    });
    return 0;
  }
}

/**
 * Get all NFT token IDs owned by an address
 * Note: This contract doesn't support ERC721Enumerable, so we can't get token IDs directly
 * Instead, we'll return an array of placeholder indices based on balance
 * @param {string} ownerAddress - The wallet address to check
 * @returns {Promise<number[]>} Array of placeholder indices (0 to balance-1)
 */
export async function getOwnedNFTs(ownerAddress) {
  try {
    const balance = await getNFTBalance(ownerAddress);
    
    if (balance === 0) {
      return [];
    }

    console.log(`Contract doesn't support tokenOfOwnerByIndex. Creating ${balance} placeholder NFTs.`);
    
    // Since we can't enumerate, return placeholder indices
    // The actual token IDs would need to be fetched from Transfer events or a subgraph
    return Array.from({ length: balance }, (_, i) => i);
    
  } catch (error) {
    console.error('Error getting owned NFTs:', error);
    return [];
  }
}

/**
 * Get token URI for a specific NFT
 * @param {number} tokenId - The token ID
 * @returns {Promise<string>} Token URI
 */
export async function getTokenURI(tokenId) {
  try {
    const uri = await publicClient.readContract({
      address: NFT_CONTRACT_ADDRESS,
      abi: ERC721_ABI,
      functionName: 'tokenURI',
      args: [BigInt(tokenId)],
    });
    return uri;
  } catch (error) {
    console.error(`Error getting token URI for ${tokenId}:`, error);
    return '';
  }
}

/**
 * Check if an address owns any NFTs
 * @param {string} ownerAddress - The wallet address to check
 * @returns {Promise<boolean>} True if owns at least one NFT
 */
export async function ownsNFT(ownerAddress) {
  const balance = await getNFTBalance(ownerAddress);
  return balance > 0;
}
