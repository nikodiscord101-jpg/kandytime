import { useState, useEffect } from 'react';
import { useAccount } from 'wagmi';
import { useWeb3Modal } from '@web3modal/wagmi/react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../AuthContext';
import { 
  getRaffles, 
  enterRaffle, 
  calculateUserTickets,
  getRaffleStats,
  getUserRaffleEntries 
} from '../utils/raffleSystem';
import { getOwnedNFTs, getNFTBalance } from '../utils/nftReader';
import { getNFTMetadata } from '../utils/nftMetadata';
import { getActiveRaffles, getUserTotalTickets } from '../utils/raffleApi';

function Workshop() {
  const { address, isConnected } = useAccount();
  const { open } = useWeb3Modal();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('web3'); // 'web2' or 'web3'
  const [raffles, setRaffles] = useState([]);
  const [dbRaffles, setDbRaffles] = useState([]);
  const [userTickets, setUserTickets] = useState(null);
  const [loading, setLoading] = useState(false);
  const [entering, setEntering] = useState(null);
  const [message, setMessage] = useState(null);
  const [selectedRaffle, setSelectedRaffle] = useState(null);
  const [userEntries, setUserEntries] = useState([]);
  const [ownedNFTs, setOwnedNFTs] = useState([]);
  const [nftBalance, setNftBalance] = useState(0);
  const [loadingNFTs, setLoadingNFTs] = useState(false);
  const [web2Tickets, setWeb2Tickets] = useState(0);
  const [web3Tickets, setWeb3Tickets] = useState(0);

  // Redirect if not logged in at all
  useEffect(() => {
    if (!user && !isConnected) {
      const timer = setTimeout(() => {
        navigate('/');
      }, 2000);
      return () => clearTimeout(timer);
    }
  }, [user, isConnected, navigate]);

  useEffect(() => {
    loadRaffles();
    loadDbRaffles();
  }, []);

  useEffect(() => {
    if (user) {
      loadUserTicketsFromDB();
    }
    if (address) {
      loadUserTickets();
      loadUserEntries();
      loadUserNFTs();
    } else {
      setUserTickets(null);
      setUserEntries([]);
      setOwnedNFTs([]);
      setNftBalance(0);
    }
  }, [address, user]);

  const loadRaffles = () => {
    const allRaffles = getRaffles();
    const activeRaffles = allRaffles.filter(r => r.status === 'active');
    setRaffles(activeRaffles);
  };

  const loadDbRaffles = async () => {
    try {
      const allRaffles = await getActiveRaffles('all');
      setDbRaffles(allRaffles);
    } catch (error) {
      console.error('Error loading DB raffles:', error);
    }
  };

  const loadUserTicketsFromDB = async () => {
    if (!user) return;
    
    try {
      const web2Total = await getUserTotalTickets(user.id, 'web2');
      const web3Total = await getUserTotalTickets(user.id, 'web3');
      setWeb2Tickets(web2Total);
      setWeb3Tickets(web3Total);
    } catch (error) {
      console.error('Error loading tickets from DB:', error);
    }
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

  const loadUserNFTs = async () => {
    if (!address) return;
    
    setLoadingNFTs(true);
    try {
      console.log('Fetching NFTs for:', address);
      const balance = await getNFTBalance(address);
      console.log('NFT Balance:', balance);
      setNftBalance(balance);
      
      if (balance > 0) {
        const nfts = await getOwnedNFTs(address);
        console.log('Owned NFTs:', nfts);
        setOwnedNFTs(nfts);
      } else {
        setOwnedNFTs([]);
      }
    } catch (error) {
      console.error('Error loading NFTs:', error);
      setOwnedNFTs([]);
      setNftBalance(0);
    }
    setLoadingNFTs(false);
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

  // Show login prompt if not logged in at all
  if (!user && !isConnected) {
    return (
      <div className="raffle-page">
        <div className="auth-required">
          <h1>Sign In Required</h1>
          <p>You need to sign in to access the Workshop.</p>
          <p>Redirecting to home...</p>
          <button onClick={() => navigate('/')} className="btn btn-primary">
            Go to Home Now
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="raffle-page">
      <div className="raffle-header">
        <h1>Kandyland Workshop</h1>
        <p className="raffle-subtitle">
          {activeTab === 'web3' 
            ? 'Keep your Kandyland NFTs delisted to earn tickets and win prizes!'
            : 'Use your Web2 tickets to enter raffles and win prizes!'
          }
        </p>
      </div>

      {/* Tab Navigation */}
      <div className="workshop-tabs" style={{ display: 'flex', gap: '1rem', marginBottom: '2rem', justifyContent: 'center' }}>
        <button 
          onClick={() => setActiveTab('web3')}
          className={`tab-btn ${activeTab === 'web3' ? 'active' : ''}`}
          style={{
            padding: '0.75rem 2rem',
            background: activeTab === 'web3' ? 'rgba(255, 255, 255, 0.1)' : 'rgba(255, 255, 255, 0.03)',
            border: `1px solid ${activeTab === 'web3' ? 'rgba(255, 255, 255, 0.3)' : 'rgba(255, 255, 255, 0.1)'}`,
            borderRadius: '8px',
            color: 'var(--text-primary)',
            cursor: 'pointer',
            fontWeight: activeTab === 'web3' ? '600' : '400',
            transition: 'all 0.2s'
          }}
        >
          Web3 Raffles ({raffles.length + dbRaffles.filter(r => r.category === 'web3' || r.category === 'both').length})
        </button>
        <button 
          onClick={() => setActiveTab('web2')}
          className={`tab-btn ${activeTab === 'web2' ? 'active' : ''}`}
          style={{
            padding: '0.75rem 2rem',
            background: activeTab === 'web2' ? 'rgba(255, 255, 255, 0.1)' : 'rgba(255, 255, 255, 0.03)',
            border: `1px solid ${activeTab === 'web2' ? 'rgba(255, 255, 255, 0.3)' : 'rgba(255, 255, 255, 0.1)'}`,
            borderRadius: '8px',
            color: 'var(--text-primary)',
            cursor: 'pointer',
            fontWeight: activeTab === 'web2' ? '600' : '400',
            transition: 'all 0.2s'
          }}
        >
          Web2 Raffles ({dbRaffles.filter(r => r.category === 'web2' || r.category === 'both').length})
        </button>
      </div>

      {/* Database Tickets Display */}
      {user && (
        <div className="tickets-display">
          <div className="tickets-card">
            <h3>Your Total Tickets</h3>
            <div className="tickets-grid" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginTop: '1rem' }}>
              <div className="ticket-type-card" style={{ background: 'rgba(255, 255, 255, 0.05)', padding: '1rem', borderRadius: '8px', border: '1px solid rgba(255, 255, 255, 0.1)' }}>
                <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginBottom: '0.5rem' }}>Web2 Tickets</div>
                <div style={{ fontSize: '2rem', fontWeight: '700', color: 'var(--text-primary)' }}>{web2Tickets}</div>
              </div>
              <div className="ticket-type-card" style={{ background: 'rgba(255, 255, 255, 0.05)', padding: '1rem', borderRadius: '8px', border: '1px solid rgba(255, 255, 255, 0.1)' }}>
                <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginBottom: '0.5rem' }}>Web3 Tickets</div>
                <div style={{ fontSize: '2rem', fontWeight: '700', color: 'var(--text-primary)' }}>{web3Tickets}</div>
              </div>
            </div>
            <div style={{ marginTop: '1rem', padding: '1rem', background: 'rgba(255, 255, 255, 0.03)', borderRadius: '8px' }}>
              <div style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>Total</div>
              <div style={{ fontSize: '1.5rem', fontWeight: '700', color: 'var(--text-primary)' }}>{web2Tickets + web3Tickets}</div>
            </div>
            <button onClick={loadUserTicketsFromDB} className="refresh-btn" style={{ marginTop: '1rem', width: '100%' }}>
              Refresh Tickets
            </button>
          </div>
        </div>
      )}

      {/* Show Web3 NFT Stats only on Web3 tab */}
      {activeTab === 'web3' && isConnected && userTickets !== null && (
        <div className="tickets-display">
          <div className="tickets-card">
            <h3>Web3 NFT Stats</h3>
            <div className="tickets-number">{userTickets.totalTickets}</div>
            <div className="tickets-breakdown">
              <p>Total NFTs Owned: {userTickets.ownedNFTs?.length || 0}</p>
              <p>Delisted NFTs: {userTickets.delistedNFTs.length} (earning tickets)</p>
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
              {loading ? 'Refreshing...' : 'Refresh NFT Stats'}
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

      {/* Web3 Raffles Tab */}
      {activeTab === 'web3' && (
        <div className="raffles-section">
          <h2>Web3 NFT Raffles</h2>
          {(raffles.length === 0 && dbRaffles.filter(r => r.category === 'web3' || r.category === 'both').length === 0) ? (
            <div className="no-raffles">
              <p>No active Web3 raffles at the moment. Check back soon!</p>
            </div>
          ) : (
            <div className="raffles-grid">
              {/* Old system raffles */}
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
              
              {/* New system raffles from database */}
              {dbRaffles.filter(r => r.category === 'web3' || r.category === 'both').map(raffle => {
                const daysLeft = getDaysRemaining(raffle.end_date);
                const prizes = Array.isArray(raffle.prizes) ? raffle.prizes : [];
                
                return (
                  <div key={`db-${raffle.id}`} className="raffle-card">
                    <div className="raffle-prize">{prizes[0]?.name || 'Mystery Prize'}</div>
                    <h3>{raffle.title}</h3>
                    <p className="raffle-description">{raffle.description}</p>
                    
                    <div className="raffle-stats">
                      <div className="stat">
                        <span className="stat-label">Type</span>
                        <span className="stat-value">{raffle.category.toUpperCase()}</span>
                      </div>
                      <div className="stat">
                        <span className="stat-label">Prizes</span>
                        <span className="stat-value">{prizes.length}</span>
                      </div>
                      <div className="stat">
                        <span className="stat-label">Ends In</span>
                        <span className="stat-value">{daysLeft} days</span>
                      </div>
                    </div>

                    <div className="raffle-end-date">
                      Ends: {formatDate(raffle.end_date)}
                    </div>

                    <div className="raffle-actions">
                      <button className="enter-btn" disabled={!isConnected}>
                        {isConnected ? 'View Details' : 'Connect Wallet'}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* Web2 Raffles Tab */}
      {activeTab === 'web2' && (
        <div className="raffles-section">
          <h2>Web2 Email Raffles</h2>
          {dbRaffles.filter(r => r.category === 'web2' || r.category === 'both').length === 0 ? (
            <div className="no-raffles">
              <p>No active Web2 raffles at the moment. Check back soon!</p>
            </div>
          ) : (
            <div className="raffles-grid">
              {dbRaffles.filter(r => r.category === 'web2' || r.category === 'both').map(raffle => {
                const daysLeft = getDaysRemaining(raffle.end_date);
                const prizes = Array.isArray(raffle.prizes) ? raffle.prizes : [];
                
                return (
                  <div key={`db-${raffle.id}`} className="raffle-card">
                    <div className="raffle-prize">{prizes[0]?.name || 'Mystery Prize'}</div>
                    <h3>{raffle.title}</h3>
                    <p className="raffle-description">{raffle.description}</p>
                    
                    <div className="raffle-stats">
                      <div className="stat">
                        <span className="stat-label">Type</span>
                        <span className="stat-value">{raffle.category.toUpperCase()}</span>
                      </div>
                      <div className="stat">
                        <span className="stat-label">Prizes</span>
                        <span className="stat-value">{prizes.length}</span>
                      </div>
                      <div className="stat">
                        <span className="stat-label">Ends In</span>
                        <span className="stat-value">{daysLeft} days</span>
                      </div>
                    </div>

                    <div className="raffle-end-date">
                      Ends: {formatDate(raffle.end_date)}
                    </div>

                    <div className="raffle-actions">
                      <button className="enter-btn" disabled={!user}>
                        {user ? 'View Details' : 'Sign In Required'}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* Owned NFTs Section - only show on Web3 tab */}
      {activeTab === 'web3' && isConnected && userTickets?.ownedNFTs && userTickets.ownedNFTs.length > 0 && (
        <div className="owned-nfts-section">
          <h2>Your Kandyland NFTs</h2>
          <div className="nft-rarity-info">
            <p><strong>Ticket System:</strong></p>
            <div className="rarity-legend">
              <span className="rarity-item"><span className="rarity-badge common">Common</span> 1 ticket/week</span>
              <span className="rarity-item"><span className="rarity-badge rare">Rare</span> 2 tickets/week</span>
              <span className="rarity-item"><span className="rarity-badge epic">Epic</span> 4 tickets/week</span>
              <span className="rarity-item"><span className="rarity-badge legendary">Legendary</span> 5 tickets/week</span>
              <span className="rarity-item"><span className="rarity-badge mythic">Mythic</span> 8 tickets/week</span>
            </div>
            <p className="tier-explanation">
              <strong>Level System:</strong><br />
              Every week your delisted NFTs level up.<br />
              Tickets = NFT Rarity × (Level + 1).<br />
              Listed NFTs reset to Level 0.
            </p>
          </div>
          
          <div className="nft-gallery">
            {userTickets.ownedNFTs.map((nft) => (
              <div 
                key={nft.index} 
                className={`nft-item ${nft.isListed ? 'nft-listed' : 'nft-earning'}`}
                onClick={() => nft.image && window.open(nft.image, '_blank')}
                title="Click to open in new tab"
              >
                <div className="nft-image">
                  {nft.image ? (
                    <img 
                      src={nft.image} 
                      alt={nft.name || `Kandyland #${nft.index + 1}`}
                    />
                  ) : (
                    <div className="nft-placeholder">
                      <span>Kandyland</span>
                    </div>
                  )}
                </div>
                <div className="nft-details">
                  <div className="nft-header-row">
                    <h3>{nft.name || `Kandyland #${nft.index + 1}`}</h3>
                    <span className={`rarity-badge ${nft.rarity}`}>
                      {nft.rarity.charAt(0).toUpperCase() + nft.rarity.slice(1)}
                    </span>
                  </div>
                  <div className="nft-stats-row">
                    <div className="nft-ticket-info">
                      <span className="ticket-count">
                        {nft.tickets} ticket{nft.tickets > 1 ? 's' : ''} 
                        {!nft.isListed && nft.tier > 0 && <span className="tier-multiplier"> (Lv {nft.tier})</span>}
                      </span>
                    </div>
                    {nft.isListed ? (
                      <span className="nft-status-badge listed">
                        Listed
                      </span>
                    ) : (
                      <span className="nft-status-badge upgrade-timer">
                        {nft.daysUntilUpgrade > 0 
                          ? `${nft.daysUntilUpgrade}d to level up`
                          : nft.hoursUntilUpgrade > 0 
                            ? `${nft.hoursUntilUpgrade}h to level up`
                            : 'Leveling up soon'}
                      </span>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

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

export default Workshop;
