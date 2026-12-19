import { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Bell, Bookmark, Box, Check, ChevronRight, GitCompareArrows, LineChart, Menu, PiggyBank, Play, Search, ShieldCheck, TrendingUp, X, Zap } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import BrandMark from "../components/BrandMark";

const features = [
  { icon: Search, title: "Price Tracking", text: "Monitor product prices across Amazon and Flipkart." },
  { icon: Bell, title: "Smart Alerts", text: "Get notified when prices drop to your target." },
  { icon: GitCompareArrows, title: "Compare Products", text: "See the differences and find the best deal." },
  { icon: LineChart, title: "Price History", text: "Follow price trends and make informed decisions." }
];
const steps = [
  { number: "01", title: "Add Product", text: "Paste a supported product URL to start tracking." },
  { number: "02", title: "Track Price", text: "Keep price updates and history together in one place." },
  { number: "03", title: "Get Alerts", text: "Set a target and know when the price reaches it." }
];

function DashboardPreview() {
  return <div className="preview-stage" aria-label="PricePulse dashboard preview">
    <div className="preview-orbit" />
    <div className="preview-window">
      <div className="preview-topbar"><span><BrandMark />PricePulse</span><div className="preview-search"><Search size={11} />Search products, paste URL...</div><Bell size={14} /><i>ST</i><small>Shopper</small></div>
      <div className="preview-body">
        <aside className="preview-sidebar"><b><BrandMark />PricePulse</b><span className="selected"><Box size={12} />Dashboard</span><span><Search size={12} />Track Product</span><span><Bookmark size={12} />Watchlist</span><span><Bell size={12} />Price Alerts</span><span><GitCompareArrows size={12} />Compare</span></aside>
        <div className="preview-content"><div className="preview-heading"><div><small>YOUR SHOPPING, IN SYNC</small><h3>Welcome back, Shopper <span>👋</span></h3><p>Track prices. Catch deals. Buy smarter.</p></div><div className="preview-deal"><Zap size={13} /><span><b>Great deal!</b><small>Watched product price dropped</small></span></div></div>
          <div className="preview-stats"><div><Box /><b>12</b><small>Tracked Products</small></div><div><Bookmark /><b>5</b><small>In Watchlist</small></div><div><Bell /><b>3</b><small>Active Alerts</small></div><div><PiggyBank /><b>₹1,250</b><small>Potential Savings</small></div></div>
          <div className="preview-panels"><div className="preview-chart-card"><b><TrendingUp size={12} />Price Trend Overview</b><div className="preview-chart"><div className="chart-y"><span>₹8k</span><span>₹6k</span><span>₹4k</span><span>₹2k</span></div><svg viewBox="0 0 500 135" preserveAspectRatio="none" aria-hidden="true"><defs><linearGradient id="previewArea" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#10b981" stopOpacity=".28"/><stop offset="1" stopColor="#10b981" stopOpacity="0"/></linearGradient></defs><path d="M0 85 C30 78 30 112 70 100 S115 70 148 81 S176 65 205 77 S250 55 278 65 S318 38 349 54 S386 64 411 71 S450 32 500 28 V135 H0Z" fill="url(#previewArea)"/><path d="M0 85 C30 78 30 112 70 100 S115 70 148 81 S176 65 205 77 S250 55 278 65 S318 38 349 54 S386 64 411 71 S450 32 500 28" fill="none" stroke="#10b981" strokeWidth="3"/></svg></div><div className="preview-dates"><span>Nov 1</span><span>Nov 8</span><span>Nov 15</span><span>Nov 22</span><span>Nov 30</span></div></div><div className="preview-recent"><b>Recently Tracked</b><span><i>📱</i><span>Smartphone<small>Amazon</small></span><strong>₹74,999</strong></span><span><i>📱</i><span>Galaxy phone<small>Flipkart</small></span><strong>₹79,999</strong></span><span><i>🎧</i><span>Wireless audio<small>Amazon</small></span><strong>₹24,990</strong></span></div></div>
        </div>
      </div>
      <div className="preview-caption"><span /> Dashboard preview</div>
    </div>
  </div>;
}

function LandingNav({ user }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const closeMenu = () => setMenuOpen(false);
  return <header className="landing-nav"><Link className="landing-brand" to={user ? "/dashboard" : "/"}><span className="landing-logo"><BrandMark /></span><b>Price<span>Pulse</span></b></Link><nav className={`landing-links ${menuOpen ? "mobile-open" : ""}`} aria-label="Main navigation"><a className="current" href="#home" onClick={closeMenu}>Home</a><a href="#features" onClick={closeMenu}>Features</a><a href="#how-it-works" onClick={closeMenu}>How It Works</a><a href="#about" onClick={closeMenu}>About</a></nav><button className="landing-menu-toggle" aria-label={menuOpen ? "Close navigation" : "Open navigation"} aria-expanded={menuOpen} onClick={() => setMenuOpen(!menuOpen)}>{menuOpen ? <X size={19} /> : <Menu size={19} />}</button><div className="landing-auth"><Link className="login-button" to="/login">Log In</Link><Link className="get-started-button" to="/register">Get Started <ArrowRight size={16} /></Link></div></header>;
}

export default function Home() {
  const { user } = useAuth();
  const startPath = user ? "/dashboard" : "/register";
  return <div className="landing-page" id="home">
    <LandingNav user={user} />
    <main>
      <section className="landing-hero">
        <div className="hero-copy">
          <div className="hero-badge"><Zap size={15} fill="currentColor" />Track <span>·</span> Compare <span>·</span> Save</div>
          <h1>Track Prices.<br /><span>Catch Deals.</span><br />Buy Smarter.</h1>
          <p>Monitor product prices, get price drop alerts, compare deals and make smarter buying decisions across Amazon &amp; Flipkart.</p>
          <div className="hero-actions"><Link className="button primary hero-primary" to={startPath}>Start Tracking Free <ArrowRight size={17} /></Link><a className="button secondary hero-secondary" href="#how-it-works"><span><Play size={13} fill="currentColor" /></span>Watch Demo</a></div>
          <div className="hero-benefits"><span><Check size={15} />Free to use</span><span><Check size={15} />Price alerts</span><span><Check size={15} />Multiple platforms</span></div>
        </div>
        <DashboardPreview />
      </section>

      <section className="landing-section features-section" id="features"><div className="section-kicker"><span />Powerful Features<span /></div><h2>Everything You Need to Save More</h2><p className="section-subtitle">Smart tools to track, compare and get the best deals.</p><div className="landing-feature-grid">{features.map(({ icon: Icon, title, text }) => <article className="landing-feature-card" key={title}><div className="landing-feature-icon"><Icon size={27} strokeWidth={2} /></div><h3>{title}</h3><p>{text}</p></article>)}</div></section>

      <section className="landing-section how-section" id="how-it-works"><div className="section-kicker"><span />Simple by design<span /></div><h2>How PricePulse Works</h2><p className="section-subtitle">Three simple steps from browsing to a better buy.</p><div className="steps-grid">{steps.map((step, index) => <article className="step-card" key={step.number}><span className="step-number">{step.number}</span>{index < steps.length - 1 && <ChevronRight className="step-arrow" size={19} />}<h3>{step.title}</h3><p>{step.text}</p></article>)}</div></section>

      <section className="about-section" id="about"><div className="about-icon"><ShieldCheck size={26} /></div><div><p className="section-kicker left-kicker">A smarter way to shop</p><h2>Shop Smarter. Spend Better.</h2><p>PricePulse helps shoppers make informed purchasing decisions by tracking product prices, monitoring price changes and identifying better buying opportunities.</p></div><Link className="about-link" to={startPath}>Start tracking <ArrowRight size={16} /></Link></section>
    </main>
    <footer className="landing-footer"><div className="footer-main"><Link className="landing-brand" to={user ? "/dashboard" : "/"}><span className="landing-logo"><BrandMark /></span><b>Price<span>Pulse</span></b></Link><p>Track prices, catch deals and shop with confidence.</p></div><nav className="footer-links" aria-label="Footer navigation"><a href="#home">Home</a><a href="#features">Features</a><a href="#about">About</a><Link to="/login">Login</Link></nav><p className="copyright">© {new Date().getFullYear()} PricePulse. All rights reserved.</p></footer>
  </div>;
}
