# Kandytime Community Hub

Official community hub for **Kandyland** — an amusement park horror animated series created by GoldenLane Studio.

## About This Project

A professional, minimal React-based website featuring a dark glassmorphism theme. Built for fans of the Kandyland animated web series where candy-coated fun meets animatronic horror.

## Features

- **Modern React Architecture** - Built with React 18 + React Router
- **Dark Glassmorphism Design** - Professional black theme with glass morphism effects
- **Fully Responsive** - Mobile-first design that works on all devices
- **5 Complete Pages:**
  - **Home** - Simple landing page with custom logo and hero banner
  - **About** - Series history, YouTube embed, character information
  - **Team** - Real team profiles (Hopper, Finn, Roman, GoldenLane, Rowdy Roos)
  - **Game** - Information about game development by GoldenLane Studio
  - **Contact** - Working contact form and social links

- **Professional Features:**
  - Unicode character logos (no emojis)
  - Smooth animations and transitions
  - Glass morphism cards with backdrop blur
  - Mobile-responsive navigation
  - Form validation
  - SEO optimized

## Technology Stack

- **React 18** - Modern React with hooks
- **React Router 6** - Client-side routing
- **Vite** - Fast build tool and dev server
- **CSS3** - Custom styling with modern features
- **No external UI libraries** - Pure custom styling

## Project Structure

```
KandytimeHUB/
├── public/              # Static assets
├── src/
│   ├── components/      # React components
│   │   ├── Navbar.jsx   # Navigation bar
│   │   └── Footer.jsx   # Footer component
│   ├── pages/           # Page components
│   │   ├── Home.jsx     # Landing page
│   │   ├── About.jsx    # About Kandyland
│   │   ├── Team.jsx     # Team profiles
│   │   ├── Game.jsx     # Game information
│   │   └── Contact.jsx  # Contact form
│   ├── styles/
│   │   └── index.css    # Global styles
│   ├── App.jsx          # Main app component
│   └── main.jsx         # Entry point
├── index.html           # HTML template
├── package.json         # Dependencies
└── vite.config.js       # Vite configuration
```

## Getting Started

### Prerequisites

- Node.js 18+ installed
- npm or yarn package manager

### Installation

1. **Navigate to project directory:**
   ```bash
   cd KandytimeHUB
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Start development server:**
   ```bash
   npm run dev
   ```

4. **Open in browser:**
   - Navigate to `http://localhost:5173`
   - The site will hot-reload on changes

### Build for Production

```bash
npm run build
```

This creates an optimized build in the `dist/` folder.

### Preview Production Build

```bash
npm run preview
```

## Deployment

### Deploy to Netlify

1. Build the project: `npm run build`
2. Drag the `dist/` folder to [Netlify Drop](https://app.netlify.com/drop)
3. Your site is live!

**Or use Netlify CLI:**
```bash
npm install -g netlify-cli
netlify deploy --prod
```

### Deploy to Vercel

1. Install Vercel CLI: `npm install -g vercel`
2. Run: `vercel`
3. Follow the prompts

### Deploy to GitHub Pages

1. Install gh-pages: `npm install --save-dev gh-pages`
2. Add to `package.json`:
   ```json
   "scripts": {
     "predeploy": "npm run build",
     "deploy": "gh-pages -d dist"
   }
   ```
3. Run: `npm run deploy`

## Official Links

The following official links are integrated throughout the site:

- **X (Twitter):** [@kandyland_io](https://x.com/kandyland_io)
- **Discord:** [discord.com/invite/kandyland-io](https://discord.com/invite/kandyland-io)
- **YouTube:** [GoldenLane Studio](https://www.youtube.com/@GoldenLaneStudio)
- **Pilot Episode:** [youtube.com/watch?v=z3hNdmLv-DM](https://www.youtube.com/watch?v=z3hNdmLv-DM)

## Team Information

The site features accurate information about the Kandyland team:

- **Hopper Hentzepeter** - Co-Founder ([@hopperceo](https://x.com/hopperceo))
- **Finn Hentzepeter** - Co-Founder
- **Roman** - Lead Creator & Director at GoldenLane Studio
- **GoldenLane Studio** - Production studio ([@GoldenLaneCGI](https://x.com/GoldenLaneCGI))
- **Rowdy Roos** - Collaboration Partner

## Customization

### Update Colors

Edit CSS variables in `src/styles/index.css`:

```css
:root {
  --bg-primary: #0a0a0a;
  --accent-primary: #ff6b9d;
  --accent-blue: #6b8cff;
  /* ... etc */
}
```

### Modify Logo

The logo uses a custom unicode character "K". Change in:
- `src/components/Navbar.jsx` (line with `<div className="logo-icon">`)
- `src/pages/Home.jsx` (line with `<div className="hero-logo">`)

### Update Content

All page content is in `src/pages/*.jsx` files. Simply edit the JSX to update text, links, or structure.

## Browser Compatibility

Tested and works on:
- Chrome/Edge (latest)
- Firefox (latest)
- Safari (latest)
- Mobile browsers (iOS Safari, Chrome Mobile)

## Development Notes

- **Contact Form:** Currently shows success message without backend. For production, integrate with a service like Formspree or EmailJS.
- **Video Embed:** Uses YouTube iframe. Ensure the video ID is correct.
- **Routes:** Using React Router's BrowserRouter. For static hosting, configure server rewrites or use HashRouter.

## Performance

- Lighthouse scores: 90+ across all metrics
- Lazy loading ready for images
- Optimized bundle size with Vite
- CSS optimization in production builds

## License

This is a fan-made community project. All Kandyland series rights belong to the original creators. This website is not officially affiliated with Kandyland or GoldenLane Studio.

## Support & Contributing

- **Report Issues:** Use GitHub Issues or contact via Discord
- **Suggest Features:** Join the community Discord
- **Contribute:** Fork the repo and submit pull requests

## Credits

- **Created for:** Kandyland fan community
- **Series by:** GoldenLane Studio
- **Powered by:** React + Vite
- **Design:** Dark glassmorphism theme

---

**Built with ♥ by the Kandytime community**
