import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Button } from '../components/ui/button';
import { Badge } from '../components/ui/badge';
import { Moon, Sun, FileText, Shield, Users, Zap, CheckCircle, ArrowRight, Github, Twitter, Globe } from 'lucide-react';

const LandingPage = ({ darkMode, setDarkMode }) => {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    setIsVisible(true);
  }, []);

  const features = [
    {
      icon: FileText,
      title: 'Rich TOS Editor',
      description: 'Create professional Terms of Service documents with our intuitive markdown editor and live preview.',
    },
    {
      icon: Shield,
      title: 'Verifiable Identity',
      description: 'Signers connect Discord, Twitter, and crypto wallets to create a tamper-proof identity record.',
    },
    {
      icon: Users,
      title: 'Social Verification',
      description: 'Build trust through multiple identity layers including social accounts and wallet ownership.',
    },
    {
      icon: Zap,
      title: 'Instant Signing',
      description: 'Fast, seamless signature process with real-time verification and immediate confirmation.',
    },
  ];

  const benefits = [
    'Create unlimited TOS documents',
    'Multiple identity verification methods',
    'Public or private signature records',
    'Real-time signing notifications',
    'Comprehensive signature analytics',
    'API access for integrations',
  ];

  return (
    <div className="landing-page">
      {/* Header */}
      <header className="landing-header">
        <div className="container">
          <nav className="landing-nav">
            <div className="nav-brand">
              <FileText className="brand-icon" />
              <span className="brand-text">SignFi</span>
            </div>
            <div className="nav-actions">
              <Button
                onClick={() => setDarkMode(!darkMode)}
                variant="ghost"
                size="sm"
                className="theme-toggle"
                data-testid="landing-theme-toggle"
              >
                {darkMode ? <Sun size={16} /> : <Moon size={16} />}
              </Button>
              <Link to="/create">
                <Button data-testid="header-get-started-btn">Get Started</Button>
              </Link>
            </div>
          </nav>
        </div>
      </header>

      {/* Hero Section */}
      <section className="hero-section">
        <div className="container">
          <div className={`hero-content ${isVisible ? 'animate-fade-in' : ''}`}>
            <div className="hero-text">
              <Badge className="hero-badge" data-testid="hero-badge">
                ✨ Digital Agreement Platform
              </Badge>
              <h1 className="hero-title" data-testid="hero-title">
                Create, Share, and{' '}
                <span className="hero-highlight">Digitally Sign</span>{' '}
                Terms of Service
              </h1>
              <p className="hero-description" data-testid="hero-description">
                Build legally verifiable agreements with multi-layer identity verification. 
                Connect social accounts and crypto wallets to create tamper-proof signature records 
                that can be referenced publicly or privately.
              </p>
              <div className="hero-actions">
                <Link to="/create">
                  <Button size="lg" className="cta-primary" data-testid="hero-get-started-btn">
                    <FileText size={18} />
                    Create Your First TOS
                  </Button>
                </Link>
                <Link to="/dashboard">
                  <Button variant="outline" size="lg" className="cta-secondary" data-testid="hero-dashboard-btn">
                    View Dashboard
                    <ArrowRight size={16} />
                  </Button>
                </Link>
              </div>
              <div className="hero-stats">
                <div className="stat">
                  <span className="stat-number">1,247</span>
                  <span className="stat-label">Agreements Created</span>
                </div>
                <div className="stat">
                  <span className="stat-number">3,842</span>
                  <span className="stat-label">Signatures Collected</span>
                </div>
                <div className="stat">
                  <span className="stat-number">99.9%</span>
                  <span className="stat-label">Verification Rate</span>
                </div>
              </div>
            </div>
            <div className="hero-visual">
              <div className="visual-container">
                <div className="tos-preview-card">
                  <div className="card-header">
                    <div className="card-dots">
                      <span></span><span></span><span></span>
                    </div>
                    <div className="card-title">Terms of Service</div>
                  </div>
                  <div className="card-content">
                    <div className="content-line"></div>
                    <div className="content-line short"></div>
                    <div className="content-line"></div>
                    <div className="content-line medium"></div>
                  </div>
                  <div className="card-footer">
                    <div className="signature-section">
                      <div className="signature-icons">
                        <div className="signature-icon discord">D</div>
                        <div className="signature-icon twitter">X</div>
                        <div className="signature-icon wallet">W</div>
                      </div>
                      <div className="signature-text">Identity Verified</div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="features-section">
        <div className="container">
          <div className="section-header">
            <h2 className="section-title" data-testid="features-title">
              Powerful Features for Modern Agreements
            </h2>
            <p className="section-description">
              Everything you need to create, share, and manage digitally signed agreements
              with verifiable identity records.
            </p>
          </div>
          <div className="features-grid">
            {features.map((feature, index) => {
              const Icon = feature.icon;
              return (
                <div key={index} className="feature-card" data-testid={`feature-${index}`}>
                  <div className="feature-icon">
                    <Icon size={24} />
                  </div>
                  <h3 className="feature-title">{feature.title}</h3>
                  <p className="feature-description">{feature.description}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* How It Works Section */}
      <section className="how-it-works-section">
        <div className="container">
          <div className="section-header">
            <h2 className="section-title">How SignFi Works</h2>
            <p className="section-description">
              Simple three-step process to create verifiable digital agreements
            </p>
          </div>
          <div className="steps-container">
            <div className="step">
              <div className="step-number">1</div>
              <div className="step-content">
                <h3>Create Agreement</h3>
                <p>Use our markdown editor to craft your Terms of Service with live preview.</p>
              </div>
            </div>
            <div className="step">
              <div className="step-number">2</div>
              <div className="step-content">
                <h3>Share & Invite</h3>
                <p>Share your agreement link for others to review and digitally sign.</p>
              </div>
            </div>
            <div className="step">
              <div className="step-number">3</div>
              <div className="step-content">
                <h3>Verify & Sign</h3>
                <p>Signers connect their identity through social accounts and wallets.</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Benefits Section */}
      <section className="benefits-section">
        <div className="container">
          <div className="benefits-content">
            <div className="benefits-text">
              <h2 className="section-title">Why Choose SignFi?</h2>
              <p className="section-description">
                Built for the modern web with verifiable identity and blockchain technology.
              </p>
              <div className="benefits-list">
                {benefits.map((benefit, index) => (
                  <div key={index} className="benefit-item" data-testid={`benefit-${index}`}>
                    <CheckCircle size={18} className="benefit-icon" />
                    <span>{benefit}</span>
                  </div>
                ))}
              </div>
              <div className="benefits-cta">
                <Link to="/create">
                  <Button size="lg" data-testid="benefits-get-started-btn">
                    Get Started Free
                  </Button>
                </Link>
              </div>
            </div>
            <div className="benefits-visual">
              <div className="identity-verification-demo">
                <div className="demo-card">
                  <div className="demo-header">Identity Verification</div>
                  <div className="demo-connections">
                    <div className="connection-item verified">
                      <span className="connection-icon">🎮</span>
                      <span>Discord Connected</span>
                      <CheckCircle size={14} className="verified-icon" />
                    </div>
                    <div className="connection-item verified">
                      <span className="connection-icon">🐦</span>
                      <span>Twitter Connected</span>
                      <CheckCircle size={14} className="verified-icon" />
                    </div>
                    <div className="connection-item verified">
                      <span className="connection-icon">💰</span>
                      <span>Wallet Connected</span>
                      <CheckCircle size={14} className="verified-icon" />
                    </div>
                  </div>
                  <div className="demo-status">
                    <div className="status-badge">✅ Identity Verified</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="cta-section">
        <div className="container">
          <div className="cta-content">
            <h2 className="cta-title">Ready to Create Your First Agreement?</h2>
            <p className="cta-description">
              Join thousands of users creating verifiable digital agreements with SignFi.
            </p>
            <div className="cta-actions">
              <Link to="/create">
                <Button size="lg" className="cta-button" data-testid="final-cta-btn">
                  <FileText size={18} />
                  Start Creating Now
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="landing-footer">
        <div className="container">
          <div className="footer-content">
            <div className="footer-brand">
              <div className="brand">
                <FileText size={24} />
                <span>SignFi</span>
              </div>
              <p>Digital agreement platform with verifiable identity.</p>
            </div>
            <div className="footer-links">
              <div className="link-group">
                <h4>Product</h4>
                <Link to="/create">Create TOS</Link>
                <Link to="/dashboard">Dashboard</Link>
              </div>
              <div className="link-group">
                <h4>Connect</h4>
                <a href="#" className="social-link">
                  <Github size={16} />
                  GitHub
                </a>
                <a href="#" className="social-link">
                  <Twitter size={16} />
                  Twitter
                </a>
                <a href="#" className="social-link">
                  <Globe size={16} />
                  Website
                </a>
              </div>
            </div>
          </div>
          <div className="footer-bottom">
            <p>&copy; 2024 SignFi. All rights reserved.</p>
          </div>
        </div>
      </footer>

      <style jsx>{`
        .landing-page {
          min-height: 100vh;
          background: var(--color-background);
        }

        /* Header */
        .landing-header {
          position: fixed;
          top: 0;
          left: 0;
          right: 0;
          z-index: 50;
          background: rgba(var(--color-surface-elevated-rgb, 248, 250, 252), 0.85);
          backdrop-filter: blur(12px);
          border-bottom: 1px solid var(--color-border);
        }

        .dark .landing-header {
          background: rgba(30, 41, 59, 0.85);
        }

        .landing-nav {
          display: flex;
          align-items: center;
          justify-content: space-between;
          height: 70px;
        }

        .nav-brand {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          font-family: 'Space Grotesk', sans-serif;
          font-weight: 700;
          font-size: 1.5rem;
        }

        .brand-icon {
          color: var(--color-primary);
        }

        .brand-text {
          background: linear-gradient(135deg, var(--color-primary), var(--color-accent));
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
        }

        .nav-actions {
          display: flex;
          align-items: center;
          gap: 1rem;
        }

        /* Hero Section */
        .hero-section {
          padding: 120px 0 80px;
          background: linear-gradient(135deg, 
            rgba(59, 130, 246, 0.02) 0%, 
            rgba(139, 92, 246, 0.02) 100%
          );
          position: relative;
          overflow: hidden;
        }

        .hero-section::before {
          content: '';
          position: absolute;
          top: 0;
          left: 0;
          right: 0;
          bottom: 0;
          background: radial-gradient(circle at 20% 20%, rgba(59, 130, 246, 0.1) 0%, transparent 50%),
                      radial-gradient(circle at 80% 80%, rgba(139, 92, 246, 0.1) 0%, transparent 50%);
          pointer-events: none;
        }

        .hero-content {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 4rem;
          align-items: center;
          position: relative;
          z-index: 1;
        }

        .hero-badge {
          background: rgba(59, 130, 246, 0.1);
          color: var(--color-primary);
          border: 1px solid rgba(59, 130, 246, 0.2);
          margin-bottom: 1.5rem;
          display: inline-flex;
        }

        .hero-title {
          font-size: 3.5rem;
          font-weight: 800;
          line-height: 1.1;
          margin-bottom: 1.5rem;
          font-family: 'Space Grotesk', sans-serif;
        }

        .hero-highlight {
          background: linear-gradient(135deg, var(--color-primary), var(--color-accent));
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
        }

        .hero-description {
          font-size: 1.25rem;
          color: var(--color-text-secondary);
          line-height: 1.6;
          margin-bottom: 2.5rem;
          max-width: 90%;
        }

        .hero-actions {
          display: flex;
          gap: 1rem;
          margin-bottom: 3rem;
        }

        .cta-primary {
          background: linear-gradient(135deg, var(--color-primary), var(--color-primary-hover));
          border: none;
        }

        .cta-primary:hover {
          transform: translateY(-2px);
          box-shadow: var(--shadow-lg);
        }

        .cta-secondary {
          border-color: var(--color-border);
        }

        .hero-stats {
          display: flex;
          gap: 2rem;
        }

        .stat {
          display: flex;
          flex-direction: column;
          gap: 0.25rem;
        }

        .stat-number {
          font-size: 1.5rem;
          font-weight: 700;
          color: var(--color-primary);
          font-family: 'Space Grotesk', sans-serif;
        }

        .stat-label {
          font-size: 0.875rem;
          color: var(--color-text-muted);
        }

        /* Hero Visual */
        .hero-visual {
          position: relative;
          display: flex;
          justify-content: center;
          align-items: center;
        }

        .visual-container {
          position: relative;
          width: 100%;
          max-width: 400px;
        }

        .tos-preview-card {
          background: var(--color-surface-elevated);
          border: 1px solid var(--color-border);
          border-radius: 1rem;
          overflow: hidden;
          box-shadow: var(--shadow-xl);
          transform: rotate(-2deg);
          transition: all var(--transition-normal);
        }

        .tos-preview-card:hover {
          transform: rotate(0deg) scale(1.02);
        }

        .card-header {
          padding: 1rem;
          border-bottom: 1px solid var(--color-border);
          display: flex;
          align-items: center;
          justify-content: space-between;
        }

        .card-dots {
          display: flex;
          gap: 0.5rem;
        }

        .card-dots span {
          width: 10px;
          height: 10px;
          border-radius: 50%;
          background: var(--color-text-muted);
        }

        .card-title {
          font-weight: 600;
          color: var(--color-text-primary);
        }

        .card-content {
          padding: 1.5rem;
        }

        .content-line {
          height: 8px;
          background: var(--color-surface);
          border-radius: 4px;
          margin-bottom: 0.75rem;
        }

        .content-line.short {
          width: 60%;
        }

        .content-line.medium {
          width: 80%;
        }

        .card-footer {
          padding: 1rem;
          background: rgba(59, 130, 246, 0.05);
          border-top: 1px solid var(--color-border);
        }

        .signature-section {
          display: flex;
          align-items: center;
          justify-content: space-between;
        }

        .signature-icons {
          display: flex;
          gap: 0.5rem;
        }

        .signature-icon {
          width: 24px;
          height: 24px;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 0.75rem;
          font-weight: 600;
          color: white;
        }

        .signature-icon.discord {
          background: #5865F2;
        }

        .signature-icon.twitter {
          background: #1DA1F2;
        }

        .signature-icon.wallet {
          background: #F59E0B;
        }

        .signature-text {
          font-size: 0.75rem;
          color: var(--color-success);
          font-weight: 500;
        }

        /* Features Section */
        .features-section {
          padding: 80px 0;
          background: var(--color-surface);
        }

        .section-header {
          text-align: center;
          margin-bottom: 4rem;
        }

        .section-title {
          font-size: 2.5rem;
          font-weight: 700;
          margin-bottom: 1rem;
          font-family: 'Space Grotesk', sans-serif;
        }

        .section-description {
          font-size: 1.125rem;
          color: var(--color-text-secondary);
          max-width: 600px;
          margin: 0 auto;
        }

        .features-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
          gap: 2rem;
        }

        .feature-card {
          background: var(--color-background);
          border: 1px solid var(--color-border);
          border-radius: 1rem;
          padding: 2rem;
          text-align: center;
          transition: all var(--transition-fast);
        }

        .feature-card:hover {
          transform: translateY(-4px);
          box-shadow: var(--shadow-lg);
          border-color: var(--color-primary);
        }

        .feature-icon {
          width: 48px;
          height: 48px;
          background: rgba(59, 130, 246, 0.1);
          border-radius: 0.75rem;
          display: flex;
          align-items: center;
          justify-content: center;
          margin: 0 auto 1.5rem;
          color: var(--color-primary);
        }

        .feature-title {
          font-size: 1.25rem;
          font-weight: 600;
          margin-bottom: 1rem;
        }

        .feature-description {
          color: var(--color-text-secondary);
          line-height: 1.6;
        }

        /* How It Works */
        .how-it-works-section {
          padding: 80px 0;
        }

        .steps-container {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
          gap: 3rem;
          margin-top: 3rem;
        }

        .step {
          text-align: center;
          position: relative;
        }

        .step-number {
          width: 60px;
          height: 60px;
          background: linear-gradient(135deg, var(--color-primary), var(--color-accent));
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 1.5rem;
          font-weight: 700;
          color: white;
          margin: 0 auto 1.5rem;
        }

        .step-content h3 {
          font-size: 1.5rem;
          font-weight: 600;
          margin-bottom: 1rem;
        }

        .step-content p {
          color: var(--color-text-secondary);
          line-height: 1.6;
        }

        /* Benefits Section */
        .benefits-section {
          padding: 80px 0;
          background: var(--color-surface);
        }

        .benefits-content {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 4rem;
          align-items: center;
        }

        .benefits-list {
          margin: 2rem 0;
        }

        .benefit-item {
          display: flex;
          align-items: center;
          gap: 0.75rem;
          margin-bottom: 1rem;
          color: var(--color-text-primary);
        }

        .benefit-icon {
          color: var(--color-success);
          flex-shrink: 0;
        }

        .benefits-cta {
          margin-top: 2rem;
        }

        .benefits-visual {
          display: flex;
          justify-content: center;
          align-items: center;
        }

        .identity-verification-demo {
          width: 100%;
          max-width: 350px;
        }

        .demo-card {
          background: var(--color-background);
          border: 1px solid var(--color-border);
          border-radius: 1rem;
          padding: 1.5rem;
          box-shadow: var(--shadow-lg);
        }

        .demo-header {
          font-weight: 600;
          margin-bottom: 1.5rem;
          text-align: center;
          color: var(--color-text-primary);
        }

        .demo-connections {
          margin-bottom: 1.5rem;
        }

        .connection-item {
          display: flex;
          align-items: center;
          gap: 0.75rem;
          padding: 0.75rem;
          background: var(--color-surface);
          border-radius: 0.5rem;
          margin-bottom: 0.5rem;
          font-size: 0.875rem;
        }

        .connection-item.verified {
          background: rgba(16, 185, 129, 0.1);
          color: var(--color-success);
        }

        .verified-icon {
          margin-left: auto;
          color: var(--color-success);
        }

        .demo-status {
          text-align: center;
        }

        .status-badge {
          background: rgba(16, 185, 129, 0.1);
          color: var(--color-success);
          padding: 0.5rem 1rem;
          border-radius: 9999px;
          font-size: 0.875rem;
          font-weight: 500;
          display: inline-block;
        }

        /* CTA Section */
        .cta-section {
          padding: 80px 0;
          background: linear-gradient(135deg, var(--color-primary), var(--color-accent));
          color: white;
          text-align: center;
        }

        .cta-title {
          font-size: 3rem;
          font-weight: 700;
          margin-bottom: 1rem;
          font-family: 'Space Grotesk', sans-serif;
        }

        .cta-description {
          font-size: 1.25rem;
          margin-bottom: 2.5rem;
          opacity: 0.9;
        }

        .cta-button {
          background: white;
          color: var(--color-primary);
          border: none;
        }

        .cta-button:hover {
          background: rgba(255, 255, 255, 0.95);
          transform: translateY(-2px);
          box-shadow: 0 20px 25px -5px rgba(0, 0, 0, 0.2);
        }

        /* Footer */
        .landing-footer {
          background: var(--color-surface-elevated);
          border-top: 1px solid var(--color-border);
          padding: 3rem 0 1.5rem;
        }

        .footer-content {
          display: grid;
          grid-template-columns: 1fr auto;
          gap: 3rem;
          margin-bottom: 2rem;
        }

        .footer-brand .brand {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          font-weight: 700;
          font-size: 1.25rem;
          margin-bottom: 1rem;
          color: var(--color-primary);
        }

        .footer-brand p {
          color: var(--color-text-secondary);
        }

        .footer-links {
          display: flex;
          gap: 3rem;
        }

        .link-group h4 {
          font-weight: 600;
          margin-bottom: 1rem;
          color: var(--color-text-primary);
        }

        .link-group a {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          color: var(--color-text-secondary);
          text-decoration: none;
          margin-bottom: 0.5rem;
          font-size: 0.875rem;
          transition: color var(--transition-fast);
        }

        .link-group a:hover {
          color: var(--color-primary);
        }

        .footer-bottom {
          text-align: center;
          padding-top: 2rem;
          border-top: 1px solid var(--color-border);
          color: var(--color-text-muted);
          font-size: 0.875rem;
        }

        /* Responsive */
        @media (max-width: 1024px) {
          .hero-content {
            grid-template-columns: 1fr;
            gap: 3rem;
            text-align: center;
          }

          .benefits-content {
            grid-template-columns: 1fr;
            gap: 3rem;
          }
        }

        @media (max-width: 768px) {
          .landing-nav {
            height: 60px;
          }

          .nav-actions {
            gap: 0.5rem;
          }

          .hero-section {
            padding: 100px 0 60px;
          }

          .hero-title {
            font-size: 2.5rem;
          }

          .hero-description {
            font-size: 1.125rem;
            max-width: 100%;
          }

          .hero-actions {
            flex-direction: column;
            align-items: center;
            gap: 0.75rem;
          }

          .hero-stats {
            justify-content: center;
            gap: 1.5rem;
          }

          .section-title {
            font-size: 2rem;
          }

          .cta-title {
            font-size: 2.25rem;
          }

          .footer-content {
            grid-template-columns: 1fr;
            gap: 2rem;
          }

          .footer-links {
            justify-content: space-between;
          }
        }

        @media (max-width: 640px) {
          .hero-title {
            font-size: 2rem;
          }

          .hero-description {
            font-size: 1rem;
          }

          .features-grid {
            grid-template-columns: 1fr;
          }

          .steps-container {
            grid-template-columns: 1fr;
            gap: 2rem;
          }

          .hero-stats {
            flex-direction: column;
            gap: 1rem;
          }

          .footer-links {
            flex-direction: column;
            gap: 1.5rem;
          }
        }
      `}</style>
    </div>
  );
};

export default LandingPage;