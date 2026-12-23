'use client';

import Link from 'next/link';
import { Menu, ExternalLink } from 'lucide-react';

interface TopbarProps {
  onMenuToggle: () => void;
  isMobile: boolean;
}

export default function Topbar({ onMenuToggle, isMobile }: TopbarProps) {
  return (
    <header className="w-full h-16 bg-[#0A0A0B] border-b border-white/10 px-4 sm:px-6 flex items-center justify-between text-white">
      {/* Left: Mobile toggle + Brand */}
      <div className="flex items-center gap-3">
        {isMobile && (
          <button
            type="button"
            onClick={onMenuToggle}
            aria-label="Ouvrir le menu"
            className="p-2 rounded-lg text-white/80 hover:text-white hover:bg-white/10 border border-white/15 transition-colors"
          >
            <Menu className="w-5 h-5" />
          </button>
        )}

        <Link href="/dashboard" className="flex items-center gap-2.5 group">
          <img
            src="/logo.png"
            alt="Fazio Prod"
            className="w-9 h-9 object-contain transition-transform duration-300 group-hover:scale-105"
          />
          <div className="flex items-center gap-2">
            <span className="font-display font-extrabold text-lg tracking-tight text-white">
              Fazio<span className="text-orange-500">Prod</span>
            </span>
            <span className="hidden sm:inline-block px-2 py-0.5 rounded-md bg-white/10 border border-white/15 text-[10px] font-semibold uppercase tracking-[0.16em] text-orange-400">
              Admin
            </span>
          </div>
        </Link>
      </div>

      {/* Right: Quick link to public site */}
      <div className="flex items-center gap-3">
        <Link
          href="/"
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-semibold text-white/85 hover:text-white bg-white/5 hover:bg-white/10 border border-white/15 transition-colors"
        >
          <span>Voir le site</span>
          <ExternalLink className="w-3.5 h-3.5 text-orange-400" />
        </Link>
      </div>
    </header>
  );
}
