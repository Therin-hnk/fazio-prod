'use client';

import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { isFestiveSeason } from '../lib/isFestiveSeason';

interface TimeLeft {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
}

const TARGET_DATE = new Date('2027-01-01T00:00:00').getTime();

const FLOATING_STARS = [
  { left: '6%', top: '22%', size: 10, delay: 0, duration: 3.4, color: '#FFD100' },
  { left: '16%', top: '72%', size: 7, delay: 0.8, duration: 2.9, color: '#F97316' },
  { left: '28%', top: '18%', size: 8, delay: 1.4, duration: 3.8, color: '#FFFFFF' },
  { left: '42%', top: '80%', size: 9, delay: 0.4, duration: 3.1, color: '#FFD100' },
  { left: '56%', top: '15%', size: 7, delay: 1.9, duration: 3.6, color: '#4ADE80' },
  { left: '69%', top: '76%', size: 11, delay: 0.6, duration: 2.8, color: '#F5A524' },
  { left: '82%', top: '24%', size: 8, delay: 1.2, duration: 3.5, color: '#FFFFFF' },
  { left: '92%', top: '68%', size: 10, delay: 0.3, duration: 3.2, color: '#FFD100' },
];

function computeTimeLeft(): { timeLeft: TimeLeft; isNewYear: boolean } {
  const now = Date.now();
  const distance = TARGET_DATE - now;

  if (distance <= 0) {
    return {
      timeLeft: { days: 0, hours: 0, minutes: 0, seconds: 0 },
      isNewYear: true,
    };
  }

  return {
    timeLeft: {
      days: Math.floor(distance / (1000 * 60 * 60 * 24)),
      hours: Math.floor((distance % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60)),
      minutes: Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60)),
      seconds: Math.floor((distance % (1000 * 60)) / 1000),
    },
    isNewYear: false,
  };
}

export default function NewYearCountdown() {
  const [mounted, setMounted] = useState(false);
  const [festive, setFestive] = useState(false);
  const [state, setState] = useState<{ timeLeft: TimeLeft; isNewYear: boolean }>({
    timeLeft: { days: 0, hours: 0, minutes: 0, seconds: 0 },
    isNewYear: false,
  });

  useEffect(() => {
    setMounted(true);
    setFestive(isFestiveSeason());
    setState(computeTimeLeft());

    const timer = setInterval(() => {
      setState(computeTimeLeft());
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  if (!mounted || !festive) return null;

  const units = [
    { label: 'Jours', value: state.timeLeft.days },
    { label: 'Heures', value: state.timeLeft.hours },
    { label: 'Minutes', value: state.timeLeft.minutes },
    { label: 'Secondes', value: state.timeLeft.seconds },
  ];

  return (
    <section
      aria-label="Compte à rebours 2027"
      className="relative bg-[#0A0A0B] border-b border-white/10 overflow-hidden select-none"
    >
      <style>{`
        @keyframes magicShimmer {
          0% { transform: translateX(-140%) skewX(-20deg); }
          100% { transform: translateX(240%) skewX(-20deg); }
        }
        .magic-tile-shimmer {
          animation: magicShimmer 4s ease-in-out infinite;
        }
      `}</style>

      {/* Breathing Magical Aura */}
      <motion.div
        animate={{ opacity: [0.35, 0.7, 0.35], scale: [1, 1.06, 1] }}
        transition={{ duration: 4.5, repeat: Infinity, ease: 'easeInOut' }}
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse 65% 120% at 50% 50%, rgba(249,115,22,0.22) 0%, rgba(255,209,0,0.1) 45%, transparent 75%)',
        }}
        aria-hidden="true"
      />

      {/* Floating Twinkling Stars */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
        {FLOATING_STARS.map((star, idx) => (
          <motion.span
            key={idx}
            style={{
              left: star.left,
              top: star.top,
              width: star.size,
              height: star.size,
              color: star.color,
            }}
            animate={{
              y: [0, -10, 0],
              scale: [0.7, 1.25, 0.7],
              opacity: [0.25, 1, 0.25],
              rotate: [0, 90, 180],
            }}
            transition={{
              duration: star.duration,
              delay: star.delay,
              repeat: Infinity,
              ease: 'easeInOut',
            }}
            className="absolute inline-flex items-center justify-center"
          >
            ✦
          </motion.span>
        ))}
      </div>

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5 sm:py-6 flex items-center justify-center">
        {/* Playful Bouncing Countdown Tiles */}
        {state.isNewYear ? (
          <span className="font-display font-extrabold text-2xl sm:text-3xl text-[#FFD100] tracking-tight">
            2027
          </span>
        ) : (
          <div className="flex items-center gap-2.5 sm:gap-4">
            {units.map((unit, idx) => {
              const formatted = unit.value.toString().padStart(2, '0');
              const isSeconds = idx === 3;
              return (
                <motion.div
                  key={unit.label}
                  whileHover={{ y: -4, scale: 1.05 }}
                  transition={{ type: 'spring', stiffness: 350, damping: 18 }}
                  className="relative overflow-hidden flex flex-col items-center bg-white border border-white/80 shadow-lg rounded-2xl px-3.5 sm:px-5 py-2.5 min-w-[64px] sm:min-w-[82px]"
                >
                  {/* Diagonal shimmer */}
                  <div
                    className="pointer-events-none absolute inset-y-0 w-1/2 bg-gradient-to-r from-transparent via-orange-500/10 to-transparent magic-tile-shimmer"
                    style={{ animationDelay: `${idx * 0.55}s` }}
                    aria-hidden="true"
                  />

                  <div className="relative h-8 sm:h-9 flex items-center justify-center overflow-hidden">
                    <AnimatePresence mode="popLayout">
                      <motion.span
                        key={formatted}
                        initial={{ y: 16, scale: 0.7, rotateX: -65, opacity: 0 }}
                        animate={{ y: 0, scale: 1, rotateX: 0, opacity: 1 }}
                        exit={{ y: -16, scale: 0.7, rotateX: 65, opacity: 0 }}
                        transition={{
                          type: 'spring',
                          stiffness: 420,
                          damping: 18,
                        }}
                        className={`font-display font-extrabold text-2xl sm:text-3xl tabular-nums ${
                          isSeconds ? 'text-orange-500' : 'text-[#101828]'
                        }`}
                      >
                        {formatted}
                      </motion.span>
                    </AnimatePresence>
                  </div>

                  <span className="text-[10px] uppercase tracking-[0.16em] text-[#475467] font-semibold mt-0.5">
                    {unit.label}
                  </span>
                </motion.div>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
