'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import { useSwipeable } from 'react-swipeable';
import { ArrowRight, ChevronLeft, ChevronRight, Trophy } from 'lucide-react';
import { isFestiveSeason } from '../lib/isFestiveSeason';

export interface Slide {
  id: string;
  title: string;
  subtitle: string;
  backgroundImage: string;
  alt: string;
}

interface CarouselSlideProps {
  slides: Slide[];
  autoPlayDelay?: number;
  className?: string;
}

const CarouselSlide: React.FC<CarouselSlideProps> = ({
  slides,
  autoPlayDelay = 7000,
  className = '',
}) => {
  const [currentSlide, setCurrentSlide] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [festive, setFestive] = useState(false);

  useEffect(() => {
    setFestive(isFestiveSeason());
  }, []);

  useEffect(() => {
    if (autoPlayDelay <= 0 || isPaused || slides.length <= 1) return;
    const interval = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % slides.length);
    }, autoPlayDelay);
    return () => clearInterval(interval);
  }, [autoPlayDelay, isPaused, slides.length]);

  const handleNext = () => {
    if (slides.length <= 1) return;
    setCurrentSlide((prev) => (prev + 1) % slides.length);
  };

  const handlePrev = () => {
    if (slides.length <= 1) return;
    setCurrentSlide((prev) => (prev - 1 + slides.length) % slides.length);
  };

  const handlers = useSwipeable({
    onSwipedLeft: () => {
      handleNext();
      setIsPaused(true);
    },
    onSwipedRight: () => {
      handlePrev();
      setIsPaused(true);
    },
    trackMouse: true,
  });

  const currentSlideData = slides[currentSlide];

  return (
    <div
      {...handlers}
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      className={`relative w-full min-h-[420px] sm:min-h-[480px] lg:min-h-[520px] flex items-center justify-center overflow-hidden bg-[#0A0A0B] text-white ${className}`}
    >
      {/* Background Image with smooth crossfade */}
      <AnimatePresence mode="wait">
        <motion.div
          key={currentSlideData?.id || currentSlide}
          initial={{ opacity: 0, scale: 1.04 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.85, ease: [0.22, 1, 0.36, 1] }}
          className="absolute inset-0"
        >
          {currentSlideData?.backgroundImage ? (
            <img
              src={currentSlideData.backgroundImage}
              alt={currentSlideData.alt || currentSlideData.title}
              onError={(e) => {
                e.currentTarget.style.display = 'none';
              }}
              className="w-full h-full object-cover object-center"
            />
          ) : (
            <div
              className="w-full h-full"
              style={{
                background:
                  'radial-gradient(ellipse 80% 60% at 50% 20%, rgba(249, 115, 22, 0.25) 0%, #101828 55%, #0A0A0B 100%)',
              }}
            />
          )}
          {/* Editorial dark scrim (Shine a Light) + deep navy depth (Zekin) */}
          <div
            className="absolute inset-0"
            style={{
              background:
                'linear-gradient(180deg, rgba(10,10,11,0.72) 0%, rgba(16,24,40,0.58) 45%, rgba(10,10,11,0.92) 100%)',
            }}
          />
        </motion.div>
      </AnimatePresence>

      {/* Main Centered Editorial Content */}
      <div className="relative z-10 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-16 lg:py-20 text-center">
        <motion.div
          key={`content-${currentSlideData?.id || currentSlide}`}
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
          className="space-y-5"
        >
          {/* Shine a Light Display Heading */}
          <h1 className="font-display font-extrabold text-2xl sm:text-4xl lg:text-5xl tracking-tight leading-[1.12] text-white max-w-5xl mx-auto">
            {currentSlideData?.title || 'Révélez les talents et célébrez la culture'}
          </h1>

          {/* Subtitle */}
          <p className="text-sm sm:text-base lg:text-lg text-white/80 font-normal leading-relaxed max-w-4xl mx-auto line-clamp-3">
            {currentSlideData?.subtitle ||
              'Découvrez les concours artistiques, soutenez vos nominés favoris et vivez des événements d’exception.'}
          </p>

          {/* Dual CTA Row */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3.5 pt-2">
            {currentSlideData?.id ? (
              <Link
                href={`/emissions/${currentSlideData.id}`}
                className="inline-flex items-center justify-center gap-2.5 px-7 py-3.5 rounded-xl bg-orange-500 hover:bg-orange-600 text-white font-semibold text-sm sm:text-base shadow-xl shadow-orange-500/25 transition-all duration-200 active:translate-y-px w-full sm:w-auto"
              >
                <span>Voter pour cet événement</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            ) : (
              <a
                href="#events"
                className="inline-flex items-center justify-center gap-2.5 px-7 py-3.5 rounded-xl bg-orange-500 hover:bg-orange-600 text-white font-semibold text-sm sm:text-base shadow-xl shadow-orange-500/25 transition-all duration-200 w-full sm:w-auto"
              >
                <span>Découvrir les événements</span>
                <ArrowRight className="w-4 h-4" />
              </a>
            )}

            <Link
              href="/nominee"
              className="inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-xl bg-white/10 hover:bg-white/15 backdrop-blur-md border border-white/25 text-white font-semibold text-sm sm:text-base transition-all duration-200 w-full sm:w-auto"
            >
              <Trophy className="w-4 h-4 text-[#F5A524]" />
              <span>Espace des nominés</span>
            </Link>
          </div>
        </motion.div>
      </div>

      {/* Festive Second Santa GIF (Christmas & New Year) */}
      {festive && (
        <img
          src="/images/festive/jolly-santa.gif"
          alt="Joyeux Noël"
          aria-hidden="true"
          className="pointer-events-none hidden sm:block absolute bottom-16 left-6 lg:left-10 z-10 w-16 lg:w-20 h-auto object-contain opacity-90 drop-shadow-[0_6px_16px_rgba(0,0,0,0.5)]"
        />
      )}

      {/* Bottom Controls: Slide dots + Shine a Light Scroll Indicator */}
      <div className="absolute bottom-6 left-0 right-0 z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between">
        {/* Slide Navigation */}
        {slides.length > 1 ? (
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handlePrev}
              aria-label="Événement précédent"
              className="w-9 h-9 rounded-full border border-white/25 bg-black/30 backdrop-blur-md text-white hover:bg-white/20 flex items-center justify-center transition-colors"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <div className="flex items-center gap-1.5 px-2">
              {slides.map((s, idx) => (
                <button
                  key={s.id || idx}
                  type="button"
                  onClick={() => setCurrentSlide(idx)}
                  aria-label={`Aller à l'événement ${idx + 1}`}
                  className={`h-1.5 rounded-full transition-all duration-300 ${
                    idx === currentSlide ? 'w-8 bg-orange-500' : 'w-2 bg-white/35 hover:bg-white/60'
                  }`}
                />
              ))}
            </div>
            <button
              type="button"
              onClick={handleNext}
              aria-label="Événement suivant"
              className="w-9 h-9 rounded-full border border-white/25 bg-black/30 backdrop-blur-md text-white hover:bg-white/20 flex items-center justify-center transition-colors"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        ) : (
          <div />
        )}

        {/* Mouse Scroll Cue (Shine a Light) */}
        <a
          href="#events"
          aria-label="Défiler vers les événements"
          className="hidden sm:flex items-center gap-2.5 text-xs uppercase tracking-[0.18em] text-white/65 hover:text-white transition-colors"
        >
          <span>Explorer</span>
          <span className="w-5 h-8 rounded-full border border-white/40 flex items-start justify-center p-1">
            <span className="w-1 h-2 rounded-full bg-white animate-bounce" />
          </span>
        </a>
      </div>
    </div>
  );
};

export default CarouselSlide;
