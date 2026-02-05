import { supabase } from '../supabaseClient';

/**
 * Get all active raffles
 * @param {string} category - 'web2', 'web3', or 'all'
 */
export const getActiveRaffles = async (category = 'all') => {
  try {
    let query = supabase
      .from('raffles')
      .select('*')
      .eq('is_active', true)
      .gt('end_date', new Date().toISOString())
      .order('end_date', { ascending: true });

    if (category !== 'all') {
      query = query.eq('category', category);
    }

    const { data, error } = await query;
    if (error) throw error;
    return data || [];
  } catch (error) {
    console.error('Error fetching raffles:', error);
    return [];
  }
};

/**
 * Get user's tickets for a specific raffle
 * @param {string} userId - User ID
 * @param {string} raffleId - Raffle ID
 * @param {string} source - 'web2' or 'web3'
 */
export const getUserTickets = async (userId, raffleId, source) => {
  try {
    const { data, error } = await supabase
      .from('tickets')
      .select('amount')
      .eq('user_id', userId)
      .eq('raffle_id', raffleId)
      .eq('source', source)
      .single();

    if (error && error.code !== 'PGRST116') throw error; // Ignore "not found" error
    return data?.amount || 0;
  } catch (error) {
    console.error('Error fetching user tickets:', error);
    return 0;
  }
};

/**
 * Get user's total available tickets
 * @param {string} userId - User ID
 * @param {string} source - 'web2', 'web3', or 'all'
 */
export const getUserTotalTickets = async (userId, source = 'all') => {
  try {
    let query = supabase
      .from('tickets')
      .select('amount')
      .eq('user_id', userId);

    if (source !== 'all') {
      query = query.eq('source', source);
    }

    const { data, error } = await query;
    if (error) throw error;
    
    const total = data?.reduce((sum, ticket) => sum + ticket.amount, 0) || 0;
    return total;
  } catch (error) {
    console.error('Error fetching total tickets:', error);
    return 0;
  }
};

/**
 * Add or update user tickets
 * @param {string} userId - User ID
 * @param {string} raffleId - Raffle ID (optional, use 'general' for non-raffle-specific)
 * @param {number} amount - Ticket amount
 * @param {string} source - 'web2' or 'web3'
 * @param {string} notes - Optional notes
 */
export const updateUserTickets = async (userId, raffleId, amount, source, notes = '') => {
  try {
    const { data, error } = await supabase
      .from('tickets')
      .upsert({
        user_id: userId,
        raffle_id: raffleId,
        amount,
        source,
        notes
      }, {
        onConflict: 'user_id,raffle_id,source'
      })
      .select()
      .single();

    if (error) throw error;
    return { success: true, data };
  } catch (error) {
    console.error('Error updating tickets:', error);
    return { success: false, error: error.message };
  }
};

/**
 * Enter a raffle
 * @param {string} userId - User ID
 * @param {string} raffleId - Raffle ID
 * @param {number} ticketsToUse - Number of tickets to use
 */
export const enterRaffle = async (userId, raffleId, ticketsToUse) => {
  try {
    // Check if user already entered
    const { data: existingEntry } = await supabase
      .from('raffle_entries')
      .select('*')
      .eq('raffle_id', raffleId)
      .eq('user_id', userId)
      .single();

    if (existingEntry) {
      return { success: false, error: 'Already entered this raffle' };
    }

    // Create entry
    const { data, error } = await supabase
      .from('raffle_entries')
      .insert({
        raffle_id: raffleId,
        user_id: userId,
        tickets_used: ticketsToUse
      })
      .select()
      .single();

    if (error) throw error;
    return { success: true, data };
  } catch (error) {
    console.error('Error entering raffle:', error);
    return { success: false, error: error.message };
  }
};

/**
 * Get raffle entries
 * @param {string} raffleId - Raffle ID
 */
export const getRaffleEntries = async (raffleId) => {
  try {
    const { data, error } = await supabase
      .from('raffle_entries')
      .select(`
        *,
        users (
          id,
          username,
          profile_picture
        )
      `)
      .eq('raffle_id', raffleId);

    if (error) throw error;
    return data || [];
  } catch (error) {
    console.error('Error fetching raffle entries:', error);
    return [];
  }
};

/**
 * Draw raffle winners (weighted random)
 * @param {string} raffleId - Raffle ID
 * @param {number} numberOfWinners - Number of winners to draw
 */
export const drawRaffleWinners = async (raffleId, numberOfWinners = 1) => {
  try {
    const entries = await getRaffleEntries(raffleId);
    
    if (entries.length === 0) {
      return { success: false, error: 'No entries found' };
    }

    // Get raffle details for prizes
    const { data: raffle } = await supabase
      .from('raffles')
      .select('prizes')
      .eq('id', raffleId)
      .single();

    const prizes = raffle?.prizes || [];
    const winners = [];

    // Create weighted array (more tickets = more entries)
    let weightedEntries = entries.flatMap(entry =>
      Array(entry.tickets_used).fill(entry)
    );

    // Draw winners
    for (let i = 0; i < Math.min(numberOfWinners, prizes.length); i++) {
      if (weightedEntries.length === 0) break;

      // Random selection
      const randomIndex = Math.floor(Math.random() * weightedEntries.length);
      const winner = weightedEntries[randomIndex];

      // Save winner
      const { error } = await supabase
        .from('raffle_winners')
        .insert({
          raffle_id: raffleId,
          user_id: winner.user_id,
          prize_index: i,
          prize_details: prizes[i]
        });

      if (!error) {
        winners.push({
          user: winner.users,
          prize: prizes[i]
        });
      }

      // Remove this user from future draws for this raffle
      weightedEntries = weightedEntries.filter(e => e.user_id !== winner.user_id);
    }

    // Mark raffle as inactive
    await supabase
      .from('raffles')
      .update({ is_active: false })
      .eq('id', raffleId);

    return { success: true, winners };
  } catch (error) {
    console.error('Error drawing winners:', error);
    return { success: false, error: error.message };
  }
};

/**
 * Create a new raffle
 * @param {object} raffleData - Raffle details
 */
export const createRaffle = async (raffleData) => {
  try {
    const { data, error } = await supabase
      .from('raffles')
      .insert(raffleData)
      .select()
      .single();

    if (error) throw error;
    return { success: true, data };
  } catch (error) {
    console.error('Error creating raffle:', error);
    return { success: false, error: error.message };
  }
};

/**
 * Update raffle
 * @param {string} raffleId - Raffle ID
 * @param {object} updates - Fields to update
 */
export const updateRaffle = async (raffleId, updates) => {
  try {
    const { data, error } = await supabase
      .from('raffles')
      .update(updates)
      .eq('id', raffleId)
      .select()
      .single();

    if (error) throw error;
    return { success: true, data };
  } catch (error) {
    console.error('Error updating raffle:', error);
    return { success: false, error: error.message };
  }
};

/**
 * Get raffle winners
 * @param {string} raffleId - Raffle ID
 */
export const getRaffleWinners = async (raffleId) => {
  try {
    const { data, error } = await supabase
      .from('raffle_winners')
      .select(`
        *,
        users (
          id,
          username,
          profile_picture
        )
      `)
      .eq('raffle_id', raffleId)
      .order('prize_index');

    if (error) throw error;
    return data || [];
  } catch (error) {
    console.error('Error fetching winners:', error);
    return [];
  }
};

/**
 * Calculate and update web3 tickets based on NFT ownership
 * Uses the tier system from raffleSystem.js
 * @param {string} userId - User ID
 * @param {string} walletAddress - Wallet address to check NFTs
 */
export const calculateAndUpdateWeb3Tickets = async (userId, walletAddress) => {
  try {
    if (!userId || !walletAddress) {
      throw new Error('Invalid user ID or wallet address');
    }

    // Import the calculateUserTickets function
    const { calculateUserTickets } = await import('./raffleSystem');
    
    // Calculate tickets using the tier-based system
    const ticketData = await calculateUserTickets(walletAddress);
    const ticketAmount = ticketData.totalTickets;

    // Try to save to database (requires RLS policies to be set up)
    try {
      const { data, error } = await supabase
        .from('tickets')
        .upsert({
          user_id: userId,
          raffle_id: null,
          amount: ticketAmount,
          source: 'web3',
          notes: `Calculated from ${ticketData.delistedNFTs.length} NFT${ticketData.delistedNFTs.length !== 1 ? 's' : ''} with tier system`
        }, {
          onConflict: 'id'
        })
        .select()
        .maybeSingle();

      if (error) {
        console.warn('Could not save to database:', error.message);
        // Still return success with calculated tickets
        return { 
          success: true, 
          tickets: ticketAmount, 
          ticketData,
          saved: false,
          warning: 'Tickets calculated but not saved. Run the SQL fix in Supabase.'
        };
      }

      return { success: true, tickets: ticketAmount, data, ticketData, saved: true };
    } catch (dbError) {
      console.warn('Database error:', dbError);
      return { 
        success: true, 
        tickets: ticketAmount, 
        ticketData,
        saved: false
      };
    }
  } catch (error) {
    console.error('Error calculating web3 tickets:', error);
    return { success: false, error: error.message };
  }
};
