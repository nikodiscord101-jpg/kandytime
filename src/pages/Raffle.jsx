import { useState, useEffect } from 'react';
import { useAccount } from 'wagmi';
import { useWeb3Modal } from '@web3modal/wagmi/react';
import { 
  getRaffles, 
  enterRaffle, 
  calculateUserTickets,
  getRaffleStats,
  getUserRaffleEntries 
} from '../utils/raffleSystem';

function Raffle() {
  const { address, isConnected } = useAccount();
  const { open } = useWeb3Modal();
  const [raffles, setRaffles] = useState([]);
  const [userTickets, setUserTickets] = useState(null);
  const [loading, setLoading] = useState(false);
  const [entering, setEntering] = useState(null);
  const [message, setMessage] = useState(null);
  const [selectedRaffle, setSelectedRaffle] = useState(null);
  const [userEntries, setUserEntries] = useState([]);

  useEffect(() => {
    loadRaffles();
  }, []);

  useEffect(() => {
    if (address) {
      loadUserTickets();
      loadUserEntries();
    } else {
      setUserTickets(null);
      setUserEntries([]);
    }
  }, [address]);

  const loadRaffles = () => {
    const allRaffles = getRaffles();
    const activeRaffles = allRaffles.filter(r => r.status === 'active');
    setRaffles(activeRaffles);
  };

  const loadUserTickets = async () => {
    if (!address) return;
    
    setLoading(true);
    try {
      const tickets = await calculateUserTickets(address);
      setUserTickets(tickets);
    } catch (error) {
      console.error('Error loading tickets:', error);
    }
    setLoading(false);
  };

  const loadUserEntries = () => {
    if (!address) return;
    const entries = getUserRaffleEntries(address);
    setUserEntries(entries);
  };

  const handleEnterRaffle = async (raffleId) => {
    if (!isConnected) {
      open();
      return;
    }

    setEntering(raffleId);
    setMessage(null);

    try {
      const result = await enterRaffle(raffleId, address);
      setMessage({
        type: 'success',
        text: `Successfully entered! You have ${result.tickets} ticket(s) from ${result.delistedNFTs.length} delisted NFT(s).`
      });
      loadRaffles();
      loadUserEntries();
      setUserTickets(result);
    } catch (error) {
      setMessage({
        type: 'error',
        text: error.message
      });
    }

    setEntering(null);
  };

  const viewRaffleDetails = (raffleId) => {
    const stats = getRaffleStats(raffleId);
    setSelectedRaffle(stats);
  };

  const hasEntered = (raffleId) => {
    return userEntries.some(entry => entry.id === raffleId);
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getDaysRemaining = (endDate) => {
    const days = Math.ceil((new Date(endDate) - new Date()) / (1000 * 60 * 60 * 24));
    return days > 0 ? days : 0;
  };

  return (
    <div className="raffle-page">
      <div className="raffle-header">
        <h1>Kandyland Raffles</h1>
        <p className="raffle-subtitle">
          Keep your Kandyland NFTs delisted to earn tickets and win prizes!
        </p>
      </div>

      {isConnected && userTickets !== null && (
        <div className="tickets-display">
          <div className="tickets-card">
            <h3>Your Tickets</h3>
            <div className="tickets-number">{userTickets.totalTickets}</div>
            <div className="tickets-breakdown">
              <p>Delisted NFTs: {userTickets.delistedNFTs.length}</p>
              {userTickets.listedNFTs.length > 0 && (
                <p>Listed NFTs: {userTickets.listedNFTs.length} (not earning tickets)</p>
              )}
            </div>
            {userTickets.totalTickets === 0 && (
              <p className="tickets-hint">
                Delist your Kandyland NFTs to start earning tickets!
              </p>
            )}
            <button onClick={loadUserTickets} disabled={loading} className="refresh-btn">
              {loading ? 'Refreshing...' : 'Refresh Tickets'}
            </button>
          </div>
        </div>
      )}

      {message && (
        <div className={`message ${message.type}`}>
          {message.text}
          <button onClick={() => setMessage(null)}>×</button>
        </div>
      )}

      <div className="raffles-section">
        <h2>Active Raffles</h2>
        {raffles.length === 0 ? (
          <div className="no-raffles">
            <p>No active raffles at the moment. Check back soon!</p>
          </div>
        ) : (
          <div className="raffles-grid">
            {raffles.map(raffle => {
              const stats = getRaffleStats(raffle.id);
              const entered = hasEntered(raffle.id);
              const daysLeft = getDaysRemaining(raffle.endDate);
              
              return (
                <div key={raffle.id} className="raffle-card">
                  <div className="raffle-prize">{raffle.prize}</div>
                  <h3>{raffle.name}</h3>
                  <p className="raffle-description">{raffle.description}</p>
                  
                  <div className="raffle-stats">
                    <div className="stat">
                      <span className="stat-label">Participants</span>
                      <span className="stat-value">{stats.totalParticipants}</span>
                    </div>
                    <div className="stat">
                      <span className="stat-label">Total Tickets</span>
                      <span className="stat-value">{stats.totalTickets}</span>
                    </div>
                    <div className="stat">
                      <span className="stat-label">Ends In</span>
                      <span className="stat-value">{daysLeft} days</span>
                    </div>
                  </div>

                  <div className="raffle-end-date">
                    Ends: {formatDate(raffle.endDate)}
                  </div>

                  <div className="raffle-actions">
                    {entered ? (
                      <button className="entered-btn" disabled>
                        Entered
                      </button>
                    ) : (
                      <button
                        onClick={() => handleEnterRaffle(raffle.id)}
                        disabled={entering === raffle.id || !isConnected}
                        className="enter-btn"
                      >
                        {entering === raffle.id ? 'Entering...' : isConnected ? 'Enter Raffle' : 'Connect Wallet'}
                      </button>
                    )}
                    <button 
                      onClick={() => viewRaffleDetails(raffle.id)}
                      className="details-btn"
                    >
                      View Details
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {userEntries.length > 0 && (
        <div className="user-entries-section">
          <h2>Your Entries</h2>
          <div className="entries-list">
            {userEntries.map(entry => (
              <div key={entry.id} className="entry-card">
                <div className="entry-info">
                  <h4>{entry.name}</h4>
                  <p>Prize: {entry.prize}</p>
                  <p>Your Tickets: {entry.userEntry.tickets}</p>
                  <p className="entry-date">Entered: {formatDate(entry.userEntry.enteredAt)}</p>
                </div>
                {entry.winner && (
                  <div className={`winner-badge ${entry.winner.address.toLowerCase() === address.toLowerCase() ? 'won' : 'lost'}`}>
                    {entry.winner.address.toLowerCase() === address.toLowerCase() ? 'You Won!' : 'Ended'}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {selectedRaffle && (
        <div className="modal-overlay" onClick={() => setSelectedRaffle(null)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <button className="modal-close" onClick={() => setSelectedRaffle(null)}>×</button>
            <h2>{selectedRaffle.name}</h2>
            <div className="modal-prize">{selectedRaffle.prize}</div>
            <p className="modal-description">{selectedRaffle.description}</p>
            
            <div className="modal-stats">
              <div className="modal-stat">
                <span>Total Participants:</span>
                <strong>{selectedRaffle.totalParticipants}</strong>
              </div>
              <div className="modal-stat">
                <span>Total Tickets:</span>
                <strong>{selectedRaffle.totalTickets}</strong>
              </div>
              <div className="modal-stat">
                <span>Ends:</span>
                <strong>{formatDate(selectedRaffle.endDate)}</strong>
              </div>
            </div>

            <div className="participants-list">
              <h3>Participants ({selectedRaffle.totalParticipants})</h3>
              <div className="participants-scroll">
                {selectedRaffle.participants.map((participant, index) => (
                  <div key={index} className="participant-item">
                    <span className="participant-address">
                      {participant.address.slice(0, 6)}...{participant.address.slice(-4)}
                    </span>
                    <span className="participant-tickets">{participant.tickets} tickets</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default Raffle;
