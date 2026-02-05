import Footer from '../components/Footer'

function Game() {
  return (
    <>
      {/* Page Header */}
      <header className="page-header">
        <h1>Kandyland Game</h1>
        <p>
          An official single-player horror game in development by GoldenLane Studio.
          Outwit beloved characters and escape the park.
        </p>
      </header>

      {/* Development Status */}
      <section className="section" style={{ paddingTop: 0 }}>
        <div className="container">
          <div className="glass-card" style={{ padding: '48px', textAlign: 'center' }}>
            <div style={{ 
              width: '80px', 
              height: '80px', 
              margin: '0 auto 24px',
              background: 'var(--text-primary)',
              color: 'var(--bg-primary)',
              borderRadius: '20px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '2rem'
            }}>
              &#x2736;
            </div>
            <h2 style={{ marginBottom: '16px' }}>In Development</h2>
            <p style={{ maxWidth: '600px', margin: '0 auto 24px', fontSize: '1.1rem' }}>
              A Kandyland game is currently being produced by GoldenLane Studio. 
              It is a single-player horror game where you must outwit beloved characters to escape the park.
              The game is in a prerelease state with a release date to be announced.
            </p>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.95rem' }}>
              Follow official channels for announcements and updates.
            </p>
          </div>
        </div>
      </section>

      {/* What We Know */}
      <section className="section">
        <div className="container">
          <div className="section-header">
            <h2>What We Know</h2>
            <div className="divider"></div>
          </div>

          <div className="cards-grid">
            <div className="glass-card card">
              <div className="card-icon">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <polygon points="5 3 19 12 5 21 5 3"/>
                </svg>
              </div>
              <h3>GoldenLane Production</h3>
              <p>
                The game is being developed and published by GoldenLane Studio, the same team 
                behind the animated series.
              </p>
            </div>

            <div className="glass-card card">
              <div className="card-icon">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <rect x="2" y="3" width="20" height="14" rx="2" ry="2"/>
                  <line x1="8" y1="21" x2="16" y2="21"/>
                  <line x1="12" y1="17" x2="12" y2="21"/>
                </svg>
              </div>
              <h3>Unreal Engine</h3>
              <p>
                Given GoldenLane's expertise with Unreal Engine 5 for the 
                animated series, the game will likely leverage the same 
                technology for stunning graphics.
              </p>
            </div>

            <div className="glass-card card">
              <div className="card-icon">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/>
                </svg>
              </div>
              <h3>Horror Genre</h3>
              <p>
                The game is confirmed to be a single-player survival horror experience. 
                Players will need to solve puzzles and survive against the park's animatronics.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Stay Updated */}
      <section className="section">
        <div className="container">
          <div className="glass-card" style={{ padding: '48px', textAlign: 'center' }}>
            <h2 style={{ marginBottom: '16px' }}>Stay Updated</h2>
            <p style={{ maxWidth: '500px', margin: '0 auto 32px' }}>
              Follow official channels for game development news and announcements. 
              Join the community to discuss theories and expectations.
            </p>
            <div style={{ display: 'flex', gap: '16px', justifyContent: 'center', flexWrap: 'wrap' }}>
              <a 
                href="https://store.steampowered.com/app/2501620/Kandyland/" 
                className="btn btn-primary"
                target="_blank"
                rel="noopener noreferrer"
              >
                <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M12 2C6.48 2 2 6.48 2 12C2 17.52 6.48 22 12 22C17.52 22 22 17.52 22 12C22 6.48 17.52 2 12 2ZM12 20C7.59 20 4 16.41 4 12C4 7.59 7.59 4 12 4C16.41 4 20 7.59 20 12C20 16.41 16.41 20 12 20Z"/>
                </svg>
                View on Steam
              </a>
              <a 
                href="https://discord.com/invite/kandyland-io" 
                className="btn btn-secondary"
                target="_blank"
                rel="noopener noreferrer"
              >
                <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M20.317 4.37a19.791 19.791 0 0 0-4.885-1.515a.074.074 0 0 0-.079.037c-.21.375-.444.864-.608 1.25a18.27 18.27 0 0 0-5.487 0a12.64 12.64 0 0 0-.617-1.25a.077.077 0 0 0-.079-.037A19.736 19.736 0 0 0 3.677 4.37a.07.07 0 0 0-.032.027C.533 9.046-.32 13.58.099 18.057a.082.082 0 0 0 .031.057a19.9 19.9 0 0 0 5.993 3.03a.078.078 0 0 0 .084-.028a14.09 14.09 0 0 0 1.226-1.994a.076.076 0 0 0-.041-.106a13.107 13.107 0 0 1-1.872-.892a.077.077 0 0 1-.008-.128a10.2 10.2 0 0 0 .372-.292a.074.074 0 0 1 .077-.01c3.928 1.793 8.18 1.793 12.062 0a.074.074 0 0 1 .078.01c.12.098.246.198.373.292a.077.077 0 0 1-.006.127a12.299 12.299 0 0 1-1.873.892a.077.077 0 0 0-.041.107c.36.698.772 1.362 1.225 1.993a.076.076 0 0 0 .084.028a19.839 19.839 0 0 0 6.002-3.03a.077.077 0 0 0 .032-.054c.5-5.177-.838-9.674-3.549-13.66a.061.061 0 0 0-.031-.03zM8.02 15.33c-1.183 0-2.157-1.085-2.157-2.419c0-1.333.956-2.419 2.157-2.419c1.21 0 2.176 1.096 2.157 2.42c0 1.333-.956 2.418-2.157 2.418zm7.975 0c-1.183 0-2.157-1.085-2.157-2.419c0-1.333.955-2.419 2.157-2.419c1.21 0 2.176 1.096 2.157 2.42c0 1.333-.946 2.418-2.157 2.418z"/>
                </svg>
                Join Discord
              </a>
            </div>
          </div>
        </div>
      </section>
      <Footer />
    </>
  )
}

export default Game
