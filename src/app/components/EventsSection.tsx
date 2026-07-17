'use client';

import React, { useEffect, useState } from 'react';
import { Event } from '../dashboard/types/event';
import driveImageLoader from '../lib/driveImageLoader';

const THUMB_PALETTES = [
  { bg: 'linear-gradient(135deg,#FFE8DF,#FFD0C0)', text: '#C84000' },
  { bg: 'linear-gradient(135deg,#FFF8DC,#FFE066)', text: '#92610A' },
  { bg: 'linear-gradient(135deg,#E3F2FD,#BBDEFB)', text: '#1565C0' },
  { bg: 'linear-gradient(135deg,#E8F5E9,#C8E6C9)', text: '#2E7D32' },
  { bg: 'linear-gradient(135deg,#F3E5F5,#CE93D8)', text: '#6A1B9A' },
];

const EventsSection: React.FC = () => {
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [events, setEvents] = useState<Event[]>([]);
  const [loading, setLoading] = useState(true);

  const itemsPerPage = 6;

  const filteredEvents = events.filter((event) =>
    event.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const totalPages = Math.ceil(filteredEvents.length / itemsPerPage);
  const paginatedEvents = filteredEvents.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  useEffect(() => {
    const fetchEvents = async () => {
      try {
        const response = await fetch('/api/public/events');
        if (!response.ok) throw new Error('Erreur chargement');
        const eventsList: Event[] = await response.json();
        setEvents(eventsList);
      } catch {
        // silently ignore
      } finally {
        setLoading(false);
      }
    };
    fetchEvents();
  }, []);

  return (
    <section
      id="events"
      style={{ background: 'var(--fond)', padding: '0.5rem 0' }}
      role="region"
      aria-label="Liste des événements"
    >
      <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '3.5rem 2.5rem' }}>

        {/* Section header */}
        <div style={{
          display: 'flex',
          alignItems: 'flex-end',
          justifyContent: 'space-between',
          marginBottom: '2rem',
          flexWrap: 'wrap' as const,
          gap: '1rem',
        }}>
          <div>
            <div style={{
              fontSize: '10px',
              fontWeight: 700,
              letterSpacing: '3px',
              textTransform: 'uppercase' as const,
              color: 'var(--orange)',
              marginBottom: '8px',
              fontFamily: "'DM Sans', sans-serif",
            }}>
              Programme
            </div>
            <h2 style={{
              fontFamily: "'Bebas Neue', sans-serif",
              fontSize: 'clamp(32px, 4vw, 48px)',
              letterSpacing: '2px',
              color: 'var(--texte)',
              lineHeight: 0.95,
              margin: 0,
            }}>
              Nos Événements
            </h2>
          </div>

          {/* Recherche */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', flexWrap: 'wrap' as const }}>
            <div style={{
              display: 'flex',
              alignItems: 'center',
              background: 'var(--blanc)',
              border: '1px solid var(--border)',
              borderRadius: '6px',
              overflow: 'hidden',
              height: '38px',
            }}>
              <svg style={{ width: '16px', height: '16px', marginLeft: '12px', color: 'var(--muted)', flexShrink: 0 }} fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
              <input
                type="text"
                placeholder="Rechercher…"
                value={searchQuery}
                onChange={(e) => { setSearchQuery(e.target.value); setCurrentPage(1); }}
                aria-label="Rechercher un événement"
                style={{
                  border: 'none',
                  outline: 'none',
                  background: 'transparent',
                  padding: '0 12px',
                  fontSize: '13px',
                  color: 'var(--texte)',
                  fontFamily: "'DM Sans', sans-serif",
                  width: '180px',
                }}
              />
            </div>
            <a
              href="/#events"
              style={{
                fontSize: '12px',
                color: 'var(--muted)',
                textDecoration: 'none',
                display: 'flex',
                alignItems: 'center',
                gap: '5px',
                textTransform: 'uppercase' as const,
                letterSpacing: '1px',
                fontWeight: 500,
                fontFamily: "'DM Sans', sans-serif",
                transition: 'color 0.2s',
                whiteSpace: 'nowrap' as const,
              }}
              onMouseEnter={e => (e.currentTarget.style.color = 'var(--orange)')}
              onMouseLeave={e => (e.currentTarget.style.color = 'var(--muted)')}
            >
              Tout voir →
            </a>
          </div>
        </div>

        {/* Grid magazine */}
        {loading ? (
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(3, 1fr)',
            gap: '1px',
            background: 'var(--border)',
            border: '1px solid var(--border)',
            borderRadius: '10px',
            overflow: 'hidden',
          }}>
            {Array.from({ length: 5 }).map((_, i) => (
              <div key={i} style={{
                background: 'var(--blanc)',
                height: i === 0 ? '420px' : '200px',
                gridRow: i === 0 ? 'span 2' : undefined,
                animation: 'pulse 1.5s ease-in-out infinite',
              }} />
            ))}
          </div>
        ) : filteredEvents.length === 0 ? (
          <div style={{
            textAlign: 'center',
            padding: '4rem',
            color: 'var(--muted)',
            fontFamily: "'DM Sans', sans-serif",
            fontSize: '15px',
          }}>
            Aucun événement trouvé.
          </div>
        ) : (
          <>
            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(3, 1fr)',
              gap: '1px',
              background: 'var(--border)',
              border: '1px solid var(--border)',
              borderRadius: '10px',
              overflow: 'hidden',
            }}>
              {paginatedEvents.map((event, idx) => {
                const palette = THUMB_PALETTES[idx % THUMB_PALETTES.length];
                const isFirst = idx === 0;
                const shortName = event.name.split(' ').slice(0, 2).join(' ').toUpperCase().substring(0, 7);

                return (
                  <EventCard
                    key={event.id}
                    event={event}
                    isFirst={isFirst}
                    palette={palette}
                    shortName={shortName}
                  />
                );
              })}
            </div>

            {/* Pagination */}
            {totalPages > 1 && (
              <div style={{
                marginTop: '2rem',
                display: 'flex',
                justifyContent: 'center',
                alignItems: 'center',
                gap: '0.5rem',
              }}>
                <PaginationBtn
                  onClick={() => setCurrentPage(p => Math.max(p - 1, 1))}
                  disabled={currentPage === 1}
                  label="‹"
                />
                {Array.from({ length: totalPages }).map((_, i) => {
                  const page = i + 1;
                  const isActive = currentPage === page;
                  return (
                    <button
                      key={page}
                      onClick={() => setCurrentPage(page)}
                      style={{
                        width: '36px',
                        height: '36px',
                        borderRadius: '5px',
                        border: isActive ? 'none' : '1px solid var(--border)',
                        background: isActive ? 'var(--orange)' : 'var(--blanc)',
                        color: isActive ? '#fff' : 'var(--texte)',
                        fontSize: '13px',
                        fontWeight: 600,
                        cursor: 'pointer',
                        fontFamily: "'DM Sans', sans-serif",
                        transition: 'all 0.2s',
                      }}
                      aria-label={`Page ${page}`}
                      aria-current={isActive ? 'page' : undefined}
                    >
                      {page}
                    </button>
                  );
                })}
                <PaginationBtn
                  onClick={() => setCurrentPage(p => Math.min(p + 1, totalPages))}
                  disabled={currentPage === totalPages}
                  label="›"
                />
              </div>
            )}
          </>
        )}
      </div>
    </section>
  );
};

// ── Event card ──
const EventCard: React.FC<{
  event: Event;
  isFirst: boolean;
  palette: { bg: string; text: string };
  shortName: string;
}> = ({ event, isFirst, palette, shortName }) => {
  const [hovered, setHovered] = useState(false);

  return (
    <div
      style={{
        background: hovered ? '#FFFAF8' : 'var(--blanc)',
        overflow: 'hidden',
        cursor: 'pointer',
        transition: 'background 0.2s',
        gridRow: isFirst ? 'span 2' : undefined,
      }}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      {/* Thumb */}
      <div style={{
        width: '100%',
        height: isFirst ? '260px' : '120px',
        background: event.image ? 'var(--fond)' : palette.bg,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        position: 'relative',
        overflow: 'hidden',
      }}>
        {event.image ? (
          <img
            src={driveImageLoader({ src: event.image })}
            alt={event.name}
            style={{ width: '100%', height: '100%', objectFit: 'cover' }}
          />
        ) : (
          <span style={{
            fontFamily: "'Bebas Neue', sans-serif",
            fontSize: isFirst ? '32px' : '22px',
            letterSpacing: '2px',
            color: palette.text,
            opacity: 0.35,
          }}>
            {shortName}
          </span>
        )}

        {/* Label catégorie */}
        <div style={{
          position: 'absolute',
          bottom: '10px',
          left: '10px',
          background: 'var(--orange)',
          color: '#fff',
          fontSize: '9px',
          fontWeight: 700,
          letterSpacing: '1.5px',
          textTransform: 'uppercase' as const,
          padding: '3px 9px',
          borderRadius: '3px',
          fontFamily: "'DM Sans', sans-serif",
        }}>
          {(event as any).status === 'ONGOING' ? 'En cours' : (event as any).category || 'Actif'}
        </div>

        {/* Votes overlay */}
        {(event as any).voteCount !== undefined && (
          <div style={{
            position: 'absolute',
            top: '10px',
            right: '10px',
            background: 'rgba(255,255,255,0.95)',
            padding: '4px 9px',
            borderRadius: '4px',
            display: 'flex',
            alignItems: 'center',
            gap: '4px',
            border: '1px solid var(--border)',
          }}>
            <span style={{
              fontFamily: "'Bebas Neue', sans-serif",
              fontSize: '14px',
              color: 'var(--orange)',
            }}>
              {(event as any).voteCount?.toLocaleString('fr-FR') ?? '0'}
            </span>
            <span style={{
              fontSize: '8px',
              color: 'var(--muted)',
              textTransform: 'uppercase' as const,
              letterSpacing: '1px',
              fontFamily: "'DM Sans', sans-serif",
            }}>
              votes
            </span>
          </div>
        )}
      </div>

      {/* Body */}
      <div style={{ padding: '16px' }}>
        {(event as any).category && (
          <div style={{
            fontSize: '9px',
            fontWeight: 700,
            letterSpacing: '2px',
            textTransform: 'uppercase' as const,
            color: 'var(--orange)',
            marginBottom: '5px',
            fontFamily: "'DM Sans', sans-serif",
          }}>
            {(event as any).category}
          </div>
        )}
        <div style={{
          fontFamily: "'Bebas Neue', sans-serif",
          fontSize: isFirst ? '22px' : '18px',
          letterSpacing: '0.5px',
          color: 'var(--texte)',
          lineHeight: 1.05,
          marginBottom: '5px',
        }}>
          {event.name}
        </div>
        {event.description && (
          <p style={{
            fontSize: '12.5px',
            color: 'var(--muted)',
            lineHeight: 1.55,
            marginBottom: '12px',
            fontFamily: "'DM Sans', sans-serif",
            display: '-webkit-box',
            WebkitLineClamp: isFirst ? 3 : 2,
            WebkitBoxOrient: 'vertical' as const,
            overflow: 'hidden',
          }}>
            {event.description}
          </p>
        )}
        <a
          href={`/emissions/${event.id}`}
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '5px',
            fontSize: '11.5px',
            fontWeight: 600,
            letterSpacing: '0.5px',
            textTransform: 'uppercase' as const,
            color: 'var(--orange)',
            textDecoration: 'none',
            borderBottom: '1px solid var(--orange-mid)',
            paddingBottom: '1px',
            fontFamily: "'DM Sans', sans-serif",
            transition: 'border-color 0.2s',
          }}
          onMouseEnter={e => (e.currentTarget.style.borderColor = 'var(--orange)')}
          onMouseLeave={e => (e.currentTarget.style.borderColor = 'var(--orange-mid)')}
        >
          Voter →
        </a>
      </div>
    </div>
  );
};

// ── Pagination button ──
const PaginationBtn: React.FC<{ onClick: () => void; disabled: boolean; label: string }> = ({ onClick, disabled, label }) => (
  <button
    onClick={onClick}
    disabled={disabled}
    style={{
      width: '36px',
      height: '36px',
      borderRadius: '5px',
      border: '1px solid var(--border)',
      background: 'var(--orange)',
      color: '#fff',
      fontSize: '18px',
      cursor: disabled ? 'not-allowed' : 'pointer',
      opacity: disabled ? 0.4 : 1,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      fontFamily: "'DM Sans', sans-serif",
      transition: 'opacity 0.2s',
    }}
    aria-label={label}
  >
    {label}
  </button>
);

export default EventsSection;