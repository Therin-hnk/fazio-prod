'use client';

import React, { Suspense, useEffect, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { Ticket as TicketIcon, Search, CheckCircle2, XCircle, Loader2, ArrowRight } from 'lucide-react';
import { Event } from '../dashboard/types/event';
import { TicketCategory } from '../dashboard/types/ticket';
import QrCodeDisplay from '../components/QrCodeDisplay';
import driveImageLoader from '../lib/driveImageLoader';

interface EventWithCategories extends Event {
  categories?: TicketCategory[];
}

interface IssuedTicket {
  id: string;
  code: string;
  qrCodeData: string;
  buyerName?: string | null;
  category?: { name: string; price: number };
  event?: { name: string; image?: string | null; type?: string | null; location?: string | null; startDate?: string | null };
}

function PublicTicketsContent() {
  const searchParams = useSearchParams();
  const callbackPaymentId = searchParams.get('paymentId');
  const callbackTxStatus = searchParams.get('status');
  const callbackTransactionId = searchParams.get('id') || searchParams.get('transactionId');

  const [events, setEvents] = useState<EventWithCategories[]>([]);
  const [typeFilter, setTypeFilter] = useState<'all' | 'emission' | 'event'>('all');
  const [loading, setLoading] = useState(true);

  // Selected category for purchase
  const [selected, setSelected] = useState<{ event: Event; category: TicketCategory } | null>(null);
  const [buyerName, setBuyerName] = useState('');
  const [buyerEmail, setBuyerEmail] = useState('');
  const [buyerPhone, setBuyerPhone] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [submitting, setSubmitting] = useState(false);
  const [purchaseError, setPurchaseError] = useState<string | null>(null);
  const [issuedTickets, setIssuedTickets] = useState<IssuedTicket[]>([]);

  // Public ticket verifier
  const [verifyCode, setVerifyCode] = useState('');
  const [verifying, setVerifying] = useState(false);
  const [verifyResult, setVerifyResult] = useState<{
    valid: boolean;
    message: string;
    ticket?: { code: string; category?: { name: string }; event?: { name: string }; scannedAt?: string | null };
  } | null>(null);

  // Payment callback state (return from FedaPay)
  const [checkingPayment, setCheckingPayment] = useState(false);
  const [confirmedTickets, setConfirmedTickets] = useState<IssuedTicket[]>([]);
  const [paymentStatusMsg, setPaymentStatusMsg] = useState<{ ok: boolean; text: string } | null>(null);

  useEffect(() => {
    if (!callbackPaymentId) return;
    const checkPayment = async () => {
      setCheckingPayment(true);
      try {
        if (callbackTxStatus) {
          const mappedStatus = callbackTxStatus === 'approved' ? 'success' : 'failed';
          await fetch('/api/public/tickets/payment-callback', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              paymentId: callbackPaymentId,
              status: mappedStatus,
              transactionId: callbackTransactionId || undefined,
              provider: 'fedapay',
            }),
          });
        }

        const params = new URLSearchParams({ paymentId: callbackPaymentId });
        if (callbackTransactionId) {
          params.set('transactionId', callbackTransactionId);
        }
        const res = await fetch(`/api/public/tickets/payment-callback?${params.toString()}`);
        const data = await res.json();
        if (res.ok && data.status === 'success') {
          setConfirmedTickets(data.tickets || []);
          setPaymentStatusMsg({ ok: true, text: 'Paiement FedaPay confirmé ! Voici votre QR Code d’accès.' });
        } else if (data.status === 'pending') {
          setPaymentStatusMsg({ ok: false, text: 'Paiement en attente de validation. Actualisez dans quelques instants.' });
        } else {
          setPaymentStatusMsg({ ok: false, text: 'Le paiement n’a pas abouti. Les billets ont été annulés.' });
        }
      } catch {
        setPaymentStatusMsg({ ok: false, text: 'Impossible de vérifier le paiement.' });
      } finally {
        setCheckingPayment(false);
      }
    };
    checkPayment();
  }, [callbackPaymentId, callbackTransactionId]);

  useEffect(() => {
    const loadEventsAndCategories = async () => {
      setLoading(true);
      try {
        const res = await fetch('/api/public/events');
        if (!res.ok) return;
        const eventsList: Event[] = await res.json();

        const enriched = await Promise.all(
          eventsList.map(async (ev) => {
            try {
              const catRes = await fetch(`/api/public/tickets/categories?eventId=${encodeURIComponent(ev.id)}`);
              const cats = catRes.ok ? await catRes.json() : [];
              return { ...ev, categories: Array.isArray(cats) ? cats : [] };
            } catch {
              return { ...ev, categories: [] };
            }
          })
        );
        setEvents(enriched);
      } finally {
        setLoading(false);
      }
    };
    loadEventsAndCategories();
  }, []);

  const handlePurchase = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selected) return;
    setSubmitting(true);
    setPurchaseError(null);

    try {
      const res = await fetch('/api/public/tickets/purchase', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          categoryId: selected.category.id,
          quantity,
          buyerName: buyerName.trim(),
          buyerEmail: buyerEmail.trim(),
          buyerPhone: buyerPhone.trim(),
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Impossible de réserver ce ticket');

      if (data.isFree && Array.isArray(data.tickets)) {
        setIssuedTickets(data.tickets);
        return;
      }

      // Même flux de paiement FedaPay que pour les votes (/api/public/createTransactions)
      const callbackUrl = `${window.location.origin}/tickets?paymentId=${data.payment.id}`;
      const txRes = await fetch('/api/public/createTransactions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          description: `Ticket ${selected.event.name} - ${selected.category.name} (x${quantity})`,
          amount: Math.round(data.payment.amount),
          currency: { iso: 'XOF' },
          callback_url: callbackUrl,
          customer: {
            email: buyerEmail.trim() || 'fazioprod.inter@gmail.com',
          },
          merchant_reference: `TICKET-${data.payment.id}-${Date.now()}`,
          custom_metadata: {
            paymentId: data.payment.id,
            categoryId: selected.category.id,
            quantity,
            type: 'ticket',
          },
        }),
      });

      const txData = await txRes.json();
      if (!txRes.ok) {
        throw new Error(txData.message || txData.error || 'Erreur lors de la création du paiement');
      }

      const paymentUrl = txData?.['v1/transaction']?.payment_url;
      if (!paymentUrl) {
        throw new Error('URL de paiement FedaPay introuvable');
      }

      window.location.href = paymentUrl;
    } catch (err: any) {
      setPurchaseError(err.message || 'Une erreur est survenue');
    } finally {
      setSubmitting(false);
    }
  };

  const handleVerify = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!verifyCode.trim()) return;
    setVerifying(true);
    setVerifyResult(null);
    try {
      const res = await fetch('/api/public/tickets/verify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code: verifyCode.trim() }),
      });
      const data = await res.json();
      setVerifyResult({
        valid: Boolean(data.valid),
        message: data.message || 'Statut inconnu',
        ticket: data.ticket,
      });
    } catch {
      setVerifyResult({ valid: false, message: 'Erreur lors de la vérification.' });
    } finally {
      setVerifying(false);
    }
  };

  const eventsWithTickets = events.filter((ev) => {
    const hasCategories = ev.categories && ev.categories.length > 0;
    if (!hasCategories) return false;
    if (typeFilter === 'emission') return ev.type !== 'event';
    if (typeFilter === 'event') return ev.type === 'event';
    return true;
  });

  return (
    <div className="min-h-screen bg-[#FAFAF9]">
      {/* Dark Editorial Header */}
      <section className="bg-[#0A0A0B] text-white pt-28 pb-14 border-b border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col lg:flex-row lg:items-end justify-between gap-8">
          <div className="space-y-3 max-w-2xl">
            <span className="inline-block text-[11px] font-bold uppercase tracking-[0.22em] text-orange-400">
              Billetterie en ligne
            </span>
            <h1 className="font-display font-extrabold text-3xl sm:text-5xl tracking-tight">
              Réservez vos <span className="text-orange-500">Tickets</span>
            </h1>
            <p className="text-sm sm:text-base text-white/75 leading-relaxed">
              Choisissez votre événement et votre catégorie de billet pour recevoir instantanément votre QR Code d’entrée.
            </p>
          </div>

          {/* Quick Ticket Checker */}
          <form onSubmit={handleVerify} className="w-full lg:w-[420px] bg-white/5 border border-white/15 rounded-2xl p-4 space-y-2.5">
            <label className="block text-[11px] font-semibold uppercase tracking-wider text-white/70">
              Vérifier un ticket existant
            </label>
            <div className="flex gap-2">
              <div className="relative flex-1">
                <Search className="w-4 h-4 text-white/40 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={verifyCode}
                  onChange={(e) => setVerifyCode(e.target.value)}
                  placeholder="Code du ticket (ex: FZ-...)"
                  className="w-full pl-9 pr-3 py-2 rounded-xl bg-white/10 border border-white/15 text-xs text-white placeholder-white/40 focus:outline-none focus:border-orange-500 font-mono"
                />
              </div>
              <button
                type="submit"
                disabled={verifying || !verifyCode.trim()}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-orange-500 hover:bg-orange-600 text-white text-xs font-semibold disabled:opacity-50"
              >
                {verifying && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                <span>{verifying ? 'Vérification...' : 'Vérifier'}</span>
              </button>
            </div>
            {verifyResult && (
              <div
                className={`flex items-center gap-2 text-xs px-3 py-2 rounded-xl ${
                  verifyResult.valid ? 'bg-[#ECFDF3] text-[#027A48]' : 'bg-[#FEF3F2] text-[#B42318]'
                }`}
              >
                {verifyResult.valid ? (
                  <CheckCircle2 className="w-4 h-4 flex-shrink-0" />
                ) : (
                  <XCircle className="w-4 h-4 flex-shrink-0" />
                )}
                <span>{verifyResult.message}</span>
              </div>
            )}
            <div className="pt-1 flex justify-end">
              <Link
                href="/tickets/verify"
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-orange-600 hover:text-orange-700"
              >
                <span>Vérifier par caméra ou retrouver mes tickets</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </form>
        </div>
      </section>

      {/* Events & Categories List */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16 space-y-8">
        {/* Filter Pills: Tous / Émissions / Événements */}
        <div className="flex items-center gap-2">
          {[
            { key: 'all', label: 'Tous les tickets' },
            { key: 'emission', label: 'Tickets Émissions' },
            { key: 'event', label: 'Tickets Événements' },
          ].map((tab) => (
            <button
              key={tab.key}
              type="button"
              onClick={() => setTypeFilter(tab.key as 'all' | 'emission' | 'event')}
              className={`px-4 py-2 rounded-full text-xs sm:text-sm font-semibold transition-colors ${
                typeFilter === tab.key
                  ? 'bg-[#101828] text-white'
                  : 'bg-white text-[#475467] border border-[#E4E7EC] hover:border-[#101828]/40'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
        {/* Return from FedaPay Banner */}
        {(checkingPayment || paymentStatusMsg) && (
          <div className="bg-white rounded-2xl border border-[#E4E7EC] p-6 sm:p-8 text-center space-y-5 shadow-sm">
            {checkingPayment ? (
              <div className="flex flex-col items-center gap-2 text-[#667085]">
                <Loader2 className="w-7 h-7 animate-spin text-orange-500" />
                <span className="text-sm font-medium">Vérification du paiement FedaPay...</span>
              </div>
            ) : paymentStatusMsg && (
              <>
                <div
                  className={`inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs sm:text-sm font-semibold ${
                    paymentStatusMsg.ok
                      ? 'bg-[#ECFDF3] text-[#027A48]'
                      : 'bg-[#FEF3F2] text-[#B42318]'
                  }`}
                >
                  {paymentStatusMsg.ok ? (
                    <CheckCircle2 className="w-4 h-4" />
                  ) : (
                    <XCircle className="w-4 h-4" />
                  )}
                  <span>{paymentStatusMsg.text}</span>
                </div>

                {confirmedTickets.length > 0 && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 pt-4">
                    {confirmedTickets.map((t) => (
                      <div key={t.id} className="p-4 rounded-2xl border border-[#E4E7EC] bg-[#FAFAF9]">
                        <QrCodeDisplay
                          value={t.qrCodeData || t.code}
                          codeLabel={t.code}
                          size={180}
                          ticketInfo={{
                            eventName: t.event?.name,
                            eventImage: t.event?.image,
                            eventType: t.event?.type,
                            location: t.event?.location,
                            startDate: t.event?.startDate,
                            categoryName: t.category?.name,
                            price: t.category?.price,
                            buyerName: t.buyerName,
                          }}
                        />
                      </div>
                    ))}
                  </div>
                )}
              </>
            )}
          </div>
        )}
        {loading ? (
          <div className="py-20 flex flex-col items-center justify-center gap-3 text-[#667085]">
            <Loader2 className="w-7 h-7 animate-spin text-orange-500" />
            <span className="text-sm">Chargement des billets disponibles...</span>
          </div>
        ) : eventsWithTickets.length === 0 ? (
          <div className="bg-white rounded-2xl border border-[#E4E7EC] p-12 text-center space-y-3">
            <TicketIcon className="w-10 h-10 text-[#98A2B3] mx-auto" />
            <h2 className="font-display font-bold text-xl text-[#101828]">
              Aucun ticket disponible pour le moment
            </h2>
            <p className="text-sm text-[#667085]">
              Revenez bientôt ou explorez les événements en cours.
            </p>
            <Link
              href="/#events"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-orange-500 text-white text-xs font-semibold"
            >
              <span>Voir les événements</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        ) : (
          <div className="space-y-8">
            {eventsWithTickets.map((event) => (
              <div
                key={event.id}
                className="bg-white rounded-2xl border border-[#E4E7EC] overflow-hidden shadow-xs"
              >
                <div className="p-6 border-b border-[#F2F4F7] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="flex items-center gap-4">
                    {event.image && (
                      <img
                        src={driveImageLoader({ src: event.image })}
                        alt={event.name}
                        className="w-16 h-16 rounded-xl object-cover bg-[#101828] flex-shrink-0"
                      />
                    )}
                    <div>
                      <div className="flex items-center gap-2 flex-wrap">
                        <span
                          className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                            event.type === 'event'
                              ? 'bg-[#101828] text-white'
                              : 'bg-orange-100 text-orange-700'
                          }`}
                        >
                          {event.type === 'event' ? 'Événement' : 'Émission'}
                        </span>
                        <h2 className="font-display font-bold text-xl text-[#101828]">{event.name}</h2>
                      </div>
                      {event.location && (
                        <p className="text-xs text-[#667085] mt-0.5">{event.location}</p>
                      )}
                    </div>
                  </div>
                  <Link
                    href={`/emissions/${event.id}`}
                    className="text-xs font-semibold text-orange-600 hover:text-orange-700 inline-flex items-center gap-1"
                  >
                    <span>Voir l’événement</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>

                <div className="p-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {event.categories?.map((cat) => {
                    const available = cat.availableCount ?? Math.max(0, cat.quantity - cat.soldCount);
                    const soldOut = available <= 0;

                    return (
                      <div
                        key={cat.id}
                        className="rounded-xl border border-[#E4E7EC] bg-[#FAFAF9] p-5 flex flex-col justify-between gap-4"
                      >
                        <div className="space-y-1.5">
                          <div className="flex items-center justify-between gap-2">
                            <h3 className="font-display font-bold text-base text-[#101828]">
                              {cat.name}
                            </h3>
                            <span className="text-sm font-extrabold text-[#F5A524]">
                              {cat.price === 0 ? 'Gratuit' : `${cat.price.toLocaleString('fr-FR')} XOF`}
                            </span>
                          </div>
                          {cat.description && (
                            <p className="text-xs text-[#475467]">{cat.description}</p>
                          )}
                          <p className="text-[11px] text-[#667085]">
                            {soldOut ? 'Épuisé' : `${available} place(s) disponible(s)`}
                          </p>
                        </div>

                        <button
                          type="button"
                          disabled={soldOut}
                          onClick={() => {
                            setSelected({ event, category: cat });
                            setIssuedTickets([]);
                            setPurchaseError(null);
                            setQuantity(1);
                          }}
                          className="w-full py-2.5 px-4 rounded-xl bg-[#101828] hover:bg-orange-500 text-white text-xs font-semibold transition-colors disabled:opacity-40"
                        >
                          {soldOut ? 'Complet' : 'Prendre un ticket'}
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Purchase Modal */}
      {selected && (
        <div className="fixed inset-0 z-50 bg-black/65 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 space-y-5 shadow-2xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-display font-bold text-xl text-[#101828]">{selected.category.name}</h3>
                <p className="text-xs text-[#667085]">{selected.event.name}</p>
              </div>
              <button
                type="button"
                onClick={() => setSelected(null)}
                className="text-xs font-semibold text-[#667085] hover:text-[#101828]"
              >
                Fermer
              </button>
            </div>

            {issuedTickets.length > 0 ? (
              <div className="space-y-5 text-center">
                <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#ECFDF3] text-[#027A48] text-xs font-semibold">
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Ticket(s) généré(s) !</span>
                </div>
                {issuedTickets.map((t) => (
                  <div key={t.id} className="pt-2 border-t border-[#F2F4F7]">
                    <QrCodeDisplay
                      value={t.qrCodeData || t.code}
                      codeLabel={t.code}
                      size={180}
                      ticketInfo={{
                        eventName: selected?.event?.name || t.event?.name,
                        eventImage: selected?.event?.image || t.event?.image,
                        eventType: selected?.event?.type || t.event?.type,
                        categoryName: selected?.category?.name || t.category?.name,
                        price: selected?.category?.price ?? t.category?.price,
                        buyerName: buyerName || t.buyerName,
                        location: selected?.event?.location || t.event?.location,
                        startDate: selected?.event?.startDate || t.event?.startDate,
                      }}
                    />
                  </div>
                ))}
              </div>
            ) : (
              <form onSubmit={handlePurchase} className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-[#344054] mb-1">
                    Nom complet
                  </label>
                  <input
                    type="text"
                    required
                    value={buyerName}
                    onChange={(e) => setBuyerName(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#E4E7EC] text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-[#344054] mb-1">
                    Email
                  </label>
                  <input
                    type="email"
                    required
                    value={buyerEmail}
                    onChange={(e) => setBuyerEmail(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#E4E7EC] text-sm"
                  />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-[#344054] mb-1">
                      Téléphone
                    </label>
                    <input
                      type="tel"
                      required
                      minLength={8}
                      value={buyerPhone}
                      onChange={(e) => setBuyerPhone(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-[#E4E7EC] text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-[#344054] mb-1">
                      Quantité
                    </label>
                    <input
                      type="number"
                      min={1}
                      max={10}
                      required
                      value={quantity}
                      onChange={(e) => setQuantity(Number(e.target.value))}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-[#E4E7EC] text-sm"
                    />
                  </div>
                </div>
                <div className="p-3 rounded-xl bg-[#F9FAFB] border border-[#E4E7EC] flex items-center justify-between text-sm">
                  <span className="text-[#475467]">Total</span>
                  <span className="font-display font-bold text-[#F5A524]">
                    {selected.category.price === 0
                      ? 'Gratuit'
                      : `${(selected.category.price * quantity).toLocaleString('fr-FR')} XOF`}
                  </span>
                </div>
                {purchaseError && (
                  <p className="text-xs text-[#B42318] bg-[#FEF3F2] border border-[#FECDCA] rounded-xl p-2.5 text-center">
                    {purchaseError}
                  </p>
                )}
                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full inline-flex items-center justify-center gap-2 py-3 rounded-xl bg-orange-500 hover:bg-orange-600 text-white text-sm font-semibold disabled:opacity-50"
                >
                  {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
                  <span>
                    {submitting
                      ? 'Redirection...'
                      : selected.category.price > 0
                        ? 'Payer avec FedaPay'
                        : 'Obtenir mon ticket gratuit'}
                  </span>
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export default function PublicTicketsPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#FAFAF9] flex items-center justify-center">
          <Loader2 className="w-7 h-7 animate-spin text-orange-500" />
        </div>
      }
    >
      <PublicTicketsContent />
    </Suspense>
  );
}
