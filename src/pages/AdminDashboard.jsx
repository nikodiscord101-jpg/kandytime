import { useState, useEffect } from 'react';
import { useAuth } from '../AuthContext';
import { useNavigate } from 'react-router-dom';
import { isAdmin } from '../auth';
import { supabase } from '../supabaseClient';

function AdminDashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('raffles');
  const [raffles, setRaffles] = useState([]);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Check if user is admin
    if (!user || !isAdmin(user)) {
      navigate('/');
      return;
    }

    loadData();
  }, [user, navigate]);

  const loadData = async () => {
    setLoading(true);
    try {
      // Load raffles
      const { data: rafflesData, error: rafflesError } = await supabase
        .from('raffles')
        .select('*')
        .order('created_at', { ascending: false });

      if (rafflesError) throw rafflesError;
      setRaffles(rafflesData || []);

      // Load users
      const { data: usersData, error: usersError } = await supabase
        .from('users')
        .select('id, username, email, wallet_address, created_at')
        .order('created_at', { ascending: false });

      if (usersError) throw usersError;
      setUsers(usersData || []);
    } catch (error) {
      console.error('Error loading admin data:', error);
      alert('Failed to load data');
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteRaffle = async (raffleId) => {
    if (!confirm('Are you sure you want to delete this raffle?')) return;

    try {
      const { error } = await supabase
        .from('raffles')
        .delete()
        .eq('id', raffleId);

      if (error) throw error;
      alert('Raffle deleted successfully!');
      loadData();
    } catch (error) {
      console.error('Error deleting raffle:', error);
      alert('Failed to delete raffle: ' + error.message);
    }
  };

  const handleToggleRaffleStatus = async (raffle) => {
    try {
      const { error } = await supabase
        .from('raffles')
        .update({ is_active: !raffle.is_active })
        .eq('id', raffle.id);

      if (error) throw error;
      loadData();
    } catch (error) {
      console.error('Error toggling raffle status:', error);
      alert('Failed to update raffle status');
    }
  };

  if (loading) {
    return (
      <div className="admin-dashboard">
        <div className="container">
          <p>Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="admin-dashboard">
      <div className="container">
        <div className="admin-header">
          <h1>Admin Dashboard</h1>
          <p>Manage raffles, tickets, and users</p>
        </div>

        <div className="admin-tabs">
          <button 
            className={`admin-tab ${activeTab === 'raffles' ? 'active' : ''}`}
            onClick={() => setActiveTab('raffles')}
          >
            Raffles
          </button>
          <button 
            className={`admin-tab ${activeTab === 'tickets' ? 'active' : ''}`}
            onClick={() => setActiveTab('tickets')}
          >
            Award Tickets
          </button>
          <button 
            className={`admin-tab ${activeTab === 'users' ? 'active' : ''}`}
            onClick={() => setActiveTab('users')}
          >
            Users
          </button>
        </div>

        {/* RAFFLES TAB */}
        {activeTab === 'raffles' && (
          <div className="admin-section">
            <div className="section-header">
              <h2>Manage Raffles</h2>
              <button 
                className="btn btn-primary"
                onClick={() => navigate('/admin/create')}
              >
                + Create Raffle
              </button>
            </div>

            <div className="raffles-list">
              {raffles.length === 0 ? (
                <p>No raffles created yet</p>
              ) : (
                raffles.map(raffle => (
                  <div key={raffle.id} className="raffle-item">
                    <div className="raffle-info">
                      <h3>{raffle.title}</h3>
                      <p>{raffle.description}</p>
                      <div className="raffle-meta">
                        <span className={`category-badge ${raffle.category}`}>
                          {raffle.category === 'both' ? 'Web2 & Web3' : raffle.category.toUpperCase()}
                        </span>
                        <span className={`status-badge ${raffle.is_active ? 'active' : 'inactive'}`}>
                          {raffle.is_active ? 'Active' : 'Inactive'}
                        </span>
                        <span>Prizes: {raffle.prizes?.length || 0}</span>
                      </div>
                    </div>
                    <div className="raffle-actions">
                      <button 
                        onClick={() => handleToggleRaffleStatus(raffle)} 
                        className="btn-toggle"
                      >
                        {raffle.is_active ? 'Deactivate' : 'Activate'}
                      </button>
                      <button 
                        onClick={() => handleDeleteRaffle(raffle.id)} 
                        className="btn-delete"
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        {/* TICKETS TAB */}
        {activeTab === 'tickets' && (
          <div className="admin-section">
            <div className="section-header">
              <h2>Award Tickets</h2>
              <button 
                className="btn btn-primary"
                onClick={() => navigate('/admin/award-tickets')}
              >
                + Award Tickets
              </button>
            </div>
            
            <div className="info-box">
              <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                <path d="M20 7h-9M14 17H5M17 12l3-3 3 3M20 4v8M3 14l3 3-3 3M6 11v8"/>
              </svg>
              <div>
                <h3>Manual Ticket Awards</h3>
                <p>Use this feature to manually award tickets to users for Discord events, community contributions, or special promotions.</p>
                <p>Click "Award Tickets" above to get started.</p>
              </div>
            </div>
          </div>
        )}

        {/* USERS TAB */}
        {activeTab === 'users' && (
          <div className="admin-section">
            <h2>Users ({users.length})</h2>
            <div className="users-table">
              <table>
                <thead>
                  <tr>
                    <th>Username</th>
                    <th>Email</th>
                    <th>Wallet</th>
                    <th>Joined</th>
                  </tr>
                </thead>
                <tbody>
                  {users.map(user => (
                    <tr key={user.id}>
                      <td>@{user.username}</td>
                      <td>{user.email || '-'}</td>
                      <td>{user.wallet_address ? `${user.wallet_address.substring(0, 6)}...${user.wallet_address.substring(38)}` : '-'}</td>
                      <td>{new Date(user.created_at).toLocaleDateString()}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default AdminDashboard;
