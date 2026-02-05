import { useState } from 'react'
import Footer from '../components/Footer'

function Contact() {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    subject: '',
    message: ''
  })
  const [status, setStatus] = useState('')

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    })
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    setStatus('sending')
    
    // Simulate form submission
    setTimeout(() => {
      setStatus('success')
      setFormData({ name: '', email: '', subject: '', message: '' })
      
      setTimeout(() => setStatus(''), 5000)
    }, 1500)
  }

  return (
    <>
      {/* Page Header */}
      <header className="page-header">
        <h1>Contact</h1>
        <p>
          Get in touch with the Kandytime community or connect through official channels.
        </p>
      </header>

      {/* Contact Methods */}
      <section className="section" style={{ paddingTop: 0 }}>
        <div className="container">
          <div className="cards-grid">
            <a 
              href="https://discord.com/invite/kandyland-io" 
              className="glass-card card"
              target="_blank"
              rel="noopener noreferrer"
              style={{ textDecoration: 'none' }}
            >
              <div className="card-icon">
                <svg width="32" height="32" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M20.317 4.37a19.791 19.791 0 0 0-4.885-1.515.074.074 0 0 0-.079.037c-.211.375-.445.864-.608 1.25a18.27 18.27 0 0 0-5.487 0c-.163-.386-.398-.875-.609-1.25a.077.077 0 0 0-.079-.037A19.736 19.736 0 0 0 3.677 4.37a.07.07 0 0 0-.032.027C.533 9.046-.32 13.58.099 18.057a.082.082 0 0 0 .031.056 19.9 19.9 0 0 0 5.993 3.03.078.078 0 0 0 .084-.028c.462-.63.873-1.295 1.226-1.994a.076.076 0 0 0-.042-.106 13.107 13.107 0 0 1-1.872-.892.077.077 0 0 1-.008-.128 10.2 10.2 0 0 0 .372-.294.075.075 0 0 1 .078-.01c3.927 1.793 8.18 1.793 12.062 0a.075.075 0 0 1 .079.009c.12.098.246.198.373.295a.077.077 0 0 1-.006.127 12.299 12.299 0 0 1-1.873.892.077.077 0 0 0-.041.107c.359.698.77 1.363 1.225 1.993a.076.076 0 0 0 .084.028 19.839 19.839 0 0 0 6.002-3.03.077.077 0 0 0 .032-.056c.44-4.467.444-8.976.027-13.426a.077.077 0 0 0-.033-.028zM8.02 15.33c-1.183 0-2.157-.965-2.157-2.156 0-1.193.968-2.157 2.157-2.157 1.193 0 2.156.964 2.156 2.157 0 1.19-.96 2.155-2.156 2.155zm7.975 0c-1.183 0-2.157-.965-2.157-2.156 0-1.193.968-2.157 2.157-2.157 1.193 0 2.156.964 2.156 2.157 0 1.19-.963 2.155-2.156 2.155z"/>
                </svg>
              </div>
              <h3>Discord</h3>
              <p>
                Join the community server for real-time discussions, events, 
                and direct interaction with fellow fans.
              </p>
            </a>

            <a 
              href="https://x.com/kandylanders" 
              className="glass-card card"
              target="_blank"
              rel="noopener noreferrer"
              style={{ textDecoration: 'none' }}
            >
              <div className="card-icon">
                <svg width="28" height="28" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/>
                </svg>
              </div>
              <h3>X (Twitter)</h3>
              <p>
                Follow @kandylanders for community updates and 
                highlights. DM for quick inquiries.
              </p>
            </a>

            <a 
              href="https://www.youtube.com/@GoldenLaneStudio" 
              className="glass-card card"
              target="_blank"
              rel="noopener noreferrer"
              style={{ textDecoration: 'none' }}
            >
              <div className="card-icon">
                <svg width="32" height="24" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z"/>
                </svg>
              </div>
              <h3>YouTube</h3>
              <p>
                Watch Kandyland content on GoldenLane Studio's channel. 
                Subscribe for episode releases and updates.
              </p>
            </a>
          </div>
        </div>
      </section>

      {/* Contact Form */}
      <section className="section">
        <div className="container">
          <div className="glass-card" style={{ padding: '48px' }}>
            <div className="section-header" style={{ marginBottom: '40px' }}>
              <h2>Send a Message</h2>
              <div className="divider"></div>
              <p>Have a question or suggestion? We'd love to hear from you.</p>
            </div>

            <form className="form-container" onSubmit={handleSubmit}>
              <div className="form-group">
                <label htmlFor="name">Name</label>
                <input
                  type="text"
                  id="name"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  required
                  placeholder="Your name"
                />
              </div>

              <div className="form-group">
                <label htmlFor="email">Email</label>
                <input
                  type="email"
                  id="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  required
                  placeholder="your.email@example.com"
                />
              </div>

              <div className="form-group">
                <label htmlFor="subject">Subject</label>
                <input
                  type="text"
                  id="subject"
                  name="subject"
                  value={formData.subject}
                  onChange={handleChange}
                  required
                  placeholder="What is this about?"
                />
              </div>

              <div className="form-group">
                <label htmlFor="message">Message</label>
                <textarea
                  id="message"
                  name="message"
                  value={formData.message}
                  onChange={handleChange}
                  required
                  placeholder="Your message..."
                ></textarea>
              </div>

              <div style={{ textAlign: 'center' }}>
                <button 
                  type="submit" 
                  className="btn btn-primary"
                  disabled={status === 'sending'}
                  style={{ minWidth: '200px' }}
                >
                  {status === 'sending' ? 'Sending...' : 'Send Message'}
                </button>
              </div>

              {status === 'success' && (
                <p style={{ 
                  textAlign: 'center', 
                  marginTop: '20px', 
                  color: 'var(--accent-primary)',
                  fontWeight: '500'
                }}>
                  Message sent successfully. We'll get back to you soon.
                </p>
              )}
            </form>
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="section">
        <div className="container">
          <div className="section-header">
            <h2>Frequently Asked Questions</h2>
            <div className="divider"></div>
          </div>

          <div style={{ maxWidth: '800px', margin: '0 auto' }}>
            <div className="glass-card" style={{ padding: '24px', marginBottom: '16px' }}>
              <h3 style={{ marginBottom: '12px', fontSize: '1.1rem' }}>How can I join the community?</h3>
              <p style={{ fontSize: '0.95rem' }}>
                Join our Discord server at discord.com/invite/kandyland-io and introduce yourself. 
                Follow @kandyland_io on X to stay updated on community news and events.
              </p>
            </div>

            <div className="glass-card" style={{ padding: '24px', marginBottom: '16px' }}>
              <h3 style={{ marginBottom: '12px', fontSize: '1.1rem' }}>Is Kandytime officially affiliated with the creators?</h3>
              <p style={{ fontSize: '0.95rem' }}>
                Kandytime is a fan-made community hub. We are not officially affiliated with 
                Kandyland creators or GoldenLane Studio, but we respect and support their work.
              </p>
            </div>

            <div className="glass-card" style={{ padding: '24px', marginBottom: '16px' }}>
              <h3 style={{ marginBottom: '12px', fontSize: '1.1rem' }}>Where can I watch Kandyland?</h3>
              <p style={{ fontSize: '0.95rem' }}>
                The pilot episode and related content are available on the official Kandyland 
                YouTube channel and GoldenLane Studio's channel.
              </p>
            </div>

            <div className="glass-card" style={{ padding: '24px' }}>
              <h3 style={{ marginBottom: '12px', fontSize: '1.1rem' }}>When will the game be released?</h3>
              <p style={{ fontSize: '0.95rem' }}>
                No official release date has been announced. The game is in development by 
                GoldenLane Studio. Follow official channels for updates.
              </p>
            </div>
          </div>
        </div>
      </section>
      <Footer />
    </>
  )
}

export default Contact
