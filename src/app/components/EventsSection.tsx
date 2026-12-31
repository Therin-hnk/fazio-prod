'use client';

import React, { useEffect, useState, useMemo } from 'react';
import { Search, Loader2 } from 'lucide-react';
import EventCard from './EventCard';
import { Event } from '../dashboard/types/event';

type StatusFilter = 'all' | 'ongoing' | 'coming' | 'completed';

const FILTER_TABS: { key: StatusFilter; label: string }[] = [
  { key: 'all', label: 'Tout' },
  { key: 'ongoing', label: 'En cours' },
  { key: 'coming', label: 'À venir' },
  { key: 'completed', label: 'Terminés' },
];

const EventsSection: React.FC = () => {
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
  const [events, setEvents] = useState<Event[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchEvents = async () => {
      setLoading(true);
      setError(null);
      try {
        const response = await fetch('/api/public/events');
        if (!response.ok) throw new Error('Erreur lors du chargement des données');
        const eventsList: Event[] = await response.json();
        setEvents(eventsList);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Une erreur est survenue');
      } finally {
        setLoading(false);
      }
    };
    fetchEvents();
  }, []);

  const filteredItems = useMemo(() => {
    return events.filter((item) => {
      const matchesStatus = statusFilter === 'all' || item.status === statusFilter;
      const q = searchQuery.trim().toLowerCase();
      const matchesSearch =
        !q ||
        item.name.toLowerCase().includes(q) ||
        (item.location && item.location.toLowerCase().includes(q));
      return matchesStatus && matchesSearch;
    });
  }, [events, statusFilter, searchQuery]);

  const emissionsList = useMemo(
    () => filteredItems.filter((item) => item.type !== 'event'),
    [filteredItems]
  );

  const evenementsList = useMemo(
    () => filteredItems.filter((item) => item.type === 'event'),
    [filteredItems]
  );

  return (
    <div id="events" className="bg-white text-[#101828]">
      {/* Sticky Filter & Search Bar */}
      <div className="sticky top-16 lg:top-[72px] z-30 bg-white/95 backdrop-blur-md border-b border-[#E4E7EC]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3.5 flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div className="flex items-center gap-2 overflow-x-auto pb-1 md:pb-0 no-scrollbar">
            {FILTER_TABS.map((tab) => {
              const active = statusFilter === tab.key;
              return (
                <button
                  key={tab.key}
                  type="button"
                  onClick={() => setStatusFilter(tab.key)}
                  className={`px-4 py-2 rounded-full text-xs sm:text-sm font-medium whitespace-nowrap transition-all duration-200 ${
                    active
                      ? 'bg-[#101828] text-white shadow-sm'
                      : 'bg-white text-[#475467] border border-[#E4E7EC] hover:border-[#101828]/40 hover:text-[#101828]'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          <div className="relative w-full md:w-80 flex-shrink-0">
            <Search className="w-4 h-4 text-[#667085] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              placeholder="Rechercher une émission ou un événement..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2 rounded-full border border-[#E4E7EC] bg-[#F9FAFB] focus:bg-white focus:border-orange-500 focus:outline-none text-sm text-[#101828] placeholder-[#667085] transition-colors"
              aria-label="Rechercher une émission ou un événement"
            />
          </div>
        </div>
      </div>

      {/* SECTION 1: NOS ÉMISSIONS */}
      <section
        id="emissions"
        className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 lg:py-20"
        role="region"
        aria-label="Nos Émissions"
      >
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10 lg:mb-12">
          <div className="space-y-2">
            <span className="inline-block text-[11px] font-bold uppercase tracking-[0.22em] text-orange-600">
              Concours, Votes & Tickets
            </span>
            <h2 className="font-display font-bold text-3xl sm:text-4xl text-[#101828] tracking-tight">
              Nos Émissions
            </h2>
          </div>
          <p className="text-sm sm:text-base text-[#475467] max-w-md">
            Découvrez nos émissions et concours en cours, votez pour vos talents favoris et réservez vos places.
          </p>
        </div>

        {loading ? (
          <div className="py-16 flex flex-col items-center justify-center gap-3 text-[#667085]">
            <Loader2 className="w-7 h-7 animate-spin text-orange-500" />
            <span className="text-sm">Chargement des émissions...</span>
          </div>
        ) : error ? (
          <div className="py-14 text-center rounded-2xl border border-[#E4E7EC] bg-[#F9FAFB] text-[#B42318] text-sm font-medium">
            {error}
          </div>
        ) : emissionsList.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8">
            {emissionsList.map((emission) => (
              <EventCard key={emission.id} event={emission} />
            ))}
          </div>
        ) : (
          <div className="py-14 text-center rounded-2xl border border-[#E4E7EC] bg-[#F9FAFB] space-y-1.5">
            <p className="text-base font-semibold text-[#101828]">Aucune émission trouvée</p>
            <p className="text-sm text-[#667085]">Essayez de modifier votre recherche ou vos filtres.</p>
          </div>
        )}
      </section>

      {/* SECTION 2: NOS ÉVÉNEMENTS */}
      <section
        id="evenements"
        className="border-t border-[#E4E7EC] bg-[#FAFAF9]"
        role="region"
        aria-label="Nos Événements"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 lg:py-20">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10 lg:mb-12">
            <div className="space-y-2">
              <span className="inline-block text-[11px] font-bold uppercase tracking-[0.22em] text-orange-600">
                Spectacles & Billetterie
              </span>
              <h2 className="font-display font-bold text-3xl sm:text-4xl text-[#101828] tracking-tight">
                Nos Événements
              </h2>
            </div>
            <p className="text-sm sm:text-base text-[#475467] max-w-md">
              Concerts, festivals et soirées culturelles : retrouvez tous nos événements et achetez vos tickets en ligne.
            </p>
          </div>

          {loading ? (
            <div className="py-16 flex flex-col items-center justify-center gap-3 text-[#667085]">
              <Loader2 className="w-7 h-7 animate-spin text-orange-500" />
              <span className="text-sm">Chargement des événements...</span>
            </div>
          ) : evenementsList.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8">
              {evenementsList.map((ev) => (
                <EventCard key={ev.id} event={ev} />
              ))}
            </div>
          ) : (
            <div className="py-14 text-center rounded-2xl border border-[#E4E7EC] bg-white space-y-1.5">
              <p className="text-base font-semibold text-[#101828]">Aucun événement pour le moment</p>
              <p className="text-sm text-[#667085]">Les prochains événements apparaîtront ici très bientôt.</p>
            </div>
          )}
        </div>
      </section>
    </div>
  );
};

export default EventsSection;
