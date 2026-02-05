function Privacy() {
  return (
    <div className="page-container with-padding">
      <div className="legal-page">
        <h1>Privacy Policy</h1>
        <p className="last-updated">Last Updated: February 5, 2026</p>

        <section>
          <h2>1. Information We Collect</h2>
          <p>We collect information you provide directly to us when you:</p>
          <ul>
            <li>Create an account (email, username)</li>
            <li>Connect your wallet (wallet address)</li>
            <li>Participate in raffles</li>
            <li>Post on the forum</li>
          </ul>
        </section>

        <section>
          <h2>2. How We Use Your Information</h2>
          <p>We use the information we collect to:</p>
          <ul>
            <li>Provide and maintain our services</li>
            <li>Process raffle entries and award prizes</li>
            <li>Verify NFT ownership</li>
            <li>Communicate with you about updates</li>
            <li>Improve our platform</li>
          </ul>
        </section>

        <section>
          <h2>3. Blockchain Data</h2>
          <p>When you connect your wallet, we access publicly available blockchain data including:</p>
          <ul>
            <li>Your wallet address</li>
            <li>NFT ownership and transaction history</li>
            <li>Token balances</li>
          </ul>
          <p>This information is already public on the Ethereum blockchain.</p>
        </section>

        <section>
          <h2>4. Data Security</h2>
          <p>We implement appropriate security measures to protect your personal information. However, no method of transmission over the internet is 100% secure.</p>
        </section>

        <section>
          <h2>5. Third-Party Services</h2>
          <p>We use third-party services including:</p>
          <ul>
            <li>Supabase for database and authentication</li>
            <li>Alchemy for blockchain data</li>
            <li>OpenSea API for NFT marketplace data</li>
          </ul>
        </section>

        <section>
          <h2>6. Your Rights</h2>
          <p>You have the right to:</p>
          <ul>
            <li>Access your personal data</li>
            <li>Request deletion of your account</li>
            <li>Update your information</li>
            <li>Opt-out of communications</li>
          </ul>
        </section>

        <section>
          <h2>7. Children's Privacy</h2>
          <p>Our service is not intended for users under 13 years of age. We do not knowingly collect information from children under 13.</p>
        </section>

        <section>
          <h2>8. Changes to This Policy</h2>
          <p>We may update this Privacy Policy from time to time. We will notify you of any changes by posting the new policy on this page.</p>
        </section>

        <section>
          <h2>9. Contact Us</h2>
          <p>If you have questions about this Privacy Policy, please contact us through our Contact page.</p>
        </section>
      </div>
    </div>
  );
}

export default Privacy;
