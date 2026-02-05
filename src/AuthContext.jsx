import { createContext, useContext, useState, useEffect } from 'react';
import { supabase } from './supabaseClient';
import { useAccount } from 'wagmi';

const AuthContext = createContext({});

export const useAuth = () => useContext(AuthContext);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const { address: walletAddress } = useAccount();

  useEffect(() => {
    // Check for existing session
    checkUser();
  }, []);

  useEffect(() => {
    // Auto-link wallet if user is logged in
    if (user && walletAddress && !user.wallet_address) {
      linkWallet(walletAddress);
    }
  }, [walletAddress, user]);

  const checkUser = async () => {
    try {
      const savedUser = localStorage.getItem('kandytime_user');
      if (savedUser) {
        const userData = JSON.parse(savedUser);
        setUser(userData);
      }
    } catch (error) {
      console.error('Error checking user:', error);
    } finally {
      setLoading(false);
    }
  };

  const refreshUser = async () => {
    try {
      if (!user) return { success: false, error: 'No user logged in' };

      // Fetch latest user data from database
      const { data, error } = await supabase
        .from('users')
        .select('*')
        .eq('id', user.id)
        .single();

      if (error) throw error;

      // Update localStorage and state
      localStorage.setItem('kandytime_user', JSON.stringify(data));
      setUser(data);

      return { success: true, user: data };
    } catch (error) {
      console.error('Refresh user error:', error);
      return { success: false, error: error.message };
    }
  };

  const signUpWithEmail = async (email, password, username) => {
    try {
      // Check if username is unique
      const { data: existingUser } = await supabase
        .from('users')
        .select('username')
        .eq('username', username)
        .single();

      if (existingUser) {
        throw new Error('Username already taken');
      }

      // Hash password (in production, this should be done server-side)
      const { default: bcrypt } = await import('bcryptjs');
      const passwordHash = await bcrypt.hash(password, 10);

      // Create user
      const { data, error } = await supabase
        .from('users')
        .insert([
          {
            email,
            password_hash: passwordHash,
            username,
            wallet_address: walletAddress || null,
            created_at: new Date().toISOString()
          }
        ])
        .select()
        .single();

      if (error) throw error;

      // Save to localStorage
      localStorage.setItem('kandytime_user', JSON.stringify(data));
      setUser(data);

      return { success: true, user: data };
    } catch (error) {
      console.error('Sign up error:', error);
      return { success: false, error: error.message };
    }
  };

  const signInWithEmail = async (email, password) => {
    try {
      // Get user by email
      const { data: userData, error } = await supabase
        .from('users')
        .select('*')
        .eq('email', email)
        .single();

      if (error || !userData) {
        throw new Error('Invalid email or password');
      }

      // Verify password
      const { default: bcrypt } = await import('bcryptjs');
      const isValid = await bcrypt.compare(password, userData.password_hash);

      if (!isValid) {
        throw new Error('Invalid email or password');
      }

      // Save to localStorage
      localStorage.setItem('kandytime_user', JSON.stringify(userData));
      setUser(userData);

      return { success: true, user: userData };
    } catch (error) {
      console.error('Sign in error:', error);
      return { success: false, error: error.message };
    }
  };

  const signInWithWallet = async (address, username = null) => {
    try {
      // Check if wallet already has an account
      const { data: existingUser } = await supabase
        .from('users')
        .select('*')
        .eq('wallet_address', address)
        .single();

      if (existingUser) {
        // User exists, sign in
        localStorage.setItem('kandytime_user', JSON.stringify(existingUser));
        setUser(existingUser);
        return { success: true, user: existingUser };
      }

      // New user, need username
      if (!username) {
        return { success: false, needsUsername: true };
      }

      // Check if username is unique
      const { data: usernameCheck } = await supabase
        .from('users')
        .select('username')
        .eq('username', username)
        .single();

      if (usernameCheck) {
        throw new Error('Username already taken');
      }

      // Create new user
      const { data: newUser, error } = await supabase
        .from('users')
        .insert([
          {
            wallet_address: address,
            username,
            created_at: new Date().toISOString()
          }
        ])
        .select()
        .single();

      if (error) throw error;

      localStorage.setItem('kandytime_user', JSON.stringify(newUser));
      setUser(newUser);

      return { success: true, user: newUser };
    } catch (error) {
      console.error('Wallet sign in error:', error);
      return { success: false, error: error.message };
    }
  };

  const linkWallet = async (address) => {
    try {
      if (!user) return { success: false, error: 'No user logged in' };

      // Check if wallet is already linked to another account
      const { data: existingWallet } = await supabase
        .from('users')
        .select('id')
        .eq('wallet_address', address)
        .neq('id', user.id)
        .maybeSingle();

      if (existingWallet) {
        throw new Error('This wallet is already linked to another account');
      }

      // Update user with wallet address
      const { data, error } = await supabase
        .from('users')
        .update({ wallet_address: address })
        .eq('id', user.id)
        .select()
        .single();

      if (error) throw error;

      localStorage.setItem('kandytime_user', JSON.stringify(data));
      setUser(data);

      return { success: true };
    } catch (error) {
      console.error('Link wallet error:', error);
      return { success: false, error: error.message };
    }
  };

  const linkEmail = async (email, password) => {
    try {
      if (!user) return { success: false, error: 'No user logged in' };

      // Check if email is already linked to another account
      const { data: existingEmail } = await supabase
        .from('users')
        .select('id')
        .eq('email', email)
        .neq('id', user.id)
        .maybeSingle();

      if (existingEmail) {
        throw new Error('This email is already linked to another account');
      }

      // Hash password
      const { default: bcrypt } = await import('bcryptjs');
      const passwordHash = await bcrypt.hash(password, 10);

      // Update user with email and password
      const { data, error } = await supabase
        .from('users')
        .update({ 
          email: email,
          password_hash: passwordHash 
        })
        .eq('id', user.id)
        .select()
        .single();

      if (error) throw error;

      localStorage.setItem('kandytime_user', JSON.stringify(data));
      setUser(data);

      return { success: true };
    } catch (error) {
      console.error('Link email error:', error);
      return { success: false, error: error.message };
    }
  };

  const updateProfile = async (updates) => {
    try {
      if (!user) return { success: false, error: 'No user logged in' };

      const { data, error } = await supabase
        .from('users')
        .update(updates)
        .eq('id', user.id)
        .select()
        .single();

      if (error) {
        console.error('Supabase update error:', error);
        throw error;
      }

      localStorage.setItem('kandytime_user', JSON.stringify(data));
      setUser(data);

      return { success: true, user: data };
    } catch (error) {
      console.error('Update profile error:', error);
      return { success: false, error: error.message };
    }
  };

  const uploadProfilePicture = async (file) => {
    try {
      if (!user) return { success: false, error: 'No user logged in' };

      // If file is a string (URL from NFT), save it directly without uploading
      if (typeof file === 'string') {
        const result = await updateProfile({ profile_picture: file });
        if (result.success) {
          return { success: true, url: file };
        } else {
          throw new Error(result.error);
        }
      }

      // Otherwise, upload the file to Supabase Storage
      const fileExt = file.name.split('.').pop();
      const fileName = `${user.id}-${Date.now()}.${fileExt}`;
      const filePath = `profile-pictures/${fileName}`;

      // Upload to Supabase Storage
      const { error: uploadError } = await supabase.storage
        .from('avatars')
        .upload(filePath, file);

      if (uploadError) throw uploadError;

      // Get public URL
      const { data: { publicUrl } } = supabase.storage
        .from('avatars')
        .getPublicUrl(filePath);

      // Update user profile
      const result = await updateProfile({ profile_picture: publicUrl });
      if (result.success) {
        return { success: true, url: publicUrl };
      } else {
        throw new Error(result.error);
      }
    } catch (error) {
      console.error('Upload error:', error);
      return { success: false, error: error.message };
    }
  };

  const signOut = () => {
    localStorage.removeItem('kandytime_user');
    setUser(null);
  };

  const deleteAccount = async () => {
    try {
      if (!user) return { success: false, error: 'No user logged in' };

      // Delete user from database (cascade will delete related data)
      const { error } = await supabase
        .from('users')
        .delete()
        .eq('id', user.id);

      if (error) throw error;

      // Clear localStorage and state
      localStorage.removeItem('kandytime_user');
      setUser(null);

      return { success: true };
    } catch (error) {
      console.error('Delete account error:', error);
      return { success: false, error: error.message };
    }
  };

  const value = {
    user,
    loading,
    signUpWithEmail,
    signInWithEmail,
    signInWithWallet,
    linkWallet,
    linkEmail,
    updateProfile,
    uploadProfilePicture,
    refreshUser,
    deleteAccount,
    signOut
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};
