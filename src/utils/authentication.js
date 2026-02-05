import { verifyMessage } from 'viem';

/**
 * Generate authentication message for user to sign
 * @param {string} address - User's wallet address
 * @returns {string} Message to be signed
 */
export function generateAuthMessage(address) {
  const timestamp = new Date().toISOString();
  return `Welcome to Kandytime HUB!

Sign this message to authenticate your wallet.

Wallet: ${address}
Timestamp: ${timestamp}

This signature will not trigger any blockchain transaction or cost any gas fees.`;
}

/**
 * Verify signed message
 * @param {string} address - User's wallet address
 * @param {string} message - Original message that was signed
 * @param {string} signature - Signature from wallet
 * @returns {Promise<boolean>} True if signature is valid
 */
export async function verifySignature(address, message, signature) {
  try {
    const recoveredAddress = await verifyMessage({
      address,
      message,
      signature,
    });
    return recoveredAddress === true;
  } catch (error) {
    console.error('Signature verification failed:', error);
    return false;
  }
}

/**
 * Get authentication session from sessionStorage
 * @returns {Object|null} Authentication session or null
 */
export function getAuthSession() {
  const session = sessionStorage.getItem('auth_session');
  if (!session) return null;
  
  try {
    const parsed = JSON.parse(session);
    // Check if session is still valid (e.g., within 24 hours)
    const sessionAge = Date.now() - parsed.timestamp;
    const maxAge = 24 * 60 * 60 * 1000; // 24 hours
    
    if (sessionAge > maxAge) {
      clearAuthSession();
      return null;
    }
    
    return parsed;
  } catch (error) {
    return null;
  }
}

/**
 * Save authentication session to sessionStorage
 * @param {string} address - User's wallet address
 * @param {string} signature - Signature from wallet
 */
export function saveAuthSession(address, signature) {
  const session = {
    address,
    signature,
    timestamp: Date.now(),
  };
  sessionStorage.setItem('auth_session', JSON.stringify(session));
}

/**
 * Clear authentication session
 */
export function clearAuthSession() {
  sessionStorage.removeItem('auth_session');
}

/**
 * Check if user is authenticated
 * @param {string} address - User's wallet address
 * @returns {boolean} True if user is authenticated
 */
export function isAuthenticated(address) {
  if (!address) return false;
  
  const session = getAuthSession();
  if (!session) return false;
  
  // Check if the session address matches current address
  return session.address.toLowerCase() === address.toLowerCase();
}
