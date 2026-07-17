'use client';

import React, { useState, useEffect, useRef } from 'react';

interface AnalyticsData {
  totals?: {
    totalActiveUsers?: number;
    totalPageViews?: number;
    avgSessionDuration?: string;
    bounceRate?: string;
  };
  voteStats?: {
    totalVotes?: number;
    avgVotesPerDay?: string;
  };
  metadata?: {
    timeZone?: string;
  };
}

interface ChiffreItem {
  label: string;
  desc: string;
  target: number;
  suffix: string;
  icon: string;
  iconBg: string;
  iconColor: string;
  barColor: string;
}

// Ease-out-quart counter
function useCounter(target: number, duration: number, active: boolean) {
  const [val, setVal] = useState(0);
  const startedRef = useRef(false);

  useEffect(() => {
    if (!active || startedRef.current) return;
    if (target === 0) { setVal(0); return; }
    startedRef.current = true;
    const startTs = performance.now();
    const tick = (now: number) => {
      const p = Math.min((now - startTs) / duration, 1);
      const eased = 1 - Math.pow(1 - p, 4);
      setVal(Math.floor(eased * target));
      if (p < 1) requestAnimationFrame(tick);
      else setVal(target);
    };
    requestAnimationFrame(tick);
  }, [active, target, duration]);

  return val;
}

function fmtNum(n: number): string {
  if (n >= 1_000_000) return (n / 1_000_000).toFixed(1) + 'M';
  if (n >= 1_000) return (n / 1_000).toFixed(1) + 'K';
  return Math.round(n).toString();
}

// ── Card ──
const Card: React.FC<{ item: ChiffreItem; idx: number; active: boolean }> = ({ item, idx, active }) => {
  const val = useCounter(item.target, 1800 + idx * 120, active);
  const pct = item.target > 0 ? Math.min((val / item.target) * 100, 100) : 0;

  return (
    <div style={{
      background: 'var(--blanc)',
      padding: '1.75rem 1.75rem 1.5rem',
      display: 'flex',
      flexDirection: 'column',
      gap: '12px',
    }}>
      {/* Top row */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <div>
          <div style={{ fontSize: '11px', fontWeight: 600, color: 'var(--texte)', fontFamily: "'DM Sans',sans-serif", marginBottom: '2px' }}>
            {item.label}
          </div>
          <div style={{ fontSize: '11px', color: 'var(--muted)', fontFamily: "'DM Sans',sans-serif" }}>
            {item.desc}
          </div>
        </div>
        <div style={{
          width: '42px', height: '42px', borderRadius: '9px',
          background: item.iconBg,
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontSize: '20px', flexShrink: 0,
        }}>
          {item.icon}
        </div>
      </div>

      {/* Number */}
      <div style={{ display: 'flex', alignItems: 'baseline', gap: '3px' }}>
        <span style={{
          fontFamily: "'Bebas Neue',sans-serif",
          fontSize: '46px',
          letterSpacing: '1px',
          lineHeight: 1,
          color: item.iconColor,
        }}>
          {fmtNum(val)}
        </span>
        {item.suffix && (
          <span style={{
            fontFamily: "'Bebas Neue',sans-serif",
            fontSize: '22px',
            color: item.iconColor,
            opacity: 0.75,
          }}>
            {item.suffix}
          </span>
        )}
      </div>

      {/* Bar */}
      <div style={{ height: '3px', background: 'var(--border)', borderRadius: '2px', overflow: 'hidden' }}>
        <div style={{
          height: '100%',
          borderRadius: '2px',
          background: item.barColor,
          width: `${pct}%`,
          transition: `width ${(1800 + idx * 120) / 1000}s cubic-bezier(0.4,0,0.2,1)`,
        }} />
      </div>
    </div>
  );
};

// ── Main ──
const WebsiteStatsSection: React.FC = () => {
  const sectionRef = useRef<HTMLDivElement>(null);
  const [inView, setInView] = useState(false);
  const [liveTime, setLiveTime] = useState('');
  const [timeZone, setTimeZone] = useState('Africa/Lagos');
  const [isLoading, setIsLoading] = useState(true);

  const defaultItems: ChiffreItem[] = [
    { label: 'Visiteurs Uniques', desc: 'Ce mois-ci', target: 0, suffix: '', icon: '👥', iconBg: '#EFF6FF', iconColor: '#2563EB', barColor: '#2563EB' },
    { label: 'Pages Vues', desc: 'Total des vues', target: 0, suffix: '', icon: '👁', iconBg: '#F0FDF4', iconColor: '#16A34A', barColor: '#16A34A' },
    { label: 'Temps Moyen', desc: 'Par session', target: 0, suffix: 'min', icon: '⏱', iconBg: '#FAF5FF', iconColor: '#7C3AED', barColor: '#7C3AED' },
    { label: 'Taux de Rebond', desc: 'En amélioration', target: 0, suffix: '%', icon: '📉', iconBg: 'var(--orange-light)', iconColor: 'var(--orange)', barColor: 'var(--orange)' },
    { label: 'Votes Totaux', desc: 'Sur 30 jours', target: 0, suffix: '', icon: '🗳', iconBg: '#FEF2F2', iconColor: '#DC2626', barColor: '#DC2626' },
    { label: 'Votes / Jour', desc: 'Moyenne 30j', target: 0, suffix: '', icon: '📊', iconBg: '#FDF2F8', iconColor: '#DB2777', barColor: '#DB2777' },
  ];

  const [items, setItems] = useState<ChiffreItem[]>(defaultItems);

  // Live clock
  useEffect(() => {
    const update = () => setLiveTime(new Date().toLocaleTimeString('fr-FR', { timeZone }));
    update();
    const id = setInterval(update, 1000);
    return () => clearInterval(id);
  }, [timeZone]);

  // Fetch data
  useEffect(() => {
    const load = async () => {
      try {
        const res = await fetch('/api/public/analytics', { cache: 'no-store' });
        if (!res.ok) return;
        const data: AnalyticsData = await res.json();
        setTimeZone(data.metadata?.timeZone || 'Africa/Lagos');
        setItems([
          { ...defaultItems[0], target: data.totals?.totalActiveUsers || 0 },
          { ...defaultItems[1], target: data.totals?.totalPageViews || 0 },
          { ...defaultItems[2], target: Math.round(Number(data.totals?.avgSessionDuration || 0) / 60) },
          { ...defaultItems[3], target: Math.round(Number(data.totals?.bounceRate || 0)) },
          { ...defaultItems[4], target: data.voteStats?.totalVotes || 0 },
          { ...defaultItems[5], target: Math.round(Number(data.voteStats?.avgVotesPerDay || 0)) },
        ]);
      } catch { /* ignore */ } finally {
        setIsLoading(false);
      }
    };
    load();
  }, []);

  // IntersectionObserver — on the outer wrapper so it works even before data loads
  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    const obs = new IntersectionObserver(
      ([entry]) => { if (entry.isIntersecting) setInView(true); },
      { threshold: 0.15 }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  return (
    <>
      <style>{`
        .stats-grid {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 1px;
          background: var(--border);
          border: 1px solid var(--border);
          border-radius: 10px;
          overflow: hidden;
        }
        @media (max-width: 767px) {
          .stats-grid { grid-template-columns: repeat(2, 1fr); }
        }
        @media (max-width: 479px) {
          .stats-grid { grid-template-columns: 1fr; }
        }
        @keyframes pulse-sk {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.4; }
        }
        .sk { animation: pulse-sk 1.4s ease-in-out infinite; }
        @keyframes pulse-dot {
          0%, 100% { opacity: 1; transform: scale(1); }
          50% { opacity: 0.5; transform: scale(0.8); }
        }
        .live-dot { animation: pulse-dot 1.4s ease-in-out infinite; }
      `}</style>

      <div
        ref={sectionRef}
        style={{
          background: 'var(--blanc)',
          borderTop: '1px solid var(--border)',
          borderBottom: '1px solid var(--border)',
          padding: '4rem 2.5rem',
        }}
      >
        <div style={{ maxWidth: '1200px', margin: '0 auto' }}>

          {/* Header */}
          <div style={{ textAlign: 'center', marginBottom: '2.5rem' }}>
            <div style={{
              fontSize: '10px', fontWeight: 700, letterSpacing: '3px',
              textTransform: 'uppercase' as const,
              color: 'var(--orange)', marginBottom: '10px',
              fontFamily: "'DM Sans',sans-serif",
            }}>
              📈 Performances
            </div>
            <h2 style={{
              fontFamily: "'Bebas Neue',sans-serif",
              fontSize: 'clamp(32px, 4vw, 48px)',
              letterSpacing: '2px', color: 'var(--texte)',
              lineHeight: 0.95, marginBottom: '10px',
            }}>
              Nos Chiffres
            </h2>
            <p style={{
              fontSize: '13px', color: 'var(--muted)',
              maxWidth: '340px', margin: '0 auto', lineHeight: 1.65,
              fontFamily: "'DM Sans',sans-serif",
            }}>
              Performances de la plateforme en temps réel
            </p>
          </div>

          {/* Grid — skeleton or cards */}
          <div className="stats-grid" style={{ marginBottom: '1.5rem' }}>
            {isLoading
              ? Array.from({ length: 6 }).map((_, i) => (
                  <div key={i} className="sk" style={{
                    background: 'var(--fond)', height: '175px',
                  }} />
                ))
              : items.map((item, i) => (
                  <Card key={item.label} item={item} idx={i} active={inView} />
                ))
            }
          </div>

          {/* Live badge */}
          <div style={{ display: 'flex', justifyContent: 'center' }}>
            <div style={{
              display: 'inline-flex', alignItems: 'center', gap: '8px',
              background: 'var(--fond)', border: '1px solid var(--border)',
              padding: '7px 16px', borderRadius: '100px',
              fontSize: '11.5px', color: 'var(--muted)',
              fontFamily: "'DM Sans',sans-serif",
            }}>
              <span className="live-dot" style={{
                width: '7px', height: '7px',
                background: '#22C55E', borderRadius: '50%',
                display: 'inline-block',
              }} />
              Dernière mise à jour : {liveTime || '…'}
            </div>
          </div>

        </div>
      </div>
    </>
  );
};

export default WebsiteStatsSection;