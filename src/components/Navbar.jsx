import { Link, useLocation } from 'react-router-dom';
import { useState } from 'react';
import { adminAddresses } from '../auth';
import { useDisconnect } from 'wagmi';
import { useAuth } from '../AuthContext';
import AuthModal from './AuthModal';

function Navbar({ userAddress, connectWallet, nftCount, isAuthenticating }) {
  const location = useLocation();
  const { disconnect } = useDisconnect();
  const { user, signOut } = useAuth();
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  
  const isActive = (path) => location.pathname === path;
  const isAdmin = user && userAddress && adminAddresses.includes(userAddress);

  const handleSignOut = () => {
    signOut();
    if (userAddress) {
      disconnect();
    }
    setMobileMenuOpen(false);
  };

  const closeMobileMenu = () => {
    setMobileMenuOpen(false);
  };

  return (
    <>
      <nav className="navbar">
        {/* Hamburger - Mobile Only */}
        <button 
          className="hamburger"
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          aria-label="Menu"
        >
          <span></span>
          <span></span>
          <span></span>
        </button>

        {/* Desktop Nav Links */}
        <div className="nav-desktop">
          <Link to="/" className={isActive('/') ? 'active' : ''}>Home</Link>
          <Link to="/about" className={isActive('/about') ? 'active' : ''}>About</Link>
          <Link to="/game" className={isActive('/game') ? 'active' : ''}>Game</Link>
          <Link to="/workshop" className={isActive('/workshop') ? 'active' : ''}>Workshop</Link>
          <Link to="/forum" className={isActive('/forum') ? 'active' : ''}>Forum</Link>
          <Link to="/contact" className={isActive('/contact') ? 'active' : ''}>Contact</Link>
          {isAdmin && <Link to="/admin" className={isActive('/admin') ? 'active' : ''}>Admin</Link>}
        </div>

        {/* Desktop Auth */}
        <div className="nav-auth-desktop">
          {user ? (
            <>
              <Link to="/profile" className="nav-profile">
                @{user.username}
                {nftCount > 0 && <span className="nft-badge">{nftCount} NFT{nftCount > 1 ? 's' : ''}</span>}
              </Link>
              <button onClick={handleSignOut} className="btn-auth btn-signout">Sign Out</button>
            </>
          ) : isAuthenticating ? (
            <button className="btn-auth btn-signin" disabled>Authenticating...</button>
          ) : (
            <button onClick={() => setShowAuthModal(true)} className="btn-auth btn-signin">Sign In</button>
          )}
        </div>
      </nav>

      {/* Mobile Menu Drawer */}
      {mobileMenuOpen && <div className="nav-overlay" onClick={closeMobileMenu}></div>}
      <div className={`nav-mobile ${mobileMenuOpen ? 'open' : ''}`}>
        <div className="nav-mobile-links">
          <Link to="/" className={isActive('/') ? 'active' : ''} onClick={closeMobileMenu}>Home</Link>
          <Link to="/about" className={isActive('/about') ? 'active' : ''} onClick={closeMobileMenu}>About</Link>
          <Link to="/game" className={isActive('/game') ? 'active' : ''} onClick={closeMobileMenu}>Game</Link>
          <Link to="/workshop" className={isActive('/workshop') ? 'active' : ''} onClick={closeMobileMenu}>Workshop</Link>
          <Link to="/forum" className={isActive('/forum') ? 'active' : ''} onClick={closeMobileMenu}>Forum</Link>
          <Link to="/contact" className={isActive('/contact') ? 'active' : ''} onClick={closeMobileMenu}>Contact</Link>
          {isAdmin && <Link to="/admin" className={isActive('/admin') ? 'active' : ''} onClick={closeMobileMenu}>Admin</Link>}
        </div>

        <div className="nav-mobile-auth">
          {user ? (
            <>
              <Link to="/profile" className="nav-profile-mobile" onClick={closeMobileMenu}>
                @{user.username}
                {nftCount > 0 && <span className="nft-badge">{nftCount} NFT{nftCount > 1 ? 's' : ''}</span>}
              </Link>
              <button onClick={handleSignOut} className="btn-auth btn-signout">Sign Out</button>
            </>
          ) : isAuthenticating ? (
            <button className="btn-auth btn-signin" disabled>Authenticating...</button>
          ) : (
            <button onClick={() => { setShowAuthModal(true); closeMobileMenu(); }} className="btn-auth btn-signin">Sign In</button>
          )}
        </div>
      </div>

      <AuthModal 
        isOpen={showAuthModal} 
        onClose={() => setShowAuthModal(false)}
        onNeedReopen={() => setShowAuthModal(true)}
      />
    </>
  );
}

export default Navbar;
