import { getOwnedNFTs } from './nftReader';
import { getNFTMetadata, getNFTRarity } from './nftMetadata';

// Rarity-based ticket system
const RARITY_TICKETS = {
  common: 1,
  rare: 2,
  epic: 4,
  legendary: 5,
  mythic: 8
};

// Tier upgrade interval (7 days in milliseconds)
const TIER_UPGRADE_INTERVAL = 7 * 24 * 60 * 60 * 1000;

/**
 * Get NFT tier data from localStorage
 * @param {string} userAddress - The wallet address
 * @param {number} tokenId - The NFT token ID or index
 * @returns {Object} Tier data
 */
function getNFTTierData(userAddress, tokenId) {
  const key = `nft_tier_${userAddress}_${tokenId}`;
  const saved = localStorage.getItem(key);
  
  if (saved) {
    return JSON.parse(saved);
  }
  
  // Initialize new tier data
  return {
    tier: 0,
    startTime: Date.now(),
    lastChecked: Date.now()
  };
}

/**
 * Save NFT tier data to localStorage
 * @param {string} userAddress - The wallet address
 * @param {number} tokenId - The NFT token ID or index
 * @param {Object} tierData - Tier data to save
 */
function saveNFTTierData(userAddress, tokenId, tierData) {
  const key = `nft_tier_${userAddress}_${tokenId}`;
  localStorage.setItem(key, JSON.stringify(tierData));
}

/**
 * Calculate current tier and time until next upgrade
 * @param {string} userAddress - The wallet address
 * @param {number} tokenId - The NFT token ID or index
 * @param {boolean} isListed - Whether the NFT is currently listed
 * @returns {Object} Tier info with current tier, next upgrade time
 */
function calculateTierInfo(userAddress, tokenId, isListed) {
  const tierData = getNFTTierData(userAddress, tokenId);
  const now = Date.now();
  
  // If NFT is listed, reset tier to 0
  if (isListed) {
    if (tierData.tier > 0) {
      tierData.tier = 0;
      tierData.startTime = now;
      tierData.lastChecked = now;
      saveNFTTierData(userAddress, tokenId, tierData);
    }
    return {
      tier: 0,
      nextUpgradeTime: null,
      daysUntilUpgrade: null,
      hoursUntilUpgrade: null
    };
  }
  
  // Calculate how many weeks have passed since start
  const timeSinceStart = now - tierData.startTime;
  const weeksPassed = Math.floor(timeSinceStart / TIER_UPGRADE_INTERVAL);
  
  // Update tier if it has increased
  if (weeksPassed > tierData.tier) {
    tierData.tier = weeksPassed;
    tierData.lastChecked = now;
    saveNFTTierData(userAddress, tokenId, tierData);
  }
  
  // Calculate time until next upgrade
  const nextUpgradeTime = tierData.startTime + ((tierData.tier + 1) * TIER_UPGRADE_INTERVAL);
  const timeUntilUpgrade = nextUpgradeTime - now;
  const daysUntilUpgrade = Math.ceil(timeUntilUpgrade / (24 * 60 * 60 * 1000));
  const hoursUntilUpgrade = Math.ceil(timeUntilUpgrade / (60 * 60 * 1000));
  
  return {
    tier: tierData.tier,
    nextUpgradeTime,
    daysUntilUpgrade,
    hoursUntilUpgrade
  };
}

/**
 * Check if an NFT is listed for sale
 * NOTE: Marketplace APIs are currently unavailable or require paid access.
 * For the raffle system, we assume all NFTs are DELISTED (which benefits holders).
 * This gives maximum raffle tickets to all NFT holders.
 * 
 * @param {string} contractAddress - The NFT contract address
 * @param {number} tokenId - The token ID
 * @returns {Promise<boolean>} Always returns false (delisted)
 */
async function isListedOnOpenSea(contractAddress, tokenId) {
  // All NFTs are considered delisted for raffle ticket calculation
  // This ensures all holders get full raffle tickets based on rarity + tier
  console.log(`Token ${tokenId}: Assumed DELISTED (earning raffle tickets)`);
  return false;
}

/**
 * Calculate tickets for a user based on their delisted NFTs with rarity system
 * @param {string} userAddress - The wallet address
 * @param {string} contractAddress - The NFT contract address
 * @returns {Promise<{totalTickets: number, delistedNFTs: Array, listedNFTs: number[], ownedNFTs: Array}>}
 */
export async function calculateUserTickets(userAddress, contractAddress = '0x0bcc509282a5fb44c32c59e2fa1ce613f51c86a2') {
  try {
    const ownedIndices = await getOwnedNFTs(userAddress);
    
    if (ownedIndices.length === 0) {
      return { totalTickets: 0, delistedNFTs: [], listedNFTs: [], ownedNFTs: [] };
    }

    // Fetch NFT metadata for each index (same as Profile)
    const nftMetadataPromises = ownedIndices.map(async (index) => {
      const metadata = await getNFTMetadata(index, userAddress);
      return {
        index,
        ...metadata
      };
    });
    
    const nftMetadata = await Promise.all(nftMetadataPromises);
    
    const delistedNFTs = [];
    const listedNFTs = [];
    const ownedNFTs = [];
    let totalTickets = 0;

    // Check each NFT's listing status and calculate tickets based on rarity
    for (const nft of nftMetadata) {
      const tokenId = nft.tokenId || nft.index;
      const isListed = nft.tokenId ? await isListedOnOpenSea(contractAddress, tokenId) : false;
      
      const rarity = getNFTRarity(nft.attributes);
      const baseTickets = RARITY_TICKETS[rarity] || 1;
      
      // Get tier info
      const tierInfo = calculateTierInfo(userAddress, tokenId, isListed);
      const ticketsForThisNFT = isListed ? 0 : baseTickets * (tierInfo.tier + 1);
      
      // Add to owned NFTs list
      ownedNFTs.push({
        tokenId: tokenId,
        index: nft.index,
        rarity,
        baseTickets,
        tier: tierInfo.tier,
        tickets: ticketsForThisNFT,
        isListed,
        daysUntilUpgrade: tierInfo.daysUntilUpgrade,
        hoursUntilUpgrade: tierInfo.hoursUntilUpgrade,
        image: nft.image || null,
        name: nft.name || `Kandyland #${nft.index + 1}`,
        attributes: nft.attributes || []
      });
      
      if (isListed) {
        listedNFTs.push(tokenId);
      } else {
        totalTickets += ticketsForThisNFT;
        
        delistedNFTs.push({
          tokenId: tokenId,
          index: nft.index,
          rarity,
          baseTickets,
          tier: tierInfo.tier,
          tickets: ticketsForThisNFT,
          daysUntilUpgrade: tierInfo.daysUntilUpgrade,
          hoursUntilUpgrade: tierInfo.hoursUntilUpgrade,
          image: nft.image || null,
          name: nft.name || `Kandyland #${nft.index + 1}`,
          attributes: nft.attributes || []
        });
      }
    }

    return { totalTickets, delistedNFTs, listedNFTs, ownedNFTs };
  } catch (error) {
    console.error('Error calculating tickets:', error);
    return { totalTickets: 0, delistedNFTs: [], listedNFTs: [], ownedNFTs: [] };
  }
}

/**
 * Get all raffles from localStorage
 */
export function getRaffles() {
  const raffles = localStorage.getItem('raffles');
  return raffles ? JSON.parse(raffles) : [];
}

/**
 * Save raffles to localStorage
 */
export function saveRaffles(raffles) {
  localStorage.setItem('raffles', JSON.stringify(raffles));
}

/**
 * Create a new raffle
 */
export function createRaffle(name, description, prize, endDate, createdBy) {
  const raffles = getRaffles();
  const newRaffle = {
    id: Date.now().toString(),
    name,
    description,
    prize,
    endDate,
    createdBy,
    createdAt: new Date().toISOString(),
    status: 'active', // active, ended, cancelled
    winner: null,
    participants: [], // Array of {address, tickets, entries}
  };
  
  raffles.push(newRaffle);
  saveRaffles(raffles);
  return newRaffle;
}

/**
 * Enter a raffle with calculated tickets
 */
export async function enterRaffle(raffleId, userAddress) {
  const raffles = getRaffles();
  const raffle = raffles.find(r => r.id === raffleId);
  
  if (!raffle) {
    throw new Error('Raffle not found');
  }
  
  if (raffle.status !== 'active') {
    throw new Error('Raffle is not active');
  }
  
  if (new Date(raffle.endDate) < new Date()) {
    throw new Error('Raffle has ended');
  }

  // Check if already entered
  const existingEntry = raffle.participants.find(p => p.address.toLowerCase() === userAddress.toLowerCase());
  
  if (existingEntry) {
    throw new Error('Already entered this raffle');
  }

  // Calculate tickets
  const { totalTickets, delistedNFTs, listedNFTs } = await calculateUserTickets(userAddress);
  
  if (totalTickets === 0) {
    throw new Error('No delisted NFTs found. You need at least 1 delisted Kandyland NFT to enter.');
  }

  // Add participant
  raffle.participants.push({
    address: userAddress,
    tickets: totalTickets,
    delistedNFTs,
    listedNFTs,
    enteredAt: new Date().toISOString(),
  });

  saveRaffles(raffles);
  return { tickets: totalTickets, delistedNFTs, listedNFTs };
}

/**
 * Draw a winner for a raffle
 */
export function drawWinner(raffleId) {
  const raffles = getRaffles();
  const raffle = raffles.find(r => r.id === raffleId);
  
  if (!raffle) {
    throw new Error('Raffle not found');
  }
  
  if (raffle.participants.length === 0) {
    throw new Error('No participants in this raffle');
  }

  // Create weighted array based on tickets
  const entries = [];
  raffle.participants.forEach(participant => {
    for (let i = 0; i < participant.tickets; i++) {
      entries.push(participant.address);
    }
  });

  // Random selection
  const winnerAddress = entries[Math.floor(Math.random() * entries.length)];
  const winner = raffle.participants.find(p => p.address === winnerAddress);

  raffle.winner = {
    address: winnerAddress,
    tickets: winner.tickets,
    drawnAt: new Date().toISOString(),
  };
  raffle.status = 'ended';

  saveRaffles(raffles);
  return raffle.winner;
}

/**
 * Get user's raffle entries
 */
export function getUserRaffleEntries(userAddress) {
  const raffles = getRaffles();
  return raffles
    .filter(r => r.participants.some(p => p.address.toLowerCase() === userAddress.toLowerCase()))
    .map(raffle => {
      const entry = raffle.participants.find(p => p.address.toLowerCase() === userAddress.toLowerCase());
      return {
        ...raffle,
        userEntry: entry,
      };
    });
}

/**
 * Get raffle statistics
 */
export function getRaffleStats(raffleId) {
  const raffles = getRaffles();
  const raffle = raffles.find(r => r.id === raffleId);
  
  if (!raffle) {
    return null;
  }

  const totalTickets = raffle.participants.reduce((sum, p) => sum + p.tickets, 0);
  const totalParticipants = raffle.participants.length;

  return {
    ...raffle,
    totalTickets,
    totalParticipants,
  };
}
