'use client';

import { useParams, useSearchParams } from 'next/navigation';
import EventComponent from '../components/EventComponent';
import { useEffect, useState } from 'react';
import { Event, Phase } from '@/app/dashboard/types/event';
import { toZonedTime } from 'date-fns-tz';

export default function EmissionPage() {
  const params = useParams();
  const searchParams = useSearchParams();
  const emissionID = typeof params.emissionID === 'string' ? params.emissionID : '';
  const p_id = searchParams.get('p_id') || undefined;
  const t_id = searchParams.get('t_id') || undefined;

  const [emissionData, setEmissionData] = useState<Event | null>(null);
  const [currentPhase, setCurrentPhase] = useState<Phase | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!emissionID) {
      setError('ID d\'émission invalide');
      setLoading(false);
      return;
    }

    const fetchEvent = async () => {
      setLoading(true);
      setError(null);
      try {
        const response = await fetch(`/api/public/events/get/${emissionID}`);
        if (!response.ok) throw new Error('Erreur lors du chargement de l\'événement');
        const eventData: Event = await response.json();
        setEmissionData(eventData);

        // Détecter la phase en cours (WAT, UTC+1)
        const now = toZonedTime(new Date(), 'Africa/Lagos');
        let activePhase: Phase | null = null;
        for (const tournament of eventData.tournaments) {
          for (const phase of tournament.phases) {
            const start = phase.startDate ? toZonedTime(new Date(phase.startDate), 'Africa/Lagos') : null;
            const end = phase.endDate ? toZonedTime(new Date(phase.endDate), 'Africa/Lagos') : null;
            if (start && end && now >= start && now <= end) {
              activePhase = phase;
              break;
            }
          }
          if (activePhase) break;
        }
        setCurrentPhase(activePhase);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Une erreur est survenue');
      } finally {
        setLoading(false);
      }
    };
    fetchEvent();
  }, [emissionID]);

  if (loading) {
    return (
      <div className="min-h-screen bg-[#0A0A0B] flex flex-col items-center justify-center gap-3 text-white/75 pt-20">
        <div className="w-8 h-8 border-2 border-orange-500 border-t-transparent rounded-full animate-spin" />
        <span className="text-xs uppercase tracking-[0.2em]">Chargement de l’événement...</span>
      </div>
    );
  }
  if (error) {
    return (
      <div className="min-h-screen bg-[#FAFAF9] flex items-center justify-center px-4 pt-20">
        <div className="max-w-md w-full bg-white rounded-2xl border border-[#E4E7EC] p-8 text-center shadow-sm">
          <p className="text-sm font-semibold text-[#B42318]">Erreur : {error}</p>
        </div>
      </div>
    );
  }
  if (!emissionData) {
    return (
      <div className="min-h-screen bg-[#FAFAF9] flex items-center justify-center px-4 pt-20">
        <div className="max-w-md w-full bg-white rounded-2xl border border-[#E4E7EC] p-8 text-center shadow-sm">
          <p className="text-sm font-medium text-[#475467]">Aucune donnée disponible.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-[#FAFAF9]">
      <EventComponent
        targetDate={currentPhase?.endDate ? toZonedTime(new Date(currentPhase.endDate), 'Africa/Lagos') : undefined}
        emissionData={emissionData}
        currentPhase={currentPhase}
        currentParticipantId={p_id}
        currentTournamentId={t_id}
      />
    </div>
  );
}