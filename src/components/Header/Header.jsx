import React, { useState } from 'react';
import Link from '../Link';
import './Header.css';

const Header = ({
  active = 'home',
  app = false,
  links = [
    ['home', 'Home'],
    ['inspiration', 'Discover'],
    ['about', 'About Us'],
    ['contact', 'Contact'],
  ],
  avatar = '',
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <header className="fitcheck-header">
      <Link href="/" className="fitcheck-logo">
        FitCheck
      </Link>

      <nav
        className={`fitcheck-header-nav ${
          mobileMenuOpen ? 'open' : ''
        }`}
        aria-label="Main navigation"
      >
        {links.map(([route, label]) => (
          <Link
            key={route}
            href={`#${route}`}
            variant="nav"
            active={active === route}
          >
            {label}
          </Link>
        ))}
      </nav>

      <div className="fitcheck-account-actions">
        {app ? (
          <Link
            href="#profile"
            aria-label="Your profile"
          >
            {avatar}
          </Link>
        ) : (
          <>
            <Link
              href="#login"
              variant="secondary"
            >
              Sign in
            </Link>

            <Link
              href="#signup"
              variant="primary"
            >
              Sign up
            </Link>
          </>
        )}
      </div>

      <button
        className="fitcheck-menu-button"
        type="button"
        aria-label="Toggle navigation"
        aria-controls="fitcheck-top-nav"
        aria-expanded={mobileMenuOpen}
        onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
      >
        ☰
      </button>
    </header>
  );
};

export default Header;