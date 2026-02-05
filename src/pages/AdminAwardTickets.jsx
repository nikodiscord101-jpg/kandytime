import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../AuthContext';
import { isAdmin } from '../auth';
import { supabase } from '../supabaseClient';

function AdminAwardTickets() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [users, setUsers] = useState([]);
  const [selectedUser, setSelectedUser] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  
  const [formData, setFormData] = useState({
    userId: '',
    amount: 1,
    source: 'web2',
    reason: ''
  });

  // Check if user is admin
  if (!user || !isAdmin(user)) {
    navigate('/');
    return null;
  }

  useEffect(() => {
    loadUsers();
  }, []);

  const loadUsers = async () => {
    try {
      const { data, error } = await supabase
        .from('users')
        .select('id, username, email, wallet_address, profile_picture')
        .order('username', { ascending: true });

      if (error) throw error;
      setUsers(data || []);
    } catch (error) {
      console.error('Error loading users:', error);
    }
  };

  const filteredUsers = users.filter(u => 
    u.username.toLowerCase().includes(searchQuery.toLowerCase()) ||
    u.email?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    u.wallet_address?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const selectUser = (userId) => {
    const user = users.find(u => u.id === userId);
    setSelectedUser(user);
    setFormData({ ...formData, userId });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const { userId, amount, source } = formData;

      if (!userId || amount <= 0) {
        alert('Please select a user and enter a valid amount');
        setLoading(false);
        return;
      }

      // Check if user already has tickets entry
      const { data: existingTickets } = await supabase
        .from('tickets')
        .select('*')
        .eq('user_id', userId)
        .eq('source', source)
        .single();

      if (existingTickets) {
        // Update existing
        const { error } = await supabase
          .from('tickets')
          .update({
            amount: existingTickets.amount + amount,
            updated_at: new Date().toISOString()
          })
          .eq('id', existingTickets.id);

        if (error) throw error;
      } else {
        // Insert new
        const { error } = await supabase
          .from('tickets')
          .insert([{
            user_id: userId,
            amount: amount,
            source: source,
            created_at: new Date().toISOString()
          }]);

        if (error) throw error;
      }

      alert(`Successfully awarded ${amount} ${source} tickets to @${selectedUser.username}!`);
      
      // Reset form
      setFormData({ userId: '', amount: 1, source: 'web2', reason: '' });
      setSelectedUser(null);
      setSearchQuery('');
    } catch (error) {
      console.error('Error awarding tickets:', error);
      alert('Failed to award tickets: ' + error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="admin-award-tickets">
      <div className="container">
        <div className="page-header">
          <button onClick={() => navigate('/admin')} className="back-btn">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M19 12H5M12 19l-7-7 7-7"/>
            </svg>
            Back to Dashboard
          </button>
          <h1>Award Tickets</h1>
        </div>

        <div className="award-layout">
          {/* User Selection */}
          <div className="user-selection-panel">
            <h2>Select User</h2>
            
            <div className="search-box">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <circle cx="11" cy="11" r="8"/>
                <path d="m21 21-4.35-4.35"/>
              </svg>
              <input
                type="text"
                placeholder="Search by username, email, or wallet..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>

            <div className="users-grid">
              {filteredUsers.length === 0 ? (
                <p className="no-users">No users found</p>
              ) : (
                filteredUsers.map(u => (
                  <div 
                    key={u.id} 
                    className={`user-card ${selectedUser?.id === u.id ? 'selected' : ''}`}
                    onClick={() => selectUser(u.id)}
                  >
                    <div className="user-avatar">
                      {u.profile_picture ? (
                        <img src={u.profile_picture} alt={u.username} />
                      ) : (
                        <span>{u.username.charAt(0).toUpperCase()}</span>
                      )}
                    </div>
                    <div className="user-info">
                      <h4>@{u.username}</h4>
                      {u.email && <p className="user-email">{u.email}</p>}
                      {u.wallet_address && (
                        <p className="user-wallet">
                          {u.wallet_address.substring(0, 6)}...{u.wallet_address.substring(38)}
                        </p>
                      )}
                    </div>
                    {selectedUser?.id === u.id && (
                      <div className="selected-check">
                        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3">
                          <polyline points="20 6 9 17 4 12"/>
                        </svg>
                      </div>
                    )}
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Award Form */}
          <div className="award-form-panel">
            <h2>Award Details</h2>

            {selectedUser ? (
              <form onSubmit={handleSubmit} className="award-form">
                <div className="selected-user-display">
                  <div className="user-avatar-large">
                    {selectedUser.profile_picture ? (
                      <img src={selectedUser.profile_picture} alt={selectedUser.username} />
                    ) : (
                      <span>{selectedUser.username.charAt(0).toUpperCase()}</span>
                    )}
                  </div>
                  <div>
                    <h3>@{selectedUser.username}</h3>
                    {selectedUser.email && <p>{selectedUser.email}</p>}
                  </div>
                </div>

                <div className="form-field">
                  <label htmlFor="amount">Number of Tickets *</label>
                  <input
                    id="amount"
                    type="number"
                    min="1"
                    max="10000"
                    value={formData.amount}
                    onChange={(e) => setFormData({ ...formData, amount: parseInt(e.target.value) })}
                    required
                  />
                  <small className="field-hint">Enter the number of tickets to award</small>
                </div>

                <div className="form-field">
                  <label htmlFor="source">Ticket Type *</label>
                  <div className="ticket-type-selector">
                    <button
                      type="button"
                      className={`ticket-type-btn ${formData.source === 'web2' ? 'active' : ''}`}
                      onClick={() => setFormData({ ...formData, source: 'web2' })}
                    >
                      <div className="ticket-icon">
                        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                          <path d="M16 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/>
                          <circle cx="8.5" cy="7" r="4"/>
                          <polyline points="17 11 19 13 23 9"/>
                        </svg>
                      </div>
                      <div>
                        <h4>Web2 Tickets</h4>
                        <p>For email-based users</p>
                      </div>
                    </button>
                    <button
                      type="button"
                      className={`ticket-type-btn ${formData.source === 'web3' ? 'active' : ''}`}
                      onClick={() => setFormData({ ...formData, source: 'web3' })}
                    >
                      <div className="ticket-icon">
                        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                          <rect x="3" y="8" width="18" height="12" rx="2"/>
                          <path d="M7 8V6a2 2 0 0 1 2-2h6a2 2 0 0 1 2 2v2"/>
                          <circle cx="12" cy="14" r="2"/>
                        </svg>
                      </div>
                      <div>
                        <h4>Web3 Tickets</h4>
                        <p>For wallet-connected users</p>
                      </div>
                    </button>
                  </div>
                </div>

                <div className="form-field">
                  <label htmlFor="reason">Reason (Optional)</label>
                  <textarea
                    id="reason"
                    rows="3"
                    placeholder="e.g., Won Discord event, Community contribution, etc."
                    value={formData.reason}
                    onChange={(e) => setFormData({ ...formData, reason: e.target.value })}
                  />
                  <small className="field-hint">Add a note about why tickets are being awarded</small>
                </div>

                <div className="award-summary">
                  <h3>Summary</h3>
                  <div className="summary-row">
                    <span>User:</span>
                    <strong>@{selectedUser.username}</strong>
                  </div>
                  <div className="summary-row">
                    <span>Tickets:</span>
                    <strong>{formData.amount}</strong>
                  </div>
                  <div className="summary-row">
                    <span>Type:</span>
                    <strong className={formData.source}>{formData.source.toUpperCase()}</strong>
                  </div>
                </div>

                <button type="submit" className="btn btn-primary btn-block" disabled={loading}>
                  {loading ? 'Awarding...' : `Award ${formData.amount} Tickets`}
                </button>
              </form>
            ) : (
              <div className="no-selection">
                <svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                  <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/>
                  <circle cx="9" cy="7" r="4"/>
                  <path d="M23 21v-2a4 4 0 0 0-3-3.87"/>
                  <path d="M16 3.13a4 4 0 0 1 0 7.75"/>
                </svg>
                <h3>No User Selected</h3>
                <p>Select a user from the list to award tickets</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default AdminAwardTickets;
