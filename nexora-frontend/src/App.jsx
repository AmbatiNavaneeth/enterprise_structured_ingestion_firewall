
import { Link } from "react-router-dom";
import "./App.css";

function App() {
  return (
    <main className="landing-page">
      <nav className="navbar">
        <Link to="/" className="brand">
          <span className="brand-icon">N</span>
          <span>Nexora AI</span>
        </Link>

        <div className="nav-links">
          <a href="#features">Features</a>
          <a href="#how-it-works">How it works</a>
        </div>

        <Link to="/chat" className="nav-button">
          Open Workspace <span>↗</span>
        </Link>
      </nav>

      <section className="hero-section">
        <div className="hero-content">
          <div className="eyebrow">
            <span className="status-dot"></span>
            AI-POWERED CUSTOMER SUPPORT
          </div>

          <h1>
            Nexora <span>AI.</span>
          </h1>

          <h2>Intelligent Customer Conversations.</h2>

          <p>
            Understand conversations. Deliver smarter support.
            Gain real-time insights with AI.
          </p>

          <Link to="/chat" className="primary-button">
            Get Started <span>→</span>
          </Link>

          <div className="hero-caption">
            <span>✦</span> Smarter conversations start here.
          </div>
        </div>

        <div className="animation-stage">
          <div className="glow glow-one"></div>
          <div className="glow glow-two"></div>

          <div className="orbit orbit-one"></div>
          <div className="orbit orbit-two"></div>

          <div className="floating-card card-left">
            <div className="mini-icon">✦</div>
            <div>
              <strong>Intent detected</strong>
              <small>Payment inquiry</small>
            </div>
            <span className="mini-check">✓</span>
          </div>

          <div className="floating-card card-right">
            <div className="mini-icon">◎</div>
            <div>
              <strong>Sentiment analysis</strong>
              <small>Customer is satisfied</small>
            </div>
            <span className="sentiment-dot"></span>
          </div>

          <div className="floating-card card-bottom">
            <div className="mini-icon">↗</div>
            <div>
              <strong>Live insights</strong>
              <small>Conversation analyzed</small>
            </div>
          </div>

          <div className="hero-orb">
            <div className="orb-inner">
              <div className="orb-core">N</div>
              <div className="orb-ring ring-one"></div>
              <div className="orb-ring ring-two"></div>
              <div className="orb-ring ring-three"></div>
              <span className="orb-spark spark-one">✦</span>
              <span className="orb-spark spark-two">✧</span>
              <span className="orb-spark spark-three">✦</span>
            </div>
          </div>
        </div>
      </section>

      <section className="features-section" id="features">
        <div className="section-heading">
          <span>WHAT NEXORA AI DOES</span>
          <h2>Support that understands more.</h2>
          <p>Turn every customer conversation into useful intelligence.</p>
        </div>

        <div className="feature-grid">
          <article className="feature-card">
            <div className="feature-icon">✦</div>
            <h3>Intelligent Classification</h3>
            <p>Automatically identify customer intent, risk and priority.</p>
          </article>

          <article className="feature-card">
            <div className="feature-icon">◷</div>
            <h3>Conversation Memory</h3>
            <p>Keep conversation context and understand customer follow-ups.</p>
          </article>

          <article className="feature-card">
            <div className="feature-icon">↗</div>
            <h3>Real-time Insights</h3>
            <p>See AI analysis and token usage as conversations happen.</p>
          </article>
        </div>
      </section>

      <section className="how-section" id="how-it-works">
        <span>HOW IT WORKS</span>
        <h2>From message to meaningful insight.</h2>
        <p>
          Customers send a message. Nexora AI understands it, analyzes it
          and generates a helpful response.
        </p>
        <Link to="/chat" className="primary-button">
          Try Nexora AI <span>→</span>
        </Link>
      </section>

      <footer className="footer">
        <Link to="/" className="brand">
          <span className="brand-icon">N</span>
          <span>Nexora AI</span>
        </Link>
        <p>Intelligent Customer Conversations.</p>
        <span>© 2026 Nexora AI</span>
      </footer>
    </main>
  );
}

export default App;
