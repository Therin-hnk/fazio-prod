'use client';

import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronLeft, ChevronRight, ArrowUpRight, Volume2, VolumeX, Loader2, Pause, Play } from 'lucide-react';
import { Advertissement } from '../dashboard/types/advertissement';
import driveImageLoader from '../lib/driveImageLoader';
import { isVideoMedia } from '../lib/isVideoMedia';

interface PublicAdvertissementsProps {
  className?: string;
}

const FALLBACK_GRADIENTS = [
  'linear-gradient(135deg, #101828 0%, #1E293B 55%, #7C2D12 100%)',
  'linear-gradient(135deg, #0A0A0B 0%, #1A1A2E 55%, #9A3412 100%)',
  'linear-gradient(135deg, #111827 0%, #1E3A8A 65%, #0F172A 100%)',
];

const SLIDE_DURATION_MS = 6000;

function shuffleArray<T>(array: T[]): T[] {
  const shuffled = [...array];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled;
}

export default function PublicAdvertissements({ className = '' }: PublicAdvertissementsProps) {
  const [advertissements, setAdvertissements] = useState<Advertissement[]>([]);
  const [loading, setLoading] = useState(true);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [direction, setDirection] = useState(1);
  const [videoMuted, setVideoMuted] = useState(false);
  const [videoLoading, setVideoLoading] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const intervalRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    if (intervalRef.current) clearInterval(intervalRef.current);
    if (advertissements.length === 0) return;
    const currentAd = advertissements[currentIndex];
    const currentIsVideo = isVideoMedia(currentAd?.image);
    setVideoLoading(currentIsVideo);
    if (advertissements.length <= 1 || currentIsVideo || isPaused) {
      return;
    }
    intervalRef.current = setInterval(() => {
      setDirection(1);
      setCurrentIndex((prev) => (prev + 1) % advertissements.length);
    }, SLIDE_DURATION_MS);
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [currentIndex, advertissements, isPaused]);

  useEffect(() => {
    const loadAdvertissements = async () => {
      try {
        const res = await fetch('/api/public/advertissements', {
          headers: { 'Content-Type': 'application/json' },
        });
        if (!res.ok) return;
        const data: Advertissement[] = await res.json();
        const shuffled = shuffleArray(data);
        setAdvertissements(shuffled);
      } catch {
        // Silent fail so ads never block homepage rendering
      } finally {
        setLoading(false);
      }
    };
    loadAdvertissements();
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, []);

  const goTo = (index: number, dir = 1) => {
    const len = advertissements.length;
    if (len === 0) return;
    setDirection(dir);
    setCurrentIndex((index + len) % len);
  };

  if (loading || advertissements.length === 0) return null;

  const ad = advertissements[currentIndex];
  const fallbackBg = FALLBACK_GRADIENTS[currentIndex % FALLBACK_GRADIENTS.length];
  const isVideo = isVideoMedia(ad.image);

  return (
    <section
      className={`pt-16 lg:pt-[72px] bg-[#0A0A0B] ${className}`}
      aria-label="Espace publicitaire"
    >
      <div className="relative w-full h-[380px] sm:h-[460px] lg:h-[540px] overflow-hidden border-b border-white/10">
        {/* Background Media with Directional Slide + Ken Burns Zoom */}
        <AnimatePresence initial={false} custom={direction} mode="popLayout">
          <motion.div
            key={ad.id || currentIndex}
            custom={direction}
            initial={{ x: direction > 0 ? '8%' : '-8%', opacity: 0, scale: 1.07 }}
            animate={{ x: '0%', opacity: 1, scale: 1 }}
            exit={{ x: direction > 0 ? '-8%' : '8%', opacity: 0, scale: 0.98 }}
            transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
            className="absolute inset-0"
            style={{ background: ad.image ? '#0A0A0B' : fallbackBg }}
          >
            {ad.image &&
              (isVideo ? (
                <>
                  <video
                    src={driveImageLoader({ src: ad.image })}
                    autoPlay
                    muted
                    loop
                    playsInline
                    aria-hidden="true"
                    className="absolute inset-0 w-full h-full object-cover blur-2xl scale-110 opacity-45"
                  />
                  <video
                    src={driveImageLoader({ src: ad.image })}
                    autoPlay
                    muted={videoMuted}
                    loop={advertissements.length === 1 || isPaused}
                    playsInline
                    onLoadStart={() => setVideoLoading(true)}
                    onWaiting={() => setVideoLoading(true)}
                    onCanPlay={() => setVideoLoading(false)}
                    onPlaying={() => setVideoLoading(false)}
                    onError={() => setVideoLoading(false)}
                    onLoadedMetadata={(e) => {
                      const videoEl = e.currentTarget;
                      videoEl.muted = videoMuted;
                      videoEl.play().catch(() => {
                        // Si le navigateur bloque l'autoplay avec son avant interaction, on lance en muet pour ne pas bloquer la vidéo
                        videoEl.muted = true;
                        setVideoMuted(true);
                        videoEl.play().catch(() => {});
                      });
                    }}
                    onEnded={() => {
                      if (!isPaused && advertissements.length > 1) {
                        goTo(currentIndex + 1, 1);
                      }
                    }}
                    className="relative z-[1] w-full h-full object-contain object-center"
                  />
                  {videoLoading && (
                    <div className="absolute inset-0 z-[2] flex flex-col items-center justify-center gap-2.5 bg-black/45 backdrop-blur-xs text-white pointer-events-none">
                      <Loader2 className="w-8 h-8 animate-spin text-orange-500" />
                      <span className="text-xs font-medium uppercase tracking-[0.18em] text-white/80">
                        Chargement de la vidéo...
                      </span>
                    </div>
                  )}
                </>
              ) : (
                <>
                  {/* Ambient blurred backdrop so wide banners still look full-bleed */}
                  <img
                    src={driveImageLoader({ src: ad.image })}
                    alt=""
                    aria-hidden="true"
                    onError={(e) => {
                      e.currentTarget.style.display = 'none';
                    }}
                    className="absolute inset-0 w-full h-full object-cover blur-2xl scale-110 opacity-45"
                  />
                  {/* Main image fully visible without cropping */}
                  <motion.img
                    src={driveImageLoader({ src: ad.image })}
                    alt={ad.name}
                    initial={{ scale: 1.03 }}
                    animate={{ scale: 1 }}
                    transition={{ duration: 6, ease: 'easeOut' }}
                    onError={(e) => {
                      e.currentTarget.style.display = 'none';
                    }}
                    className="relative z-[1] w-full h-full object-contain object-center"
                  />
                </>
              ))}
            <div
              className="absolute inset-0"
              style={{
                background:
                  'linear-gradient(180deg, rgba(10,10,11,0) 0%, rgba(10,10,11,0.12) 55%, rgba(10,10,11,0.72) 100%)',
              }}
            />
          </motion.div>
        </AnimatePresence>

        {/* Content */}
        <div className="relative z-10 max-w-7xl mx-auto h-full px-4 sm:px-6 lg:px-8 flex flex-col justify-between py-5 sm:py-6">
          {/* Top Bar: PUB pill + pause + sound toggle + counter */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded bg-orange-500 text-white text-[10px] font-bold uppercase tracking-[0.2em]">
                Publicité
              </span>
              {advertissements.length > 1 && (
                <button
                  type="button"
                  onClick={() => setIsPaused((p) => !p)}
                  aria-label={isPaused ? 'Reprendre le défilement' : 'Mettre en pause le défilement'}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-black/60 hover:bg-black/80 text-white text-[11px] font-medium backdrop-blur-sm border border-white/15 transition-colors"
                >
                  {isPaused ? <Play className="w-3.5 h-3.5" /> : <Pause className="w-3.5 h-3.5" />}
                  <span>{isPaused ? 'Reprendre' : 'Pause'}</span>
                </button>
              )}
              {isVideo && (
                <button
                  type="button"
                  onClick={() => setVideoMuted((m) => !m)}
                  aria-label={videoMuted ? 'Activer le son' : 'Couper le son'}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-black/60 hover:bg-black/80 text-white text-[11px] font-medium backdrop-blur-sm border border-white/15 transition-colors"
                >
                  {videoMuted ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
                  <span>{videoMuted ? 'Son coupé' : 'Son actif'}</span>
                </button>
              )}
            </div>
            {advertissements.length > 1 && (
              <span className="px-3 py-1 rounded-full bg-black/50 backdrop-blur-md border border-white/15 text-white/85 text-xs font-medium">
                {currentIndex + 1} / {advertissements.length}
              </span>
            )}
          </div>

          {/* Bottom Row: Animated Title, description, CTA + controls */}
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <AnimatePresence mode="wait">
              <motion.div
                key={`text-${ad.id || currentIndex}`}
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -12 }}
                transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                className="max-w-2xl space-y-1.5"
              >
                <h2 className="font-display font-bold text-xl sm:text-2xl lg:text-3xl text-white tracking-tight line-clamp-1">
                  {ad.name}
                </h2>
                {ad.description && (
                  <p className="text-xs sm:text-sm text-white/75 line-clamp-2 max-w-xl leading-relaxed">
                    {ad.description}
                  </p>
                )}
              </motion.div>
            </AnimatePresence>

            <div className="flex items-center gap-3 flex-shrink-0">
              {ad.link && (
                <a
                  href={ad.link}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-white text-[#0A0A0B] hover:bg-orange-500 hover:text-white text-xs sm:text-sm font-semibold transition-all duration-200"
                >
                  <span>Découvrir</span>
                  <ArrowUpRight className="w-4 h-4" />
                </a>
              )}

              {advertissements.length > 1 && (
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => goTo(currentIndex - 1, -1)}
                    aria-label="Publicité précédente"
                    className="w-9 h-9 rounded-full border border-white/25 bg-black/35 backdrop-blur-md text-white hover:bg-white/20 flex items-center justify-center transition-colors"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => goTo(currentIndex + 1, 1)}
                    aria-label="Publicité suivante"
                    className="w-9 h-9 rounded-full border border-white/25 bg-black/35 backdrop-blur-md text-white hover:bg-white/20 flex items-center justify-center transition-colors"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Bottom Animated Progress Bar */}
        {advertissements.length > 1 && (
          <div className="absolute bottom-0 left-0 right-0 z-20 h-[3px] bg-white/15">
            <motion.div
              key={`progress-${currentIndex}`}
              initial={{ width: '0%' }}
              animate={{ width: '100%' }}
              transition={{ duration: SLIDE_DURATION_MS / 1000, ease: 'linear' }}
              className="h-full bg-orange-500"
            />
          </div>
        )}
      </div>
    </section>
  );
}
