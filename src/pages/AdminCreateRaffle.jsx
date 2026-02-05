import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../AuthContext';
import { isAdmin } from '../auth';
import { supabase } from '../supabaseClient';

function AdminCreateRaffle() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    category: 'web3',
    prizes: [{ name: '', description: '', image_url: '' }],
    is_active: true,
    max_entries_per_user: null
  });

  // Check if user is admin
  if (!user || !isAdmin(user)) {
    navigate('/');
    return null;
  }

  const addPrize = () => {
    setFormData(prev => ({
      ...prev,
      prizes: [...prev.prizes, { name: '', description: '', image_url: '' }]
    }));
  };

  const removePrize = (index) => {
    if (formData.prizes.length === 1) return;
    setFormData(prev => ({
      ...prev,
      prizes: prev.prizes.filter((_, i) => i !== index)
    }));
  };

  const updatePrize = (index, field, value) => {
    setFormData(prev => ({
      ...prev,
      prizes: prev.prizes.map((prize, i) => 
        i === index ? { ...prize, [field]: value } : prize
      )
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const raffleData = {
        ...formData,
        prizes: formData.prizes.filter(p => p.name.trim()),
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      };

      if (raffleData.prizes.length === 0) {
        alert('Please add at least one prize');
        setLoading(false);
        return;
      }

      const { error } = await supabase
        .from('raffles')
        .insert([raffleData]);

      if (error) throw error;

      alert('Raffle created successfully!');
      navigate('/admin');
    } catch (error) {
      console.error('Error creating raffle:', error);
      alert('Failed to create raffle: ' + error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="admin-create-raffle">
      <div className="container">
        <div className="page-header">
          <button onClick={() => navigate('/admin')} className="back-btn">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M19 12H5M12 19l-7-7 7-7"/>
            </svg>
            Back to Dashboard
          </button>
          <h1>Create New Raffle</h1>
        </div>

        <form onSubmit={handleSubmit} className="create-raffle-form">
          {/* Basic Information */}
          <div className="form-section">
            <h2>Basic Information</h2>
            
            <div className="form-field">
              <label htmlFor="title">Raffle Title *</label>
              <input
                id="title"
                type="text"
                placeholder="e.g., Holiday NFT Giveaway"
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                required
              />
            </div>

            <div className="form-field">
              <label htmlFor="description">Description *</label>
              <textarea
                id="description"
                rows="4"
                placeholder="Describe your raffle, rules, and what participants can win..."
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                required
              />
            </div>

            <div className="form-row">
              <div className="form-field">
                <label htmlFor="category">Category *</label>
                <select
                  id="category"
                  value={formData.category}
                  onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                >
                  <option value="web2">Web2 Only - Email users with manual tickets</option>
                  <option value="web3">Web3 Only - Wallet users with NFT tickets</option>
                  <option value="both">Both - All users can participate</option>
                </select>
                <small className="field-hint">
                  {formData.category === 'web2' && 'Only users with email accounts can enter'}
                  {formData.category === 'web3' && 'Only users with connected wallets can enter'}
                  {formData.category === 'both' && 'All users can enter with their respective ticket types'}
                </small>
              </div>

              <div className="form-field">
                <label htmlFor="max_entries">Max Entries Per User</label>
                <input
                  id="max_entries"
                  type="number"
                  min="1"
                  placeholder="Unlimited"
                  value={formData.max_entries_per_user || ''}
                  onChange={(e) => setFormData({ 
                    ...formData, 
                    max_entries_per_user: e.target.value ? parseInt(e.target.value) : null 
                  })}
                />
                <small className="field-hint">Leave empty for unlimited entries</small>
              </div>
            </div>

            <div className="form-field">
              <label className="checkbox-label">
                <input
                  type="checkbox"
                  checked={formData.is_active}
                  onChange={(e) => setFormData({ ...formData, is_active: e.target.checked })}
                />
                <span>Set as Active (users can enter immediately)</span>
              </label>
            </div>
          </div>

          {/* Prizes Section */}
          <div className="form-section">
            <div className="section-header">
              <h2>Prizes</h2>
              <button type="button" onClick={addPrize} className="btn btn-secondary">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M12 5v14M5 12h14"/>
                </svg>
                Add Prize
              </button>
            </div>

            <div className="prizes-list">
              {formData.prizes.map((prize, index) => (
                <div key={index} className="prize-card">
                  <div className="prize-card-header">
                    <h3>Prize #{index + 1}</h3>
                    {formData.prizes.length > 1 && (
                      <button 
                        type="button" 
                        onClick={() => removePrize(index)}
                        className="remove-prize-btn"
                      >
                        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                          <path d="M3 6h18M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>
                        </svg>
                        Remove
                      </button>
                    )}
                  </div>

                  <div className="prize-card-body">
                    <div className="form-field">
                      <label htmlFor={`prize-name-${index}`}>Prize Name *</label>
                      <input
                        id={`prize-name-${index}`}
                        type="text"
                        placeholder="e.g., Rare NFT #1234"
                        value={prize.name}
                        onChange={(e) => updatePrize(index, 'name', e.target.value)}
                        required
                      />
                    </div>

                    <div className="form-field">
                      <label htmlFor={`prize-desc-${index}`}>Prize Description</label>
                      <input
                        id={`prize-desc-${index}`}
                        type="text"
                        placeholder="Brief description of the prize"
                        value={prize.description}
                        onChange={(e) => updatePrize(index, 'description', e.target.value)}
                      />
                    </div>

                    <div className="form-field">
                      <label htmlFor={`prize-image-${index}`}>Image URL</label>
                      <input
                        id={`prize-image-${index}`}
                        type="url"
                        placeholder="https://example.com/prize-image.jpg"
                        value={prize.image_url}
                        onChange={(e) => updatePrize(index, 'image_url', e.target.value)}
                      />
                      {prize.image_url && (
                        <div className="image-preview">
                          <img src={prize.image_url} alt={prize.name || 'Prize preview'} />
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Actions */}
          <div className="form-actions">
            <button type="submit" className="btn btn-primary" disabled={loading}>
              {loading ? 'Creating...' : 'Create Raffle'}
            </button>
            <button 
              type="button" 
              className="btn btn-secondary" 
              onClick={() => navigate('/admin')}
              disabled={loading}
            >
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default AdminCreateRaffle;
