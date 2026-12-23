'use client';

import React, { useState } from 'react';
import { MapPin, ExternalLink } from 'lucide-react';

interface MapIframeProps {
  src: string;
  title?: string;
  width?: string;
  height?: string;
  className?: string;
  address?: string;
}

const MapIframe: React.FC<MapIframeProps> = ({
  src,
  title = 'Notre localisation',
  width = '100%',
  height = '440px',
  className = '',
  address = '02 BP 1410 Gbegamey, Cotonou, Bénin',
}) => {
  const [isLoaded, setIsLoaded] = useState(false);

  return (
    <div className={className}>
      <div
        className="relative overflow-hidden rounded-2xl bg-white border border-[#E4E7EC] shadow-sm flex flex-col"
        style={{ width, height }}
      >
        {/* Top Bar */}
        <div className="flex items-center justify-between gap-4 px-5 py-4 bg-white border-b border-[#E4E7EC]">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-orange-50 text-orange-600 flex items-center justify-center flex-shrink-0">
              <MapPin className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <h3 className="text-sm font-bold text-[#101828] truncate">{title}</h3>
              <p className="text-xs text-[#667085] truncate">{address}</p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => window.open(src, '_blank', 'noopener,noreferrer')}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#101828] hover:bg-orange-600 text-white text-xs font-semibold transition-colors flex-shrink-0"
          >
            <span>Ouvrir</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Map Frame */}
        <div className="relative flex-grow w-full bg-[#F2F4F7]">
          {!isLoaded && (
            <div className="absolute inset-0 flex items-center justify-center text-xs text-[#667085]">
              Chargement de la carte...
            </div>
          )}
          <iframe
            src={src}
            width="100%"
            height="100%"
            style={{ border: 0 }}
            allowFullScreen
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
            title={title}
            onLoad={() => setIsLoaded(true)}
          />
        </div>
      </div>
    </div>
  );
};

export default MapIframe;
