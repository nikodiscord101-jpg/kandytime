import { useState, useEffect } from 'react';
import { useAuth } from '../AuthContext';
import { useAccount } from 'wagmi';
import { useWeb3Modal } from '@web3modal/wagmi/react';
import '../styles/AuthModal.css';

function AuthModal({ isOpen, onClose, onNeedReopen }) {
  const [mode, setMode] = useState('choice'); // 'choice', 'email-signin', 'email-signup', 'wallet-username'
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [username, setUsername] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [waitingForWallet, setWaitingForWallet] = useState(false);

  const { signUpWithEmail, signInWithEmail, signInWithWallet } = useAuth();
  const { address, isConnected } = useAccount();
  const { open } = useWeb3Modal();

  // Handle wallet connection after user connects
  useEffect(() => {
    const checkWalletAuth = async () => {
      if (waitingForWallet && isConnected && address) {
        setWaitingForWallet(false);
        
        const result = await signInWithWallet(address);
        
        if (result.needsUsername) {
          // Need to collect username - reopen modal with username mode
          setMode('wallet-username');
          if (onNeedReopen) onNeedReopen();
        } else if (result.success) {
          // Successfully signed in
          resetModal();
          onClose();
        } else if (result.error) {
          // Show error - reopen modal
          setError(result.error);
          setMode('choice');
          if (onNeedReopen) onNeedReopen();
        }
      }
    };

    checkWalletAuth();
  }, [address, isConnected, waitingForWallet, signInWithWallet, onClose, onNeedReopen]);

  const handleEmailSignIn = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    const result = await signInWithEmail(email, password);
    
    if (result.success) {
      onClose();
    } else {
      setError(result.error);
    }
    
    setLoading(false);
  };

  const handleEmailSignUp = async (e) => {
    e.preventDefault();
    setError('');

    // Validate username
    if (username.length < 3 || username.length > 20) {
      setError('Username must be 3-20 characters');
      return;
    }

    if (!/^[a-zA-Z0-9_]+$/.test(username)) {
      setError('Username can only contain letters, numbers, and underscores');
      return;
    }

    setLoading(true);
    const result = await signUpWithEmail(email, password, username);
    
    if (result.success) {
      onClose();
    } else {
      setError(result.error);
    }
    
    setLoading(false);
  };

  const handleWalletConnect = async () => {
    setError('');
    setWaitingForWallet(true);
    
    // Close the auth modal immediately
    onClose();
    
    try {
      // Open Web3Modal (it will handle the connection)
      await open();
    } catch (error) {
      setError(error.message);
      setWaitingForWallet(false);
    }
  };

  const handleWalletSignUp = async (e) => {
    e.preventDefault();
    setError('');

    // Validate username
    if (username.length < 3 || username.length > 20) {
      setError('Username must be 3-20 characters');
      return;
    }

    if (!/^[a-zA-Z0-9_]+$/.test(username)) {
      setError('Username can only contain letters, numbers, and underscores');
      return;
    }

    setLoading(true);
    const result = await signInWithWallet(address, username);
    
    if (result.success) {
      onClose();
    } else {
      setError(result.error);
    }
    
    setLoading(false);
  };

  const resetModal = () => {
    setMode('choice');
    setEmail('');
    setPassword('');
    setUsername('');
    setError('');
  };

  if (!isOpen) return null;

  return (
    <div className="auth-modal-overlay" onClick={onClose}>
      <div className="auth-modal" onClick={(e) => e.stopPropagation()}>
        <button className="auth-modal-close" onClick={onClose}>×</button>

        {/* Choice Screen */}
        {mode === 'choice' && (
          <div className="auth-choice">
            <h2>Welcome to Kandytime</h2>
            <p className="auth-subtitle">Choose how you'd like to sign in</p>
            
            <div className="auth-options">
              <button 
                className="auth-option-btn"
                onClick={() => setMode('email-signin')}
              >
                <svg className="auth-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <rect x="3" y="5" width="18" height="14" rx="2" />
                  <path d="M3 7l9 6 9-6" />
                </svg>
                <span className="auth-text">
                  <strong>Sign in with Email</strong>
                  <small>Access Web2 raffles</small>
                </span>
              </button>

              <button 
                className="auth-option-btn"
                onClick={handleWalletConnect}
                disabled={loading}
              >
                <svg className="auth-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <rect x="3" y="8" width="18" height="12" rx="2" />
                  <path d="M7 8V6a2 2 0 0 1 2-2h6a2 2 0 0 1 2 2v2" />
                  <circle cx="12" cy="14" r="2" />
                </svg>
                <span className="auth-text">
                  <strong>{loading ? 'Connecting...' : 'Sign in with Wallet'}</strong>
                  <small>Access Web3 raffles</small>
                </span>
              </button>
            </div>

            {error && <div className="auth-error">{error}</div>}
          </div>
        )}

        {/* Email Sign In */}
        {mode === 'email-signin' && (
          <div className="auth-form-container">
            <button className="auth-back" onClick={resetModal}>← Back</button>
            <h2>Sign In with Email</h2>
            
            <form onSubmit={handleEmailSignIn}>
              <div className="form-group">
                <label>Email</label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  placeholder="your@email.com"
                />
              </div>

              <div className="form-group">
                <label>Password</label>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  placeholder="••••••••"
                />
              </div>

              {error && <div className="auth-error">{error}</div>}

              <button type="submit" className="auth-submit" disabled={loading}>
                {loading ? 'Signing in...' : 'Sign In'}
              </button>
            </form>

            <p className="auth-switch">
              Don't have an account?{' '}
              <button onClick={() => setMode('email-signup')}>Sign Up</button>
            </p>
          </div>
        )}

        {/* Email Sign Up */}
        {mode === 'email-signup' && (
          <div className="auth-form-container">
            <button className="auth-back" onClick={resetModal}>← Back</button>
            <h2>Create Account</h2>
            
            <form onSubmit={handleEmailSignUp}>
              <div className="form-group">
                <label>Username</label>
                <input
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  required
                  placeholder="Choose a unique username"
                  minLength={3}
                  maxLength={20}
                />
                <small>3-20 characters, letters, numbers, and underscores only</small>
              </div>

              <div className="form-group">
                <label>Email</label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  placeholder="your@email.com"
                />
              </div>

              <div className="form-group">
                <label>Password</label>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  placeholder="••••••••"
                  minLength={6}
                />
              </div>

              {error && <div className="auth-error">{error}</div>}

              <button type="submit" className="auth-submit" disabled={loading}>
                {loading ? 'Creating Account...' : 'Sign Up'}
              </button>
            </form>

            <p className="auth-switch">
              Already have an account?{' '}
              <button onClick={() => setMode('email-signin')}>Sign In</button>
            </p>
          </div>
        )}

        {/* Wallet Username Setup */}
        {mode === 'wallet-username' && (
          <div className="auth-form-container">
            <h2>Choose Username</h2>
            <p className="auth-subtitle">Connected: {address?.substring(0, 6)}...{address?.substring(address.length - 4)}</p>
            
            <form onSubmit={handleWalletSignUp}>
              <div className="form-group">
                <label>Username</label>
                <input
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  required
                  placeholder="Choose a unique username"
                  minLength={3}
                  maxLength={20}
                />
                <small>3-20 characters, letters, numbers, and underscores only</small>
              </div>

              {error && <div className="auth-error">{error}</div>}

              <button type="submit" className="auth-submit" disabled={loading}>
                {loading ? 'Creating Account...' : 'Complete Setup'}
              </button>
            </form>
          </div>
        )}
      </div>
    </div>
  );
}

export default AuthModal;
