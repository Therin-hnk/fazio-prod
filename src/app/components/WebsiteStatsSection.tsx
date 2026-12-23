'use client';

import React, { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { useInView } from 'framer-motion';
import { Eye, Users, Clock, TrendingUp, Vote, ArrowRight } from 'lucide-react';

interface Stat {
  id: number;
  title: string;
  value: number;
  suffix: string;
  icon: React.ComponentType<{ className?: string }>;
  description: string;
}

interface AnalyticsData {
  totals: {
    totalActiveUsers: number;
    totalPageViews: number;
    avgSessionDuration: string;
    bounceRate: string;
  };
  voteStats: {
    totalVotes: number;
    avgVotesPerDay: string;
  };
}

const useCountAnimation = (endValue: number, duration = 1600, inView = false) => {
  const [count, setCount] = useState(0);
  const hasAnimated = useRef(false);

  useEffect(() => {
    if (inView && !hasAnimated.current) {
      hasAnimated.current = true;
      const startTime = Date.now();
      const animate = () => {
        const elapsed = Date.now() - startTime;
        const progress = Math.min(elapsed / duration, 1);
        const eased = 1 - Math.pow(1 - progress, 4);
        setCount(Math.floor(endValue * eased));
        if (progress < 1) requestAnimationFrame(animate);
      };
      requestAnimationFrame(animate);
    }
  }, [endValue, duration, inView]);

  return count;
};

const StatCard: React.FC<{ stat: Stat }> = ({ stat }) => {
  const ref = useRef<HTMLDivElement>(null);
  const isInView = useInView(ref, { once: true, margin: '-60px' });
  const animatedValue = useCountAnimation(stat.value, 1600, isInView);

  const formatNumber = (num: number) => {
    if (num >= 1000000) return `${(num / 1000000).toFixed(1)}M`;
    if (num >= 1000) return `${(num / 1000).toFixed(1)}K`;
    return num.toString();
  };

  const Icon = stat.icon;

  return (
    <div
      ref={ref}
      className="bg-white rounded-2xl p-6 border border-[#E4E7EC] hover:border-orange-500/40 transition-all duration-300 hover:shadow-lg"
    >
      <div className="flex items-center justify-between mb-4">
        <span className="text-xs font-semibold uppercase tracking-[0.14em] text-[#667085]">
          {stat.title}
        </span>
        <div className="w-9 h-9 rounded-xl bg-orange-50 text-orange-600 flex items-center justify-center">
          <Icon className="w-4 h-4" />
        </div>
      </div>

      <div className="font-display font-extrabold text-3xl sm:text-4xl text-[#101828] tracking-tight">
        {formatNumber(animatedValue)}
        {stat.suffix}
      </div>

      <p className="text-xs text-[#667085] mt-2">{stat.description}</p>
    </div>
  );
};

const WebsiteStatsSection: React.FC = () => {
  const [stats, setStats] = useState<Stat[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchAnalytics = async () => {
      try {
        const response = await fetch('/api/public/analytics', { cache: 'no-store' });
        if (!response.ok) return;
        const result: AnalyticsData = await response.json();
        const { totals, voteStats } = result;

        setStats([
          {
            id: 1,
            title: 'Visiteurs Uniques',
            value: totals.totalActiveUsers,
            suffix: '',
            icon: Users,
            description: 'Audience active ce mois-ci',
          },
          {
            id: 2,
            title: 'Pages Vues',
            value: totals.totalPageViews,
            suffix: '',
            icon: Eye,
            description: 'Consultations cumulées',
          },
          {
            id: 3,
            title: 'Votes Totaux',
            value: voteStats.totalVotes,
            suffix: '',
            icon: Vote,
            description: 'Sur les 30 derniers jours',
          },
          {
            id: 4,
            title: 'Votes / Jour',
            value: Math.round(Number(voteStats.avgVotesPerDay)),
            suffix: '',
            icon: TrendingUp,
            description: 'Moyenne quotidienne',
          },
          {
            id: 5,
            title: 'Temps Moyen',
            value: Math.round(Number(totals.avgSessionDuration) / 60),
            suffix: ' min',
            icon: Clock,
            description: 'Durée moyenne par session',
          },
          {
            id: 6,
            title: 'Taux de Rebond',
            value: Math.round(Number(totals.bounceRate)),
            suffix: '%',
            icon: TrendingUp,
            description: 'Engagement des visiteurs',
          },
        ]);
      } catch {
        // Keep editorial manifesto visible even if analytics fail
      } finally {
        setIsLoading(false);
      }
    };

    fetchAnalytics();
  }, []);

  return (
    <section id="stats" className="bg-[#F4F7FB] border-t border-[#E4E7EC] py-16 lg:py-24">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-14">
        {/* Shine a Light Editorial Split Manifesto */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-end">
          <div className="lg:col-span-7 space-y-4">
            <span className="inline-block text-[11px] font-bold uppercase tracking-[0.22em] text-orange-600">
              Notre Approche
            </span>
            <h2 className="font-display font-bold text-3xl sm:text-4xl lg:text-[42px] text-[#101828] leading-[1.12] tracking-tight">
              Nous créons des expériences culturelles mémorables qui connectent les talents à leur public.
            </h2>
          </div>

          <div className="lg:col-span-5 space-y-5">
            <p className="text-base text-[#475467] leading-relaxed">
              De la scène à l’écran, Fazio Prod allie production événementielle exigeante et technologie de vote transparente pour propulser la créativité béninoise et africaine.
            </p>
            <div className="flex flex-wrap items-center gap-6">
              <Link
                href="/contact"
                className="group inline-flex items-center gap-3 text-sm font-semibold text-[#101828] hover:text-orange-600 transition-colors"
              >
                <span>Organiser un événement</span>
                <span className="w-8 h-8 rounded-full border border-[#101828]/25 group-hover:border-orange-500 group-hover:bg-orange-500 group-hover:text-white flex items-center justify-center transition-all">
                  <ArrowRight className="w-4 h-4" />
                </span>
              </Link>
            </div>
          </div>
        </div>

        {/* Analytics Cards */}
        {!isLoading && stats.length > 0 && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {stats.map((stat) => (
              <StatCard key={stat.id} stat={stat} />
            ))}
          </div>
        )}
      </div>
    </section>
  );
};

export default WebsiteStatsSection;
