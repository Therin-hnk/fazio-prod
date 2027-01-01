'use client';

import React, { Suspense, useCallback, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import {
  ShieldCheck,
  Search,
  QrCode,
  Camera,
  CameraOff,
  CheckCircle2,
  AlertTriangle,
  XCircle,
  Loader2,
  Ticket as TicketIcon,
  Calendar,
  MapPin,
  Mail,
  Phone,
  ArrowLeft,
} from 'lucide-react';
import QrCodeDisplay from '@/app/components/QrCodeDisplay';

interface VerifiedTicket {
  id: string;
  code: string;
  qrCodeData?: string;
  status: string;
  buyerName?: string | null;
  buyerEmail?: string | null;
  buyerPhone?: string | null;
  scannedAt?: string | null;
  createdAt?: string;
  category?: { id: string; name: string; price: number };
  event?: {
    id: string;
    name: string;
    startDate?: string | null;
    endDate?: string | null;
    location?: string | null;
    image?: string | null;
    type?: string;
  };
}

interface VerifyResponse {
  valid: boolean;
  reason?: string;
  message: string;
  scannedAt?: string | null;
  ticket?: VerifiedTicket;
}

function VerifyTicketsContent() {
  const searchParams = useSearchParams();
  const initialCode = searchParams.get('code') || '';

  const [activeTab, setActiveTab] = useState<'verify' | 'lookup'>('verify');

  // Tab 1: Verify state
  const [codeInput, setCodeInput] = useState(initialCode);
  const [verifying, setVerifying] = useState(false);
  const [verifyResult, setVerifyResult] = useState<VerifyResponse | null>(null);
  const [cameraOpen, setCameraOpen] = useState(false);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const scannerRef = useRef<any>(null);

  // Tab 2: Lookup state
  const [lookupEmail, setLookupEmail] = useState('');
  const [lookupPhone, setLookupPhone] = useState('');
  const [lookingUp, setLookingUp] = useState(false);
  const [lookupError, setLookupError] = useState<string | null>(null);
  const [lookupResults, setLookupResults] = useState<VerifiedTicket[] | null>(null);

  const stopCamera = useCallback(async () => {
    if (scannerRef.current) {
      try {
        await scannerRef.current.stop();
        scannerRef.current.clear();
      } catch {
        // Ignore stop errors
      }
      scannerRef.current = null;
    }
    setCameraOpen(false);
  }, []);

  const handleVerify = useCallback(async (rawCode: string) => {
    const trimmed = rawCode.trim();
    if (!trimmed) return;
    setVerifying(true);
    setVerifyResult(null);
    try {
      const res = await fetch('/api/public/tickets/verify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code: trimmed }),
      });
      const data = await res.json();
      setVerifyResult({
        valid: Boolean(data.valid),
        reason: data.reason,
        message: data.message || 'Résultat de vérification indisponible',
        scannedAt: data.scannedAt || data.ticket?.scannedAt,
        ticket: data.ticket,
      });
    } catch {
      setVerifyResult({
        valid: false,
        reason: 'NETWORK_ERROR',
        message: 'Erreur de connexion au serveur de vérification.',
      });
    } finally {
      setVerifying(false);
    }
  }, []);

  useEffect(() => {
    if (initialCode) {
      handleVerify(initialCode);
    }
  }, [initialCode, handleVerify]);

  useEffect(() => {
    return () => {
      stopCamera();
    };
  }, [stopCamera]);

  const startCamera = async () => {
    setCameraError(null);
    setCameraOpen(true);
    try {
      const { Html5Qrcode } = await import('html5-qrcode');
      setTimeout(async () => {
        const el = document.getElementById('public-verify-qr-reader');
        if (!el) return;
        const html5Qr = new Html5Qrcode('public-verify-qr-reader');
        scannerRef.current = html5Qr;
        try {
          await html5Qr.start(
            { facingMode: 'environment' },
            { fps: 10, qrbox: { width: 230, height: 230 } },
            (decodedText) => {
              setCodeInput(decodedText);
              stopCamera();
              handleVerify(decodedText);
            },
            () => {}
          );
        } catch (err: any) {
          setCameraError(err?.message || 'Impossible d\'accéder à la caméra');
          setCameraOpen(false);
        }
      }, 100);
    } catch {
      setCameraError('Module caméra indisponible sur ce navigateur');
      setCameraOpen(false);
    }
  };

  const handleLookup = async (e: React.FormEvent) => {
    e.preventDefault();
    setLookupError(null);
    setLookingUp(true);
    try {
      const res = await fetch('/api/public/tickets/lookup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: lookupEmail.trim(),
          phone: lookupPhone.trim(),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setLookupError(data.error || 'Impossible de retrouver vos tickets');
        setLookupResults(null);
      } else {
        setLookupResults(Array.isArray(data.tickets) ? data.tickets : []);
      }
    } catch {
      setLookupError('Erreur réseau lors de la recherche');
    } finally {
      setLookingUp(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#FAFAF9] text-[#0A0A0B] pt-28 pb-20 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto space-y-8">
        {/* Top Back Link & Header */}
        <div className="space-y-4">
          <Link
            href="/tickets"
            className="inline-flex items-center gap-2 text-sm font-semibold text-[#667085] hover:text-[#0A0A0B] transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Retour à la billetterie</span>
          </Link>

          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-semibold mb-3">
                <ShieldCheck className="w-3.5 h-3.5" />
                <span>Contrôle d&apos;authenticité & E-Tickets</span>
              </div>
              <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-[#0A0A0B]">
                Vérifier & Retrouver mes Tickets
              </h1>
              <p className="text-[#667085] mt-2 text-sm sm:text-base max-w-2xl">
                Contrôlez la validité d&apos;un billet en lecture seule ou récupérez vos E-Tickets PDF à tout moment grâce à votre email et téléphone.
              </p>
            </div>
          </div>
        </div>

        {/* Mode Switcher Tabs */}
        <div className="inline-flex p-1.5 rounded-2xl bg-white border border-[#E4E7EC] shadow-xs">
          <button
            type="button"
            onClick={() => setActiveTab('verify')}
            className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold transition-all ${
              activeTab === 'verify'
                ? 'bg-[#0A0A0B] text-white shadow-sm'
                : 'text-[#667085] hover:text-[#0A0A0B]'
            }`}
          >
            <QrCode className="w-4 h-4" />
            <span>Vérifier un ticket</span>
          </button>
          <button
            type="button"
            onClick={() => {
              stopCamera();
              setActiveTab('lookup');
            }}
            className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold transition-all ${
              activeTab === 'lookup'
                ? 'bg-[#0A0A0B] text-white shadow-sm'
                : 'text-[#667085] hover:text-[#0A0A0B]'
            }`}
          >
            <TicketIcon className="w-4 h-4" />
            <span>Retrouver mes tickets</span>
          </button>
        </div>

        {/* TAB 1: VERIFY */}
        {activeTab === 'verify' && (
          <div className="space-y-6">
            <div className="bg-white rounded-3xl border border-[#E4E7EC] p-6 sm:p-8 shadow-xs space-y-5">
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  handleVerify(codeInput);
                }}
                className="flex flex-col sm:flex-row gap-3"
              >
                <div className="relative flex-1">
                  <Search className="w-4 h-4 text-[#98A2B3] absolute left-4 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={codeInput}
                    onChange={(e) => setCodeInput(e.target.value)}
                    placeholder="Entrez le code du ticket (ex: TKT-XXXX...)"
                    className="w-full pl-11 pr-4 py-3.5 rounded-2xl border border-[#D0D5DD] bg-white text-[#0A0A0B] placeholder:text-[#98A2B3] focus:outline-none focus:ring-2 focus:ring-emerald-500 font-mono text-sm"
                  />
                </div>
                <button
                  type="submit"
                  disabled={verifying || !codeInput.trim()}
                  className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-2xl bg-[#0A0A0B] text-white font-semibold text-sm hover:bg-emerald-700 disabled:opacity-50 transition-colors"
                >
                  {verifying ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>Vérification...</span>
                    </>
                  ) : (
                    <>
                      <ShieldCheck className="w-4 h-4" />
                      <span>Vérifier</span>
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => (cameraOpen ? stopCamera() : startCamera())}
                  className={`inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-2xl border font-semibold text-sm transition-colors ${
                    cameraOpen
                      ? 'border-red-300 bg-red-50 text-red-700 hover:bg-red-100'
                      : 'border-[#D0D5DD] bg-white text-[#344054] hover:border-[#0A0A0B]'
                  }`}
                >
                  {cameraOpen ? (
                    <>
                      <CameraOff className="w-4 h-4" />
                      <span>Fermer caméra</span>
                    </>
                  ) : (
                    <>
                      <Camera className="w-4 h-4" />
                      <span>Scanner QR</span>
                    </>
                  )}
                </button>
              </form>

              {cameraError && (
                <div className="p-3.5 rounded-2xl bg-red-50 border border-red-200 text-red-700 text-sm">
                  {cameraError}
                </div>
              )}

              {cameraOpen && (
                <div className="rounded-2xl overflow-hidden border border-[#E4E7EC] bg-black max-w-sm mx-auto">
                  <div id="public-verify-qr-reader" className="w-full" />
                </div>
              )}

              <p className="text-xs text-[#667085]">
                Note : cette vérification est en lecture seule et ne consomme pas votre billet. La validation d&apos;entrée s&apos;effectue uniquement à la porte par l&apos;équipe d&apos;accueil.
              </p>
            </div>

            {/* Verify Result Card */}
            {verifyResult && (
              <div
                className={`rounded-3xl border p-6 sm:p-8 shadow-xs space-y-6 ${
                  verifyResult.valid
                    ? 'bg-emerald-50/60 border-emerald-200'
                    : verifyResult.reason === 'ALREADY_USED'
                    ? 'bg-amber-50/70 border-amber-200'
                    : 'bg-red-50/60 border-red-200'
                }`}
              >
                <div className="flex items-start gap-4">
                  <div
                    className={`w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 ${
                      verifyResult.valid
                        ? 'bg-emerald-600 text-white'
                        : verifyResult.reason === 'ALREADY_USED'
                        ? 'bg-amber-500 text-white'
                        : 'bg-red-600 text-white'
                    }`}
                  >
                    {verifyResult.valid ? (
                      <CheckCircle2 className="w-6 h-6" />
                    ) : verifyResult.reason === 'ALREADY_USED' ? (
                      <AlertTriangle className="w-6 h-6" />
                    ) : (
                      <XCircle className="w-6 h-6" />
                    )}
                  </div>
                  <div className="space-y-1">
                    <h2 className="text-xl font-bold text-[#0A0A0B]">
                      {verifyResult.valid
                        ? 'Ticket Authentique & Valide'
                        : verifyResult.reason === 'ALREADY_USED'
                        ? 'Ticket Déjà Utilisé'
                        : 'Ticket Non Valide'}
                    </h2>
                    <p className="text-sm text-[#344054]">{verifyResult.message}</p>
                    {verifyResult.scannedAt && (
                      <p className="text-xs font-medium text-amber-800 pt-1">
                        Scanné à l&apos;entrée le{' '}
                        {new Date(verifyResult.scannedAt).toLocaleString('fr-FR')}
                      </p>
                    )}
                  </div>
                </div>

                {verifyResult.ticket && (
                  <div className="bg-white rounded-2xl border border-[#E4E7EC] p-6 grid grid-cols-1 md:grid-cols-3 gap-6 items-center">
                    <div className="md:col-span-2 space-y-4">
                      <div>
                        <span className="text-xs font-semibold uppercase tracking-wider text-[#667085]">
                          Événement
                        </span>
                        <h3 className="text-lg font-bold text-[#0A0A0B] mt-0.5">
                          {verifyResult.ticket.event?.name || 'Événement'}
                        </h3>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm text-[#475467]">
                        {verifyResult.ticket.event?.startDate && (
                          <div className="flex items-center gap-2">
                            <Calendar className="w-4 h-4 text-emerald-600 shrink-0" />
                            <span>
                              {new Date(verifyResult.ticket.event.startDate).toLocaleDateString(
                                'fr-FR',
                                {
                                  day: 'numeric',
                                  month: 'long',
                                  year: 'numeric',
                                }
                              )}
                            </span>
                          </div>
                        )}
                        {verifyResult.ticket.event?.location && (
                          <div className="flex items-center gap-2">
                            <MapPin className="w-4 h-4 text-emerald-600 shrink-0" />
                            <span>{verifyResult.ticket.event.location}</span>
                          </div>
                        )}
                      </div>

                      <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 pt-3 border-t border-[#F2F4F7]">
                        <div>
                          <span className="text-xs text-[#667085] block">Catégorie</span>
                          <span className="font-semibold text-sm text-[#0A0A0B]">
                            {verifyResult.ticket.category?.name || 'Standard'}
                          </span>
                        </div>
                        <div>
                          <span className="text-xs text-[#667085] block">Tarif</span>
                          <span className="font-semibold text-sm text-emerald-700">
                            {typeof verifyResult.ticket.category?.price === 'number'
                              ? verifyResult.ticket.category.price === 0
                                ? 'Gratuit'
                                : `${verifyResult.ticket.category.price.toLocaleString('fr-FR')} FCFA`
                              : 'Confirmé'}
                          </span>
                        </div>
                        <div>
                          <span className="text-xs text-[#667085] block">Titulaire</span>
                          <span className="font-semibold text-sm text-[#0A0A0B]">
                            {verifyResult.ticket.buyerName || 'Participant'}
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="flex justify-center">
                      <QrCodeDisplay
                        value={verifyResult.ticket.qrCodeData || verifyResult.ticket.code}
                        codeLabel={verifyResult.ticket.code}
                        size={150}
                        ticketInfo={{
                          eventName: verifyResult.ticket.event?.name,
                          eventImage: verifyResult.ticket.event?.image,
                          eventType: verifyResult.ticket.event?.type,
                          categoryName: verifyResult.ticket.category?.name,
                          price: verifyResult.ticket.category?.price,
                          buyerName: verifyResult.ticket.buyerName,
                          location: verifyResult.ticket.event?.location,
                          startDate: verifyResult.ticket.event?.startDate,
                          status: verifyResult.ticket.status,
                        }}
                      />
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {/* TAB 2: LOOKUP */}
        {activeTab === 'lookup' && (
          <div className="space-y-6">
            <div className="bg-white rounded-3xl border border-[#E4E7EC] p-6 sm:p-8 shadow-xs">
              <form onSubmit={handleLookup} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-[#344054] mb-1.5">
                      Email utilisé lors de l&apos;achat
                    </label>
                    <div className="relative">
                      <Mail className="w-4 h-4 text-[#98A2B3] absolute left-3.5 top-1/2 -translate-y-1/2" />
                      <input
                        type="email"
                        required
                        value={lookupEmail}
                        onChange={(e) => setLookupEmail(e.target.value)}
                        placeholder="exemple@email.com"
                        className="w-full pl-10 pr-4 py-3 rounded-xl border border-[#D0D5DD] bg-white text-[#0A0A0B] placeholder:text-[#98A2B3] focus:outline-none focus:ring-2 focus:ring-emerald-500 text-sm"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-[#344054] mb-1.5">
                      Téléphone utilisé lors de l&apos;achat
                    </label>
                    <div className="relative">
                      <Phone className="w-4 h-4 text-[#98A2B3] absolute left-3.5 top-1/2 -translate-y-1/2" />
                      <input
                        type="tel"
                        required
                        value={lookupPhone}
                        onChange={(e) => setLookupPhone(e.target.value)}
                        placeholder="+229 01 97 00 00 00"
                        className="w-full pl-10 pr-4 py-3 rounded-xl border border-[#D0D5DD] bg-white text-[#0A0A0B] placeholder:text-[#98A2B3] focus:outline-none focus:ring-2 focus:ring-emerald-500 text-sm"
                      />
                    </div>
                  </div>
                </div>

                {lookupError && (
                  <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm">
                    {lookupError}
                  </div>
                )}

                <button
                  type="submit"
                  disabled={lookingUp}
                  className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-2xl bg-[#0A0A0B] text-white font-semibold text-sm hover:bg-emerald-700 disabled:opacity-50 transition-colors"
                >
                  {lookingUp ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>Recherche en cours...</span>
                    </>
                  ) : (
                    <>
                      <Search className="w-4 h-4" />
                      <span>Retrouver mes tickets</span>
                    </>
                  )}
                </button>
              </form>
            </div>

            {lookupResults !== null && (
              <div className="space-y-4">
                {lookupResults.length === 0 ? (
                  <div className="bg-white rounded-3xl border border-[#E4E7EC] p-8 text-center space-y-2">
                    <TicketIcon className="w-10 h-10 text-[#98A2B3] mx-auto" />
                    <h3 className="font-bold text-[#0A0A0B]">Aucun ticket confirmé trouvé</h3>
                    <p className="text-sm text-[#667085]">
                      Vérifiez que l&apos;adresse email et le numéro de téléphone correspondent exactement à ceux saisis lors de votre commande.
                    </p>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {lookupResults.map((t) => (
                      <div
                        key={t.id}
                        className="bg-white rounded-3xl border border-[#E4E7EC] p-6 shadow-xs flex flex-col justify-between gap-5"
                      >
                        <div className="space-y-3">
                          <div className="flex items-start justify-between gap-3">
                            <div>
                              <span className="text-xs font-semibold uppercase tracking-wider text-emerald-700">
                                {t.category?.name || 'Ticket'}
                              </span>
                              <h3 className="text-lg font-bold text-[#0A0A0B]">
                                {t.event?.name || 'Événement'}
                              </h3>
                            </div>
                            <span
                              className={`px-2.5 py-1 rounded-full text-xs font-semibold ${
                                t.status === 'used'
                                  ? 'bg-amber-100 text-amber-800'
                                  : 'bg-emerald-100 text-emerald-800'
                              }`}
                            >
                              {t.status === 'used' ? 'Utilisé' : 'Valide'}
                            </span>
                          </div>

                          <div className="text-xs text-[#667085] space-y-1">
                            {t.event?.startDate && (
                              <p className="flex items-center gap-1.5">
                                <Calendar className="w-3.5 h-3.5 text-emerald-600" />
                                {new Date(t.event.startDate).toLocaleDateString('fr-FR', {
                                  day: 'numeric',
                                  month: 'long',
                                  year: 'numeric',
                                })}
                              </p>
                            )}
                            {t.event?.location && (
                              <p className="flex items-center gap-1.5">
                                <MapPin className="w-3.5 h-3.5 text-emerald-600" />
                                {t.event.location}
                              </p>
                            )}
                          </div>
                        </div>

                        <div className="pt-4 border-t border-[#F2F4F7]">
                          <QrCodeDisplay
                            value={t.qrCodeData || t.code}
                            codeLabel={t.code}
                            size={160}
                            ticketInfo={{
                              eventName: t.event?.name,
                              eventImage: t.event?.image,
                              eventType: t.event?.type,
                              categoryName: t.category?.name,
                              price: t.category?.price,
                              buyerName: t.buyerName,
                              location: t.event?.location,
                              startDate: t.event?.startDate,
                              status: t.status,
                            }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

export default function VerifyTicketsPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#FAFAF9] flex items-center justify-center pt-20">
          <Loader2 className="w-8 h-8 animate-spin text-emerald-600" />
        </div>
      }
    >
      <VerifyTicketsContent />
    </Suspense>
  );
}
