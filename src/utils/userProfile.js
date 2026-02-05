/**
 * User profile utilities for managing nicknames and profile pictures
 */

/**
 * Get user's nickname from localStorage
 * @param {string} address - Wallet address
 * @returns {string} Nickname or shortened address if not set
 */
export function getUserNickname(address) {
  if (!address) return 'Anonymous';
  
  const savedNickname = localStorage.getItem(`nickname_${address}`);
  if (savedNickname) {
    return savedNickname;
  }
  
  // Return shortened address as fallback
  return `${address.substring(0, 6)}...${address.substring(address.length - 4)}`;
}

/**
 * Get user's profile picture from localStorage
 * @param {string} address - Wallet address
 * @returns {string|null} Profile picture URL or null
 */
export function getUserProfilePicture(address) {
  if (!address) return null;
  return localStorage.getItem(`pfp_${address}`);
}

/**
 * Set user's nickname
 * @param {string} address - Wallet address
 * @param {string} nickname - New nickname
 */
export function setUserNickname(address, nickname) {
  if (!address) return;
  localStorage.setItem(`nickname_${address}`, nickname);
}

/**
 * Set user's profile picture
 * @param {string} address - Wallet address
 * @param {string} imageUrl - Profile picture URL
 */
export function setUserProfilePicture(address, imageUrl) {
  if (!address) return;
  localStorage.setItem(`pfp_${address}`, imageUrl);
}

/**
 * Remove user's profile picture
 * @param {string} address - Wallet address
 */
export function removeUserProfilePicture(address) {
  if (!address) return;
  localStorage.removeItem(`pfp_${address}`);
}

/**
 * Get user's display name with optional profile picture
 * @param {string} address - Wallet address
 * @returns {Object} Object with nickname and profilePicture
 */
export function getUserProfile(address) {
  return {
    nickname: getUserNickname(address),
    profilePicture: getUserProfilePicture(address)
  };
}
