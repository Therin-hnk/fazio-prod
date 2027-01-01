'use client';

import React, { useEffect, useState } from 'react';
import { Ticket as TicketIcon, CheckCircle2, X, Loader2 } from 'lucide-react';
import { TicketCategory } from '@/app/dashboard/types/ticket';
import QrCodeDisplay from '@/app/components/QrCodeDisplay';

interface IssuedTicket {
  id: string;
  code: string;
  qrCodeData: string;
}

export default function EventTicketsSection({
  eventId,
  eventName,
  eventImage,
  eventType,
  location,
  startDate,
}: {
  eventId: string;
  eventName: string;
  eventImage?: string | null;
  eventType?: string | null;
  location?: string | null;
  startDate?: string | null;
}) {
  const [categories, setCategories] = useState<TicketCategory[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedCat, setSelectedCat] = useState<TicketCategory | null>(null);
  const [buyerName, setBuyerName] = useState('');
  const [buyerEmail, setBuyerEmail] = useState('');
  const [buyerPhone, setBuyerPhone] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [issuedTickets, setIssuedTickets] = useState<IssuedTicket[]>([]);

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      try {
        const res = await fetch(`/api/public/tickets/categories?eventId=${encodeURIComponent(eventId)}`);
        if (!res.ok) return;
        const data = await res.json();
        setCategories(Array.isArray(data) ? data : []);
      } catch {
        // ignore
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [eventId]);

  if (loading || categories.length === 0) return null;

  const handlePurchase = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedCat) return;
    setSubmitting(true);
    setError(null);

    try {
      const res = await fetch('/api/public/tickets/purchase', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          categoryId: selectedCat.id,
          quantity,
          buyerName: buyerName.trim(),
          buyerEmail: buyerEmail.trim(),
          buyerPhone: buyerPhone.trim(),
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Impossible de réserver ce ticket');

      if (data.isFree && data.tickets && Array.isArray(data.tickets)) {
        setIssuedTickets(data.tickets);
        return;
      }

      // Même flux de paiement FedaPay que pour les votes (/api/public/createTransactions)
      const callbackUrl = `${window.location.origin}/tickets?paymentId=${data.payment.id}`;
      const txRes = await fetch('/api/public/createTransactions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          description: `Ticket ${eventName} - ${selectedCat.name} (x${quantity})`,
          amount: Math.round(data.payment.amount),
          currency: { iso: 'XOF' },
          callback_url: callbackUrl,
          customer: {
            email: buyerEmail.trim() || 'fazioprod.inter@gmail.com',
          },
          merchant_reference: `TICKET-${data.payment.id}-${Date.now()}`,
          custom_metadata: {
            paymentId: data.payment.id,
            categoryId: selectedCat.id,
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
      setError(err.message || 'Une erreur est survenue');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="mb-12 bg-white rounded-2xl border border-[#E4E7EC] p-6 sm:p-8 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <span className="inline-block text-[11px] font-bold uppercase tracking-[0.2em] text-orange-600">
            Billetterie officielle
          </span>
          <h2 className="font-display font-bold text-2xl sm:text-3xl text-[#101828] tracking-tight">
            Réserver un ticket
          </h2>
        </div>
        <p className="text-xs sm:text-sm text-[#667085]">
          Choisissez votre catégorie pour obtenir votre QR Code d’accès.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {categories.map((cat) => {
          const available = cat.availableCount ?? Math.max(0, cat.quantity - cat.soldCount);
          const soldOut = available <= 0;

          return (
            <div
              key={cat.id}
              className="rounded-2xl border border-[#E4E7EC] bg-[#FAFAF9] p-5 flex flex-col justify-between gap-4 hover:border-orange-500/40 transition-colors"
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="font-display font-bold text-lg text-[#101828]">{cat.name}</h3>
                  <span className="text-sm font-extrabold text-[#F5A524]">
                    {cat.price === 0 ? 'Gratuit' : `${cat.price.toLocaleString('fr-FR')} XOF`}
                  </span>
                </div>
                {cat.description && (
                  <p className="text-xs text-[#475467] leading-relaxed">{cat.description}</p>
                )}
                <p className="text-[11px] font-medium text-[#667085]">
                  {soldOut ? 'Épuisé' : `${available} place(s) disponible(s)`}
                </p>
              </div>

              <button
                type="button"
                disabled={soldOut}
                onClick={() => {
                  setSelectedCat(cat);
                  setIssuedTickets([]);
                  setError(null);
                  setQuantity(1);
                }}
                className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#101828] hover:bg-orange-500 text-white text-xs font-semibold transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
              >
                <TicketIcon className="w-4 h-4" />
                <span>{soldOut ? 'Complet' : 'Prendre un ticket'}</span>
              </button>
            </div>
          );
        })}
      </div>

      {/* Purchase / QR Code Modal */}
      {selectedCat && (
        <div className="fixed inset-0 z-50 bg-black/65 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 space-y-5 shadow-2xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-display font-bold text-xl text-[#101828]">{selectedCat.name}</h3>
                <p className="text-xs text-[#667085]">{eventName}</p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedCat(null)}
                className="p-1 text-[#667085] hover:text-[#101828]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {issuedTickets.length > 0 ? (
              <div className="space-y-5 text-center">
                <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#ECFDF3] text-[#027A48] text-xs font-semibold">
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Ticket(s) généré(s) avec succès !</span>
                </div>

                <div className="space-y-6">
                  {issuedTickets.map((t) => (
                    <div key={t.id} className="pt-2 border-t border-[#F2F4F7]">
                      <QrCodeDisplay
                        value={t.qrCodeData || t.code}
                        codeLabel={t.code}
                        size={180}
                        ticketInfo={{
                          eventName,
                          eventImage,
                          eventType,
                          location,
                          startDate,
                          categoryName: selectedCat?.name,
                          price: selectedCat?.price,
                          buyerName: buyerName || undefined,
                        }}
                      />
                    </div>
                  ))}
                </div>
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
                    Adresse e-mail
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
                  <span className="text-[#475467]">Total à payer</span>
                  <span className="font-display font-bold text-[#F5A524]">
                    {selectedCat.price === 0
                      ? 'Gratuit'
                      : `${(selectedCat.price * quantity).toLocaleString('fr-FR')} XOF`}
                  </span>
                </div>

                {error && (
                  <p className="text-xs text-[#B42318] bg-[#FEF3F2] border border-[#FECDCA] rounded-xl p-2.5 text-center">
                    {error}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full inline-flex items-center justify-center gap-2 py-3 rounded-xl bg-orange-500 hover:bg-orange-600 text-white text-sm font-semibold disabled:opacity-50"
                >
                  {submitting ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>Traitement...</span>
                    </>
                  ) : (
                    <span>
                      {selectedCat.price > 0 ? 'Payer avec FedaPay' : 'Confirmer la réservation'}
                    </span>
                  )}
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </section>
  );
}
