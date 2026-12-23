'use client';

import React, { useState, useEffect } from 'react';
import { Loader2 } from 'lucide-react';
import CarouselSlide, { Slide } from './components/CarouselSlide';
import EventsSection from './components/EventsSection';
import WebsiteStatsSection from './components/WebsiteStatsSection';
import PublicAdvertissements from './components/PublicAdvertissements';
import NewYearCountdown from './components/NewYearCountdown';
import driveImageLoader from './lib/driveImageLoader';

interface RawSlide {
  id: string;
  name: string;
  description: string | null;
  image: string | null;
}

const HomePage: React.FC = () => {
  const [slides, setSlides] = useState<Slide[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchSlides = async () => {
      setLoading(true);
      setError(null);
      try {
        const response = await fetch('/api/public/events/ongoing/3');
        if (!response.ok) throw new Error('Erreur lors du chargement des événements en vedette');
        const rawSlides: RawSlide[] = await response.json();

        const formattedSlides: Slide[] = rawSlides.map((rawSlide) => ({
          id: rawSlide.id,
          title: rawSlide.name,
          subtitle: rawSlide.description || 'Découvrez cet événement et soutenez vos talents préférés.',
          backgroundImage: driveImageLoader({ src: rawSlide.image || '' }),
          alt: `${rawSlide.name} — Événement en vedette`,
        }));

        setSlides(formattedSlides);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Une erreur est survenue');
      } finally {
        setLoading(false);
      }
    };
    fetchSlides();
  }, []);

  return (
    <div className="bg-[#FAFAF9] text-[#0A0A0B] overflow-x-hidden">
      {/* Espace publicitaire en haut */}
      <PublicAdvertissements />

      {/* Décompteur animé pour 2027 (période festive) */}
      <NewYearCountdown />

      {/* Hero plein écran immersif */}
      <section role="region" aria-label="Événements en vedette">
        {loading ? (
          <div className="min-h-[420px] sm:min-h-[480px] lg:min-h-[520px] bg-[#0A0A0B] flex flex-col justify-center items-center gap-3 text-white/70">
            <Loader2 className="h-8 w-8 animate-spin text-orange-500" />
            <span className="text-xs uppercase tracking-[0.2em]">Chargement des événements...</span>
          </div>
        ) : error ? (
          <CarouselSlide
            slides={[
              {
                id: '',
                title: 'Révélez les talents et célébrez la culture',
                subtitle:
                  'Découvrez les concours artistiques, soutenez vos nominés favoris et vivez des événements d’exception au Bénin.',
                backgroundImage: '',
                alt: 'Fazio Prod',
              },
            ]}
          />
        ) : (
          <CarouselSlide
            slides={
              slides.length > 0
                ? slides
                : [
                    {
                      id: '',
                      title: 'Révélez les talents et célébrez la culture',
                      subtitle:
                        'Découvrez les concours artistiques, soutenez vos nominés favoris et vivez des événements d’exception au Bénin.',
                      backgroundImage: '',
                      alt: 'Fazio Prod',
                    },
                  ]
            }
            autoPlayDelay={7000}
          />
        )}
      </section>

      {/* Événements : barre de filtres sticky + grille hybride */}
      <EventsSection />

      {/* Chiffres & Manifeste éditorial */}
      <WebsiteStatsSection />
    </div>
  );
};

export default HomePage;
