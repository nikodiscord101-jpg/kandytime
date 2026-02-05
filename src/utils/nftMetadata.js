  /**
 * Fetch NFT metadata using Alchemy NFT API
 */

const ALCHEMY_API_KEY = import.meta.env.VITE_ALCHEMY_API_KEY;
const NFT_CONTRACT_ADDRESS = import.meta.env.VITE_NFT_CONTRACT_ADDRESS || '0x0bcc509282a5fb44c32c59e2fa1ce613f51c86a2';

/**
 * Get NFT metadata for a specific token
 * Uses Alchemy NFT API to fetch real metadata
 * @param {number} tokenIndex - The index in the owner's NFT array (0 to balance-1)
 * @param {string} ownerAddress - The wallet address (optional, for better API calls)
 * @returns {Promise<Object>} NFT metadata including image, name, description, attributes
 */
export async function getNFTMetadata(tokenIndex, ownerAddress = null) {
  try {
    // If we have an Alchemy API key and owner address, try to fetch real data
    if (ownerAddress && ALCHEMY_API_KEY && ALCHEMY_API_KEY !== 'your-alchemy-api-key-here') {
      const nfts = await getNFTsForOwner(ownerAddress);
      if (nfts && nfts[tokenIndex]) {
        return nfts[tokenIndex];
      }
    }
    
    // Fallback to placeholder data
    return {
      tokenId: null,
      name: `Kandyland #${tokenIndex + 1}`,
      description: 'A unique Kandyland NFT from the collection. Connect your Alchemy API key to view full details.',
      image: null,
      attributes: [],
      external_url: `https://opensea.io/assets/ethereum/${NFT_CONTRACT_ADDRESS}/${tokenIndex}`
    };
  } catch (error) {
    console.error('Error fetching NFT metadata:', error);
    return {
      tokenId: null,
      name: `Kandyland #${tokenIndex + 1}`,
      description: 'NFT metadata unavailable',
      image: null,
      attributes: [],
      external_url: null
    };
  }
}

/**
 * Fetch NFT metadata using Alchemy NFT API
 * @param {string} ownerAddress - The wallet address
 * @returns {Promise<Array>} Array of NFT metadata
 */
export async function getNFTsForOwner(ownerAddress) {
  if (!ALCHEMY_API_KEY || ALCHEMY_API_KEY === 'your-alchemy-api-key-here') {
    console.warn('Alchemy API key not configured. Using placeholder data.');
    return [];
  }

  try {
    const baseURL = `https://eth-mainnet.g.alchemy.com/nft/v3/${ALCHEMY_API_KEY}`;
    const url = `${baseURL}/getNFTsForOwner?owner=${ownerAddress}&contractAddresses[]=${NFT_CONTRACT_ADDRESS}&withMetadata=true`;

    const response = await fetch(url);
    const data = await response.json();

    if (data.ownedNfts) {
      return data.ownedNfts.map(nft => ({
        tokenId: nft.tokenId,
        name: nft.name || nft.title || `Kandyland #${nft.tokenId}`,
        description: nft.description || '',
        image: nft.image?.originalUrl || nft.image?.cachedUrl || nft.image?.thumbnailUrl || null,
        attributes: nft.raw?.metadata?.attributes || [],
        external_url: `https://opensea.io/assets/ethereum/${NFT_CONTRACT_ADDRESS}/${nft.tokenId}`
      }));
    }

    return [];
  } catch (error) {
    console.error('Error fetching NFTs from Alchemy:', error);
    return [];
  }
}

/**
 * Fetch metadata from IPFS URL
 * @param {string} ipfsUrl - IPFS URL (ipfs://...)
 * @returns {Promise<Object>} Metadata JSON
 */
export async function fetchIPFSMetadata(ipfsUrl) {
  if (!ipfsUrl) return null;

  try {
    // Convert IPFS URL to HTTP gateway URL
    let url = ipfsUrl;
    if (ipfsUrl.startsWith('ipfs://')) {
      const hash = ipfsUrl.replace('ipfs://', '');
      url = `https://ipfs.io/ipfs/${hash}`;
    }

    const response = await fetch(url);
    const metadata = await response.json();

    // Convert image IPFS URLs to HTTP
    if (metadata.image && metadata.image.startsWith('ipfs://')) {
      const imageHash = metadata.image.replace('ipfs://', '');
      metadata.image = `https://ipfs.io/ipfs/${imageHash}`;
    }

    return metadata;
  } catch (error) {
    console.error('Error fetching IPFS metadata:', error);
    return null;
  }
}

/**
 * Get NFT rarity from attributes
 * @param {Array} attributes - NFT attributes/traits
 * @returns {string} Rarity tier (common, rare, epic, legendary, mythic)
 */
export function getNFTRarity(attributes) {
  if (!attributes || attributes.length === 0) {
    return 'common'; // Default to common if no attributes
  }

  // Look for a rarity trait in the attributes
  const rarityTrait = attributes.find(attr => 
    attr.trait_type?.toLowerCase() === 'rarity' || 
    attr.trait_type?.toLowerCase() === 'tier'
  );

  if (rarityTrait) {
    const value = rarityTrait.value?.toLowerCase();
    if (value?.includes('mythic')) return 'mythic';
    if (value?.includes('legendary')) return 'legendary';
    if (value?.includes('epic')) return 'epic';
    if (value?.includes('rare')) return 'rare';
    return 'common';
  }

  // Fallback: determine rarity by trait count or other logic
  // More traits = higher rarity (this is a simple heuristic)
  const traitCount = attributes.length;
  if (traitCount >= 8) return 'mythic';
  if (traitCount >= 7) return 'legendary';
  if (traitCount >= 6) return 'epic';
  if (traitCount >= 5) return 'rare';
  return 'common';
}
