'use client';

import React, { useEffect, useState, useMemo } from 'react';
import { Search, ChevronLeft, ChevronRight, Loader2 } from 'lucide-react';
import EventCard from './EventCard';
import { Event } from '../dashboard/types/event';

type StatusFilter = 'all' | 'ongoing' | 'coming' | 'completed';

const FILTER_TABS: { key: StatusFilter; label: string }[] = [
  { key: 'all', label: 'Tous les événements' },
  { key: 'ongoing', label: 'En cours' },
  { key: 'coming', label: 'À venir' },
  { key: 'completed', label: 'Terminés' },
];

const EventsSection: React.FC = () => {
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [events, setEvents] = useState<Event[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const itemsPerPage = 6;

  useEffect(() => {
    const fetchEvents = async () => {
      setLoading(true);
      setError(null);
      try {
        const response = await fetch('/api/public/events');
        if (!response.ok) throw new Error('Erreur lors du chargement des événements');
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

  const filteredEvents = useMemo(() => {
    return events.filter((event) => {
      const matchesStatus = statusFilter === 'all' || event.status === statusFilter;
      const q = searchQuery.trim().toLowerCase();
      const matchesSearch =
        !q ||
        event.name.toLowerCase().includes(q) ||
        (event.location && event.location.toLowerCase().includes(q));
      return matchesStatus && matchesSearch;
    });
  }, [events, statusFilter, searchQuery]);

  const totalPages = Math.max(1, Math.ceil(filteredEvents.length / itemsPerPage));
  const paginatedEvents = filteredEvents.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  return (
    <section
      id="events"
      className="bg-white text-[#101828]"
      role="region"
      aria-label="Liste des événements"
    >
      {/* Zekin-inspired Sticky Filter & Search Bar */}
      <div className="sticky top-16 lg:top-[72px] z-30 bg-white/95 backdrop-blur-md border-b border-[#E4E7EC]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3.5 flex flex-col md:flex-row md:items-center justify-between gap-3">
          {/* Pill Filters */}
          <div className="flex items-center gap-2 overflow-x-auto pb-1 md:pb-0 no-scrollbar">
            {FILTER_TABS.map((tab) => {
              const active = statusFilter === tab.key;
              return (
                <button
                  key={tab.key}
                  type="button"
                  onClick={() => {
                    setStatusFilter(tab.key);
                    setCurrentPage(1);
                  }}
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

          {/* Search Input */}
          <div className="relative w-full md:w-80 flex-shrink-0">
            <Search className="w-4 h-4 text-[#667085] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              placeholder="Rechercher un événement..."
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setCurrentPage(1);
              }}
              className="w-full pl-10 pr-4 py-2 rounded-full border border-[#E4E7EC] bg-[#F9FAFB] focus:bg-white focus:border-orange-500 focus:outline-none text-sm text-[#101828] placeholder-[#667085] transition-colors"
              aria-label="Rechercher un événement"
            />
          </div>
        </div>
      </div>

      {/* Main Container with Shine a Light negative space */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 lg:py-20">
        {/* Editorial Heading */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10 lg:mb-12">
          <div className="space-y-2">
            <span className="inline-block text-[11px] font-bold uppercase tracking-[0.22em] text-orange-600">
              Événements & Concours
            </span>
            <h2 className="font-display font-bold text-3xl sm:text-4xl text-[#101828] tracking-tight">
              Nos Événements
            </h2>
          </div>
          <p className="text-sm sm:text-base text-[#475467] max-w-md">
            Explorez les compétitions en cours, découvrez les talents nominés et participez au classement officiel.
          </p>
        </div>

        {/* Grid */}
        {loading ? (
          <div className="py-20 flex flex-col items-center justify-center gap-3 text-[#667085]">
            <Loader2 className="w-7 h-7 animate-spin text-orange-500" />
            <span className="text-sm">Chargement des événements...</span>
          </div>
        ) : error ? (
          <div className="py-16 text-center rounded-2xl border border-[#E4E7EC] bg-[#F9FAFB] text-[#B42318] text-sm font-medium">
            {error}
          </div>
        ) : paginatedEvents.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8">
            {paginatedEvents.map((event) => (
              <EventCard key={event.id} event={event} />
            ))}
          </div>
        ) : (
          <div className="py-16 text-center rounded-2xl border border-[#E4E7EC] bg-[#F9FAFB] space-y-2">
            <p className="text-base font-semibold text-[#101828]">Aucun événement trouvé</p>
            <p className="text-sm text-[#667085]">
              Essayez de modifier votre recherche ou de réinitialiser les filtres.
            </p>
          </div>
        )}

        {/* Pagination (Zekin style) */}
        {totalPages > 1 && (
          <div className="mt-12 flex items-center justify-center gap-2">
            <button
              type="button"
              onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
              disabled={currentPage === 1}
              aria-label="Page précédente"
              className="w-9 h-9 rounded-full border border-[#E4E7EC] flex items-center justify-center text-[#344054] hover:border-[#101828] disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>

            {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
              <button
                key={page}
                type="button"
                onClick={() => setCurrentPage(page)}
                className={`w-9 h-9 rounded-full text-sm font-semibold transition-colors ${
                  currentPage === page
                    ? 'bg-orange-500 text-white shadow-sm'
                    : 'text-[#475467] hover:bg-[#F2F4F7]'
                }`}
              >
                {page}
              </button>
            ))}

            <button
              type="button"
              onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
              disabled={currentPage === totalPages}
              aria-label="Page suivante"
              className="w-9 h-9 rounded-full border border-[#E4E7EC] flex items-center justify-center text-[#344054] hover:border-[#101828] disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        )}
      </div>
    </section>
  );
};

export default EventsSection;
