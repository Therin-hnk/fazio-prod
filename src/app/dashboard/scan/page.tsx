'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  ScanLine,
  Camera,
  CameraOff,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  Volume2,
  VolumeX,
  RefreshCw,
  Users,
  Ticket as TicketIcon,
  Search,
  Loader2,
  Clock,
} from 'lucide-react';

interface EventOption {
  id: string;
  name: string;
  type?: string;
}

interface ScanRecord {
  id: string;
  success: boolean;
  reason?: string | null;
  createdAt: string;
  ticket: {
    id: string;
    code: string;
    status: string;
    buyerName?: string | null;
    buyerEmail?: string | null;
    scannedAt?: string | null;
    category?: { id: string; name: string; price: number };
    event?: { id: string; name: string; type?: string };
  };
}

interface ScanStats {
  totalConfirmed: number;
  totalUsed: number;
  totalRemaining: number;
}

interface LastScanFeedback {
  success: boolean;
  reason?: string;
  message: string;
  scannedAt?: string | null;
  ticket?: {
    code: string;
    buyerName?: string | null;
    buyerEmail?: string | null;
    category?: { name: string };
    event?: { name: string };
  };
  timestamp: number;
}

function playFeedbackTone(success: boolean) {
  try {
    const AudioCtx =
      window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();

    if (success) {
      // Pleasant double high chime
      [880, 1174.66].forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.value = freq;
        gain.gain.setValueAtTime(0.18, ctx.currentTime + idx * 0.09);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + idx * 0.09 + 0.16);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(ctx.currentTime + idx * 0.09);
        osc.stop(ctx.currentTime + idx * 0.09 + 0.17);
      });
    } else {
      // Alert low double buzz
      [240, 180].forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sawtooth';
        osc.frequency.value = freq;
        gain.gain.setValueAtTime(0.16, ctx.currentTime + idx * 0.12);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + idx * 0.12 + 0.18);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(ctx.currentTime + idx * 0.12);
        osc.stop(ctx.currentTime + idx * 0.12 + 0.19);
      });
    }
  } catch {
    // Ignore audio errors
  }
}

export default function DashboardScanPage() {
  const [events, setEvents] = useState<EventOption[]>([]);
  const [selectedEventId, setSelectedEventId] = useState<string>('');
  const [stats, setStats] = useState<ScanStats>({
    totalConfirmed: 0,
    totalUsed: 0,
    totalRemaining: 0,
  });
  const [recentScans, setRecentScans] = useState<ScanRecord[]>([]);
  const [loadingLogs, setLoadingLogs] = useState(true);

  const [cameraActive, setCameraActive] = useState(false);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [manualCode, setManualCode] = useState('');
  const [scanning, setScanning] = useState(false);
  const [feedback, setFeedback] = useState<LastScanFeedback | null>(null);

  const scannerRef = useRef<any>(null);
  const cooldownMapRef = useRef<Map<string, number>>(new Map());
  const inFlightRef = useRef<boolean>(false);

  const fetchEvents = useCallback(async () => {
    try {
      const res = await fetch('/api/admin/events');
      if (!res.ok) return;
      const data = await res.json();
      const list = Array.isArray(data) ? data : data.events || [];
      setEvents(list);
    } catch {
      // Ignore
    }
  }, []);

  const fetchScanLogs = useCallback(async () => {
    const userId = localStorage.getItem('managerId');
    if (!userId) return;
    setLoadingLogs(true);
    try {
      const query = selectedEventId ? `?eventId=${encodeURIComponent(selectedEventId)}` : '';
      const res = await fetch(`/api/admin/tickets/scan${query}`, {
        headers: { 'x-user-id': userId },
      });
      if (!res.ok) return;
      const data = await res.json();
      setRecentScans(Array.isArray(data.scans) ? data.scans : []);
      if (data.stats) setStats(data.stats);
    } catch {
      // Ignore
    } finally {
      setLoadingLogs(false);
    }
  }, [selectedEventId]);

  useEffect(() => {
    fetchEvents();
  }, [fetchEvents]);

  useEffect(() => {
    fetchScanLogs();
  }, [fetchScanLogs]);

  const stopCamera = useCallback(async () => {
    if (scannerRef.current) {
      try {
        await scannerRef.current.stop();
        scannerRef.current.clear();
      } catch {
        // Ignore
      }
      scannerRef.current = null;
    }
    setCameraActive(false);
  }, []);

  useEffect(() => {
    return () => {
      stopCamera();
    };
  }, [stopCamera]);

  const validateTicket = useCallback(
    async (rawPayload: string, fromCamera = false) => {
      const trimmed = rawPayload.trim();
      if (!trimmed || inFlightRef.current) return;

      // Anti-double-scan cooldown (3.5 seconds per payload)
      if (fromCamera) {
        const now = Date.now();
        const lastTs = cooldownMapRef.current.get(trimmed) || 0;
        if (now - lastTs < 3500) {
          return;
        }
        cooldownMapRef.current.set(trimmed, now);
      }

      const userId = localStorage.getItem('managerId');
      if (!userId) {
        setFeedback({
          success: false,
          reason: 'AUTH_REQUIRED',
          message: 'Session administrateur expirée. Reconnectez-vous.',
          timestamp: Date.now(),
        });
        return;
      }

      inFlightRef.current = true;
      setScanning(true);

      try {
        const res = await fetch('/api/admin/tickets/scan', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'x-user-id': userId,
          },
          body: JSON.stringify({
            qrData: trimmed,
            eventId: selectedEventId || undefined,
            deviceInfo: typeof navigator !== 'undefined' ? navigator.userAgent : undefined,
          }),
        });
        const data = await res.json();
        const isSuccess = Boolean(data.success);

        if (soundEnabled) {
          playFeedbackTone(isSuccess);
        }

        setFeedback({
          success: isSuccess,
          reason: data.reason,
          message: data.message || (isSuccess ? 'Entrée validée' : 'Ticket refusé'),
          scannedAt: data.scannedAt || data.ticket?.scannedAt,
          ticket: data.ticket,
          timestamp: Date.now(),
        });

        fetchScanLogs();
      } catch {
        if (soundEnabled) playFeedbackTone(false);
        setFeedback({
          success: false,
          reason: 'NETWORK_ERROR',
          message: 'Erreur réseau lors de la validation du ticket.',
          timestamp: Date.now(),
        });
      } finally {
        inFlightRef.current = false;
        setScanning(false);
      }
    },
    [selectedEventId, soundEnabled, fetchScanLogs]
  );

  const startCamera = async () => {
    setCameraError(null);
    setCameraActive(true);
    try {
      const { Html5Qrcode } = await import('html5-qrcode');
      setTimeout(async () => {
        const el = document.getElementById('gate-qr-reader');
        if (!el) return;
        const html5Qr = new Html5Qrcode('gate-qr-reader');
        scannerRef.current = html5Qr;
        try {
          await html5Qr.start(
            { facingMode: 'environment' },
            { fps: 12, qrbox: { width: 250, height: 250 } },
            (decodedText) => {
              validateTicket(decodedText, true);
            },
            () => {}
          );
        } catch (err: any) {
          setCameraError(err?.message || 'Accès caméra refusé ou indisponible.');
          setCameraActive(false);
        }
      }, 100);
    } catch {
      setCameraError('Impossible de charger le scanner caméra.');
      setCameraActive(false);
    }
  };

  const progressPct =
    stats.totalConfirmed > 0
      ? Math.min(100, Math.round((stats.totalUsed / stats.totalConfirmed) * 100))
      : 0;

  return (
    <div className="min-h-screen bg-[#0D1117] text-white p-4 sm:p-6 lg:p-8 space-y-6">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-white/10 pb-5">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 text-xs font-semibold mb-2">
            <ScanLine className="w-3.5 h-3.5" />
            <span>Contrôle d&apos;accès en direct</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">
            Scanner d&apos;Entrée — Contrôleur
          </h1>
          <p className="text-sm text-white/60 mt-1">
            Scannez les billets en continu à l&apos;entrée. Protection anti-doublon et journal d&apos;audit actifs.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <select
            value={selectedEventId}
            onChange={(e) => setSelectedEventId(e.target.value)}
            className="px-4 py-2.5 rounded-xl bg-white/5 border border-white/15 text-sm text-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
          >
            <option value="" className="bg-[#161B22] text-white">
              Tous les événements & émissions
            </option>
            {events.map((ev) => (
              <option key={ev.id} value={ev.id} className="bg-[#161B22] text-white">
                {ev.name}
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={() => setSoundEnabled((prev) => !prev)}
            className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border text-sm font-medium transition-colors ${
              soundEnabled
                ? 'bg-emerald-500/15 border-emerald-500/30 text-emerald-300'
                : 'bg-white/5 border-white/15 text-white/60'
            }`}
          >
            {soundEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
            <span>{soundEnabled ? 'Son actif' : 'Muet'}</span>
          </button>

          <button
            type="button"
            onClick={fetchScanLogs}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white/5 border border-white/15 hover:bg-white/10 text-sm font-medium transition-colors"
          >
            <RefreshCw className={`w-4 h-4 ${loadingLogs ? 'animate-spin' : ''}`} />
            <span>Actualiser</span>
          </button>
        </div>
      </div>

      {/* Live Attendance Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="rounded-2xl bg-[#161B22] border border-white/10 p-5">
          <div className="flex items-center justify-between text-white/60 text-xs uppercase tracking-wider font-semibold">
            <span>Entrées validées</span>
            <CheckCircle2 className="w-4 h-4 text-emerald-400" />
          </div>
          <p className="text-3xl font-bold mt-2 text-emerald-400">{stats.totalUsed}</p>
          <div className="w-full h-2 bg-white/10 rounded-full mt-3 overflow-hidden">
            <div
              className="h-full bg-emerald-500 transition-all duration-500"
              style={{ width: `${progressPct}%` }}
            />
          </div>
        </div>

        <div className="rounded-2xl bg-[#161B22] border border-white/10 p-5">
          <div className="flex items-center justify-between text-white/60 text-xs uppercase tracking-wider font-semibold">
            <span>Billets confirmés</span>
            <TicketIcon className="w-4 h-4 text-sky-400" />
          </div>
          <p className="text-3xl font-bold mt-2 text-white">{stats.totalConfirmed}</p>
          <p className="text-xs text-white/50 mt-2">Taux de présence : {progressPct}%</p>
        </div>

        <div className="rounded-2xl bg-[#161B22] border border-white/10 p-5">
          <div className="flex items-center justify-between text-white/60 text-xs uppercase tracking-wider font-semibold">
            <span>En attente d&apos;entrée</span>
            <Users className="w-4 h-4 text-amber-400" />
          </div>
          <p className="text-3xl font-bold mt-2 text-amber-400">{stats.totalRemaining}</p>
          <p className="text-xs text-white/50 mt-2">Billets valides non encore scannés</p>
        </div>
      </div>

      {/* Main Scanner + Feedback Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: Camera + Manual Input */}
        <div className="lg:col-span-6 space-y-5">
          <div className="rounded-3xl bg-[#161B22] border border-white/10 p-5 sm:p-6 space-y-5">
            <div className="flex items-center justify-between">
              <h2 className="font-bold text-lg flex items-center gap-2">
                <Camera className="w-5 h-5 text-emerald-400" />
                <span>Caméra de contrôle</span>
              </h2>

              <button
                type="button"
                onClick={() => (cameraActive ? stopCamera() : startCamera())}
                className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold transition-colors ${
                  cameraActive
                    ? 'bg-red-500/20 text-red-300 border border-red-500/40 hover:bg-red-500/30'
                    : 'bg-emerald-600 text-white hover:bg-emerald-500'
                }`}
              >
                {cameraActive ? (
                  <>
                    <CameraOff className="w-4 h-4" />
                    <span>Arrêter</span>
                  </>
                ) : (
                  <>
                    <Camera className="w-4 h-4" />
                    <span>Démarrer le scan</span>
                  </>
                )}
              </button>
            </div>

            {cameraError && (
              <div className="p-3.5 rounded-xl bg-red-500/15 border border-red-500/30 text-red-300 text-sm">
                {cameraError}
              </div>
            )}

            <div className="rounded-2xl overflow-hidden bg-black/60 border border-white/10 min-h-[260px] flex items-center justify-center relative">
              {cameraActive ? (
                <div id="gate-qr-reader" className="w-full" />
              ) : (
                <div className="text-center p-8 space-y-3">
                  <ScanLine className="w-12 h-12 text-white/25 mx-auto" />
                  <p className="text-sm text-white/50">
                    Cliquez sur &laquo; Démarrer le scan &raquo; pour activer la lecture continue des QR codes.
                  </p>
                </div>
              )}
              {scanning && (
                <div className="absolute inset-0 bg-black/50 backdrop-blur-xs flex items-center justify-center">
                  <Loader2 className="w-8 h-8 animate-spin text-emerald-400" />
                </div>
              )}
            </div>

            {/* Manual Fallback */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (manualCode.trim()) {
                  validateTicket(manualCode, false);
                  setManualCode('');
                }
              }}
              className="flex gap-2.5 pt-2 border-t border-white/10"
            >
              <div className="relative flex-1">
                <Search className="w-4 h-4 text-white/40 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={manualCode}
                  onChange={(e) => setManualCode(e.target.value)}
                  placeholder="Saisie manuelle du code (ex: TKT-...)"
                  className="w-full pl-10 pr-4 py-3 rounded-xl bg-white/5 border border-white/15 text-white placeholder:text-white/40 focus:outline-none focus:ring-2 focus:ring-emerald-500 font-mono text-sm"
                />
              </div>
              <button
                type="submit"
                disabled={scanning || !manualCode.trim()}
                className="px-5 py-3 rounded-xl bg-white text-[#0D1117] font-semibold text-sm hover:bg-emerald-400 disabled:opacity-50 transition-colors"
              >
                Valider
              </button>
            </form>
          </div>
        </div>

        {/* Right: Instant Result Banner + Recent Audit Log */}
        <div className="lg:col-span-6 space-y-5">
          {/* Vivid Feedback Card */}
          {feedback ? (
            <div
              className={`rounded-3xl border p-6 space-y-4 transition-all ${
                feedback.success
                  ? 'bg-emerald-500/15 border-emerald-500/50'
                  : feedback.reason === 'ALREADY_USED'
                  ? 'bg-amber-500/15 border-amber-500/50'
                  : 'bg-red-500/15 border-red-500/50'
              }`}
            >
              <div className="flex items-start gap-4">
                <div
                  className={`w-14 h-14 rounded-2xl flex items-center justify-center shrink-0 ${
                    feedback.success
                      ? 'bg-emerald-500 text-white'
                      : feedback.reason === 'ALREADY_USED'
                      ? 'bg-amber-500 text-black'
                      : 'bg-red-500 text-white'
                  }`}
                >
                  {feedback.success ? (
                    <CheckCircle2 className="w-8 h-8" />
                  ) : feedback.reason === 'ALREADY_USED' ? (
                    <AlertTriangle className="w-8 h-8" />
                  ) : (
                    <XCircle className="w-8 h-8" />
                  )}
                </div>

                <div className="space-y-1 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="text-xl font-bold">
                      {feedback.success
                        ? 'ENTRÉE AUTORISÉE'
                        : feedback.reason === 'ALREADY_USED'
                        ? 'DÉJÀ SCANNÉ'
                        : 'ACCÈS REFUSÉ'}
                    </h3>
                    <span className="text-xs text-white/60">
                      {new Date(feedback.timestamp).toLocaleTimeString('fr-FR')}
                    </span>
                  </div>
                  <p className="text-sm text-white/90">{feedback.message}</p>
                  {feedback.scannedAt && !feedback.success && (
                    <p className="text-xs text-amber-300 font-medium pt-1">
                      Premier scan enregistré le{' '}
                      {new Date(feedback.scannedAt).toLocaleString('fr-FR')}
                    </p>
                  )}
                </div>
              </div>

              {feedback.ticket && (
                <div className="rounded-2xl bg-black/30 border border-white/10 p-4 grid grid-cols-2 gap-3 text-sm">
                  <div>
                    <span className="text-xs text-white/50 block">Titulaire</span>
                    <span className="font-semibold">
                      {feedback.ticket.buyerName || feedback.ticket.buyerEmail || 'Participant'}
                    </span>
                  </div>
                  <div>
                    <span className="text-xs text-white/50 block">Catégorie</span>
                    <span className="font-semibold text-emerald-300">
                      {feedback.ticket.category?.name || 'Standard'}
                    </span>
                  </div>
                  <div>
                    <span className="text-xs text-white/50 block">Code</span>
                    <span className="font-mono text-xs">{feedback.ticket.code}</span>
                  </div>
                  <div>
                    <span className="text-xs text-white/50 block">Événement</span>
                    <span className="truncate block">{feedback.ticket.event?.name || '-'}</span>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="rounded-3xl bg-[#161B22] border border-white/10 p-6 text-center text-white/50 text-sm">
              En attente du premier scan...
            </div>
          )}

          {/* Recent Audit Log */}
          <div className="rounded-3xl bg-[#161B22] border border-white/10 p-5 sm:p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-bold text-base flex items-center gap-2">
                <Clock className="w-4 h-4 text-white/60" />
                <span>Journal des derniers scans</span>
              </h2>
              <span className="text-xs text-white/50">{recentScans.length} récents</span>
            </div>

            {recentScans.length === 0 ? (
              <p className="text-sm text-white/40 py-6 text-center">
                Aucun scan enregistré pour cette sélection.
              </p>
            ) : (
              <div className="space-y-2.5 max-h-[380px] overflow-y-auto pr-1">
                {recentScans.map((scan) => (
                  <div
                    key={scan.id}
                    className="flex items-center justify-between gap-3 p-3 rounded-xl bg-white/[0.03] border border-white/5"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span
                        className={`w-2.5 h-2.5 rounded-full shrink-0 ${
                          scan.success ? 'bg-emerald-400' : 'bg-red-400'
                        }`}
                      />
                      <div className="min-w-0">
                        <p className="text-sm font-semibold truncate">
                          {scan.ticket?.buyerName || scan.ticket?.code || 'Ticket'}
                        </p>
                        <p className="text-xs text-white/50 truncate">
                          {scan.ticket?.category?.name || 'Standard'} •{' '}
                          <span className="font-mono">{scan.ticket?.code}</span>
                          {!scan.success && scan.reason ? ` (${scan.reason})` : ''}
                        </p>
                      </div>
                    </div>
                    <span className="text-xs text-white/50 shrink-0">
                      {new Date(scan.createdAt).toLocaleTimeString('fr-FR', {
                        hour: '2-digit',
                        minute: '2-digit',
                        second: '2-digit',
                      })}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
