'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Vote, PlayCircle, X, Share2, Copy, Check, MapPin, ArrowRight } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { Event } from '../dashboard/types/event';
import driveImageLoader from '../lib/driveImageLoader';
import VideoPlayer from './VideoPlayer';

interface EventCardProps {
  event: Event;
}

const EventCard: React.FC<EventCardProps> = ({ event }) => {
  const [showVideos, setShowVideos] = useState(false);
  const [showShareMenu, setShowShareMenu] = useState(false);
  const [linkCopied, setLinkCopied] = useState(false);

  const eventUrl = `${typeof window !== 'undefined' ? window.location.origin : ''}/emissions/${event.id}`;
  const imageUrl = driveImageLoader({ src: event.image || '' });
  const isEvent = event.type === 'event';
  const shareText = `Découvrez "${event.name}" sur Fazio Prod !`;

  const handleShare = (platform: string) => {
    let shareUrl = '';
    switch (platform) {
      case 'facebook':
        shareUrl = `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(eventUrl)}&quote=${encodeURIComponent(shareText)}`;
        break;
      case 'twitter':
        shareUrl = `https://twitter.com/intent/tweet?text=${encodeURIComponent(shareText)}&url=${encodeURIComponent(eventUrl)}`;
        break;
      case 'whatsapp':
        shareUrl = `https://wa.me/?text=${encodeURIComponent(`${shareText} ${eventUrl}`)}`;
        break;
      default:
        return;
    }

    if (shareUrl) {
      window.open(shareUrl, '_blank', 'noopener,noreferrer');
      setShowShareMenu(false);
    }
  };

  const copyToClipboard = async () => {
    try {
      await navigator.clipboard.writeText(eventUrl);
      setLinkCopied(true);
      setTimeout(() => setLinkCopied(false), 2000);
      setShowShareMenu(false);
    } catch (err) {
      console.error('Erreur lors de la copie:', err);
    }
  };

  return (
    <>
      <article className="group bg-white rounded-2xl border border-[#E4E7EC] overflow-hidden flex flex-col transition-all duration-300 hover:shadow-[0_18px_40px_-14px_rgba(16,24,40,0.14)] hover:-translate-y-1">
        {/* Visual Cover (Shine a Light photography focus + Zekin status badge) */}
        <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#101828]">
          <Link href={`/emissions/${event.id}`} className="block w-full h-full">
            <img
              src={imageUrl}
              alt={event.name}
              onError={(e) => {
                e.currentTarget.style.display = 'none';
              }}
              className="w-full h-full object-cover object-center transition-transform duration-700 group-hover:scale-105"
              loading="lazy"
            />
            <div
              className="absolute inset-0 pointer-events-none"
              style={{
                background:
                  'linear-gradient(180deg, rgba(10,10,11,0.35) 0%, transparent 45%, rgba(10,10,11,0.55) 100%)',
              }}
            />
          </Link>

          {/* Share Button */}
          <div className="absolute top-3.5 right-3.5 z-20">
            <button
              type="button"
              onClick={() => setShowShareMenu((prev) => !prev)}
              aria-label="Partager l'événement"
              className="w-8 h-8 rounded-full bg-black/45 hover:bg-orange-500 backdrop-blur-md border border-white/20 text-white flex items-center justify-center transition-colors"
            >
              <Share2 className="w-3.5 h-3.5" />
            </button>

            <AnimatePresence>
              {showShareMenu && (
                <motion.div
                  initial={{ opacity: 0, y: 6, scale: 0.95 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 6, scale: 0.95 }}
                  transition={{ duration: 0.15 }}
                  className="absolute right-0 mt-2 w-44 rounded-xl bg-white shadow-xl border border-[#E4E7EC] p-2 z-30 text-xs"
                >
                  <button
                    type="button"
                    onClick={() => handleShare('whatsapp')}
                    className="w-full text-left px-3 py-2 rounded-lg text-[#344054] hover:bg-[#F9FAFB] font-medium"
                  >
                    WhatsApp
                  </button>
                  <button
                    type="button"
                    onClick={() => handleShare('facebook')}
                    className="w-full text-left px-3 py-2 rounded-lg text-[#344054] hover:bg-[#F9FAFB] font-medium"
                  >
                    Facebook
                  </button>
                  <button
                    type="button"
                    onClick={() => handleShare('twitter')}
                    className="w-full text-left px-3 py-2 rounded-lg text-[#344054] hover:bg-[#F9FAFB] font-medium"
                  >
                    X (Twitter)
                  </button>
                  <div className="my-1 border-t border-[#E4E7EC]" />
                  <button
                    type="button"
                    onClick={copyToClipboard}
                    className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-[#344054] hover:bg-[#F9FAFB] font-medium"
                  >
                    {linkCopied ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-[#027A48]" />
                        <span>Lien copié</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" />
                        <span>Copier le lien</span>
                      </>
                    )}
                  </button>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Type Pill (Émission vs Événement) */}
          <div className="absolute top-3.5 left-3.5 z-10">
            <span
              className={`inline-flex items-center px-2.5 py-1 rounded-full text-[11px] font-semibold border backdrop-blur-md ${
                isEvent
                  ? 'bg-[#101828]/85 text-white border-white/20'
                  : 'bg-orange-500/90 text-white border-orange-400/50'
              }`}
            >
              {isEvent ? 'Événement' : 'Émission'}
            </span>
          </div>

          {/* Total Votes Overlay (only for emissions) */}
          {!isEvent && (
            <div className="absolute bottom-3 left-3.5 z-10 flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-black/55 backdrop-blur-md border border-white/15 text-white text-xs font-semibold">
              <Vote className="w-3.5 h-3.5 text-orange-400" />
              <span>{event.totalVotes || 0} votes</span>
            </div>
          )}
        </div>

        {/* Card Body */}
        <div className="p-5 flex flex-col flex-grow justify-between gap-4">
          <div className="space-y-2">
            <Link href={`/emissions/${event.id}`} className="block">
              <h3 className="font-display font-bold text-lg text-[#101828] group-hover:text-orange-600 transition-colors line-clamp-1">
                {event.name}
              </h3>
            </Link>

            {event.location && (
              <p className="flex items-center gap-1.5 text-xs text-[#667085]">
                <MapPin className="w-3.5 h-3.5 text-orange-500 flex-shrink-0" />
                <span className="truncate">{event.location}</span>
              </p>
            )}

            <p className="text-sm text-[#475467] line-clamp-2 leading-relaxed">
              {event.description ||
                (isEvent
                  ? 'Découvrez cet événement et réservez vos tickets en ligne.'
                  : 'Découvrez les candidats et participez au vote en direct.')}
            </p>
          </div>

          <div className="space-y-3 pt-3 border-t border-[#F2F4F7]">
            {event.videos?.length > 0 && (
              <button
                type="button"
                onClick={() => setShowVideos(true)}
                className="w-full flex items-center justify-center gap-2 py-2 px-3 rounded-lg border border-[#E4E7EC] text-xs font-semibold text-[#344054] hover:border-orange-500 hover:text-orange-600 transition-colors"
              >
                <PlayCircle className="w-4 h-4 text-orange-500" />
                <span>Voir les vidéos ({event.videos.length})</span>
              </button>
            )}

            {/* Bottom Action Row */}
            <div className="flex items-center justify-between gap-2">
              {isEvent ? (
                <span className="text-xs font-bold text-[#475467]">Billetterie disponible</span>
              ) : (
                <span className="text-xs font-extrabold text-[#F5A524]">
                  {event.votePrice > 0 ? `${event.votePrice} XOF / vote` : 'Vote ouvert'}
                </span>
              )}

              <Link
                href={`/emissions/${event.id}`}
                className="inline-flex items-center gap-1 text-xs sm:text-sm font-bold text-orange-600 hover:text-orange-700 transition-colors"
              >
                <span>{isEvent ? 'Voir / Tickets' : 'Voter / Découvrir'}</span>
                <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5" />
              </Link>
            </div>
          </div>
        </div>
      </article>

      {/* Video Modal */}
      <AnimatePresence>
        {showVideos && (
          <motion.div
            className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-black/85 backdrop-blur-sm px-4 py-10 overflow-y-auto"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <button
              type="button"
              onClick={() => setShowVideos(false)}
              className="fixed z-10 top-6 right-6 bg-white/10 hover:bg-white/20 text-white p-2.5 rounded-full transition-colors"
              aria-label="Fermer la vidéo"
            >
              <X className="w-6 h-6" />
            </button>

            <div className="max-w-4xl w-full space-y-6">
              {event.videos.map((video, index) => (
                <div key={video.id || index} className="aspect-video w-full rounded-xl overflow-hidden shadow-2xl">
                  <VideoPlayer
                    youtubeUrl={video.url}
                    title={`Vidéo de ${event.name}`}
                    className="w-full h-full"
                  />
                </div>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};

export default EventCard;
