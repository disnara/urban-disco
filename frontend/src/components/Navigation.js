import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Button } from './ui/button';
import { Moon, Sun, Menu, X, FileText, PlusCircle, LayoutDashboard, Wallet } from 'lucide-react';
import WalletConnection from './WalletConnection';

const Navigation = ({ darkMode, setDarkMode }) => {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const location = useLocation();

  const isActive = (path) => location.pathname === path;

  const navItems = [
    { path: '/create', label: 'Create TOS', icon: PlusCircle, description: 'Create new agreement' },
    { path: '/dashboard', label: 'Dashboard', icon: LayoutDashboard, description: 'View your agreements' },
  ];

  return (
    <nav className="navigation">
      <div className="nav-container">
        <div className="nav-content">
          {/* Logo */}
          <Link to="/" className="nav-logo">
            <div className="logo-container">
              <FileText className="logo-icon" />
              <span className="logo-text">SignFi</span>
            </div>
          </Link>

          {/* Desktop Navigation */}
          <div className="nav-links desktop-nav">
            {navItems.map((item) => {
              const Icon = item.icon;
              return (
                <Link
                  key={item.path}
                  to={item.path}
                  className={`nav-link ${isActive(item.path) ? 'active' : ''}`}
                  data-testid={`nav-${item.label.toLowerCase().replace(' ', '-')}`}
                >
                  <Icon size={16} />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </div>

          {/* Right Side Actions */}
          <div className="nav-actions">
            {/* Wallet Connection */}
            <WalletConnection />
            
            {/* Theme Toggle */}
            <Button
              onClick={() => setDarkMode(!darkMode)}
              variant="ghost"
              size="sm"
              className="theme-toggle"
              data-testid="theme-toggle"
              aria-label={`Switch to ${darkMode ? 'light' : 'dark'} mode`}
            >
              {darkMode ? <Sun size={16} /> : <Moon size={16} />}
            </Button>

            {/* Mobile Menu Toggle */}
            <Button
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              variant="ghost"
              size="sm"
              className="mobile-menu-toggle"
              data-testid="mobile-menu-toggle"
            >
              {isMobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
            </Button>
          </div>
        </div>

        {/* Mobile Navigation Menu */}
        <div className={`mobile-nav ${isMobileMenuOpen ? 'open' : ''}`}>
          <div className="mobile-nav-content">
            {navItems.map((item) => {
              const Icon = item.icon;
              return (
                <Link
                  key={item.path}
                  to={item.path}
                  className={`mobile-nav-link ${isActive(item.path) ? 'active' : ''}`}
                  onClick={() => setIsMobileMenuOpen(false)}
                  data-testid={`mobile-nav-${item.label.toLowerCase().replace(' ', '-')}`}
                >
                  <Icon size={20} />
                  <div className="mobile-nav-link-content">
                    <span className="mobile-nav-link-title">{item.label}</span>
                    <span className="mobile-nav-link-desc">{item.description}</span>
                  </div>
                </Link>
              );
            })}
            
            <div className="mobile-nav-divider" />
            
            {/* Mobile wallet connection */}
            <div className="mobile-wallet-section">
              <WalletConnection isMobile={true} />
            </div>
          </div>
        </div>

        {/* Mobile Menu Overlay */}
        {isMobileMenuOpen && (
          <div 
            className="mobile-nav-overlay"
            onClick={() => setIsMobileMenuOpen(false)}
          />
        )}
      </div>

      <style jsx>{`
        .navigation {
          position: fixed;
          top: 0;
          left: 0;
          right: 0;
          z-index: 50;
          background: var(--color-surface-elevated);
          border-bottom: 1px solid var(--color-border);
          backdrop-filter: blur(12px);
          background-color: rgba(var(--color-surface-elevated-rgb, 248, 250, 252), 0.85);
        }

        .dark .navigation {
          background-color: rgba(30, 41, 59, 0.85);
        }

        .nav-container {
          max-width: 1200px;
          margin: 0 auto;
          padding: 0 1.5rem;
        }

        .nav-content {
          display: flex;
          align-items: center;
          justify-content: space-between;
          height: 70px;
        }

        .nav-logo {
          text-decoration: none;
          color: var(--color-text-primary);
          transition: all var(--transition-fast);
        }

        .nav-logo:hover {
          transform: translateY(-1px);
        }

        .logo-container {
          display: flex;
          align-items: center;
          gap: 0.5rem;
        }

        .logo-icon {
          width: 28px;
          height: 28px;
          color: var(--color-primary);
        }

        .logo-text {
          font-family: 'Space Grotesk', sans-serif;
          font-size: 1.5rem;
          font-weight: 700;
          background: linear-gradient(135deg, var(--color-primary), var(--color-accent));
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
        }

        .desktop-nav {
          display: flex;
          align-items: center;
          gap: 2rem;
        }

        .nav-link {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          padding: 0.5rem 1rem;
          border-radius: 0.5rem;
          text-decoration: none;
          color: var(--color-text-secondary);
          font-weight: 500;
          font-size: 0.875rem;
          transition: all var(--transition-fast);
          position: relative;
        }

        .nav-link:hover {
          color: var(--color-text-primary);
          background-color: var(--color-surface);
          transform: translateY(-1px);
        }

        .nav-link.active {
          color: var(--color-primary);
          background-color: rgba(59, 130, 246, 0.1);
        }

        .nav-actions {
          display: flex;
          align-items: center;
          gap: 0.75rem;
        }

        .theme-toggle {
          padding: 0.5rem;
          border-radius: 0.5rem;
          transition: all var(--transition-fast);
        }

        .mobile-menu-toggle {
          display: none;
        }

        /* Mobile Navigation */
        .mobile-nav {
          display: none;
          position: absolute;
          top: 100%;
          left: 0;
          right: 0;
          background: var(--color-surface-elevated);
          border-bottom: 1px solid var(--color-border);
          box-shadow: var(--shadow-lg);
          transform: translateY(-100%);
          opacity: 0;
          transition: all var(--transition-normal);
        }

        .mobile-nav.open {
          display: block;
          transform: translateY(0);
          opacity: 1;
        }

        .mobile-nav-content {
          padding: 1rem 1.5rem;
        }

        .mobile-nav-link {
          display: flex;
          align-items: center;
          gap: 1rem;
          padding: 1rem;
          border-radius: 0.75rem;
          text-decoration: none;
          color: var(--color-text-secondary);
          transition: all var(--transition-fast);
          margin-bottom: 0.5rem;
        }

        .mobile-nav-link:hover {
          color: var(--color-text-primary);
          background-color: var(--color-surface);
        }

        .mobile-nav-link.active {
          color: var(--color-primary);
          background-color: rgba(59, 130, 246, 0.1);
        }

        .mobile-nav-link-content {
          display: flex;
          flex-direction: column;
          gap: 0.25rem;
        }

        .mobile-nav-link-title {
          font-weight: 600;
          font-size: 1rem;
        }

        .mobile-nav-link-desc {
          font-size: 0.75rem;
          color: var(--color-text-muted);
        }

        .mobile-nav-divider {
          height: 1px;
          background-color: var(--color-border);
          margin: 1rem 0;
        }

        .mobile-wallet-section {
          padding: 1rem 0;
        }

        .mobile-nav-overlay {
          position: fixed;
          top: 0;
          left: 0;
          right: 0;
          bottom: 0;
          background-color: rgba(0, 0, 0, 0.3);
          z-index: -1;
        }

        /* Responsive */
        @media (max-width: 768px) {
          .nav-content {
            height: 60px;
          }

          .desktop-nav {
            display: none;
          }

          .mobile-menu-toggle {
            display: flex;
          }

          .nav-actions {
            gap: 0.5rem;
          }
        }

        @media (max-width: 640px) {
          .nav-container {
            padding: 0 1rem;
          }

          .logo-text {
            font-size: 1.25rem;
          }

          .logo-icon {
            width: 24px;
            height: 24px;
          }
        }
      `}</style>
    </nav>
  );
};

export default Navigation;