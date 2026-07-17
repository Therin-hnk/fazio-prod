'use client';

import React, { useEffect, useState } from 'react';

interface StatsData {
  totalActiveUsers: number;
  totalPageViews: number;
  avgSessionDuration: string;
  bounceRate: string;
  totalVotes?: number;
}

function fmt(n: number): string {
  if (n >= 1_000_000) return (n / 1_000_000).toFixed(1) + 'M';
  if (n >= 1_000) return (n / 1_000).toFixed(1) + 'K';
  return Math.round(n).toString();
}

export default function StatsBand() {
  const [stats, setStats] = useState<StatsData | null>(null);

  useEffect(() => {
    const load = async () => {
      try {
        const res = await fetch('/api/public/analytics', { cache: 'no-store' });
        if (res.ok) {
          const data = await res.json();
          setStats({
            totalActiveUsers: data.totals?.totalActiveUsers ?? 0,
            totalPageViews: data.totals?.totalPageViews ?? 0,
            avgSessionDuration: data.totals?.avgSessionDuration ?? '0',
            bounceRate: data.totals?.bounceRate ?? '0',
            totalVotes: data.voteStats?.totalVotes ?? 0,
          });
        }
      } catch { /* ignore */ }
    };
    load();
  }, []);

  const items = stats
    ? [
        { num: fmt(stats.totalActiveUsers), acc: '', label: 'Visiteurs uniques' },
        { num: fmt(stats.totalPageViews), acc: '', label: 'Pages vues' },
        { num: fmt(stats.totalVotes ?? 0), acc: '', label: 'Votes totaux' },
        { num: Math.round(Number(stats.avgSessionDuration) / 60).toString(), acc: 'min', label: 'Temps moyen' },
        { num: Math.round(Number(stats.bounceRate)).toString(), acc: '%', label: 'Taux de rebond' },
      ]
    : [
        { num: '–', acc: '', label: 'Visiteurs uniques' },
        { num: '–', acc: '', label: 'Pages vues' },
        { num: '–', acc: '', label: 'Votes totaux' },
        { num: '–', acc: '', label: 'Temps moyen' },
        { num: '–', acc: '', label: 'Taux de rebond' },
      ];

  return (
    <div style={{
      background: 'var(--blanc)',
      borderBottom: '1px solid var(--border)',
      display: 'flex',
      justifyContent: 'space-around',
      alignItems: 'center',
      padding: '1.75rem 2.5rem',
      flexWrap: 'wrap' as const,
      gap: '1.5rem',
    }}>
      {items.map(({ num, acc, label }, i) => (
        <React.Fragment key={label}>
          {i > 0 && (
            <div style={{ width: '1px', height: '44px', background: 'var(--border)', flexShrink: 0 }} className="hidden sm:block" />
          )}
          <div style={{ textAlign: 'center' }}>
            <div style={{
              fontFamily: "'Bebas Neue', sans-serif",
              fontSize: '38px',
              letterSpacing: '1px',
              color: 'var(--texte)',
              lineHeight: 1,
            }}>
              {num}<span style={{ color: 'var(--orange)' }}>{acc}</span>
            </div>
            <div style={{
              fontSize: '10.5px',
              textTransform: 'uppercase' as const,
              letterSpacing: '2px',
              color: 'var(--muted)',
              marginTop: '3px',
              fontFamily: "'DM Sans', sans-serif",
            }}>
              {label}
            </div>
          </div>
        </React.Fragment>
      ))}
    </div>
  );
}
