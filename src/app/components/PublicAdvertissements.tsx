'use client';

import { useState, useEffect, useRef } from 'react';
import { Advertissement } from '../dashboard/types/advertissement';
import driveImageLoader from '../lib/driveImageLoader';

interface PublicAdvertissementsProps {
  className?: string;
}

function shuffleArray<T>(array: T[]): T[] {
  const shuffled = [...array];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled;
}

const BG_GRADIENTS = [
  'linear-gradient(135deg,#FF5500,#FF8C42)',
  'linear-gradient(135deg,#1565C0,#1E88E5)',
  'linear-gradient(135deg,#2E7D32,#43A047)',
  'linear-gradient(135deg,#6A1B9A,#9C27B0)',
  'linear-gradient(135deg,#BF360C,#E64A19)',
];

export default function PublicAdvertissements({ className = '' }: PublicAdvertissementsProps) {
  const [ads, setAds] = useState<Advertissement[]>([]);
  const [loading, setLoading] = useState(true);
  const [current, setCurrent] = useState(0);
  const intervalRef = useRef<NodeJS.Timeout | null>(null);

  const startAuto = (len: number) => {
    if (intervalRef.current) clearInterval(intervalRef.current);
    if (len > 1) {
      intervalRef.current = setInterval(() => {
        setCurrent(prev => (prev + 1) % len);
      }, 6000);
    }
  };

  useEffect(() => {
    const load = async () => {
      try {
        const res = await fetch('/api/public/advertissements', {
          headers: { 'Content-Type': 'application/json' },
        });
        if (!res.ok) return;
        const data: Advertissement[] = await res.json();
        const shuffled = shuffleArray(data);
        setAds(shuffled);
        startAuto(shuffled.length);
      } catch { /* ignore */ } finally {
        setLoading(false);
      }
    };
    load();
    return () => { if (intervalRef.current) clearInterval(intervalRef.current); };
  }, []);

  const goTo = (i: number) => {
    const idx = (i + ads.length) % ads.length;
    setCurrent(idx);
    startAuto(ads.length);
  };

  if (loading || ads.length === 0) return null;

  const ad = ads[current];
  const fallbackBg = BG_GRADIENTS[current % BG_GRADIENTS.length];

  return (
    <>
      <style>{`
        @keyframes pub-slide-in {
          from { opacity: 0; transform: scale(1.04); }
          to   { opacity: 1; transform: scale(1); }
        }
        .pub-bg-img {
          animation: pub-slide-in 0.5s ease forwards;
        }
        .pub-nav-arrow {
          width: 40px; height: 40px; border-radius: 50%;
          border: 1.5px solid rgba(255,255,255,0.35);
          background: rgba(0,0,0,0.25);
          backdrop-filter: blur(6px);
          color: #fff; font-size: 20px; cursor: pointer;
          display: flex; align-items: center; justify-content: center;
          transition: background 0.2s, border-color 0.2s;
          flex-shrink: 0;
        }
        .pub-nav-arrow:hover {
          background: rgba(255,255,255,0.2);
          border-color: rgba(255,255,255,0.7);
        }
        .pub-dot {
          border: none; padding: 0; cursor: pointer;
          height: 4px; border-radius: 2px;
          background: rgba(255,255,255,0.35);
          transition: all 0.3s; flex-shrink: 0;
        }
        .pub-dot.active {
          background: #fff;
        }
        .pub-discover-btn {
          display: inline-flex; align-items: center; gap: 6px;
          padding: 10px 22px; border-radius: 5px;
          background: #fff; color: var(--orange);
          font-size: 13px; font-weight: 700;
          font-family: 'DM Sans', sans-serif;
          text-decoration: none;
          transition: opacity 0.2s, transform 0.2s;
        }
        .pub-discover-btn:hover { opacity: 0.9; transform: translateY(-1px); }
      `}</style>

      <div
        className={className}
        style={{
          position: 'relative',
          overflow: 'hidden',
          height: '340px',
          borderBottom: '1px solid var(--border)',
        }}
      >
        {/* Background */}
        <div
          key={current}
          className="pub-bg-img"
          style={{
            position: 'absolute', inset: 0,
            background: ad.image ? 'var(--noir)' : fallbackBg,
          }}
        >
          {ad.image && (
            <img
              src={driveImageLoader({ src: ad.image })}
              alt={ad.name}
              style={{ width: '100%', height: '100%', objectFit: 'cover', opacity: 0.65 }}
            />
          )}
          {/* Gradient overlay */}
          <div style={{
            position: 'absolute', inset: 0,
            background: 'linear-gradient(to right, rgba(0,0,0,0.75) 0%, rgba(0,0,0,0.35) 60%, transparent 100%)',
          }} />
        </div>

        {/* PUB label top-left */}
        <div style={{
          position: 'absolute', top: '1.25rem', left: '2rem',
          background: 'var(--orange)',
          color: '#fff', fontSize: '9px', fontWeight: 700,
          letterSpacing: '2.5px', textTransform: 'uppercase' as const,
          padding: '4px 12px', borderRadius: '3px',
          fontFamily: "'DM Sans', sans-serif",
        }}>
          Pub
        </div>

        {/* Counter top-right */}
        {ads.length > 1 && (
          <div style={{
            position: 'absolute', top: '1.25rem', right: '2rem',
            background: 'rgba(0,0,0,0.4)', backdropFilter: 'blur(8px)',
            color: '#fff', fontSize: '12px', fontWeight: 600,
            fontFamily: "'DM Sans', sans-serif",
            padding: '4px 12px', borderRadius: '100px',
          }}>
            {current + 1} / {ads.length}
          </div>
        )}

        {/* Content overlay */}
        <div style={{
          position: 'absolute', inset: 0,
          display: 'flex', flexDirection: 'column',
          justifyContent: 'flex-end',
          padding: '2rem 2.5rem',
          maxWidth: '700px',
        }}>
          <h2 style={{
            fontFamily: "'Bebas Neue', sans-serif",
            fontSize: 'clamp(30px, 4vw, 48px)',
            letterSpacing: '2px', color: '#fff',
            lineHeight: 0.95, marginBottom: '10px',
          }}>
            {ad.name}
          </h2>

          {ad.description && (
            <p style={{
              fontSize: '15px', color: 'rgba(255,255,255,0.78)',
              fontFamily: "'DM Sans', sans-serif", fontWeight: 300,
              lineHeight: 1.65, marginBottom: '20px',
              display: '-webkit-box',
              WebkitLineClamp: 3,
              WebkitBoxOrient: 'vertical' as const,
              overflow: 'hidden',
              maxWidth: '520px',
            }}>
              {ad.description}
            </p>
          )}

          {/* Bottom row */}
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap' as const, gap: '1rem' }}>
            {/* CTA */}
            {ad.link ? (
              <a href={ad.link} target="_blank" rel="noopener noreferrer" className="pub-discover-btn">
                Découvrir →
              </a>
            ) : <div />}

            {/* Arrows + dots */}
            {ads.length > 1 && (
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <button onClick={() => goTo(current - 1)} className="pub-nav-arrow" aria-label="Précédent">‹</button>
                <div style={{ display: 'flex', gap: '6px', alignItems: 'center' }}>
                  {ads.map((_, i) => (
                    <button
                      key={i}
                      onClick={() => goTo(i)}
                      className={`pub-dot${i === current ? ' active' : ''}`}
                      style={{ width: i === current ? '24px' : '8px' }}
                      aria-label={`Pub ${i + 1}`}
                    />
                  ))}
                </div>
                <button onClick={() => goTo(current + 1)} className="pub-nav-arrow" aria-label="Suivant">›</button>
              </div>
            )}
          </div>
        </div>
      </div>
    </>
  );
}