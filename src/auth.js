export const adminAddresses = [
  "0xc862AB9d68B43d5F711C7700173375c25297FF8e", // Admin wallet
  // Add other admin addresses here
];

export const adminEmails = [
  // Add admin emails here
  // Example: "admin@kandytime.com"
];

export const isAdmin = (user) => {
  if (!user) return false;
  
  // Check if wallet address is admin
  if (user.wallet_address && adminAddresses.includes(user.wallet_address)) {
    return true;
  }
  
  // Check if email is admin
  if (user.email && adminEmails.includes(user.email)) {
    return true;
  }
  
  return false;
};
