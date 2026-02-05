import Footer from '../components/Footer'

function About() {
  return (
    <>
      {/* Page Header */}
      <header className="page-header">
        <h1>About Kandyland</h1>
        <p>
          An amusement park horror animated series where candy-coated 
          fun meets terrifying animatronic nightmares.
        </p>
      </header>

      {/* The Series */}
      <section className="section" style={{ paddingTop: 0 }}>
        <div className="container">
          <div className="glass-card" style={{ padding: '48px' }}>
            <h2 style={{ marginBottom: '24px' }}>The Series</h2>
            <p style={{ marginBottom: '24px', fontSize: '1.1rem' }}>
              <strong>Kandyland</strong> is an animated horror web series created and produced by 
              GoldenLane Studio using Unreal Engine 5. The series follows the dark secrets hidden 
              within a seemingly cheerful amusement park, where animatronic characters like Kandy 
              Kangaroo and Suzy Snacktime harbor sinister mysteries.
            </p>
            <p style={{ marginBottom: '24px' }}>
              The pilot episode premiered in February 2025 on the official Kandyland YouTube channel, 
              showcasing stunning visuals and atmospheric horror that has captivated audiences worldwide.
            </p>
            
            {/* YouTube Embed */}
            <div className="video-container">
              <iframe
                src="https://www.youtube.com/embed/z3hNdmLv-DM"
                title="Kandyland Pilot Episode"
                frameBorder="0"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
              ></iframe>
            </div>
          </div>
        </div>
      </section>

      {/* Origin & History */}
      <section className="section">
        <div className="container">
          <div className="section-header">
            <h2>Origin & History</h2>
            <div className="divider"></div>
          </div>

          <div className="cards-grid">
            <div className="glass-card card">
              <div className="card-icon">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M12 2L2 7l10 5 10-5-10-5z"/>
                  <path d="M2 17l10 5 10-5"/>
                  <path d="M2 12l10 5 10-5"/>
                </svg>
              </div>
              <h3>Web3 Origins</h3>
              <p>
                Kandyland started as a Web3/NFT project in 2022-2023, co-founded by 
                Hopper and Finn. The project evolved to focus on 
                multimedia animation and gaming.
              </p>
            </div>

            <div className="glass-card card">
              <div className="card-icon">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <polygon points="23 7 16 12 23 17 23 7"/>
                  <rect x="1" y="5" width="15" height="14" rx="2" ry="2"/>
                </svg>
              </div>
              <h3>Animation Focus</h3>
              <p>
                The project pivoted to animation under GoldenLane Studio, leveraging 
                their expertise in high-quality horror animation and Unreal Engine 5 
                cinematics.
              </p>
            </div>

            <div className="glass-card card">
              <div className="card-icon">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/>
                  <polyline points="3.27 6.96 12 12.01 20.73 6.96"/>
                  <line x1="12" y1="22.08" x2="12" y2="12"/>
                </svg>
              </div>
              <h3>Future Development</h3>
              <p>
                A Kandyland game is currently in development, produced by GoldenLane 
                Studio. The series continues to expand with new episodes and content 
                planned.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Characters */}
      <section className="section">
        <div className="container">
          <div className="section-header">
            <h2>The Animatronics</h2>
            <div className="divider"></div>
            <p>
              Meet the characters that bring Kandyland to life — and death.
            </p>
          </div>
        </div>

        <div className="slider-container">
          <div className="slider-track">
            {/* First set */}
            <div className="slider-card">
              <img src="/Kandy_Kangaroo.png" alt="Kandy Kangaroo" className="slider-image" />
              <h3>Kandy Kangaroo</h3>
              <p>
                The charismatic 7-foot tall leader and mascot dressed as a ringmaster in red and gold. 
                A narcissist demanding perfection — when corrupted, his jaw unhinges and face-plates jitter.
              </p>
            </div>

            <div className="slider-card">
              <img src="/Suzy_Snacktime.png" alt="Suzy Snacktime" className="slider-image" />
              <h3>Suzy Snacktime</h3>
              <p>
                The most popular character — an 8-foot clown-like figure on roller skates. 
                Her jaw mechanism can drop to reveal rows of mechanical teeth. The betrayal of trust.
              </p>
            </div>

            <div className="slider-card">
              <img src="/Tooki_Toucan.png" alt="Tooki Toucan" className="slider-image" />
              <h3>Tooki Toucan</h3>
              <p>
                The park's 6'4" magician in a purple tuxedo with gold accents. 
                Uses misdirection and shadows — his corruption is subtle, focusing on silent stalking.
              </p>
            </div>

            <div className="slider-card">
              <img src="/Mr._Smiles.png" alt="Mr. Smiles" className="slider-image" />
              <h3>Mr. Smiles</h3>
              <p>
                The tallest at 9'2" — a giant clown with elongated, spring-like limbs. 
                The juggernaut with fluid, snake-like movement far faster than his frame suggests.
              </p>
            </div>

            {/* Duplicate set for seamless loop */}
            <div className="slider-card">
              <img src="/Kandy_Kangaroo.png" alt="Kandy Kangaroo" className="slider-image" />
              <h3>Kandy Kangaroo</h3>
              <p>
                The charismatic 7-foot tall leader and mascot dressed as a ringmaster in red and gold. 
                A narcissist demanding perfection — when corrupted, his jaw unhinges and face-plates jitter.
              </p>
            </div>

            <div className="slider-card">
              <img src="/Suzy_Snacktime.png" alt="Suzy Snacktime" className="slider-image" />
              <h3>Suzy Snacktime</h3>
              <p>
                The most popular character — an 8-foot clown-like figure on roller skates. 
                Her jaw mechanism can drop to reveal rows of mechanical teeth. The betrayal of trust.
              </p>
            </div>

            <div className="slider-card">
              <img src="/Tooki_Toucan.png" alt="Tooki Toucan" className="slider-image" />
              <h3>Tooki Toucan</h3>
              <p>
                The park's 6'4" magician in a purple tuxedo with gold accents. 
                Uses misdirection and shadows — his corruption is subtle, focusing on silent stalking.
              </p>
            </div>

            <div className="slider-card">
              <img src="/Mr._Smiles.png" alt="Mr. Smiles" className="slider-image" />
              <h3>Mr. Smiles</h3>
              <p>
                The tallest at 9'2" — a giant clown with elongated, spring-like limbs. 
                The juggernaut with fluid, snake-like movement far faster than his frame suggests.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Community Mission */}
      <section className="section">
        <div className="container">
          <div className="glass-card" style={{ padding: '48px', textAlign: 'center' }}>
            <h2 style={{ marginBottom: '16px' }}>About Kandytime</h2>
            <div className="divider"></div>
            <p style={{ maxWidth: '800px', margin: '0 auto 20px', fontSize: '1rem' }}>
              Kandytime is a grassroots organization born from the passion and creativity of our community. 
              We're dedicated to building a vibrant and inclusive space where people can connect, have fun, 
              and express themselves through exciting events and shared experiences.
            </p>
            <p style={{ maxWidth: '800px', margin: '0 auto 20px', fontSize: '0.95rem', color: 'var(--text-secondary)' }}>
              From art competitions and Twitch streams to game nights and special activities, our mission is 
              to bring joy, inspire creativity, and foster meaningful connections. We strive to make Kandytime 
              more than just an organization — it's a place where everyone feels welcome, involved, and empowered to contribute.
            </p>
            <p style={{ maxWidth: '800px', margin: '0 auto 24px', fontSize: '0.95rem', color: 'var(--text-secondary)' }}>
              At Kandytime, we believe that community is at the heart of everything we do. Together, we're creating 
              unforgettable memories and experiences. Join us and be part of something special!
            </p>
            <p style={{ fontSize: '1.1rem', fontWeight: '600', marginBottom: '24px' }}>
              Remember, keep smiling!
            </p>
            <div style={{ display: 'flex', gap: '16px', justifyContent: 'center', flexWrap: 'wrap' }}>
              <a 
                href="https://discord.com/invite/kandyland-io" 
                className="btn btn-primary"
                target="_blank"
                rel="noopener noreferrer"
              >
                Join Community
              </a>
              <a 
                href="https://x.com/kandylanders" 
                className="btn btn-secondary"
                target="_blank"
                rel="noopener noreferrer"
              >
                Follow @kandylanders
              </a>
            </div>
          </div>
        </div>
      </section>
      <Footer />
    </>
  )
}

export default About
