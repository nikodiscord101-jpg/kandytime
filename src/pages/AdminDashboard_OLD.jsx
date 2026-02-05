import { useState, useEffect } from 'react';
import { createRaffle, getRaffles, saveRaffles, drawWinner, getRaffleStats } from '../utils/raffleSystem';

// SVG Icons as components
const PlusIcon = () => (
  <svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M8 3V13M3 8H13" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
  </svg>
);

const EditIcon = () => (
  <svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M11.333 2A1.886 1.886 0 0 1 14 4.667l-9 9-3.667 1 1-3.667 9-9z" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
  </svg>
);

const ListIcon = () => (
  <svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M5 4h8M5 8h8M5 12h8M2 4h.01M2 8h.01M2 12h.01" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
  </svg>
);

const SaveIcon = () => (
  <svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M13 14H3a1 1 0 0 1-1-1V3a1 1 0 0 1 1-1h7l4 4v7a1 1 0 0 1-1 1z" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
    <path d="M5 14v-4h6v4M5 2v4h5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
  </svg>
);

const TrashIcon = () => (
  <svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M2 4h12M5.333 4V2.667a1.333 1.333 0 0 1 1.334-1.334h2.666a1.333 1.333 0 0 1 1.334 1.334V4m2 0v9.333a1.333 1.333 0 0 1-1.334 1.334H4.667a1.333 1.333 0 0 1-1.334-1.334V4h9.334z" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
  </svg>
);

const CloseIcon = () => (
  <svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M12 4L4 12M4 4l8 8" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
  </svg>
);

const PinIcon = () => (
  <svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M9.828 3.172a4 4 0 0 0-5.656 0L3.05 4.293a1 1 0 0 0 0 1.414l1.414 1.414-3.536 3.536a1 1 0 0 0 0 1.414l1.414 1.414a1 1 0 0 0 1.414 0l3.536-3.536 1.414 1.414a1 1 0 0 0 1.414 0l1.122-1.122a4 4 0 0 0 0-5.656l-1.414-1.414z" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
  </svg>
);

const UserIcon = () => (
  <svg width="14" height="14" viewBox="0 0 14 14" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M11.667 12.333v-1.166A2.333 2.333 0 0 0 9.333 8.75H4.667a2.333 2.333 0 0 0-2.334 2.417v1.166M7 6.417A2.333 2.333 0 1 0 7 1.75a2.333 2.333 0 0 0 0 4.667z" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round"/>
  </svg>
);

const CalendarIcon = () => (
  <svg width="14" height="14" viewBox="0 0 14 14" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M11.083 2.333H2.917A1.167 1.167 0 0 0 1.75 3.5v8.167a1.167 1.167 0 0 0 1.167 1.166h8.166a1.167 1.167 0 0 0 1.167-1.166V3.5a1.167 1.167 0 0 0-1.167-1.167zM9.333 1.167v2.333M4.667 1.167v2.333M1.75 5.833h10.5" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round"/>
  </svg>
);

const TrophyIcon = () => (
  <svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M11.333 1.333H4.667L4 4.667a4 4 0 0 0 8 0l-.667-3.334zM5.333 14h5.334M8 11.333V14" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
    <path d="M4.667 4H2a1.333 1.333 0 0 0 0 2.667h.667a2 2 0 0 0 2-2V4zM11.333 4H14a1.333 1.333 0 0 1 0 2.667h-.667a2 2 0 0 1-2-2V4z" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
  </svg>
);

const TicketIcon = () => (
  <svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M13.333 5.333a1.333 1.333 0 0 0 0-2.666h-10.666a1.333 1.333 0 0 0 0 2.666 1.333 1.333 0 0 1 0 2.667 1.333 1.333 0 0 0 0 2.667h10.666a1.333 1.333 0 0 0 0-2.667 1.333 1.333 0 0 1 0-2.667z" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
  </svg>
);

function AdminDashboard({ addPost, posts, deletePost, updatePost }) {
  const [activeTab, setActiveTab] = useState('posts');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [category, setCategory] = useState('announcements');
  const [tags, setTags] = useState('');
  const [author, setAuthor] = useState('Admin');
  const [pinned, setPinned] = useState(false);
  const [editingId, setEditingId] = useState(null);
  
  // Raffle state
  const [raffles, setRaffles] = useState([]);
  const [raffleName, setRaffleName] = useState('');
  const [raffleDescription, setRaffleDescription] = useState('');
  const [rafflePrize, setRafflePrize] = useState('');
  const [raffleEndDate, setRaffleEndDate] = useState('');
  const [raffleMessage, setRaffleMessage] = useState(null);

  useEffect(() => {
    loadRaffles();
  }, []);

  const loadRaffles = () => {
    const allRaffles = getRaffles();
    setRaffles(allRaffles);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const post = {
      id: editingId || Date.now(),
      title,
      description,
      imageUrl: imageUrl || undefined,
      timestamp: editingId ? posts.find(p => p.id === editingId)?.timestamp : new Date().toISOString(),
      author,
      category,
      tags: tags ? tags.split(',').map(t => t.trim()).filter(Boolean) : [],
      pinned
    };

    if (editingId) {
      updatePost(editingId, post);
      setEditingId(null);
    } else {
      addPost(post);
    }

    // Reset form
    setTitle('');
    setDescription('');
    setImageUrl('');
    setCategory('announcements');
    setTags('');
    setAuthor('Admin');
    setPinned(false);
  };

  const handleEdit = (post) => {
    setEditingId(post.id);
    setTitle(post.title);
    setDescription(post.description);
    setImageUrl(post.imageUrl || '');
    setCategory(post.category || 'announcements');
    setTags(post.tags?.join(', ') || '');
    setAuthor(post.author || 'Admin');
    setPinned(post.pinned || false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleCreateRaffle = (e) => {
    e.preventDefault();
    
    if (new Date(raffleEndDate) < new Date()) {
      setRaffleMessage({ type: 'error', text: 'End date must be in the future' });
      return;
    }

    try {
      createRaffle(raffleName, raffleDescription, rafflePrize, raffleEndDate, 'Admin');
      setRaffleMessage({ type: 'success', text: 'Raffle created successfully!' });
      
      // Reset form
      setRaffleName('');
      setRaffleDescription('');
      setRafflePrize('');
      setRaffleEndDate('');
      
      loadRaffles();
      
      setTimeout(() => setRaffleMessage(null), 3000);
    } catch (error) {
      setRaffleMessage({ type: 'error', text: error.message });
    }
  };

  const handleDrawWinner = (raffleId) => {
    if (!window.confirm('Are you sure you want to draw a winner? This action cannot be undone.')) {
      return;
    }

    try {
      const winner = drawWinner(raffleId);
      setRaffleMessage({ 
        type: 'success', 
        text: `Winner drawn! Address: ${winner.address.slice(0, 6)}...${winner.address.slice(-4)}`
      });
      loadRaffles();
      setTimeout(() => setRaffleMessage(null), 5000);
    } catch (error) {
      setRaffleMessage({ type: 'error', text: error.message });
    }
  };

  const handleCancelRaffle = (raffleId) => {
    if (!window.confirm('Are you sure you want to cancel this raffle?')) {
      return;
    }

    const allRaffles = getRaffles();
    const raffle = allRaffles.find(r => r.id === raffleId);
    if (raffle) {
      raffle.status = 'cancelled';
      saveRaffles(allRaffles);
      loadRaffles();
      setRaffleMessage({ type: 'success', text: 'Raffle cancelled' });
      setTimeout(() => setRaffleMessage(null), 3000);
    }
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

  const handleCancel = () => {
    setEditingId(null);
    setTitle('');
    setDescription('');
    setImageUrl('');
    setCategory('announcements');
    setTags('');
    setAuthor('Admin');
    setPinned(false);
  };

  const handleDelete = (id) => {
    if (window.confirm('Are you sure you want to delete this post?')) {
      deletePost(id);
    }
  };

  return (
    <div className="admin-dashboard with-padding">
      <div className="container">
        <div className="admin-header">
          <h1>Admin Dashboard</h1>
          <p className="admin-subtitle">Manage forum posts, raffles, and community content</p>
        </div>

        {/* Tab Navigation */}
        <div className="admin-tabs">
          <button 
            className={`admin-tab ${activeTab === 'posts' ? 'active' : ''}`}
            onClick={() => setActiveTab('posts')}
          >
            <ListIcon /> Posts
          </button>
          <button 
            className={`admin-tab ${activeTab === 'raffles' ? 'active' : ''}`}
            onClick={() => setActiveTab('raffles')}
          >
            <TrophyIcon /> Raffles
          </button>
        </div>

        <div className="admin-content">
          {activeTab === 'posts' && (
            <>
              {/* Create/Edit Post Form */}
              <div className="admin-section">
                <div className="admin-section-header">
                  <h2>{editingId ? <><EditIcon /> Edit Post</> : <><PlusIcon /> Create New Post</>}</h2>
                </div>
                <form onSubmit={handleSubmit} className="admin-form">
                  <div className="form-row">
                    <div className="form-field">
                      <label>Title *</label>
                      <input
                        type="text"
                        value={title}
                        onChange={(e) => setTitle(e.target.value)}
                        placeholder="Enter post title"
                        required
                      />
                    </div>
                    <div className="form-field">
                      <label>Author *</label>
                      <input
                        type="text"
                        value={author}
                        onChange={(e) => setAuthor(e.target.value)}
                        placeholder="Author name"
                        required
                      />
                    </div>
                  </div>

                  <div className="form-field">
                    <label>Description *</label>
                    <textarea
                      value={description}
                      onChange={(e) => setDescription(e.target.value)}
                      placeholder="Enter post description"
                      rows="5"
                      required
                    />
                  </div>

                  <div className="form-row">
                    <div className="form-field">
                      <label>Category *</label>
                      <select
                        value={category}
                        onChange={(e) => setCategory(e.target.value)}
                        required
                      >
                        <option value="announcements">Announcements</option>
                        <option value="gaming">Gaming</option>
                        <option value="nft">NFT</option>
                        <option value="tutorials">Tutorials</option>
                        <option value="events">Events</option>
                        <option value="defi">DeFi</option>
                        <option value="discussion">Discussion</option>
                      </select>
                    </div>
                    <div className="form-field">
                      <label>Tags (comma-separated)</label>
                      <input
                        type="text"
                        value={tags}
                        onChange={(e) => setTags(e.target.value)}
                        placeholder="e.g., web3, gaming, nft"
                      />
                    </div>
                  </div>

                  <div className="form-field">
                    <label>Image URL</label>
                    <input
                      type="url"
                      value={imageUrl}
                      onChange={(e) => setImageUrl(e.target.value)}
                      placeholder="https://example.com/image.jpg"
                    />
                  </div>

                  <div className="form-field">
                    <label className="pin-checkbox">
                      <input
                        type="checkbox"
                        checked={pinned}
                        onChange={(e) => setPinned(e.target.checked)}
                      />
                      <span className="pin-text"><PinIcon /> Pin this post (will appear at the top)</span>
                    </label>
                  </div>

                  <div className="form-buttons">
                    <button type="submit" className="btn btn-primary">
                      {editingId ? <><SaveIcon /> Update Post</> : <><PlusIcon /> Create Post</>}
                    </button>
                    {editingId && (
                      <button type="button" onClick={handleCancel} className="btn btn-secondary">
                        <CloseIcon /> Cancel
                      </button>
                    )}
                  </div>
                </form>
              </div>

              {/* Manage Posts Section */}
              <div className="admin-section">
                <div className="admin-section-header">
                  <h2><ListIcon /> Manage Posts</h2>
                  <span className="post-count">{posts?.length || 0} {posts?.length === 1 ? 'post' : 'posts'}</span>
                </div>
                <div className="posts-list">
                  {posts && posts.length > 0 ? (
                    posts.map((post) => (
                      <div key={post.id} className="post-item">
                        <div className="post-item-main">
                          <div className="post-item-header">
                            <h3>{post.title}</h3>
                            {post.pinned && <span className="pin-indicator"><PinIcon /> PINNED</span>}
                          </div>
                          <p className="post-item-desc">{post.description.substring(0, 150)}{post.description.length > 150 ? '...' : ''}</p>
                          <div className="post-item-meta">
                            <span className="category-badge">{post.category}</span>
                            <span className="meta-info"><UserIcon /> {post.author}</span>
                            <span className="meta-info"><CalendarIcon /> {new Date(post.timestamp).toLocaleDateString()}</span>
                          </div>
                        </div>
                        <div className="post-item-actions">
                          <button onClick={() => handleEdit(post)} className="action-btn edit-btn">
                            <EditIcon /> Edit
                          </button>
                          <button onClick={() => handleDelete(post.id)} className="action-btn delete-btn">
                            <TrashIcon /> Delete
                          </button>
                        </div>
                      </div>
                    ))
                  ) : (
                    <div className="empty-state">
                      <p>No posts yet. Create your first post above!</p>
                    </div>
                  )}
                </div>
              </div>
            </>
          )}

          {activeTab === 'raffles' && (
            <>
              {/* Create Raffle Form */}
              <div className="admin-section">
                <div className="admin-section-header">
                  <h2><TrophyIcon /> Create New Raffle</h2>
                </div>
                
                {raffleMessage && (
                  <div className={`raffle-message ${raffleMessage.type}`}>
                    {raffleMessage.text}
                  </div>
                )}

                <form onSubmit={handleCreateRaffle} className="admin-form">
                  <div className="form-row">
                    <div className="form-field">
                      <label>Raffle Name *</label>
                      <input
                        type="text"
                        value={raffleName}
                        onChange={(e) => setRaffleName(e.target.value)}
                        placeholder="e.g., Weekly Kandyland Raffle"
                        required
                      />
                    </div>
                    <div className="form-field">
                      <label>Prize *</label>
                      <input
                        type="text"
                        value={rafflePrize}
                        onChange={(e) => setRafflePrize(e.target.value)}
                        placeholder="e.g., 0.1 ETH or Rare Kandyland NFT"
                        required
                      />
                    </div>
                  </div>

                  <div className="form-field">
                    <label>Description *</label>
                    <textarea
                      value={raffleDescription}
                      onChange={(e) => setRaffleDescription(e.target.value)}
                      placeholder="Describe the raffle and how to participate"
                      rows="4"
                      required
                    />
                  </div>

                  <div className="form-field">
                    <label>End Date *</label>
                    <input
                      type="datetime-local"
                      value={raffleEndDate}
                      onChange={(e) => setRaffleEndDate(e.target.value)}
                      required
                    />
                  </div>

                  <div className="form-buttons">
                    <button type="submit" className="btn btn-primary">
                      <PlusIcon /> Create Raffle
                    </button>
                  </div>
                </form>
              </div>

              {/* Manage Raffles Section */}
              <div className="admin-section">
                <div className="admin-section-header">
                  <h2><TicketIcon /> Manage Raffles</h2>
                  <span className="post-count">{raffles.length} {raffles.length === 1 ? 'raffle' : 'raffles'}</span>
                </div>
                <div className="posts-list">
                  {raffles.length > 0 ? (
                    raffles.map((raffle) => {
                      const stats = getRaffleStats(raffle.id);
                      return (
                        <div key={raffle.id} className="post-item raffle-item">
                          <div className="post-item-main">
                            <div className="post-item-header">
                              <h3>{raffle.name}</h3>
                              <span className={`raffle-status ${raffle.status}`}>
                                {raffle.status.toUpperCase()}
                              </span>
                            </div>
                            <p className="post-item-desc">{raffle.description}</p>
                            <div className="raffle-details">
                              <div className="raffle-detail-item">
                                <strong>Prize:</strong> {raffle.prize}
                              </div>
                              <div className="raffle-detail-item">
                                <strong>Participants:</strong> {stats.totalParticipants}
                              </div>
                              <div className="raffle-detail-item">
                                <strong>Total Tickets:</strong> {stats.totalTickets}
                              </div>
                              <div className="raffle-detail-item">
                                <strong>Ends:</strong> {formatDate(raffle.endDate)}
                              </div>
                              {raffle.winner && (
                                <div className="raffle-detail-item winner-info">
                                  <strong>Winner:</strong> {raffle.winner.address.slice(0, 6)}...{raffle.winner.address.slice(-4)}
                                  ({raffle.winner.tickets} tickets)
                                </div>
                              )}
                            </div>
                          </div>
                          <div className="post-item-actions raffle-actions">
                            {raffle.status === 'active' && (
                              <>
                                <button 
                                  onClick={() => handleDrawWinner(raffle.id)} 
                                  className="action-btn draw-btn"
                                  disabled={stats.totalParticipants === 0}
                                >
                                  <TrophyIcon /> Draw Winner
                                </button>
                                <button 
                                  onClick={() => handleCancelRaffle(raffle.id)} 
                                  className="action-btn delete-btn"
                                >
                                  <CloseIcon /> Cancel
                                </button>
                              </>
                            )}
                          </div>
                        </div>
                      );
                    })
                  ) : (
                    <div className="empty-state">
                      <p>No raffles yet. Create your first raffle above!</p>
                    </div>
                  )}
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

export default AdminDashboard;
