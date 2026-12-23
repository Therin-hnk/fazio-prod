'use client';

import React from 'react';
import { Clock } from 'lucide-react';

const ContactHeaderSection = () => {
  return (
    <section className="relative bg-[#0A0A0B] text-white overflow-hidden border-b border-white/10 pt-24 pb-16 lg:pt-28 lg:pb-20">
      {/* Subtle atmospheric glow */}
      <div
        className="pointer-events-none absolute inset-0 opacity-60"
        style={{
          background:
            'radial-gradient(ellipse 65% 75% at 50% 0%, rgba(249,115,22,0.18) 0%, rgba(16,24,40,0.4) 50%, transparent 80%)',
        }}
        aria-hidden="true"
      />

      <div className="relative z-10 max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-6">
        <h1 className="font-display font-extrabold text-3xl sm:text-5xl lg:text-6xl tracking-tight leading-[1.08]">
          Contactez-<span className="text-orange-500">nous</span>
        </h1>

        <p className="text-sm sm:text-base lg:text-lg text-white/75 max-w-2xl mx-auto leading-relaxed">
          Notre équipe est à votre écoute pour toute question concernant les événements, les votes en ligne ou l’organisation de votre prochain concours.
        </p>

        <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/5 border border-white/15 text-xs text-white/85">
            <Clock className="w-3.5 h-3.5 text-white/60" />
            <span>Lun – Ven : 9h – 18h30</span>
          </div>
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/5 border border-white/15 text-xs text-white/85">
            <Clock className="w-3.5 h-3.5 text-white/60" />
            <span>Samedi : 9h – 14h</span>
          </div>
        </div>
      </div>
    </section>
  );
};

export default ContactHeaderSection;
