'use client';

import React, { useMemo, useState } from 'react';
import { Menu, X } from 'lucide-react';
import { usePathname } from 'next/navigation';

const HIDDEN_LAYOUT_PATHS = ['/dashboard'];

const MenuBare = () => {
  const [isOpen, setIsOpen] = useState(false);
  const pathname = usePathname();

  const isHiddenLayout = useMemo(
    () => HIDDEN_LAYOUT_PATHS.some((path) => pathname?.startsWith(path)),
    [pathname]
  );

  const menuItems = [
    { label: 'Accueil', href: '/' },
    { label: 'Événements', href: '/#events' },
    { label: 'Espace Nominé', href: '/nominee' },
    { label: 'Contact', href: '/contact' },
  ];

  if (isHiddenLayout) return null;

  return (
    <>
      <style>{`
        .nav-root {
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 0 2.5rem;
          height: 66px;
          background: var(--blanc);
          border-bottom: 1px solid var(--border);
          position: fixed;
          top: 0;
          left: 0;
          right: 0;
          z-index: 100;
        }
        .nav-desktop-links {
          display: flex;
          gap: 2rem;
          list-style: none;
          margin: 0;
          padding: 0;
        }
        .nav-cta {
          display: inline-flex;
          align-items: center;
          background: var(--orange);
          color: #fff;
          padding: 9px 20px;
          border-radius: 5px;
          font-size: 13px;
          font-weight: 600;
          font-family: 'DM Sans', sans-serif;
          text-decoration: none;
          transition: opacity 0.2s;
        }
        .nav-cta:hover { opacity: 0.88; }
        .nav-hamburger {
          display: none;
          padding: 8px;
          border-radius: 6px;
          border: 1px solid var(--border);
          background: transparent;
          cursor: pointer;
          color: var(--texte);
          align-items: center;
          justify-content: center;
        }
        .nav-mobile-dropdown {
          display: none;
          position: absolute;
          top: 66px;
          left: 0;
          right: 0;
          background: var(--blanc);
          border-bottom: 1px solid var(--border);
          padding: 1rem 2rem;
          z-index: 99;
          box-shadow: 0 8px 24px rgba(0,0,0,0.08);
        }
        .nav-mobile-dropdown.open { display: block; }
        .nav-link {
          text-decoration: none;
          font-size: 13.5px;
          font-weight: 500;
          font-family: 'DM Sans', sans-serif;
          transition: color 0.2s;
          padding-bottom: 2px;
        }
        .nav-mobile-link {
          display: block;
          padding: 12px 0;
          border-bottom: 1px solid var(--border);
          text-decoration: none;
          font-size: 14px;
          font-weight: 500;
          font-family: 'DM Sans', sans-serif;
        }
        @media (max-width: 1023px) {
          .nav-desktop-links { display: none; }
          .nav-cta { display: none; }
          .nav-hamburger { display: flex; }
        }
      `}</style>

      <nav className="nav-root">
        {/* Logo */}
        <a href="/" style={{ display: 'flex', alignItems: 'center', gap: '10px', textDecoration: 'none' }}>
          <img
            src="/logo/logo2.png"
            alt="Fazio Prod"
            style={{ width: '48px', height: '48px', objectFit: 'contain' }}
          />
          <span style={{
            fontFamily: "'Bebas Neue', sans-serif",
            fontSize: '20px',
            letterSpacing: '3px',
            color: 'var(--texte)',
          }}>
            Fazio Prod
          </span>
        </a>

        {/* Desktop links */}
        <ul className="nav-desktop-links">
          {menuItems.map((item) => {
            const isActive = pathname === item.href;
            return (
              <li key={item.label}>
                <a
                  href={item.href}
                  className="nav-link"
                  style={{
                    color: isActive ? 'var(--orange)' : 'var(--muted)',
                    fontWeight: isActive ? 600 : 500,
                    borderBottom: isActive ? '2px solid var(--orange)' : '2px solid transparent',
                  }}
                >
                  {item.label}
                </a>
              </li>
            );
          })}
        </ul>

        {/* CTA Desktop */}
        <a href="/emissions" className="nav-cta">
          Voter →
        </a>

        {/* Hamburger */}
        <button
          onClick={() => setIsOpen(!isOpen)}
          className="nav-hamburger"
          aria-label="Menu"
        >
          {isOpen ? <X size={20} /> : <Menu size={20} />}
        </button>

        {/* Mobile dropdown */}
        <div className={`nav-mobile-dropdown${isOpen ? ' open' : ''}`}>
          {menuItems.map((item) => {
            const isActive = pathname === item.href;
            return (
              <a
                key={item.label}
                href={item.href}
                onClick={() => setIsOpen(false)}
                className="nav-mobile-link"
                style={{ color: isActive ? 'var(--orange)' : 'var(--texte)' }}
              >
                {item.label}
              </a>
            );
          })}
          <a
            href="/emissions"
            style={{
              display: 'inline-block',
              marginTop: '1rem',
              background: 'var(--orange)',
              color: '#fff',
              padding: '10px 24px',
              borderRadius: '5px',
              fontSize: '13px',
              fontWeight: 600,
              textDecoration: 'none',
              fontFamily: "'DM Sans', sans-serif",
            }}
          >
            Voter →
          </a>
        </div>
      </nav>

      {/* Spacer to compensate for fixed nav */}
      <div style={{ height: '66px', flexShrink: 0 }} />
    </>
  );
};

export default MenuBare;