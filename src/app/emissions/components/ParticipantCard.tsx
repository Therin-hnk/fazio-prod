'use client';

import React, { useState } from 'react';
import Head from 'next/head';
import { Vote, Share2, Copy, Check, Facebook, Twitter, Instagram } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

interface ParticipantCardProps {
  id: string;
  name: string;
  description: string;
  image: string;
  votePrice: number;
  totalVotes: number;
  youtubeLinks: string[];
  onVote: (id: string, voteCount: number, price: number, tournamentId: string | undefined, phaseId: string | undefined) => Promise<void>;
  onLearnMore: (id: string) => void;
  maxVotes?: number;
  phaseId?: string;
  tournamentId?: string;
  isAvailable?: boolean;
}

const ParticipantCard: React.FC<ParticipantCardProps> = ({
  id,
  name,
  description,
  image,
  votePrice,
  totalVotes,
  youtubeLinks,
  onVote,
  onLearnMore,
  maxVotes = 100,
  phaseId,
  tournamentId,
  isAvailable = true,
}) => {
  const [voteCount, setVoteCount] = useState(1);
  const [showVotePopup, setShowVotePopup] = useState(false);
  const [showVideoPopup, setShowVideoPopup] = useState(false);
  const [showShareMenu, setShowShareMenu] = useState(false);
  const [linkCopied, setLinkCopied] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Construire l'URL de partage avec p_id et t_id
  const participantUrl = typeof window !== 'undefined' && window.location.origin
    ? `${window.location.origin}${window.location.pathname}?p_id=${id}${tournamentId ? `&t_id=${tournamentId}` : ''}`
    : `https://your-default-domain.com/emission?p_id=${id}${tournamentId ? `&t_id=${tournamentId}` : ''}`; // Remplacer par votre domaine
  const shareText = `Découvrez "${name}" - ${description || 'Un participant à soutenir!'}`;
  const shareImage = image;

  const getYouTubeVideoId = (url: string) => {
    const match = url.match(/(?:youtube\.com\/watch\?v=|youtu\.be\/)([^&\n?#]+)/);
    return match ? match[1] : null;
  };

  const handleVote = async () => {
    try {
      await onVote(id, voteCount, votePrice * voteCount, tournamentId, phaseId);
      setShowVotePopup(false);
      setVoteCount(1);
      setError(null);
    } catch (err) {
      setError('Erreur lors du vote');
    }
  };

  const handleShare = (platform: string) => {
    let shareUrl = '';
    switch (platform) {
      case 'facebook':
        shareUrl = `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(participantUrl)}`;
        break;
      case 'twitter':
        shareUrl = `https://twitter.com/intent/tweet?text=${encodeURIComponent(shareText)}&url=${encodeURIComponent(participantUrl)}&via=${encodeURIComponent('votreCompteTwitter')}`;
        break;
      case 'whatsapp':
        shareUrl = `https://wa.me/?text=${encodeURIComponent(`${shareText} ${participantUrl}`)}`;
        break;
      case 'instagram':
        copyToClipboard();
        return;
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
      await navigator.clipboard.writeText(`${participantUrl}`);
      setLinkCopied(true);
      setTimeout(() => setLinkCopied(false), 2000);
      setShowShareMenu(false);
    } catch (err) {
      console.error('Erreur lors de la copie:', err);
      alert('Impossible de copier le lien. Veuillez le copier manuellement.');
    }
  };

  return (
    <>
      {/* Balises Open Graph pour le partage */}
      <Head>
        <meta property="og:title" content={name} />
        <meta property="og:description" content={description || 'Un participant à soutenir!'} />
        <meta property="og:image" content={shareImage} />
        <meta property="og:image:width" content="1200" />
        <meta property="og:image:height" content="630" />
        <meta property="og:url" content={participantUrl} />
        <meta property="og:type" content="website" />
      </Head>

      <div className="group bg-white rounded-3xl shadow-md hover:shadow-2xl transition-all duration-300 overflow-hidden border border-gray-100 hover:border-gray-200 relative w-full max-w-md mx-auto">
        {/* --- POPUP VOTE --- */}
        {showVotePopup && (
          <div className="absolute inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4" role="dialog" aria-modal="true">
            <div className="bg-white rounded-xl p-6 w-full max-w-sm shadow-2xl">
              <div className="text-center mb-4">
                <h3 className="text-base font-semibold text-gray-900 mb-2">
                  Voter pour <strong>{name}</strong>
                </h3>
                {error && <p className="text-red-500 text-sm">{error}</p>}
              </div>
              <div className="mb-4">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-medium text-gray-700">
                    Nombre de votes
                  </span>
                  <div className="text-right">
                    <div className="text-xl font-bold text-orange-600">
                      {(voteCount * votePrice).toLocaleString()} F
                    </div>
                    <div className="text-xs text-gray-500">
                      {votePrice}F × {voteCount}
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <button
                    onClick={() => setVoteCount(Math.max(1, voteCount - 1))}
                    className="w-10 h-10 rounded-full bg-gray-100 border border-gray-300 flex items-center justify-center hover:bg-gray-200"
                  >
                    <span className="text-xl font-bold">-</span>
                  </button>
                  <input
                    type="number"
                    min="1"
                    max={10000000000}
                    value={voteCount}
                    onChange={(e) => setVoteCount(Math.max(1, parseInt(e.target.value) || 1))}
                    className="w-full py-1 px-4 border border-gray-300 rounded-lg text-center font-semibold text-lg focus:ring-2 focus:ring-orange-500"
                  />
                  <button
                    onClick={() => setVoteCount(Math.min(10000000000, voteCount + 1))}
                    className="w-10 h-10 rounded-full bg-gray-100 border border-gray-300 flex items-center justify-center hover:bg-gray-200"
                  >
                    <span className="text-xl font-bold">+</span>
                  </button>
                </div>
              </div>
              <div className="flex gap-3 text-sm">
                <button
                  onClick={() => setShowVotePopup(false)}
                  className="flex-1 bg-gray-100 hover:bg-gray-200 text-gray-700 py-2 rounded-lg"
                >
                  Annuler
                </button>
                <button
                  onClick={handleVote}
                  className="flex-1 bg-orange-500 hover:bg-orange-600 text-white py-2 rounded-lg"
                >
                  Confirmer
                </button>
              </div>
            </div>
          </div>
        )}

        {/* --- POPUP VIDEOS --- */}
        {showVideoPopup && (
          <div className="absolute inset-0 bg-black/60 backdrop-blur-md z-40 flex items-center justify-center p-4">
            <div className="bg-white rounded-xl shadow-lg p-5 max-w-2xl w-full relative">
              <button
                onClick={() => setShowVideoPopup(false)}
                className="absolute top-3 right-3 text-gray-500 hover:text-gray-800"
              >
                ✕
              </button>
              <h3 className="text-center text-lg font-semibold mb-4 text-gray-800">Vidéos de {name}</h3>
              <div className="flex gap-3 overflow-x-auto">
                {youtubeLinks.map((link, index) => {
                  const videoId = getYouTubeVideoId(link);
                  return (
                    <iframe
                      key={index}
                      src={`https://www.youtube.com/embed/${videoId}`}
                      title={`Vidéo ${index + 1}`}
                      className="w-64 h-36 rounded-lg border"
                      allowFullScreen
                    />
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* --- POPUP PARTAGE --- */}
        <AnimatePresence>
          {showShareMenu && (
            <motion.div
              className="absolute top-16 left-4 bg-white/95 dark:bg-gray-800/95 backdrop-blur-xl rounded-2xl shadow-2xl p-4 border border-gray-200 dark:border-gray-600 min-w-[200px] z-50"
              initial={{ opacity: 0, y: 10, scale: 0.9 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 10, scale: 0.9 }}
              transition={{ duration: 0.2 }}
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex flex-col gap-2">
                <button
                  onClick={() => handleShare('facebook')}
                  className="flex items-center gap-3 p-2 rounded-lg text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors text-left"
                >
                  <Facebook className="w-4 h-4 text-blue-500" />
                  <span className="text-sm">Facebook</span>
                </button>
                <button
                  onClick={() => handleShare('twitter')}
                  className="flex items-center gap-3 p-2 rounded-lg text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors text-left"
                >
                  <Twitter className="w-4 h-4 text-black dark:text-white" />
                  <span className="text-sm">Twitter</span>
                </button>
                <button
                  onClick={() => handleShare('whatsapp')}
                  className="flex items-center gap-3 p-2 rounded-lg text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors text-left"
                >
                  <svg className="w-4 h-4 text-green-500" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893A11.821 11.821 0 0020.885 3.512z"/>
                  </svg>
                  <span className="text-sm">WhatsApp</span>
                </button>
              </div>
              <div className="mt-3 pt-3 border-t border-gray-200 dark:border-gray-600">
                <button
                  onClick={copyToClipboard}
                  className="w-full flex items-center gap-3 p-2 rounded-lg text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
                >
                  {linkCopied ? (
                    <>
                      <Check className="w-4 h-4 text-green-500" />
                      <span className="text-sm">Lien copié!</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-4 h-4" />
                      <span className="text-sm">Copier le lien</span>
                    </>
                  )}
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* --- IMAGE + VOTES + PARTAGE --- */}
        <div className="relative h-64 w-full overflow-hidden bg-[#101828]">
          <img
            src={image}
            alt={name}
            className="w-full h-full object-cover object-top group-hover:scale-105 transition-transform duration-500"
          />
          <div
            className="absolute inset-0 pointer-events-none"
            style={{
              background:
                'linear-gradient(180deg, rgba(10,10,11,0.3) 0%, transparent 45%, rgba(10,10,11,0.55) 100%)',
            }}
          />
          <div className="absolute bottom-3 left-3.5 bg-black/60 backdrop-blur-md border border-white/15 text-white text-xs font-semibold px-3 py-1 rounded-full flex items-center gap-1.5">
            <Vote className="w-3.5 h-3.5 text-orange-400" />
            <span>{totalVotes.toLocaleString()} votes</span>
          </div>
          <div className="absolute top-3.5 right-3.5 z-30">
            <motion.button
              onClick={() => setShowShareMenu(!showShareMenu)}
              className="bg-black/45 hover:bg-orange-500 backdrop-blur-md text-white p-2 rounded-full border border-white/20 transition-all duration-300"
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              <Share2 className="w-4 h-4" />
            </motion.button>
          </div>
        </div>

        {/* --- INFOS --- */}
        <div className="p-5 flex flex-col flex-grow justify-between gap-4">
          <div>
            <h3 className="font-display font-bold text-lg text-[#101828] group-hover:text-orange-600 transition-colors line-clamp-1">
              {name}
            </h3>
            <p className="text-[#475467] text-sm line-clamp-2 mt-1.5 leading-relaxed">
              {description || 'Découvrez le profil et soutenez ce talent.'}
            </p>
          </div>

          {youtubeLinks.length > 0 && (
            <button
              onClick={() => setShowVideoPopup(true)}
              className="w-full py-2 px-3 rounded-xl border border-[#E4E7EC] hover:border-orange-500 text-[#344054] hover:text-orange-600 text-xs font-semibold transition-colors"
            >
              Voir les vidéos ({youtubeLinks.length})
            </button>
          )}

          <div className="flex items-center gap-2.5 pt-2 border-t border-[#F2F4F7]">
            {isAvailable ? (
              <button
                onClick={() => setShowVotePopup(true)}
                className="flex-1 bg-orange-500 hover:bg-orange-600 text-white text-xs sm:text-sm font-semibold py-2.5 px-3 rounded-xl transition flex items-center justify-center gap-1.5 shadow-sm"
              >
                <Vote className="w-4 h-4" />
                <span>Voter ({votePrice} XOF)</span>
              </button>
            ) : (
              <button
                disabled
                className="flex-1 bg-[#F2F4F7] text-[#98A2B3] text-xs sm:text-sm font-semibold py-2.5 px-3 rounded-xl cursor-not-allowed flex items-center justify-center gap-1.5"
              >
                <Vote className="w-4 h-4" />
                <span>Indisponible</span>
              </button>
            )}

            <button
              onClick={() => onLearnMore(id)}
              className="px-4 py-2.5 rounded-xl border border-[#E4E7EC] hover:border-[#101828] bg-white text-[#101828] text-xs sm:text-sm font-semibold transition"
            >
              Détails
            </button>
          </div>
        </div>
      </div>
    </>
  );
};

export default ParticipantCard;