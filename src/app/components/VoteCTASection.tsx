'use client';

import React, { useEffect, useState } from 'react';

export default function VoteCTASection() {
  const [votesToday, setVotesToday] = useState<number | null>(null);

  useEffect(() => {
    const load = async () => {
      try {
        const res = await fetch('/api/public/analytics', { cache: 'no-store' });
        if (res.ok) {
          const data = await res.json();
          const avg = Math.round(Number(data.voteStats?.avgVotesPerDay ?? 0));
          setVotesToday(avg);
        }
      } catch { /* ignore */ }
    };
    load();
  }, []);

  return (
    <section style={{
      background: 'var(--orange)',
      padding: '4rem 2.5rem',
      textAlign: 'center' as const,
    }}>
      {/* Badge */}
      <div style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: '7px',
        background: 'rgba(255,255,255,0.2)',
        border: '1px solid rgba(255,255,255,0.3)',
        padding: '5px 14px',
        borderRadius: '100px',
        fontSize: '10px',
        fontWeight: 700,
        letterSpacing: '2px',
        color: '#fff',
        textTransform: 'uppercase' as const,
        marginBottom: '1.5rem',
        fontFamily: "'DM Sans', sans-serif",
      }}>
        <span style={{
          width: '6px', height: '6px',
          background: '#fff',
          borderRadius: '50%',
          display: 'inline-block',
          animation: 'pulse-dot 1.4s ease-in-out infinite',
        }} />
        {votesToday !== null ? `${votesToday} votes aujourd'hui` : 'Votez maintenant'}
      </div>

      {/* Titre */}
      <h2 style={{
        fontFamily: "'Bebas Neue', sans-serif",
        fontSize: 'clamp(42px, 6vw, 72px)',
        letterSpacing: '3px',
        color: '#fff',
        lineHeight: 0.9,
        marginBottom: '1.2rem',
      }}>
        Votre voix<br />compte
      </h2>

      {/* Sous-titre */}
      <p style={{
        fontSize: '15px',
        color: 'rgba(255,255,255,0.75)',
        marginBottom: '2.2rem',
        fontWeight: 300,
        maxWidth: '400px',
        marginLeft: 'auto',
        marginRight: 'auto',
        lineHeight: 1.65,
        fontFamily: "'DM Sans', sans-serif",
      }}>
        Soutenez les talents béninois. Rejoignez des milliers de votants et faites la différence.
      </p>

      {/* Boutons */}
      <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center', flexWrap: 'wrap' as const }}>
        <a
          href="/emissions"
          style={{
            background: '#fff',
            color: 'var(--orange)',
            padding: '12px 30px',
            borderRadius: '5px',
            fontSize: '13.5px',
            fontWeight: 700,
            textDecoration: 'none',
            fontFamily: "'DM Sans', sans-serif",
            transition: 'transform 0.2s, opacity 0.2s',
            display: 'inline-block',
          }}
          onMouseEnter={e => { e.currentTarget.style.opacity = '0.93'; e.currentTarget.style.transform = 'translateY(-1px)'; }}
          onMouseLeave={e => { e.currentTarget.style.opacity = '1'; e.currentTarget.style.transform = 'translateY(0)'; }}
        >
          Voter maintenant
        </a>
        <a
          href="/nominee"
          style={{
            background: 'transparent',
            color: '#fff',
            padding: '11px 26px',
            borderRadius: '5px',
            fontSize: '13.5px',
            fontWeight: 500,
            textDecoration: 'none',
            border: '1.5px solid rgba(255,255,255,0.45)',
            fontFamily: "'DM Sans', sans-serif",
            transition: 'border-color 0.2s',
            display: 'inline-block',
          }}
          onMouseEnter={e => (e.currentTarget.style.borderColor = '#fff')}
          onMouseLeave={e => (e.currentTarget.style.borderColor = 'rgba(255,255,255,0.45)')}
        >
          Espace Nominé
        </a>
      </div>
    </section>
  );
}
