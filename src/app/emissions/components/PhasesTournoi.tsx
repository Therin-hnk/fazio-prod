import React from 'react';
import { toZonedTime } from 'date-fns-tz';
import { Calendar, Clock, CheckCircle, Play, Pause } from 'lucide-react';
import { Phase } from '@/app/dashboard/types/event';

interface PhasesTournoiProps {
  currentPhaseId?: string;
  phases: Phase[];
}

const PhasesTournoi: React.FC<PhasesTournoiProps> = ({ currentPhaseId, phases }) => {
  const calculateProgress = (startDate?: string | null, endDate?: string | null): number => {
    if (!startDate || !endDate) return 0;

    const now = new Date();
    const start = new Date(startDate);
    const end = new Date(endDate);

    if (now < start) return 0;
    if (now > end) return 100;

    const total = end.getTime() - start.getTime();
    const elapsed = now.getTime() - start.getTime();

    return Math.round((elapsed / total) * 100);
  };

  const getPhaseStatus = (phase: Phase): 'upcoming' | 'active' | 'completed' => {
    if (!phase.startDate || !phase.endDate) return 'upcoming';

    const now = new Date();
    const start = new Date(phase.startDate);
    const end = new Date(phase.endDate);

    if (now < start) return 'upcoming';
    if (now > end) return 'completed';
    return 'active';
  };

  const formatDate = (dateString?: string | null): string => {
    if (!dateString) return 'N/A';
    try {
      const zonedDate = toZonedTime(new Date(dateString), 'Africa/Lagos');
      return zonedDate.toLocaleDateString('fr-FR', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
      });
    } catch {
      return 'N/A';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'completed':
        return <CheckCircle className="w-3.5 h-3.5" />;
      case 'active':
        return <Play className="w-3.5 h-3.5" />;
      default:
        return <Pause className="w-3.5 h-3.5 opacity-60" />;
    }
  };

  if (!phases || phases.length === 0) return null;

  return (
    <section className="mb-10">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 mb-6">
        <div>
          <span className="inline-block text-[11px] font-bold uppercase tracking-[0.2em] text-orange-600">
            Progression du tournoi
          </span>
          <h2 className="font-display font-bold text-2xl sm:text-3xl text-[#101828] tracking-tight">
            Phases
          </h2>
        </div>
        <p className="text-xs sm:text-sm text-[#667085]">Suivez l’avancement de chaque étape</p>
      </div>

      <div className="overflow-x-auto pb-3">
        <div className="flex gap-4 min-w-max">
          {phases.map((phase, index) => {
            const status = getPhaseStatus(phase);
            const isActive = phase.id === currentPhaseId;
            const progress = calculateProgress(phase.startDate, phase.endDate);

            return (
              <div
                key={phase.id}
                className={`
                  relative overflow-hidden rounded-2xl p-5 transition-all duration-300 min-w-[260px] flex-shrink-0 border
                  ${isActive
                    ? 'bg-[#101828] text-white border-[#101828] shadow-lg'
                    : status === 'completed'
                    ? 'bg-white border-[#A6F4C5] hover:shadow-md'
                    : 'bg-white border-[#E4E7EC] hover:border-[#101828]/30 hover:shadow-md'
                  }
                `}
                aria-current={isActive ? 'true' : 'false'}
              >
                <div className="flex items-center justify-between mb-3">
                  <div
                    className={`
                      inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold
                      ${isActive
                        ? 'bg-orange-500 text-white'
                        : status === 'completed'
                        ? 'bg-[#ECFDF3] text-[#027A48]'
                        : status === 'active'
                        ? 'bg-orange-50 text-orange-700'
                        : 'bg-[#F2F4F7] text-[#475467]'
                      }
                    `}
                  >
                    {getStatusIcon(status)}
                    <span>
                      {status === 'completed' ? 'Terminée' : isActive || status === 'active' ? 'En cours' : 'À venir'}
                    </span>
                  </div>
                  <span className={`text-xs font-mono font-bold ${isActive ? 'text-white/60' : 'text-[#98A2B3]'}`}>
                    {String(index + 1).padStart(2, '0')}
                  </span>
                </div>

                <h3 className={`font-display font-bold text-lg mb-3 ${isActive ? 'text-white' : 'text-[#101828]'}`}>
                  {phase.name}
                </h3>

                <div className={`space-y-1.5 text-xs mb-4 ${isActive ? 'text-white/75' : 'text-[#667085]'}`}>
                  <div className="flex items-center gap-2">
                    <Calendar className="w-3.5 h-3.5 flex-shrink-0" />
                    <span>Début : {formatDate(phase.startDate)}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Clock className="w-3.5 h-3.5 flex-shrink-0" />
                    <span>Fin : {formatDate(phase.endDate)}</span>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <div className="flex items-center justify-between text-[11px] font-semibold">
                    <span className={isActive ? 'text-white/70' : 'text-[#667085]'}>Progression</span>
                    <span className={isActive ? 'text-orange-400' : 'text-[#101828]'}>{progress}%</span>
                  </div>
                  <div className={`w-full h-1.5 rounded-full overflow-hidden ${isActive ? 'bg-white/15' : 'bg-[#F2F4F7]'}`}>
                    <div
                      className={`h-full rounded-full transition-all duration-500 ${
                        isActive ? 'bg-orange-500' : status === 'completed' ? 'bg-[#027A48]' : 'bg-[#101828]'
                      }`}
                      style={{ width: `${progress}%` }}
                    />
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export default PhasesTournoi;
