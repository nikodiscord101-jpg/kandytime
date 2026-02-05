import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAccount } from 'wagmi';
import { useWeb3Modal } from '@web3modal/wagmi/react';
import { useAuth } from '../AuthContext';
import { getNFTBalance, getOwnedNFTs } from '../utils/nftReader';
import { getNFTMetadata } from '../utils/nftMetadata';
import { getUserTotalTickets, calculateAndUpdateWeb3Tickets } from '../utils/raffleApi';

function Profile() {
  const { username: paramUsername } = useParams();
  const { address: connectedAddress } = useAccount();
  const { user, updateProfile, uploadProfilePicture, linkWallet, linkEmail, refreshUser, deleteAccount } = useAuth();
  const { open } = useWeb3Modal();
  const navigate = useNavigate();
  
  // Determine if viewing own profile or someone else's
  const isOwnProfile = !paramUsername || (user && user.username === paramUsername);
  
  const [nftBalance, setNftBalance] = useState(0);
  const [nfts, setNfts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [profilePicture, setProfilePicture] = useState(null);
  const [isUploadingPFP, setIsUploadingPFP] = useState(false);
  const [web2Tickets, setWeb2Tickets] = useState(0);
  const [web3Tickets, setWeb3Tickets] = useState(0);
  const [selectedFile, setSelectedFile] = useState(null);
  const [showNftPicker, setShowNftPicker] = useState(false);
  const [uploadMethod, setUploadMethod] = useState(null); // 'file' or 'nft'
  const [showEmailLink, setShowEmailLink] = useState(false);
  const [emailLinkData, setEmailLinkData] = useState({ email: '', password: '', confirmPassword: '' });

  // Load user profile data
  useEffect(() => {
    if (!user && !connectedAddress) {
      setLoading(false);
      return;
    }

    loadProfileData();
  }, [user, connectedAddress]);

  // Load tickets separately whenever user changes
  useEffect(() => {
    if (user) {
      loadUserTicketsFromDB();
    }
  }, [user?.id]); // Reload when user changes

  // Auto-link wallet if user is logged in and wallet connects
  useEffect(() => {
    const autoLinkWallet = async () => {
      if (user && connectedAddress && !user.wallet_address) {
        const result = await linkWallet(connectedAddress);
        if (result.success) {
          alert('Wallet linked successfully!');
          // Refresh user data from database
          await refreshUser();
          // Reload profile data to show new wallet
          await loadProfileData();
          // Reload tickets
          await loadUserTicketsFromDB();
        } else {
          console.error('Failed to link wallet:', result.error);
        }
      }
    };

    autoLinkWallet();
  }, [connectedAddress, user?.id]); // Only depend on address and user id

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

  const loadProfileData = async () => {
    setLoading(true);
    try {
      // Set profile picture from user data
      if (user?.profile_picture) {
        setProfilePicture(user.profile_picture);
      }

      // Load NFT data if wallet is connected
      const walletAddress = user?.wallet_address || connectedAddress;
      if (walletAddress) {
        const balance = await getNFTBalance(walletAddress);
        setNftBalance(balance);

        // Calculate and update web3 tickets based on delisted NFTs with tier system
        if (user?.id) {
          const result = await calculateAndUpdateWeb3Tickets(user.id, walletAddress);
          if (result.success) {
            console.log(`Updated web3 tickets: ${result.tickets} tickets from ${result.ticketData?.delistedNFTs?.length || 0} delisted NFTs`);
            // Reload tickets to show updated count
            await loadUserTicketsFromDB();
          } else {
            console.error('Failed to calculate web3 tickets:', result.error);
          }
        }

        if (balance > 0) {
          const ownedNFTs = await getOwnedNFTs(walletAddress);
          
          // Fetch metadata for each NFT
          const nftData = await Promise.all(
            ownedNFTs.map(async (index) => {
              const metadata = await getNFTMetadata(index, walletAddress);
              return {
                index,
                ...metadata
              };
            })
          );
          
          setNfts(nftData);
        }
      }
    } catch (error) {
      console.error('Error loading profile data:', error);
    } finally {
      setLoading(false);
    }
  };

  const formatAddress = (addr) => {
    if (!addr) return '';
    return `${addr.substring(0, 6)}...${addr.substring(addr.length - 4)}`;
  };

  const copyAddress = () => {
    const walletAddress = user?.wallet_address || connectedAddress;
    if (walletAddress) {
      navigator.clipboard.writeText(walletAddress);
      alert('Address copied to clipboard!');
    }
  };

  const openNFT = (nft) => {
    if (!nft.image) {
      alert('No image available for this NFT');
      return;
    }
    window.open(nft.image, '_blank');
  };

  const handleFileSelect = (e) => {
    const file = e.target.files[0];
    if (file) {
      // Check file size (5MB max)
      if (file.size > 5 * 1024 * 1024) {
        alert('File size must be less than 5MB');
        return;
      }

      // Check file type
      const validTypes = ['image/jpeg', 'image/png', 'image/gif', 'image/webp'];
      if (!validTypes.includes(file.type)) {
        alert('Please upload a valid image file (JPEG, PNG, GIF, or WebP)');
        return;
      }

      setSelectedFile(file);
      setUploadMethod('file');
      // Preview the image
      const reader = new FileReader();
      reader.onloadend = () => {
        setProfilePicture(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleNftSelect = async (nft) => {
    if (!nft.image) {
      alert('This NFT has no image available');
      return;
    }

    // Use the NFT image URL directly (no CORS issues)
    setSelectedFile(nft.image); // Store the URL
    setUploadMethod('nft');
    setProfilePicture(nft.image);
    setShowNftPicker(false);
  };

  const saveProfilePicture = async () => {
    if (!selectedFile) return;

    setIsUploadingPFP(true);
    try {
      const result = await uploadProfilePicture(selectedFile);
      if (result.success) {
        setSelectedFile(null);
        setUploadMethod(null);
        alert('Profile picture updated!');
        // Refresh user data from database
        await refreshUser();
        // Reload profile data to refresh everything
        await loadProfileData();
        // Reload tickets
        await loadUserTicketsFromDB();
      } else {
        console.error('Upload failed:', result.error);
        alert('Failed to upload profile picture: ' + result.error);
      }
    } catch (error) {
      console.error('Upload error:', error);
      alert('Failed to upload profile picture: ' + error.message);
    } finally {
      setIsUploadingPFP(false);
    }
  };

  const handleLinkEmail = async (e) => {
    e.preventDefault();
    
    if (emailLinkData.password !== emailLinkData.confirmPassword) {
      alert('Passwords do not match');
      return;
    }

    if (emailLinkData.password.length < 6) {
      alert('Password must be at least 6 characters');
      return;
    }

    const result = await linkEmail(emailLinkData.email, emailLinkData.password);
    if (result.success) {
      alert('Email linked successfully!');
      setShowEmailLink(false);
      setEmailLinkData({ email: '', password: '', confirmPassword: '' });
      // Refresh user data from database
      await refreshUser();
      await loadProfileData();
      // Reload tickets
      await loadUserTicketsFromDB();
    } else {
      alert('Failed to link email: ' + result.error);
    }
  };

  const cancelProfilePicture = () => {
    setSelectedFile(null);
    setUploadMethod(null);
    setProfilePicture(user?.profile_picture || null);
  };

  const handleDeleteAccount = async () => {
    if (!confirm('Are you sure you want to delete your account? This action cannot be undone and will delete all your data including tickets, raffle entries, and profile information.')) {
      return;
    }

    if (!confirm('Final confirmation: Delete your account permanently?')) {
      return;
    }

    const result = await deleteAccount();
    if (result.success) {
      alert('Account deleted successfully. You will be redirected to the home page.');
      navigate('/');
    } else {
      alert('Failed to delete account: ' + result.error);
    }
  };

  if (!user && !connectedAddress) {
    return (
      <div className="profile-page">
        <div className="profile-container">
          <div className="no-profile">
            <h2>No Profile to Display</h2>
            <p>Please sign in to view your profile.</p>
            <button onClick={() => navigate('/')} className="btn btn-primary">
              Go Home
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="profile-page">
      <div className="profile-container">
        {/* Profile Header */}
        <div className="profile-header">
          <div className="profile-avatar">
            {profilePicture ? (
              <img src={profilePicture} alt="Profile" className="avatar-image" />
            ) : (
              <div className="avatar-placeholder">
                {user?.username ? user.username[0].toUpperCase() : '?'}
              </div>
            )}
            {isOwnProfile && (
              <div className="avatar-edit-overlay">
                <label htmlFor="pfp-upload" style={{ cursor: 'pointer', margin: 0 }} title="Upload Image">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="20" height="20">
                    <path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z" />
                    <circle cx="12" cy="13" r="4" />
                  </svg>
                </label>
                <input
                  id="pfp-upload"
                  type="file"
                  accept="image/*"
                  onChange={handleFileSelect}
                  style={{ display: 'none' }}
                />
                {nfts.length > 0 && (
                  <button 
                    onClick={() => setShowNftPicker(true)} 
                    style={{ 
                      background: 'none', 
                      border: 'none', 
                      cursor: 'pointer', 
                      padding: '5px',
                      display: 'flex',
                      alignItems: 'center',
                      color: 'white'
                    }}
                    title="Choose NFT"
                  >
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="20" height="20">
                      <rect x="3" y="3" width="18" height="18" rx="2" ry="2" />
                      <circle cx="8.5" cy="8.5" r="1.5" />
                      <polyline points="21 15 16 10 5 21" />
                    </svg>
                  </button>
                )}
              </div>
            )}
          </div>

          <div className="profile-info">
            <div className="profile-name">
              <h1>@{user?.username || 'Anonymous'}</h1>
              {user?.wallet_address && (
                <div className="profile-address" onClick={copyAddress} style={{ cursor: 'pointer' }}>
                  <span>{formatAddress(user.wallet_address)}</span>
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="16" height="16" style={{ marginLeft: '8px' }}>
                    <rect x="9" y="9" width="13" height="13" rx="2" ry="2" />
                    <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
                  </svg>
                </div>
              )}
              {user?.email && (
                <div className="profile-email">
                  <span>{user.email}</span>
                </div>
              )}
            </div>

            {/* Connect Wallet Button for Web2 users */}
            {user && !user.wallet_address && isOwnProfile && (
              <div className="connect-wallet-section">
                <button onClick={() => open()} className="btn btn-primary">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="16" height="16" style={{ marginRight: '8px' }}>
                    <rect x="3" y="8" width="18" height="12" rx="2" />
                    <path d="M7 8V6a2 2 0 0 1 2-2h6a2 2 0 0 1 2 2v2" />
                    <circle cx="12" cy="14" r="2" />
                  </svg>
                  Connect Wallet for Web3 Access
                </button>
                <small style={{ color: 'var(--text-secondary)', marginTop: '5px', display: 'block' }}>
                  Link a wallet to earn Web3 tickets from your NFTs
                </small>
              </div>
            )}

            {/* Link Email Button for Web3 users */}
            {user && !user.email && user.wallet_address && isOwnProfile && (
              <div className="connect-wallet-section">
                <button onClick={() => setShowEmailLink(true)} className="btn btn-primary">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="16" height="16" style={{ marginRight: '8px' }}>
                    <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z" />
                    <polyline points="22,6 12,13 2,6" />
                  </svg>
                  Link Email for Web2 Access
                </button>
                <small style={{ color: 'var(--text-secondary)', marginTop: '5px', display: 'block' }}>
                  Link an email to participate in Web2 raffles
                </small>
              </div>
            )}

            {/* Ticket Stats */}
            {user && (
              <div className="ticket-stats">
                <div className="ticket-stat">
                  <span className="ticket-label">Web2 Tickets</span>
                  <span className="ticket-value">{web2Tickets}</span>
                </div>
                <div className="ticket-stat">
                  <span className="ticket-label">Web3 Tickets</span>
                  <span className="ticket-value">{web3Tickets}</span>
                </div>
                <div className="ticket-stat total">
                  <span className="ticket-label">Total Tickets</span>
                  <span className="ticket-value">{web2Tickets + web3Tickets}</span>
                </div>
              </div>
            )}

            <div className="profile-stats">
              <div className="stat-item">
                <span className="stat-value">{nftBalance}</span>
                <span className="stat-label">Kandyland NFT{nftBalance !== 1 ? 's' : ''}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Profile Picture Upload Confirmation */}
        {selectedFile && (
          <div className="pfp-upload-confirm">
            <p>Save new profile picture?</p>
            <div className="pfp-upload-actions">
              <button 
                onClick={saveProfilePicture} 
                className="btn btn-primary"
                disabled={isUploadingPFP}
              >
                {isUploadingPFP ? 'Uploading...' : 'Save'}
              </button>
              <button 
                onClick={cancelProfilePicture} 
                className="btn btn-secondary"
                disabled={isUploadingPFP}
              >
                Cancel
              </button>
            </div>
          </div>
        )}

        {/* NFT Picker Modal */}
        {showNftPicker && (
          <div className="nft-picker-modal" onClick={() => setShowNftPicker(false)}>
            <div className="nft-picker-content" onClick={(e) => e.stopPropagation()}>
              <div className="nft-picker-header">
                <h2>Choose NFT as Profile Picture</h2>
                <button onClick={() => setShowNftPicker(false)} className="close-btn">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="24" height="24">
                    <line x1="18" y1="6" x2="6" y2="18" />
                    <line x1="6" y1="6" x2="18" y2="18" />
                  </svg>
                </button>
              </div>
              <div className="nft-picker-grid">
                {nfts.map((nft) => (
                  <div 
                    key={nft.index} 
                    className="nft-picker-item"
                    onClick={() => handleNftSelect(nft)}
                    title={nft.name || `NFT #${nft.index}`}
                  >
                    <div className="nft-picker-image">
                      {nft.image ? (
                        <img src={nft.image} alt={nft.name || `NFT #${nft.index}`} />
                      ) : (
                        <div className="nft-placeholder">
                          <span>Kandyland</span>
                        </div>
                      )}
                    </div>
                    <div className="nft-picker-name">
                      {nft.name || `#${nft.index + 1}`}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Email Link Modal */}
        {showEmailLink && (
          <div className="nft-picker-modal" onClick={() => setShowEmailLink(false)}>
            <div className="nft-picker-content" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '500px' }}>
              <div className="nft-picker-header">
                <h2>Link Email Account</h2>
                <button onClick={() => setShowEmailLink(false)} className="close-btn">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="24" height="24">
                    <line x1="18" y1="6" x2="6" y2="18" />
                    <line x1="6" y1="6" x2="18" y2="18" />
                  </svg>
                </button>
              </div>
              <form onSubmit={handleLinkEmail} style={{ padding: '1.5rem' }}>
                <div className="form-field" style={{ marginBottom: '1rem' }}>
                  <label>Email</label>
                  <input
                    type="email"
                    value={emailLinkData.email}
                    onChange={(e) => setEmailLinkData(prev => ({ ...prev, email: e.target.value }))}
                    required
                    placeholder="your@email.com"
                  />
                </div>
                <div className="form-field" style={{ marginBottom: '1rem' }}>
                  <label>Password</label>
                  <input
                    type="password"
                    value={emailLinkData.password}
                    onChange={(e) => setEmailLinkData(prev => ({ ...prev, password: e.target.value }))}
                    required
                    placeholder="Minimum 6 characters"
                    minLength="6"
                  />
                </div>
                <div className="form-field" style={{ marginBottom: '1.5rem' }}>
                  <label>Confirm Password</label>
                  <input
                    type="password"
                    value={emailLinkData.confirmPassword}
                    onChange={(e) => setEmailLinkData(prev => ({ ...prev, confirmPassword: e.target.value }))}
                    required
                    placeholder="Re-enter password"
                    minLength="6"
                  />
                </div>
                <div style={{ display: 'flex', gap: '1rem' }}>
                  <button type="submit" className="btn btn-primary" style={{ flex: 1 }}>
                    Link Email
                  </button>
                  <button 
                    type="button" 
                    className="btn btn-secondary" 
                    onClick={() => setShowEmailLink(false)}
                    style={{ flex: 1 }}
                  >
                    Cancel
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* NFT Collection */}
        <div className="profile-collection">
          <h2>NFT Collection</h2>
          
          {loading ? (
            <div className="loading-state">
              <p>Loading NFTs...</p>
            </div>
          ) : nfts.length > 0 ? (
            <div className="nft-gallery">
              {nfts.map((nft) => (
                <div 
                  key={nft.index} 
                  className="nft-item"
                  onClick={() => openNFT(nft)}
                  title="Click to open in new tab"
                >
                  <div className="nft-image">
                    {nft.image ? (
                      <img src={nft.image} alt={nft.name || `NFT #${nft.index}`} />
                    ) : (
                      <div className="nft-placeholder">
                        <span>Kandyland</span>
                      </div>
                    )}
                  </div>
                  <div className="nft-details">
                    <h3>{nft.name || `Kandyland #${nft.index + 1}`}</h3>
                    {nft.attributes && nft.attributes.length > 0 && (
                      <div className="trait-tags">
                        {nft.attributes.slice(0, 3).map((attr, idx) => (
                          <span key={idx} className="trait-tag">
                            {attr.value}
                          </span>
                        ))}
                        {nft.attributes.length > 3 && (
                          <span className="trait-tag more">+{nft.attributes.length - 3}</span>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="no-nfts">
              <p>{user?.wallet_address ? 'No Kandyland NFTs found in this wallet.' : 'Connect a wallet to view NFTs.'}</p>
            </div>
          )}
        </div>

        {/* Account Settings - Delete Account */}
        {isOwnProfile && user && (
          <div className="profile-collection" style={{ marginTop: '2rem' }}>
            <h2>Account Settings</h2>
            <div style={{ 
              background: 'rgba(255, 50, 50, 0.05)', 
              border: '1px solid rgba(255, 50, 50, 0.2)', 
              borderRadius: '8px', 
              padding: '1.5rem',
              marginTop: '1rem'
            }}>
              <h3 style={{ color: '#ff6b6b', marginBottom: '0.5rem', fontSize: '1.1rem' }}>Danger Zone</h3>
              <p style={{ color: 'var(--text-secondary)', marginBottom: '1rem', fontSize: '0.9rem' }}>
                Deleting your account will permanently remove all your data including tickets, raffle entries, and profile information. This action cannot be undone.
              </p>
              <button 
                onClick={handleDeleteAccount}
                className="btn"
                style={{ 
                  background: 'rgba(255, 50, 50, 0.1)', 
                  color: '#ff6b6b',
                  border: '1px solid rgba(255, 50, 50, 0.3)',
                  padding: '0.75rem 1.5rem'
                }}
              >
                Delete Account
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default Profile;
