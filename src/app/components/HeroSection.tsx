'use client';

import React, { useEffect, useState, useRef, useCallback } from 'react';
import driveImageLoader from '../lib/driveImageLoader';

interface RawEvent {
  id: string;
  name: string;
  description: string | null;
  image: string | null;
  category?: string;
  status?: string;
  voteCount?: number;
}

const THUMB_COLORS = [
  { bg: 'linear-gradient(135deg,#FF5500,#FF8C42)', text: '#fff' },
  { bg: 'linear-gradient(135deg,#1565C0,#1E88E5)', text: '#fff' },
  { bg: 'linear-gradient(135deg,#2E7D32,#43A047)', text: '#fff' },
  { bg: 'linear-gradient(135deg,#6A1B9A,#9C27B0)', text: '#fff' },
  { bg: 'linear-gradient(135deg,#92610A,#F9A825)', text: '#fff' },
];

const STATUS_LABELS: Record<string, { label: string; color: string; bg: string }> = {
  ONGOING: { label: 'En cours', color: '#fff', bg: 'var(--orange)' },
  ACTIVE:  { label: 'Actif',    color: '#fff', bg: '#16A34A' },
  UPCOMING:{ label: 'À venir',  color: '#1565C0', bg: '#EFF6FF' },
  CLOSED:  { label: 'Terminé',  color: 'var(--muted)', bg: 'var(--border)' },
};

export default function HeroSection() {
  const [events, setEvents] = useState<RawEvent[]>([]);
  const [loading, setLoading] = useState(true);
  const [current, setCurrent] = useState(0);
  const [animDir, setAnimDir] = useState<'left' | 'right'>('right');
  const [animating, setAnimating] = useState(false);
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    const load = async () => {
      try {
        const res = await fetch('/api/public/events');
        if (res.ok) {
          const data = await res.json();
          setEvents(data.slice(0, 6));
        }
      } catch { /* ignore */ } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const goTo = useCallback((idx: number, dir: 'left' | 'right') => {
    if (animating || events.length === 0) return;
    setAnimDir(dir);
    setAnimating(true);
    setTimeout(() => {
      setCurrent(idx);
      setAnimating(false);
    }, 320);
  }, [animating, events.length]);

  const next = useCallback(() => {
    goTo((current + 1) % events.length, 'right');
  }, [current, events.length, goTo]);

  const prev = useCallback(() => {
    goTo((current - 1 + events.length) % events.length, 'left');
  }, [current, events.length, goTo]);

  // Auto-play
  useEffect(() => {
    if (events.length < 2) return;
    if (timerRef.current) clearInterval(timerRef.current);
    timerRef.current = setInterval(next, 5000);
    return () => { if (timerRef.current) clearInterval(timerRef.current); };
  }, [events.length, next]);

  const event = events[current];
  const palette = THUMB_COLORS[current % THUMB_COLORS.length];
  const statusKey = event ? (event.status || 'ONGOING').toUpperCase() : 'ONGOING';
  const statusInfo = STATUS_LABELS[statusKey] || STATUS_LABELS.ACTIVE;

  return (
    <>
      <style>{`
        @keyframes pulse-dot {
          0%, 100% { opacity: 1; transform: scale(1); }
          50%       { opacity: 0.5; transform: scale(0.8); }
        }
        @keyframes hero-slide-left {
          from { opacity: 0; transform: translateX(40px); }
          to   { opacity: 1; transform: translateX(0); }
        }
        @keyframes hero-slide-right {
          from { opacity: 0; transform: translateX(-40px); }
          to   { opacity: 1; transform: translateX(0); }
        }
        @keyframes hero-fade-out-left {
          from { opacity: 1; transform: translateX(0); }
          to   { opacity: 0; transform: translateX(-40px); }
        }
        @keyframes hero-fade-out-right {
          from { opacity: 1; transform: translateX(0); }
          to   { opacity: 0; transform: translateX(40px); }
        }
        .slide-enter-right { animation: hero-slide-left  0.32s ease forwards; }
        .slide-enter-left  { animation: hero-slide-right 0.32s ease forwards; }
        .slide-exit-right  { animation: hero-fade-out-left  0.32s ease forwards; }
        .slide-exit-left   { animation: hero-fade-out-right 0.32s ease forwards; }

        .hero-right-btn {
          width: 38px; height: 38px;
          border: 1.5px solid rgba(255,255,255,0.3);
          border-radius: 50%;
          background: rgba(255,255,255,0.12);
          backdrop-filter: blur(6px);
          color: #fff;
          font-size: 18px;
          cursor: pointer;
          display: flex; align-items: center; justify-content: center;
          transition: background 0.2s, border-color 0.2s;
        }
        .hero-right-btn:hover {
          background: rgba(255,255,255,0.25);
          border-color: rgba(255,255,255,0.6);
        }
        .hero-dot {
          border: none; padding: 0; cursor: pointer;
          height: 4px; border-radius: 2px;
          background: rgba(255,255,255,0.35);
          transition: all 0.3s;
        }
        .hero-dot.active {
          background: #fff;
          width: 24px !important;
        }
        .hero-cta-btn {
          display: inline-flex; align-items: center; gap: 7px;
          padding: 11px 22px;
          border-radius: 5px;
          font-size: 13px; font-weight: 600;
          font-family: 'DM Sans', sans-serif;
          text-decoration: none;
          transition: opacity 0.2s, transform 0.2s;
        }
        .hero-cta-btn:hover { opacity: 0.88; transform: translateY(-1px); }
        .hero-cta-primary   { background: #fff; color: var(--orange); }
        .hero-cta-secondary {
          background: rgba(255,255,255,0.15);
          border: 1.5px solid rgba(255,255,255,0.3);
          color: #fff;
        }
        @media (max-width: 768px) {
          .hero-section { grid-template-columns: 1fr !important; }
          .hero-right    { min-height: 320px; }
        }
      `}</style>

      <section className="hero-section" style={{
        background: 'var(--blanc)',
        borderBottom: '1px solid var(--border)',
        display: 'grid',
        gridTemplateColumns: '1fr 1fr',
        minHeight: '520px',
        overflow: 'hidden',
        position: 'relative',
      }}>

        {/* ── LEFT COLUMN ── */}
        <div style={{
          padding: '4rem 2.5rem',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
          position: 'relative',
          borderRight: '1px solid var(--border)',
        }}>
          {/* Badge animé */}
          <div style={{
            display: 'inline-flex', alignItems: 'center', gap: '7px',
            background: 'var(--orange-light)', border: '1px solid var(--orange-mid)',
            padding: '5px 14px', borderRadius: '100px',
            fontSize: '11px', fontWeight: 600, letterSpacing: '1.5px',
            color: 'var(--orange)', textTransform: 'uppercase' as const,
            marginBottom: '1.6rem', alignSelf: 'flex-start',
            fontFamily: "'DM Sans', sans-serif",
          }}>
            <span style={{
              width: '6px', height: '6px', background: 'var(--orange)',
              borderRadius: '50%', animation: 'pulse-dot 1.4s ease-in-out infinite',
              display: 'inline-block',
            }} />
            Concours actifs en ce moment
          </div>

          <h1 style={{
            fontFamily: "'Bebas Neue', sans-serif",
            fontSize: 'clamp(52px, 7vw, 84px)',
            lineHeight: 0.9, letterSpacing: '2px',
            color: 'var(--texte)', marginBottom: '1.2rem',
          }}>
            La scène<br />
            des <span style={{ color: 'var(--orange)' }}>talents</span><br />
            béninois
          </h1>

          <p style={{
            fontSize: '15px', lineHeight: 1.7, color: 'var(--muted)',
            maxWidth: '380px', marginBottom: '2.2rem',
            fontFamily: "'DM Sans', sans-serif", fontWeight: 300,
          }}>
            Votez pour vos artistes, découvrez les concours culturels et vivez les festivals qui font vibrer le Bénin.
          </p>

          {/* CTAs */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', flexWrap: 'wrap' as const }}>
            <a href="/#events" className="hero-cta-btn" style={{
              background: 'var(--orange)', color: '#fff',
            }}>
              Voir les événements →
            </a>
            <a href="/nominee" className="hero-cta-btn" style={{
              color: 'var(--texte)', border: '1px solid var(--border)',
              background: 'transparent',
            }}>
              Espace Nominé
            </a>
          </div>

          {/* Mini stats */}
          <div style={{
            display: 'flex', gap: '2rem',
            marginTop: '2.5rem', paddingTop: '2rem',
            borderTop: '1px solid var(--border)',
          }}>
            {[
              { num: '8', acc: 'K', label: 'Votes ce mois' },
              { num: '265', acc: '', label: 'Votes / jour' },
              { num: '4', acc: '+', label: 'Concours actifs' },
            ].map(({ num, acc, label }) => (
              <div key={label}>
                <div style={{
                  fontFamily: "'Bebas Neue', sans-serif", fontSize: '34px',
                  letterSpacing: '1px', color: 'var(--texte)', lineHeight: 1,
                }}>
                  {num}<span style={{ color: 'var(--orange)' }}>{acc}</span>
                </div>
                <div style={{
                  fontSize: '11px', color: 'var(--muted)',
                  textTransform: 'uppercase' as const, letterSpacing: '1.5px',
                  marginTop: '2px', fontFamily: "'DM Sans', sans-serif",
                }}>
                  {label}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* ── RIGHT COLUMN — Image Carousel ── */}
        <div
          className="hero-right"
          style={{
            position: 'relative',
            overflow: 'hidden',
            minHeight: '520px',
            display: 'flex',
            flexDirection: 'column',
          }}
        >
          {loading ? (
            // Skeleton
            <div style={{
              flex: 1, background: 'var(--fond)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
            }}>
              <div style={{
                width: '40px', height: '40px', borderRadius: '50%',
                border: '3px solid var(--border)', borderTopColor: 'var(--orange)',
                animation: 'spin 0.8s linear infinite',
              }} />
              <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
            </div>
          ) : events.length === 0 ? (
            <div style={{
              flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center',
              color: 'var(--muted)', fontFamily: "'DM Sans', sans-serif", fontSize: '14px',
              background: 'var(--fond)',
            }}>
              Aucun événement disponible
            </div>
          ) : (
            <>
              {/* Background image/gradient */}
              <div style={{
                position: 'absolute', inset: 0,
                background: event?.image ? 'var(--texte)' : palette.bg,
                transition: 'background 0.4s',
              }}>
                {event?.image && (
                  <img
                    src={driveImageLoader({ src: event.image })}
                    alt={event.name}
                    style={{
                      width: '100%', height: '100%', objectFit: 'cover',
                      opacity: 0.7,
                    }}
                  />
                )}
                {/* Dark gradient overlay for readability */}
                <div style={{
                  position: 'absolute', inset: 0,
                  background: 'linear-gradient(to top, rgba(0,0,0,0.85) 0%, rgba(0,0,0,0.3) 50%, transparent 100%)',
                }} />
              </div>

              {/* Slide content */}
              <div
                key={current}
                className={animating
                  ? (animDir === 'right' ? 'slide-exit-right' : 'slide-exit-left')
                  : (animDir === 'right' ? 'slide-enter-right' : 'slide-enter-left')
                }
                style={{
                  position: 'absolute', inset: 0,
                  display: 'flex', flexDirection: 'column',
                  justifyContent: 'flex-end',
                  padding: '2rem',
                }}
              >
                {/* Status + category badges */}
                <div style={{ display: 'flex', gap: '8px', marginBottom: '14px', flexWrap: 'wrap' as const }}>
                  <span style={{
                    fontSize: '10px', fontWeight: 700, letterSpacing: '1.5px',
                    textTransform: 'uppercase' as const,
                    padding: '4px 12px', borderRadius: '100px',
                    background: statusInfo.bg, color: statusInfo.color,
                    fontFamily: "'DM Sans', sans-serif",
                  }}>
                    {statusInfo.label}
                  </span>
                  {event?.category && (
                    <span style={{
                      fontSize: '10px', fontWeight: 600, letterSpacing: '1px',
                      textTransform: 'uppercase' as const,
                      padding: '4px 12px', borderRadius: '100px',
                      background: 'rgba(255,255,255,0.15)',
                      border: '1px solid rgba(255,255,255,0.25)',
                      color: '#fff', fontFamily: "'DM Sans', sans-serif",
                    }}>
                      {event.category}
                    </span>
                  )}
                </div>

                {/* Title */}
                <h2 style={{
                  fontFamily: "'Bebas Neue', sans-serif",
                  fontSize: 'clamp(28px, 3.5vw, 44px)',
                  letterSpacing: '2px', color: '#fff',
                  lineHeight: 0.95, marginBottom: '10px',
                }}>
                  {event?.name}
                </h2>

                {/* Description */}
                {event?.description && (
                  <p style={{
                    fontSize: '13.5px', color: 'rgba(255,255,255,0.75)',
                    lineHeight: 1.6, marginBottom: '18px',
                    fontFamily: "'DM Sans', sans-serif", fontWeight: 300,
                    display: '-webkit-box',
                    WebkitLineClamp: 2,
                    WebkitBoxOrient: 'vertical' as const,
                    overflow: 'hidden',
                  }}>
                    {event.description}
                  </p>
                )}

                {/* Vote count */}
                {event?.voteCount !== undefined && (
                  <div style={{
                    display: 'flex', alignItems: 'baseline', gap: '5px',
                    marginBottom: '20px',
                  }}>
                    <span style={{
                      fontFamily: "'Bebas Neue', sans-serif",
                      fontSize: '28px', color: '#fff', letterSpacing: '1px',
                    }}>
                      {event.voteCount.toLocaleString('fr-FR')}
                    </span>
                    <span style={{
                      fontSize: '11px', color: 'rgba(255,255,255,0.6)',
                      textTransform: 'uppercase' as const, letterSpacing: '2px',
                      fontFamily: "'DM Sans', sans-serif",
                    }}>
                      votes
                    </span>
                  </div>
                )}

                {/* Bottom bar: CTAs + nav */}
                <div style={{
                  display: 'flex', alignItems: 'center',
                  justifyContent: 'space-between', gap: '1rem',
                }}>
                  <a href={`/emissions/${event?.id}`} className="hero-cta-btn hero-cta-primary" style={{
                    background: '#fff', color: 'var(--orange)',
                    padding: '10px 20px', borderRadius: '5px',
                    fontSize: '13px', fontWeight: 700,
                    textDecoration: 'none', display: 'inline-flex', alignItems: 'center',
                    fontFamily: "'DM Sans', sans-serif",
                    transition: 'opacity 0.2s',
                  }}>
                    Voter →
                  </a>

                  {/* Arrows + dots */}
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <button onClick={prev} className="hero-right-btn" aria-label="Précédent">‹</button>
                    <div style={{ display: 'flex', gap: '6px', alignItems: 'center' }}>
                      {events.map((_, i) => (
                        <button
                          key={i}
                          onClick={() => goTo(i, i > current ? 'right' : 'left')}
                          className={`hero-dot${i === current ? ' active' : ''}`}
                          style={{ width: i === current ? '24px' : '8px' }}
                          aria-label={`Événement ${i + 1}`}
                        />
                      ))}
                    </div>
                    <button onClick={next} className="hero-right-btn" aria-label="Suivant">›</button>
                  </div>
                </div>
              </div>

              {/* Slide number indicator */}
              <div style={{
                position: 'absolute', top: '1.5rem', right: '1.5rem',
                background: 'rgba(0,0,0,0.4)', backdropFilter: 'blur(8px)',
                padding: '5px 12px', borderRadius: '100px',
                color: '#fff', fontSize: '12px', fontWeight: 600,
                fontFamily: "'DM Sans', sans-serif",
              }}>
                {current + 1} / {events.length}
              </div>
            </>
          )}
        </div>
      </section>
    </>
  );
}
