'use client';

import React from 'react';
import MenuBare from './components/menu';
import PublicAdvertissements from './components/PublicAdvertissements';
import HeroSection from './components/HeroSection';
import StatsBand from './components/StatsBand';
import EventsSection from './components/EventsSection';
import WebsiteStatsSection from './components/WebsiteStatsSection';
import VoteCTASection from './components/VoteCTASection';

const HomePage: React.FC = () => {
  return (
    <div style={{ background: 'var(--fond)', color: 'var(--texte)', overflowX: 'hidden' }}>
      {/* Ad band juste après la nav */}
      <PublicAdvertissements />

      {/* Hero 2 colonnes */}
      <HeroSection />

      {/* Stats band */}
      <StatsBand />

      {/* Événements - grille magazine */}
      <EventsSection />

      {/* Nos chiffres */}
      <WebsiteStatsSection />

      {/* CTA Vote */}
      <VoteCTASection />
    </div>
  );
};

export default HomePage;