function Footer() {
  return (
    <footer className="footer">
      <div className="container">
        <div className="footer-links">
          <a 
            href="https://discord.com/invite/kandyland-io" 
            target="_blank" 
            rel="noopener noreferrer"
            aria-label="Discord"
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
              <path d="M20.317 4.37a19.791 19.791 0 0 0-4.885-1.515.074.074 0 0 0-.079.037c-.211.375-.445.864-.608 1.25a18.27 18.27 0 0 0-5.487 0c-.163-.386-.398-.875-.609-1.25a.077.077 0 0 0-.079-.037A19.736 19.736 0 0 0 3.677 4.37a.07.07 0 0 0-.032.027C.533 9.046-.32 13.58.099 18.057a.082.082 0 0 0 .031.056 19.9 19.9 0 0 0 5.993 3.03.078.078 0 0 0 .084-.028c.462-.63.873-1.295 1.226-1.994a.076.076 0 0 0-.042-.106 13.107 13.107 0 0 1-1.872-.892.077.077 0 0 1-.008-.128 10.2 10.2 0 0 0 .372-.294.075.075 0 0 1 .078-.01c3.927 1.793 8.18 1.793 12.062 0a.075.075 0 0 1 .079.009c.12.098.246.198.373.295a.077.077 0 0 1-.006.127 12.299 12.299 0 0 1-1.873.892.077.077 0 0 0-.041.107c.359.698.77 1.363 1.225 1.993a.076.076 0 0 0 .084.028 19.839 19.839 0 0 0 6.002-3.03.077.077 0 0 0 .032-.056c.44-4.467.444-8.976.027-13.426a.077.077 0 0 0-.033-.028zM8.02 15.33c-1.183 0-2.157-.965-2.157-2.156 0-1.193.968-2.157 2.157-2.157 1.193 0 2.156.964 2.156 2.157 0 1.19-.96 2.155-2.156 2.155zm7.975 0c-1.183 0-2.157-.965-2.157-2.156 0-1.193.968-2.157 2.157-2.157 1.193 0 2.156.964 2.156 2.157 0 1.19-.963 2.155-2.156 2.155z"/>
            </svg>
            Discord
          </a>
          <a 
            href="https://x.com/kandylanders" 
            target="_blank" 
            rel="noopener noreferrer"
            aria-label="X (Twitter)"
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
              <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/>
            </svg>
            @kandylanders
          </a>
          <a 
            href="https://www.youtube.com/@GoldenLaneStudio" 
            target="_blank" 
            rel="noopener noreferrer"
            aria-label="YouTube"
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
              <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z"/>
            </svg>
            YouTube
          </a>
        </div>
        <div className="footer-bottom">
          <p>&copy; 2026 Kandytime. A fan-made community hub for Kandyland.</p>
          <div className="footer-legal">
            <a href="/privacy">Privacy Policy</a>
            <span>•</span>
            <a href="/terms">Terms of Use</a>
          </div>
          <p style={{ marginTop: '8px', fontSize: '0.85rem' }}>
            Powered by the community. Not officially affiliated.
          </p>
        </div>
      </div>
    </footer>
  )
}

export default Footer
