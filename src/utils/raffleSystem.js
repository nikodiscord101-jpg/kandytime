import { getOwnedNFTs } from './nftReader';
import { getNFTMetadata, getNFTRarity } from './nftMetadata';
import { supabase } from '../supabaseClient';

// OpenSea API v2 for NFT marketplace listing checks
const OPENSEA_API_KEY = 'ce609465c6a04f7c8053cd69faa49c9f';
const OPENSEA_API_BASE = 'https://api.opensea.io/api/v2';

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
 * Get NFT tier data from tickets table nft_data JSONB column
 * @param {string} userId - User ID from Supabase auth
 * @param {number} tokenId - The NFT token ID
 * @returns {Promise<Object>} Tier data
 */
async function getNFTTierData(userId, tokenId) {
  try {
    // Get the tickets record for this user
    const { data, error } = await supabase
      .from('tickets')
      .select('nft_data')
      .eq('user_id', userId)
      .eq('source', 'web3')
      .is('raffle_id', null)
      .maybeSingle();

    if (error) {
      console.error('Error fetching NFT tier from tickets:', error);
    }

    if (data?.nft_data) {
      // Find the tier data for this specific token_id in the JSONB array
      const nftArray = data.nft_data || [];
      const nftTier = nftArray.find(nft => nft.token_id === tokenId);
      
      if (nftTier) {
        return {
          tier: nftTier.tier || 0,
          startTime: new Date(nftTier.start_time).getTime(),
          lastChecked: new Date(nftTier.last_checked).getTime(),
          isListed: nftTier.is_listed || false
        };
      }
    }

    // Initialize new tier data
    return {
      tier: 0,
      startTime: Date.now(),
      lastChecked: Date.now(),
      isListed: false
    };
  } catch (error) {
    console.error('Error in getNFTTierData:', error);
    return {
      tier: 0,
      startTime: Date.now(),
      lastChecked: Date.now(),
      isListed: false
    };
  }
}

/**
 * Save NFT tier data to tickets table nft_data JSONB column
 * @param {string} userId - User ID from Supabase auth
 * @param {number} tokenId - The NFT token ID
 * @param {Object} tierData - Tier data to save
 */
async function saveNFTTierData(userId, tokenId, tierData) {
  try {
    // Get current nft_data array
    const { data: currentData } = await supabase
      .from('tickets')
      .select('nft_data')
      .eq('user_id', userId)
      .eq('source', 'web3')
      .is('raffle_id', null)
      .maybeSingle();

    let nftArray = currentData?.nft_data || [];
    
    // Remove existing entry for this token_id
    nftArray = nftArray.filter(nft => nft.token_id !== tokenId);
    
    // Add updated tier data
    nftArray.push({
      token_id: tokenId,
      tier: tierData.tier,
      start_time: new Date(tierData.startTime).toISOString(),
      last_checked: new Date(tierData.lastChecked).toISOString(),
      is_listed: tierData.isListed || false
    });

    // Update the tickets record with new nft_data
    const { error } = await supabase
      .from('tickets')
      .update({
        nft_data: nftArray,
        updated_at: new Date().toISOString()
      })
      .eq('user_id', userId)
      .eq('source', 'web3')
      .is('raffle_id', null);

    if (error) {
      console.error('Error saving NFT tier to tickets:', error);
    }
  } catch (error) {
    console.error('Error in saveNFTTierData:', error);
  }
}

/**
 * Calculate current tier and time until next upgrade
 * @param {string} userId - User ID from Supabase auth
 * @param {number} tokenId - The NFT token ID
 * @param {boolean} isListed - Whether the NFT is currently listed
 * @returns {Promise<Object>} Tier info with current tier, next upgrade time
 */
async function calculateTierInfo(userId, tokenId, isListed) {
  const tierData = await getNFTTierData(userId, tokenId);
  const now = Date.now();
  
  // If NFT is listed, reset tier to 0
  if (isListed) {
    if (tierData.tier > 0 || !tierData.isListed) {
      tierData.tier = 0;
      tierData.startTime = now;
      tierData.lastChecked = now;
      tierData.isListed = true;
      await saveNFTTierData(userId, tokenId, tierData);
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
  
  // Update tier if it has increased or if listing status changed
  if (weeksPassed > tierData.tier || tierData.isListed !== isListed) {
    tierData.tier = weeksPassed;
    tierData.lastChecked = now;
    tierData.isListed = isListed;
    await saveNFTTierData(userId, tokenId, tierData);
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
 * Check if an NFT is listed for sale using OpenSea API v2
 * Uses the /orders endpoint to check for active listings
 * @param {string} contractAddress - The NFT contract address
 * @param {number} tokenId - The token ID  
 * @returns {Promise<boolean>} True if listed, false otherwise
 */
async function isListedOnOpenSea(contractAddress, tokenId) {
  try {
    // OpenSea v2 API - list orders by NFT
    const url = `${OPENSEA_API_BASE}/orders/ethereum/seaport/listings?asset_contract_address=${contractAddress}&token_ids=${tokenId}&order_by=created_date&order_direction=desc&limit=1`;
    
    const response = await fetch(url, {
      method: 'GET',
      headers: {
        'Accept': 'application/json',
        'x-api-key': OPENSEA_API_KEY
      }
    });

    if (!response.ok) {
      console.warn(`OpenSea API error for token ${tokenId}:`, response.status);
      return false;
    }

    const data = await response.json();
    
    // Check if there are any active orders (listings)
    if (data.orders && data.orders.length > 0) {
      const listing = data.orders[0];
      const priceData = listing.current_price || listing.maker_asset_bundle?.assets?.[0]?.current_price;
      const priceEth = priceData ? (parseFloat(priceData) / 1e18).toFixed(4) : 'N/A';
      console.log(`Token ${tokenId}: ❌ LISTED on OpenSea for ${priceEth} ETH`);
      return true;
    }

    console.log(`Token ${tokenId}: ✅ DELISTED (earning raffle tickets)`);
    return false;
  } catch (error) {
    console.warn(`Listing check failed for token ${tokenId}:`, error.message);
    return false;
  }
}

/**
 * Calculate tickets for a user based on their delisted NFTs with rarity system
 * @param {string} userId - User ID from Supabase auth
 * @param {string} userAddress - The wallet address
 * @param {string} contractAddress - The NFT contract address
 * @returns {Promise<{totalTickets: number, delistedNFTs: Array, listedNFTs: number[], ownedNFTs: Array}>}
 */
export async function calculateUserTickets(userId, userAddress, contractAddress = '0x0bcc509282a5fb44c32c59e2fa1ce613f51c86a2') {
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
      
      // Get tier info from database
      const tierInfo = await calculateTierInfo(userId, tokenId, isListed);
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
