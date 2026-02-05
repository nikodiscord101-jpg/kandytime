import { Routes, Route, useLocation } from 'react-router-dom';
import { useEffect, useState, useRef } from 'react';
import { useAccount, useSignMessage, useDisconnect } from 'wagmi';
import { useWeb3Modal } from '@web3modal/wagmi/react';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import Home from './pages/Home';
import About from './pages/About';
import Game from './pages/Game';
import Contact from './pages/Contact';
import Privacy from './pages/Privacy';
import Terms from './pages/Terms';
import AdminDashboard from './pages/AdminDashboard';
import AdminCreateRaffle from './pages/AdminCreateRaffle';
import AdminAwardTickets from './pages/AdminAwardTickets';
import AdminRoute from './components/AdminRoute';
import Forum from './components/Forum';
import Post from './pages/Post';
import Workshop from './pages/Workshop';
import Profile from './pages/Profile';
import initialPosts from './posts.json';
import { getNFTBalance } from './utils/nftReader';
import { 
  generateAuthMessage, 
  saveAuthSession, 
  clearAuthSession, 
  isAuthenticated 
} from './utils/authentication';
import { showClipboardSecurityWarning } from './utils/clipboardProtection';
import { AuthProvider } from './AuthContext';

function App() {
  const location = useLocation();
  const [isAnimating, setIsAnimating] = useState(false);
  const [displayLocation, setDisplayLocation] = useState(location);
  const prevPath = useRef(location.pathname);
  const [nftCount, setNftCount] = useState(0);
  const [isAuthenticating, setIsAuthenticating] = useState(false);
  const [authenticatedAddress, setAuthenticatedAddress] = useState(null);
  
  // Show clipboard security warning on app load
  useEffect(() => {
    showClipboardSecurityWarning();
  }, []);
  
  // Load posts from localStorage or use initial posts
  const [posts, setPosts] = useState(() => {
    const savedPosts = localStorage.getItem('forumPosts');
    return savedPosts ? JSON.parse(savedPosts) : initialPosts;
  });
  
  const { address, isConnected } = useAccount();
  const { open } = useWeb3Modal();
  const { signMessageAsync } = useSignMessage();
  const { disconnect } = useDisconnect();
  const userAddress = authenticatedAddress;

  // Save posts to localStorage whenever they change
  useEffect(() => {
    localStorage.setItem('forumPosts', JSON.stringify(posts));
  }, [posts]);

  // Handle wallet connection and authentication
  useEffect(() => {
    const authenticate = async () => {
      if (!isConnected || !address) {
        setAuthenticatedAddress(null);
        clearAuthSession();
        return;
      }

      // Check if already authenticated
      if (isAuthenticated(address)) {
        setAuthenticatedAddress(address);
        return;
      }

      // If wallet just connected, require signature
      if (!isAuthenticating) {
        setIsAuthenticating(true);
        try {
          const message = generateAuthMessage(address);
          const signature = await signMessageAsync({ message });
          
          // Save authenticated session
          saveAuthSession(address, signature);
          setAuthenticatedAddress(address);
          
          console.log('✅ Authentication successful!');
        } catch (error) {
          console.error('❌ Authentication failed:', error);
          // Disconnect wallet if user rejects signature
          disconnect();
          setAuthenticatedAddress(null);
        } finally {
          setIsAuthenticating(false);
        }
      }
    };

    authenticate();
  }, [address, isConnected, signMessageAsync, disconnect, isAuthenticating]);

  // Fetch NFT balance when wallet connects
  useEffect(() => {
    if (userAddress) {
      getNFTBalance(userAddress).then(balance => {
        setNftCount(balance);
      });
    } else {
      setNftCount(0);
    }
  }, [userAddress]);

  const addPost = (post) => {
    setPosts([post, ...posts]);
  };

  const updatePost = (id, updatedPost) => {
    setPosts(posts.map(post => post.id === id ? updatedPost : post));
  };

  const deletePost = (id) => {
    setPosts(posts.filter(post => post.id !== id));
  };

  const connectWallet = async () => {
    console.log("Connect wallet clicked");
    try {
      await open();
      console.log("Wallet modal opened");
    } catch (error) {
      console.error("Failed to open wallet modal:", error);
    }
  };

  const handleDisconnect = () => {
    clearAuthSession();
    setAuthenticatedAddress(null);
    disconnect();
  };


  useEffect(() => {
    if (prevPath.current !== location.pathname) {
      setIsAnimating(true);
      // Smooth scroll to top on route change
      window.scrollTo({ top: 0, behavior: 'smooth' });
      const timer = setTimeout(() => {
        setDisplayLocation(location);
        setIsAnimating(false);
        prevPath.current = location.pathname;
      }, 300);
      return () => clearTimeout(timer);
    }
  }, [location]);

  return (
    <AuthProvider>
      <header>
        <Navbar 
          userAddress={userAddress} 
          connectWallet={connectWallet} 
          isAuthenticating={isAuthenticating}
          nftCount={nftCount}
        />
      </header>
      <main className={`page-wrapper ${isAnimating ? 'page-exit' : 'page-enter'}`}>
        <Routes location={displayLocation}>
          <Route path="/" element={<Home />} />
          <Route path="/about" element={<About />} />
          <Route path="/game" element={<Game />} />
          <Route path="/workshop" element={<Workshop />} />
          <Route path="/profile" element={<Profile />} />
          <Route path="/profile/:address" element={<Profile />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="/privacy" element={<Privacy />} />
          <Route path="/terms" element={<Terms />} />
          <Route path="/forum" element={<Forum posts={posts} updatePost={updatePost} />} />
          <Route path="/post/:id" element={<Post posts={posts} />} />
          <Route path="/admin" element={<AdminRoute userAddress={userAddress} />}>
            <Route path="" element={<AdminDashboard addPost={addPost} posts={posts} deletePost={deletePost} updatePost={updatePost} />} />
            <Route path="create" element={<AdminCreateRaffle />} />
            <Route path="award-tickets" element={<AdminAwardTickets />} />
          </Route>
        </Routes>
      </main>
      {displayLocation.pathname !== '/' && !isAnimating && <Footer />}
    </AuthProvider>
  );
}

export default App;