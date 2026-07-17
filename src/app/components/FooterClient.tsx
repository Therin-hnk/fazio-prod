'use client';

import React from 'react';

export default function FooterClient() {
  const links = [
    ['Événements', '/#events'],
    ['Voter', '/emissions'],
    ['Espace Nominé', '/nominee'],
    ['Contact', '/contact'],
  ];

  const socials = [
    ['f', 'https://www.facebook.com/fazioprod', 'Facebook'],
    ['ig', 'https://www.instagram.com/fazioprod', 'Instagram'],
    ['yt', 'https://www.youtube.com/@fazioprod', 'YouTube'],
  ];

  return (
    <footer
      style={{
        background: 'var(--blanc)',
        borderTop: '1px solid var(--border)',
        padding: '1.75rem 2.5rem',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        flexWrap: 'wrap' as const,
        gap: '1.25rem',
      }}
    >
      {/* Copyright */}
      <div
        style={{
          fontFamily: "'Bebas Neue', sans-serif",
          fontSize: '15px',
          letterSpacing: '3px',
          color: 'var(--muted)',
        }}
      >
        © {new Date().getFullYear()} Fazio Prod
      </div>

      {/* Nav links */}
      <div style={{ display: 'flex', gap: '1.5rem', flexWrap: 'wrap' as const }}>
        {links.map(([label, href]) => (
          <a
            key={label}
            href={href}
            style={{
              fontSize: '11.5px',
              color: 'var(--muted)',
              textDecoration: 'none',
              transition: 'color 0.2s',
              fontFamily: "'DM Sans', sans-serif",
            }}
            onMouseEnter={e => (e.currentTarget.style.color = 'var(--orange)')}
            onMouseLeave={e => (e.currentTarget.style.color = 'var(--muted)')}
          >
            {label}
          </a>
        ))}
      </div>

      {/* Social buttons */}
      <div style={{ display: 'flex', gap: '0.6rem' }}>
        {socials.map(([icon, href, label]) => (
          <a
            key={label}
            href={href}
            aria-label={label}
            target="_blank"
            rel="noopener noreferrer"
            style={{
              width: '32px',
              height: '32px',
              border: '1px solid var(--border)',
              borderRadius: '5px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '11px',
              fontWeight: '700',
              color: 'var(--muted)',
              textDecoration: 'none',
              transition: 'all 0.2s',
              fontFamily: "'DM Sans', sans-serif",
            }}
            onMouseEnter={e => {
              e.currentTarget.style.borderColor = 'var(--orange)';
              e.currentTarget.style.color = 'var(--orange)';
            }}
            onMouseLeave={e => {
              e.currentTarget.style.borderColor = 'var(--border)';
              e.currentTarget.style.color = 'var(--muted)';
            }}
          >
            {icon}
          </a>
        ))}
      </div>
    </footer>
  );
}
