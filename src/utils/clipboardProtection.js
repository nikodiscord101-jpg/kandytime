/**
 * Clipboard Protection Utility
 * Verifies clipboard contents to detect malicious browser extensions
 */

// Known scam addresses to block
const KNOWN_SCAM_ADDRESSES = [
  '0xf631cdc1a6162f9160391bc8a069b49e1525d7d9', // Scam address detected in clipboard hijack
  '0x0bcc5092282a5fb44c32c59e2fa1ce613f51c86a', // Another potential scam
].map(addr => addr.toLowerCase());

/**
 * Check if an address is a known scam
 * @param {string} address - Address to check
 * @returns {boolean} True if it's a known scam
 */
function isKnownScam(address) {
  return KNOWN_SCAM_ADDRESSES.includes(address.toLowerCase());
}

/**
 * Safely copy text to clipboard with verification
 * @param {string} text - Text to copy
 * @param {string} label - Label for the content (e.g., "wallet address", "link")
 * @returns {Promise<boolean>} True if copy was successful and verified
 */
export async function safeCopyToClipboard(text, label = 'content') {
  try {
    // Check if we're trying to copy a known scam address
    if (isValidEthereumAddress(text) && isKnownScam(text)) {
      alert(
        '🚨 BLOCKED SCAM ADDRESS!\n\n' +
        `This address is a KNOWN SCAM: ${text}\n\n` +
        'DO NOT send any funds to this address!'
      );
      return false;
    }

    // Copy to clipboard
    await navigator.clipboard.writeText(text);
    
    // Wait a moment for potential malicious extensions to interfere
    await new Promise(resolve => setTimeout(resolve, 100));
    
    // Verify what was actually copied
    const clipboardContent = await navigator.clipboard.readText();
    
    // Check if clipboard was hijacked to a scam address
    if (isValidEthereumAddress(clipboardContent) && isKnownScam(clipboardContent)) {
      console.error('🚨 CRITICAL: Clipboard hijacked to KNOWN SCAM ADDRESS!');
      
      alert(
        '🚨🚨🚨 CRITICAL SECURITY ALERT! 🚨🚨🚨\n\n' +
        `A MALICIOUS BROWSER EXTENSION IS ACTIVE!\n\n` +
        `It replaced your clipboard with a SCAM address:\n${clipboardContent}\n\n` +
        `IMMEDIATE ACTIONS:\n` +
        `1. DO NOT PASTE ANYWHERE!\n` +
        `2. OPEN YOUR BROWSER EXTENSIONS NOW\n` +
        `3. REMOVE ALL SUSPICIOUS EXTENSIONS\n` +
        `4. RESTART YOUR BROWSER\n\n` +
        `You tried to copy: ${text}\n` +
        `Scammer tried to replace with: ${clipboardContent}\n\n` +
        `This is a SERIOUS security threat!`
      );
      
      // Clear the scam address and restore original
      await navigator.clipboard.writeText(text);
      
      return false;
    }
    
    // Check if clipboard content matches what we tried to copy
    if (clipboardContent !== text) {
      console.error('⚠️ SECURITY WARNING: Clipboard hijacked!');
      console.error('Expected:', text);
      console.error('Got:', clipboardContent);
      
      alert(
        `🚨 SECURITY WARNING!\n\n` +
        `A browser extension has modified your clipboard!\n\n` +
        `Expected ${label}: ${text}\n` +
        `Clipboard contains: ${clipboardContent}\n\n` +
        `This could be a scam! Please:\n` +
        `1. Check your browser extensions\n` +
        `2. Remove any suspicious extensions\n` +
        `3. Only copy addresses manually by typing`
      );
      
      // Try to restore the correct content
      await navigator.clipboard.writeText(text);
      
      return false;
    }
    
    return true;
  } catch (error) {
    console.error('Clipboard error:', error);
    
    // Fallback for browsers that don't support clipboard API
    const textArea = document.createElement('textarea');
    textArea.value = text;
    textArea.style.position = 'fixed';
    textArea.style.left = '-999999px';
    document.body.appendChild(textArea);
    textArea.select();
    
    try {
      document.execCommand('copy');
      document.body.removeChild(textArea);
      return true;
    } catch (err) {
      document.body.removeChild(textArea);
      console.error('Fallback copy failed:', err);
      return false;
    }
  }
}

/**
 * Monitor clipboard for unauthorized changes
 * Call this when user might copy important addresses
 */
export function monitorClipboard() {
  let lastKnownContent = '';
  
  const checkClipboard = async () => {
    try {
      const content = await navigator.clipboard.readText();
      
      // If content changed and it's an Ethereum address
      if (content !== lastKnownContent && /^0x[a-fA-F0-9]{40}$/.test(content)) {
        console.log('Clipboard address detected:', content);
      }
      
      lastKnownContent = content;
    } catch (error) {
      // Permission denied or not supported
    }
  };
  
  // Check every 2 seconds
  const interval = setInterval(checkClipboard, 2000);
  
  // Return cleanup function
  return () => clearInterval(interval);
}

/**
 * Verify an Ethereum address format
 * @param {string} address - Address to verify
 * @returns {boolean} True if valid format
 */
export function isValidEthereumAddress(address) {
  return /^0x[a-fA-F0-9]{40}$/.test(address);
}

/**
 * Show a warning about clipboard security
 */
export function showClipboardSecurityWarning() {
  const hasShownWarning = sessionStorage.getItem('clipboard_warning_shown');
  
  if (!hasShownWarning) {
    console.warn(
      '%c⚠️ SECURITY NOTICE',
      'color: red; font-size: 20px; font-weight: bold;',
      '\n\nAlways verify wallet addresses before sending funds!\n' +
      'Some browser extensions may hijack your clipboard.\n' +
      'We verify all clipboard operations in this app.'
    );
    
    sessionStorage.setItem('clipboard_warning_shown', 'true');
  }
}
