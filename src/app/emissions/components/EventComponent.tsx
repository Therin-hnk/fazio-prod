'use client';

import Image from 'next/image';
import { useEffect, useState } from 'react';
import PhasesTournoi from './PhasesTournoi';
import ParticipantsSection from './ParticipantsSection';
import EventTicketsSection from './EventTicketsSection';
import { Event, Phase, Tournament } from '@/app/dashboard/types/event';
import driveImageLoader from '@/app/lib/driveImageLoader';
import { toZonedTime } from 'date-fns-tz';

interface CountdownTimerProps {
  targetDate?: Date;
}

const CountdownTimer: React.FC<CountdownTimerProps> = ({
  targetDate = toZonedTime(new Date('2024-12-31T23:59:59'), 'Africa/Lagos')
}) => {
  const [timeLeft, setTimeLeft] = useState({
    days: 0,
    hours: 0,
    minutes: 0,
    seconds: 0
  });
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    const timer = setInterval(() => {
      const now = toZonedTime(new Date(), 'Africa/Lagos').getTime();
      const distance = targetDate.getTime() - now;

      if (distance > 0) {
        setTimeLeft({
          days: Math.floor(distance / (1000 * 60 * 60 * 24)),
          hours: Math.floor((distance % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60)),
          minutes: Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60)),
          seconds: Math.floor((distance % (1000 * 60)) / 1000)
        });
      } else {
        setTimeLeft({ days: 0, hours: 0, minutes: 0, seconds: 0 });
      }
    }, 1000);

    return () => clearInterval(timer);
  }, [targetDate]);

  if (!mounted) {
    return (
      <div className="flex flex-wrap gap-2 sm:gap-3 justify-center" aria-live="polite">
        {['Jours', 'Heures', 'Minutes', 'Secondes'].map((label) => (
          <div key={label} className="flex flex-col items-center">
            <div className="bg-orange-500 text-white px-2 py-2 sm:px-3 sm:py-3 rounded-xl shadow-lg min-w-[50px] sm:min-w-[60px] text-center animate-pulse">
              <div className="text-sm sm:text-base lg:text-lg font-bold">--</div>
            </div>
            <span className="text-white text-xs font-medium mt-1 opacity-90">{label}</span>
          </div>
        ))}
      </div>
    );
  }

  const timeUnits = [
    { value: timeLeft.days, label: 'Jours' },
    { value: timeLeft.hours, label: 'Heures' },
    { value: timeLeft.minutes, label: 'Minutes' },
    { value: timeLeft.seconds, label: 'Secondes' }
  ];

  return (
    <div className="flex flex-wrap gap-2 sm:gap-3 justify-center" aria-live="polite">
      {timeUnits.map((unit) => (
        <div key={unit.label} className="flex flex-col items-center">
          <div className="bg-orange-500 text-white px-2 py-2 sm:px-3 sm:py-3 rounded-xl shadow-lg min-w-[50px] sm:min-w-[60px] text-center">
            <div className="text-sm sm:text-base lg:text-lg font-bold">
              {unit.value.toString().padStart(2, '0')}
            </div>
          </div>
          <span className="text-white text-xs font-medium mt-1 opacity-90">
            {unit.label}
          </span>
        </div>
      ))}
    </div>
  );
};

interface EventComponentProps {
  targetDate?: Date;
  emissionData?: Event;
  currentPhase?: Phase | null;
  currentParticipantId?: string;
  currentTournamentId?: string;
}

const EventComponent: React.FC<EventComponentProps> = ({ 
  targetDate, 
  emissionData,
  currentPhase,
  currentParticipantId,
  currentTournamentId
}) => {
  const [selectedTournamentId, setSelectedTournamentId] = useState<string | null>(null);

  // Déplacer la logique de sélection du tournoi par défaut dans useEffect
  useEffect(() => {
    if (emissionData && !selectedTournamentId && emissionData.tournaments.length > 0) {
      // Si currentTournamentId est fourni et valide, le sélectionner
      const defaultTournamentId = currentTournamentId && emissionData.tournaments.some(t => t.id === currentTournamentId)
        ? currentTournamentId
        : emissionData.tournaments[0].id;
      setSelectedTournamentId(defaultTournamentId);
    }
  }, [emissionData, selectedTournamentId, currentTournamentId]);

  if (!emissionData) {
    return <div className="bg-white min-h-screen">Chargement ou aucune donnée disponible...</div>;
  }

  // Trouver le tournoi sélectionné
  const selectedTournament = emissionData.tournaments.find(t => t.id === selectedTournamentId);
  const isPureEvent = emissionData.type === 'event';

  return (
    <div className="bg-[#FAFAF9] min-h-screen relative overflow-hidden">
      {/* Hero Émission / Événement */}
      <div className="relative w-full min-h-[500px] sm:min-h-[580px] lg:min-h-[640px] flex items-center justify-center text-white bg-[#0A0A0B] pt-24 pb-16">
        {emissionData.image && (
          <img
            src={driveImageLoader({ src: emissionData.image })}
            alt={emissionData.name}
            className="object-cover object-center w-full h-full absolute inset-0 opacity-50"
          />
        )}
        <div
          className="absolute inset-0"
          style={{
            background:
              'linear-gradient(180deg, rgba(10,10,11,0.78) 0%, rgba(16,24,40,0.62) 50%, rgba(10,10,11,0.94) 100%)',
          }}
        />
        <div className="relative z-10 px-4 sm:px-6 text-center max-w-4xl mx-auto space-y-6">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-white/10 backdrop-blur-md border border-white/20 text-[11px] font-semibold uppercase tracking-[0.2em] text-white/90">
            <span>{isPureEvent ? 'Événement Officiel' : 'Émission Officielle'}</span>
            {!isPureEvent && emissionData.votePrice > 0 && (
              <>
                <span className="w-1 h-1 rounded-full bg-orange-400" />
                <span className="text-[#F5A524]">{emissionData.votePrice} XOF / vote</span>
              </>
            )}
          </div>

          <h1 className="font-display font-extrabold text-3xl sm:text-5xl lg:text-6xl tracking-tight leading-[1.08]">
            {emissionData.name}
          </h1>

          {emissionData.description && (
            <p className="text-sm sm:text-base lg:text-lg text-white/80 max-w-2xl mx-auto leading-relaxed">
              {emissionData.description}
            </p>
          )}

          {!isPureEvent && currentPhase && targetDate && (
            <div className="pt-2 space-y-3">
              <p className="text-xs uppercase tracking-[0.18em] text-white/70 font-semibold">
                Fin de la phase « {currentPhase.name} » dans :
              </p>
              <CountdownTimer targetDate={targetDate} />
            </div>
          )}
        </div>
      </div>

      <div className="relative z-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 lg:py-14">
        {/* Billetterie */}
        <EventTicketsSection
          eventId={emissionData.id}
          eventName={emissionData.name}
          eventImage={emissionData.image}
          eventType={emissionData.type}
          location={emissionData.location}
          startDate={emissionData.startDate}
        />

        {/* Tournois & Votes (affichés pour les émissions, ou s'il existe des tournois) */}
        {(!isPureEvent || emissionData.tournaments.length > 0) && (
          <>
            <div className="mb-10 overflow-x-auto pb-2">
              <div className="flex gap-2.5 min-w-max">
                {emissionData.tournaments.map(tournament => (
                  <button
                    key={tournament.id}
                    onClick={() => setSelectedTournamentId(tournament.id)}
                    className={`
                      px-5 py-2.5 rounded-full text-xs sm:text-sm font-semibold transition-all duration-200
                      ${selectedTournamentId === tournament.id
                        ? 'bg-[#101828] text-white shadow-sm'
                        : 'bg-white text-[#475467] border border-[#E4E7EC] hover:border-[#101828]/40 hover:text-[#101828]'}
                    `}
                    aria-current={selectedTournamentId === tournament.id ? 'true' : 'false'}
                  >
                    {tournament.name}
                  </button>
                ))}
              </div>
            </div>

            {selectedTournament ? (
              <>
                <PhasesTournoi
                  currentPhaseId={currentPhase?.id}
                  phases={selectedTournament.phases}
                />
                <ParticipantsSection
                  emissionData={{
                    ...emissionData,
                    tournaments: [selectedTournament]
                  }}
                  currentParticipantId={currentParticipantId}
                />
              </>
            ) : (
              !isPureEvent && <p className="text-gray-600 text-sm">Aucun tournoi sélectionné.</p>
            )}
          </>
        )}
      </div>
    </div>
  );
};

export default EventComponent;