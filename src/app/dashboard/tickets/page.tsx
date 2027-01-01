'use client';

import React, { Suspense, useEffect, useState, useRef, useCallback } from 'react';
import { useSearchParams } from 'next/navigation';
import {
  Ticket as TicketIcon,
  Plus,
  QrCode,
  Layers,
  Trash2,
  Edit3,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  Search,
  Camera,
  CameraOff,
  Loader2,
  Mail,
  X,
} from 'lucide-react';
import Swal from 'sweetalert2';
import { Ticket, TicketCategory, TicketStats } from '../types/ticket';
import { Event } from '../types/event';
import QrCodeDisplay from '@/app/components/QrCodeDisplay';

type TabKey = 'categories' | 'tickets' | 'scanner';

interface ScanResult {
  success: boolean;
  message: string;
  reason?: string;
  ticket?: {
    id?: string;
    code: string;
    category?: string | { name: string };
    buyerName?: string | null;
    eventName?: string;
    event?: { name: string };
    scannedAt?: string | null;
    status?: string;
  };
}

function AdminTicketsContent() {
  const searchParams = useSearchParams();
  const initialEventId = searchParams.get('eventId') || '';

  const [activeTab, setActiveTab] = useState<TabKey>('categories');
  const [events, setEvents] = useState<Event[]>([]);
  const [categories, setCategories] = useState<TicketCategory[]>([]);
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [stats, setStats] = useState<TicketStats | null>(null);
  const [loading, setLoading] = useState(true);

  const [selectedEventId, setSelectedEventId] = useState<string>(initialEventId);
  const [selectedCategoryId, setSelectedCategoryId] = useState<string>('');
  const [statusFilter, setStatusFilter] = useState<string>('');
  const [searchCode, setSearchCode] = useState<string>('');

  // Category modal state
  const [showCatModal, setShowCatModal] = useState(false);
  const [editingCat, setEditingCat] = useState<TicketCategory | null>(null);
  const [catForm, setCatForm] = useState({
    eventId: '',
    name: '',
    description: '',
    price: '0',
    quantity: '100',
    maxPerUser: '',
  });

  // Issue ticket modal state
  const [showTicketModal, setShowTicketModal] = useState(false);
  const [ticketForm, setTicketForm] = useState({
    categoryId: '',
    quantity: '1',
    buyerName: '',
    buyerEmail: '',
    buyerPhone: '',
  });

  // QR preview modal
  const [qrModalTicket, setQrModalTicket] = useState<Ticket | null>(null);

  // Action loaders
  const [savingCategory, setSavingCategory] = useState(false);
  const [deletingCategoryId, setDeletingCategoryId] = useState<string | null>(null);
  const [issuingTickets, setIssuingTickets] = useState(false);
  const [updatingTicketId, setUpdatingTicketId] = useState<string | null>(null);
  const [sendingEmailTicketId, setSendingEmailTicketId] = useState<string | null>(null);

  // Scanner state
  const [manualCode, setManualCode] = useState('');
  const [scanningCamera, setScanningCamera] = useState(false);
  const [scanLoading, setScanLoading] = useState(false);
  const [scanResult, setScanResult] = useState<ScanResult | null>(null);
  const scannerInstanceRef = useRef<any>(null);

  const getHeaders = useCallback((): Record<string, string> => {
    const userId = typeof window !== 'undefined' ? localStorage.getItem('managerId') : null;
    const headers: Record<string, string> = { 'Content-Type': 'application/json' };
    if (userId) headers['x-user-id'] = userId;
    return headers;
  }, []);

  const fetchAll = useCallback(async () => {
    setLoading(true);
    try {
      const headers = getHeaders();
      const catQuery = selectedEventId ? `?eventId=${selectedEventId}` : '';
      const ticketParams = new URLSearchParams();
      if (selectedEventId) ticketParams.set('eventId', selectedEventId);
      if (selectedCategoryId) ticketParams.set('categoryId', selectedCategoryId);
      if (statusFilter) ticketParams.set('status', statusFilter);
      const tQuery = ticketParams.toString() ? `?${ticketParams.toString()}` : '';

      const [evRes, catRes, tickRes] = await Promise.all([
        fetch('/api/admin/events', { headers }),
        fetch(`/api/admin/ticket-categories${catQuery}`, { headers }),
        fetch(`/api/admin/tickets${tQuery}`, { headers }),
      ]);

      if (evRes.ok) {
        const evData = await evRes.json();
        setEvents(Array.isArray(evData) ? evData : evData.data || []);
      }
      if (catRes.ok) {
        const catData = await catRes.json();
        setCategories(catData.data || []);
      }
      if (tickRes.ok) {
        const tickData = await tickRes.json();
        setTickets(tickData.data || []);
        setStats(tickData.stats || null);
      }
    } catch (err) {
      console.error('Erreur chargement billetterie:', err);
    } finally {
      setLoading(false);
    }
  }, [getHeaders, selectedEventId, selectedCategoryId, statusFilter]);

  useEffect(() => {
    fetchAll();
  }, [fetchAll]);

  // Cleanup camera when leaving scanner tab
  useEffect(() => {
    if (activeTab !== 'scanner' && scannerInstanceRef.current) {
      scannerInstanceRef.current.stop().catch(() => {});
      scannerInstanceRef.current = null;
      setScanningCamera(false);
    }
  }, [activeTab]);

  // Create or update category
  const handleSaveCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingCategory(true);
    const payload = {
      eventId: catForm.eventId,
      name: catForm.name.trim(),
      description: catForm.description.trim() || undefined,
      price: Number(catForm.price),
      quantity: Number(catForm.quantity),
      maxPerUser: catForm.maxPerUser ? Number(catForm.maxPerUser) : undefined,
    };

    try {
      const url = editingCat
        ? `/api/admin/ticket-categories/${editingCat.id}`
        : '/api/admin/ticket-categories';
      const method = editingCat ? 'PUT' : 'POST';

      const res = await fetch(url, {
        method,
        headers: getHeaders(),
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Erreur lors de l’enregistrement');

      Swal.fire({
        toast: true,
        position: 'top-end',
        icon: 'success',
        title: editingCat ? 'Catégorie mise à jour' : 'Catégorie créée',
        showConfirmButton: false,
        timer: 2500,
      });
      setShowCatModal(false);
      setEditingCat(null);
      fetchAll();
    } catch (err: any) {
      Swal.fire({ icon: 'error', title: 'Erreur', text: err.message });
    } finally {
      setSavingCategory(false);
    }
  };

  const handleDeleteCategory = async (cat: TicketCategory) => {
    const confirm = await Swal.fire({
      title: `Supprimer "${cat.name}" ?`,
      text: 'Cette action est irréversible.',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#EF4444',
      confirmButtonText: 'Supprimer',
      cancelButtonText: 'Annuler',
    });
    if (!confirm.isConfirmed) return;

    setDeletingCategoryId(cat.id);
    try {
      const res = await fetch(`/api/admin/ticket-categories/${cat.id}`, {
        method: 'DELETE',
        headers: getHeaders(),
      });
      const data = await res.json();
      if (!res.ok) {
        if (data.hasActiveTickets) {
          const forceConfirm = await Swal.fire({
            title: 'Catégorie utilisée',
            text: `${data.error} Voulez-vous forcer la suppression (les tickets associés seront aussi supprimés) ?`,
            icon: 'warning',
            showCancelButton: true,
            confirmButtonColor: '#EF4444',
            confirmButtonText: 'Forcer la suppression',
            cancelButtonText: 'Annuler',
          });
          if (forceConfirm.isConfirmed) {
            const forceRes = await fetch(`/api/admin/ticket-categories/${cat.id}?force=true`, {
              method: 'DELETE',
              headers: getHeaders(),
            });
            const forceData = await forceRes.json();
            if (!forceRes.ok) {
              Swal.fire({ icon: 'error', title: 'Erreur', text: forceData.error || 'Suppression impossible' });
              return;
            }
            fetchAll();
            return;
          }
          return;
        }
        Swal.fire({ icon: 'error', title: 'Erreur', text: data.error || 'Suppression impossible' });
        return;
      }
      fetchAll();
    } finally {
      setDeletingCategoryId(null);
    }
  };

  // Issue ticket(s)
  const handleIssueTickets = async (e: React.FormEvent) => {
    e.preventDefault();
    setIssuingTickets(true);
    try {
      const res = await fetch('/api/admin/tickets', {
        method: 'POST',
        headers: getHeaders(),
        body: JSON.stringify({
          categoryId: ticketForm.categoryId,
          quantity: Number(ticketForm.quantity),
          buyerName: ticketForm.buyerName.trim(),
          buyerEmail: ticketForm.buyerEmail.trim() || undefined,
          buyerPhone: ticketForm.buyerPhone.trim() || undefined,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Erreur lors de la création');

      Swal.fire({
        toast: true,
        position: 'top-end',
        icon: 'success',
        title: data.message || 'Ticket(s) généré(s)',
        showConfirmButton: false,
        timer: 3000,
      });
      setShowTicketModal(false);
      setTicketForm({ categoryId: '', quantity: '1', buyerName: '', buyerEmail: '', buyerPhone: '' });
      if (data.tickets?.[0]) {
        setQrModalTicket(data.tickets[0]);
      }
      fetchAll();
    } catch (err: any) {
      Swal.fire({ icon: 'error', title: 'Erreur', text: err.message });
    } finally {
      setIssuingTickets(false);
    }
  };

  const handleUpdateTicketStatus = async (ticketId: string, status: 'valid' | 'used' | 'cancelled') => {
    setUpdatingTicketId(ticketId);
    try {
      const res = await fetch(`/api/admin/tickets/${ticketId}`, {
        method: 'PUT',
        headers: getHeaders(),
        body: JSON.stringify({ status }),
      });
      if (res.ok) {
        fetchAll();
      }
    } finally {
      setUpdatingTicketId(null);
    }
  };

  const handleSendTicketEmail = async (ticket: Ticket) => {
    if (!ticket.buyerEmail) {
      Swal.fire({
        title: 'Email manquant',
        text: "Ce ticket ne possède pas d'adresse email acheteur.",
        icon: 'warning',
      });
      return;
    }
    setSendingEmailTicketId(ticket.id);
    try {
      const res = await fetch('/api/admin/tickets/send-email', {
        method: 'POST',
        headers: getHeaders(),
        body: JSON.stringify({ ticketId: ticket.id }),
      });
      const data = await res.json();
      if (!res.ok) {
        Swal.fire({
          title: 'Échec de l\'envoi',
          text: data.error || 'Impossible d\'envoyer le ticket par email.',
          icon: 'error',
        });
      } else {
        Swal.fire({
          title: 'Email envoyé',
          text: data.message || `Ticket envoyé à ${ticket.buyerEmail}`,
          icon: 'success',
          timer: 3000,
          showConfirmButton: false,
        });
      }
    } catch {
      Swal.fire({
        title: 'Erreur',
        text: 'Erreur réseau lors de l\'envoi du mail.',
        icon: 'error',
      });
    } finally {
      setSendingEmailTicketId(null);
    }
  };

  // Scan QR Code (validate entry & mark as used)
  const handleScanCode = async (rawCode: string, mode: 'scan' | 'verify' = 'scan') => {
    if (!rawCode.trim()) return;
    setScanLoading(true);
    try {
      const userId = localStorage.getItem('managerId') || '';
      const endpoint = mode === 'scan' ? '/api/admin/tickets/scan' : '/api/public/tickets/verify';
      const headers: Record<string, string> = { 'Content-Type': 'application/json' };
      if (mode === 'scan' && userId) {
        headers['x-user-id'] = userId;
      }
      const res = await fetch(endpoint, {
        method: 'POST',
        headers,
        body: JSON.stringify(
          mode === 'scan'
            ? { qrData: rawCode.trim() }
            : { code: rawCode.trim() }
        ),
      });
      const data = await res.json();
      const normalized: ScanResult = {
        success: mode === 'scan' ? Boolean(data.success) : Boolean(data.valid),
        message: data.message || 'Résultat inconnu',
        reason: data.reason,
        ticket: data.ticket,
      };
      setScanResult(normalized);
      if (mode === 'scan' && normalized.success) {
        fetchAll();
      }
    } catch {
      setScanResult({
        success: false,
        message: 'Erreur de communication avec le serveur.',
        reason: 'NETWORK_ERROR',
      });
    } finally {
      setScanLoading(false);
    }
  };

  const startCameraScanner = async () => {
    try {
      const { Html5Qrcode } = await import('html5-qrcode');
      const qr = new Html5Qrcode('qr-reader-region');
      scannerInstanceRef.current = qr;
      setScanningCamera(true);

      await qr.start(
        { facingMode: 'environment' },
        { fps: 10, qrbox: { width: 240, height: 240 } },
        async (decodedText) => {
          await qr.stop();
          scannerInstanceRef.current = null;
          setScanningCamera(false);
          setManualCode(decodedText);
          handleScanCode(decodedText, 'scan');
        },
        () => {}
      );
    } catch (err) {
      setScanningCamera(false);
      Swal.fire({
        icon: 'error',
        title: 'Caméra indisponible',
        text: 'Impossible d’accéder à la caméra. Utilisez la saisie manuelle ou une douchette QR.',
      });
    }
  };

  const stopCameraScanner = async () => {
    if (scannerInstanceRef.current) {
      await scannerInstanceRef.current.stop().catch(() => {});
      scannerInstanceRef.current = null;
    }
    setScanningCamera(false);
  };

  const filteredTickets = tickets.filter((t) => {
    if (!searchCode.trim()) return true;
    const q = searchCode.trim().toLowerCase();
    return (
      t.code.toLowerCase().includes(q) ||
      (t.buyerName && t.buyerName.toLowerCase().includes(q)) ||
      (t.buyerEmail && t.buyerEmail.toLowerCase().includes(q))
    );
  });

  const usedCount = stats?.byStatus?.used || 0;
  const validCount = stats?.byStatus?.valid || 0;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="inline-block text-[11px] font-bold uppercase tracking-[0.2em] text-orange-600">
            Billetterie & Contrôle d’accès
          </span>
          <h1 className="font-display font-bold text-2xl sm:text-3xl text-[#101828] tracking-tight">
            Gestion des Tickets
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => {
              setEditingCat(null);
              setCatForm({
                eventId: selectedEventId || events[0]?.id || '',
                name: '',
                description: '',
                price: '0',
                quantity: '100',
                maxPerUser: '',
              });
              setShowCatModal(true);
            }}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#101828] hover:bg-[#1E293B] text-white text-xs sm:text-sm font-semibold transition-colors"
          >
            <Plus className="w-4 h-4" />
            <span>Nouvelle catégorie</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setTicketForm({
                categoryId: categories[0]?.id || '',
                quantity: '1',
                buyerName: '',
                buyerEmail: '',
                buyerPhone: '',
              });
              setShowTicketModal(true);
            }}
            disabled={categories.length === 0}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-orange-500 hover:bg-orange-600 text-white text-xs sm:text-sm font-semibold shadow-sm transition-colors disabled:opacity-50"
          >
            <TicketIcon className="w-4 h-4" />
            <span>Créer un ticket</span>
          </button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-2xl border border-[#E4E7EC] p-5">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#667085]">Catégories</p>
          <p className="font-display font-extrabold text-3xl text-[#101828] mt-1">{categories.length}</p>
        </div>
        <div className="bg-white rounded-2xl border border-[#E4E7EC] p-5">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#667085]">Tickets valides (non utilisés)</p>
          <p className="font-display font-extrabold text-3xl text-[#027A48] mt-1">{validCount}</p>
        </div>
        <div className="bg-white rounded-2xl border border-[#E4E7EC] p-5">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#667085]">Tickets déjà utilisés</p>
          <p className="font-display font-extrabold text-3xl text-orange-600 mt-1">{usedCount}</p>
        </div>
        <div className="bg-white rounded-2xl border border-[#E4E7EC] p-5">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#667085]">Revenus billetterie</p>
          <p className="font-display font-extrabold text-3xl text-[#F5A524] mt-1">
            {(stats?.totalRevenue || 0).toLocaleString('fr-FR')} XOF
          </p>
        </div>
      </div>

      {/* Filter by Event + Tabs */}
      <div className="bg-white rounded-2xl border border-[#E4E7EC] p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex items-center gap-2 overflow-x-auto">
          <button
            type="button"
            onClick={() => setActiveTab('categories')}
            className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-colors ${
              activeTab === 'categories' ? 'bg-[#101828] text-white' : 'text-[#475467] hover:bg-[#F2F4F7]'
            }`}
          >
            <Layers className="w-4 h-4" />
            <span>Catégories ({categories.length})</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('tickets')}
            className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-colors ${
              activeTab === 'tickets' ? 'bg-[#101828] text-white' : 'text-[#475467] hover:bg-[#F2F4F7]'
            }`}
          >
            <TicketIcon className="w-4 h-4" />
            <span>Tickets émis ({tickets.length})</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('scanner')}
            className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-colors ${
              activeTab === 'scanner' ? 'bg-orange-500 text-white' : 'text-[#475467] hover:bg-[#F2F4F7]'
            }`}
          >
            <QrCode className="w-4 h-4" />
            <span>Scanner QR Code</span>
          </button>
        </div>

        <div className="flex items-center gap-3">
          <select
            value={selectedEventId}
            onChange={(e) => {
              setSelectedEventId(e.target.value);
              setSelectedCategoryId('');
            }}
            className="px-3.5 py-2 rounded-xl border border-[#E4E7EC] bg-[#F9FAFB] text-sm text-[#101828] focus:outline-none focus:border-orange-500"
          >
            <option value="">Toutes les émissions & événements</option>
            {events.map((ev) => (
              <option key={ev.id} value={ev.id}>
                [{ev.type === 'event' ? 'Événement' : 'Émission'}] {ev.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* TAB 1: CATEGORIES */}
      {activeTab === 'categories' && (
        <div className="bg-white rounded-2xl border border-[#E4E7EC] overflow-hidden">
          {loading ? (
            <div className="py-16 flex justify-center">
              <Loader2 className="w-6 h-6 animate-spin text-orange-500" />
            </div>
          ) : categories.length === 0 ? (
            <div className="py-16 text-center text-sm text-[#667085]">
              Aucune catégorie de ticket pour le moment. Cliquez sur « Nouvelle catégorie » pour en créer une.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-sm">
                <thead>
                  <tr className="bg-[#F9FAFB] border-b border-[#E4E7EC] text-xs uppercase tracking-wider text-[#667085]">
                    <th className="px-5 py-3.5 font-semibold">Catégorie</th>
                    <th className="px-5 py-3.5 font-semibold">Événement</th>
                    <th className="px-5 py-3.5 font-semibold">Prix</th>
                    <th className="px-5 py-3.5 font-semibold">Vendus / Stock</th>
                    <th className="px-5 py-3.5 font-semibold">Revenus</th>
                    <th className="px-5 py-3.5 font-semibold text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F2F4F7]">
                  {categories.map((cat) => (
                    <tr key={cat.id} className="hover:bg-[#FAFAF9]">
                      <td className="px-5 py-4">
                        <div className="font-semibold text-[#101828]">{cat.name}</div>
                        {cat.description && (
                          <div className="text-xs text-[#667085] line-clamp-1">{cat.description}</div>
                        )}
                      </td>
                      <td className="px-5 py-4 text-[#475467]">{cat.event?.name || '-'}</td>
                      <td className="px-5 py-4 font-bold text-[#F5A524]">
                        {cat.price === 0 ? 'Gratuit' : `${cat.price.toLocaleString('fr-FR')} XOF`}
                      </td>
                      <td className="px-5 py-4 text-[#344054]">
                        <span className="font-semibold">{cat.soldCount}</span> / {cat.quantity}
                      </td>
                      <td className="px-5 py-4 font-semibold text-[#101828]">
                        {(cat.revenue ?? cat.soldCount * cat.price).toLocaleString('fr-FR')} XOF
                      </td>
                      <td className="px-5 py-4 text-right space-x-1.5 whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => {
                            setSelectedEventId(cat.eventId);
                            setSelectedCategoryId(cat.id);
                            setActiveTab('tickets');
                          }}
                          className="px-2.5 py-1.5 rounded-lg border border-[#E4E7EC] text-xs font-semibold text-[#344054] hover:border-[#101828] hover:text-[#101828] transition-colors"
                        >
                          Voir tickets
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setTicketForm({
                              categoryId: cat.id,
                              quantity: '1',
                              buyerName: '',
                              buyerEmail: '',
                              buyerPhone: '',
                            });
                            setShowTicketModal(true);
                          }}
                          className="px-2.5 py-1.5 rounded-lg bg-orange-500 hover:bg-orange-600 text-white text-xs font-semibold transition-colors"
                        >
                          + Ticket
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setEditingCat(cat);
                            setCatForm({
                              eventId: cat.eventId,
                              name: cat.name,
                              description: cat.description || '',
                              price: String(cat.price),
                              quantity: String(cat.quantity),
                              maxPerUser: cat.maxPerUser ? String(cat.maxPerUser) : '',
                            });
                            setShowCatModal(true);
                          }}
                          className="p-2 rounded-lg text-[#475467] hover:text-orange-600 hover:bg-orange-50 transition-colors"
                          aria-label="Modifier"
                        >
                          <Edit3 className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          disabled={deletingCategoryId === cat.id}
                          onClick={() => handleDeleteCategory(cat)}
                          className="p-2 rounded-lg text-[#475467] hover:text-red-600 hover:bg-red-50 transition-colors disabled:opacity-50"
                          aria-label="Supprimer"
                        >
                          {deletingCategoryId === cat.id ? (
                            <Loader2 className="w-4 h-4 animate-spin text-red-600" />
                          ) : (
                            <Trash2 className="w-4 h-4" />
                          )}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* TAB 2: TICKETS */}
      {activeTab === 'tickets' && (
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-[#667085] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Rechercher par code (FZ-...), nom ou e-mail..."
                value={searchCode}
                onChange={(e) => setSearchCode(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-[#E4E7EC] bg-white text-sm focus:outline-none focus:border-orange-500"
              />
            </div>

            <select
              value={selectedCategoryId}
              onChange={(e) => setSelectedCategoryId(e.target.value)}
              className="px-4 py-2.5 rounded-xl border border-[#E4E7EC] bg-white text-sm focus:outline-none focus:border-orange-500"
            >
              <option value="">Toutes les catégories</option>
              {categories.map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {cat.event?.name ? `${cat.event.name} — ` : ''}{cat.name}
                </option>
              ))}
            </select>

            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="px-4 py-2.5 rounded-xl border border-[#E4E7EC] bg-white text-sm focus:outline-none focus:border-orange-500"
            >
              <option value="">Tous les statuts</option>
              <option value="valid">Valide (non utilisé)</option>
              <option value="used">Déjà utilisé</option>
              <option value="cancelled">Annulé</option>
            </select>
          </div>

          <div className="bg-white rounded-2xl border border-[#E4E7EC] overflow-hidden">
            {loading ? (
              <div className="py-16 flex flex-col items-center justify-center gap-2 text-[#667085]">
                <Loader2 className="w-6 h-6 animate-spin text-orange-500" />
                <span className="text-xs">Chargement des tickets...</span>
              </div>
            ) : filteredTickets.length === 0 ? (
              <div className="py-16 text-center text-sm text-[#667085]">Aucun ticket trouvé.</div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-sm">
                  <thead>
                    <tr className="bg-[#F9FAFB] border-b border-[#E4E7EC] text-xs uppercase tracking-wider text-[#667085]">
                      <th className="px-5 py-3.5 font-semibold">Code</th>
                      <th className="px-5 py-3.5 font-semibold">Événement / Catégorie</th>
                      <th className="px-5 py-3.5 font-semibold">Acheteur</th>
                      <th className="px-5 py-3.5 font-semibold">Utilisation</th>
                      <th className="px-5 py-3.5 font-semibold text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#F2F4F7]">
                    {filteredTickets.map((ticket) => (
                      <tr key={ticket.id} className="hover:bg-[#FAFAF9]">
                        <td className="px-5 py-4 font-mono font-bold text-[#101828]">{ticket.code}</td>
                        <td className="px-5 py-4">
                          <div className="font-semibold text-[#101828]">{ticket.event?.name}</div>
                          <div className="text-xs text-[#667085]">
                            {ticket.category?.name} ·{' '}
                            <span className="font-bold text-[#F5A524]">
                              {ticket.category?.price === 0 ? 'Gratuit' : `${ticket.category?.price} XOF`}
                            </span>
                          </div>
                        </td>
                        <td className="px-5 py-4">
                          <div className="text-[#101828] font-medium">{ticket.buyerName || '—'}</div>
                          <div className="text-xs text-[#667085]">{ticket.buyerEmail || ticket.buyerPhone || ''}</div>
                        </td>
                        <td className="px-5 py-4">
                          {ticket.status === 'valid' && (
                            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-[#ECFDF3] text-[#027A48]">
                              <CheckCircle2 className="w-3.5 h-3.5" />
                              Non utilisé (Valide)
                            </span>
                          )}
                          {ticket.status === 'used' && (
                            <div className="space-y-0.5">
                              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-orange-50 text-orange-700">
                                <AlertTriangle className="w-3.5 h-3.5" />
                                Déjà utilisé
                              </span>
                              {ticket.scannedAt && (
                                <p className="text-[11px] text-[#667085]">
                                  Le {new Date(ticket.scannedAt).toLocaleString('fr-FR')}
                                </p>
                              )}
                            </div>
                          )}
                          {ticket.status === 'cancelled' && (
                            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-[#FEF3F2] text-[#B42318]">
                              <XCircle className="w-3.5 h-3.5" />
                              Annulé
                            </span>
                          )}
                        </td>
                        <td className="px-5 py-4 text-right space-x-2 whitespace-nowrap">
                          <button
                            type="button"
                            onClick={() => setQrModalTicket(ticket)}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-[#E4E7EC] text-xs font-semibold text-[#344054] hover:border-orange-500 hover:text-orange-600"
                          >
                            <QrCode className="w-3.5 h-3.5" />
                            <span>QR</span>
                          </button>

                          {ticket.status !== 'cancelled' && (
                            <button
                              type="button"
                              disabled={sendingEmailTicketId === ticket.id || !ticket.buyerEmail}
                              onClick={() => handleSendTicketEmail(ticket)}
                              title={
                                ticket.buyerEmail
                                  ? `Envoyer le ticket à ${ticket.buyerEmail}`
                                  : 'Aucune adresse email acheteur'
                              }
                              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-[#E4E7EC] text-xs font-semibold text-[#344054] hover:border-emerald-600 hover:text-emerald-700 disabled:opacity-45 transition-colors"
                            >
                              {sendingEmailTicketId === ticket.id ? (
                                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                              ) : (
                                <Mail className="w-3.5 h-3.5" />
                              )}
                              <span>Envoyer mail</span>
                            </button>
                          )}

                          {ticket.status === 'valid' && (
                            <button
                              type="button"
                              disabled={updatingTicketId === ticket.id}
                              onClick={() => handleUpdateTicketStatus(ticket.id, 'used')}
                              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-[#101828] text-white text-xs font-semibold hover:bg-orange-600 disabled:opacity-50"
                            >
                              {updatingTicketId === ticket.id && <Loader2 className="w-3 h-3 animate-spin" />}
                              <span>Marquer utilisé</span>
                            </button>
                          )}
                          {ticket.status === 'used' && (
                            <button
                              type="button"
                              disabled={updatingTicketId === ticket.id}
                              onClick={() => handleUpdateTicketStatus(ticket.id, 'valid')}
                              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-[#E4E7EC] text-xs font-semibold text-[#344054] hover:bg-[#F2F4F7] disabled:opacity-50"
                            >
                              {updatingTicketId === ticket.id && <Loader2 className="w-3 h-3 animate-spin" />}
                              <span>Réactiver</span>
                            </button>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 3: QR SCANNER */}
      {activeTab === 'scanner' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-6 bg-white rounded-2xl border border-[#E4E7EC] p-6 space-y-5">
            <div className="flex items-center justify-between">
              <h2 className="font-display font-bold text-lg text-[#101828]">Scanner un ticket (QR Code)</h2>
              {!scanningCamera ? (
                <button
                  type="button"
                  onClick={startCameraScanner}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-orange-500 hover:bg-orange-600 text-white text-xs font-semibold"
                >
                  <Camera className="w-4 h-4" />
                  <span>Activer la caméra</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={stopCameraScanner}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#101828] text-white text-xs font-semibold"
                >
                  <CameraOff className="w-4 h-4" />
                  <span>Arrêter la caméra</span>
                </button>
              )}
            </div>

            <div
              id="qr-reader-region"
              className={`w-full rounded-xl overflow-hidden bg-[#0A0A0B] ${
                scanningCamera ? 'min-h-[280px]' : 'h-0'
              }`}
            />

            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleScanCode(manualCode, 'scan');
              }}
              className="space-y-3"
            >
              <label className="block text-xs font-semibold uppercase tracking-wider text-[#344054]">
                Ou saisir / coller le code du ticket
              </label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={manualCode}
                  onChange={(e) => setManualCode(e.target.value)}
                  placeholder="Ex: FZ-8F3A12B4 ou contenu JSON du QR"
                  className="flex-1 px-4 py-2.5 rounded-xl border border-[#E4E7EC] bg-[#F9FAFB] text-sm font-mono focus:bg-white focus:outline-none focus:border-orange-500"
                />
                <button
                  type="submit"
                  disabled={scanLoading || !manualCode.trim()}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-orange-500 hover:bg-orange-600 text-white text-xs font-semibold disabled:opacity-50"
                >
                  {scanLoading && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                  <span>{scanLoading ? 'Vérification...' : 'Valider l’entrée'}</span>
                </button>
              </div>

              <button
                type="button"
                disabled={scanLoading || !manualCode.trim()}
                onClick={() => handleScanCode(manualCode, 'verify')}
                className="text-xs font-semibold text-[#475467] hover:text-orange-600 underline"
              >
                Vérifier le statut sans marquer comme utilisé
              </button>
            </form>
          </div>

          <div className="lg:col-span-6 bg-white rounded-2xl border border-[#E4E7EC] p-6 flex flex-col justify-center">
            {scanLoading ? (
              <div className="text-center py-10 space-y-2 text-[#667085]">
                <Loader2 className="w-10 h-10 mx-auto animate-spin text-orange-500" />
                <p className="text-sm font-medium text-[#101828]">Vérification du ticket en cours...</p>
              </div>
            ) : !scanResult ? (
              <div className="text-center py-10 space-y-2 text-[#667085]">
                <QrCode className="w-12 h-12 mx-auto text-[#98A2B3]" />
                <p className="text-sm font-medium text-[#101828]">En attente de scan</p>
                <p className="text-xs">Scannez un QR code avec la caméra ou saisissez le code manuellement.</p>
              </div>
            ) : (
              <div
                className={`rounded-2xl p-6 border ${
                  scanResult.success
                    ? 'bg-[#ECFDF3] border-[#A6F4C5]'
                    : 'bg-[#FEF3F2] border-[#FECDCA]'
                } space-y-4`}
              >
                <div className="flex items-center gap-3">
                  {scanResult.success ? (
                    <CheckCircle2 className="w-8 h-8 text-[#027A48] flex-shrink-0" />
                  ) : (
                    <XCircle className="w-8 h-8 text-[#B42318] flex-shrink-0" />
                  )}
                  <div>
                    <h3
                      className={`font-display font-bold text-xl ${
                        scanResult.success ? 'text-[#027A48]' : 'text-[#B42318]'
                      }`}
                    >
                      {scanResult.success ? 'Accès autorisé' : 'Accès refusé'}
                    </h3>
                    <p className="text-sm text-[#344054] font-medium">{scanResult.message}</p>
                  </div>
                </div>

                {scanResult.ticket && (
                  <div className="bg-white/80 rounded-xl p-4 space-y-1.5 text-xs text-[#344054]">
                    <div>
                      <span className="font-semibold">Code :</span>{' '}
                      <span className="font-mono font-bold">{scanResult.ticket.code}</span>
                    </div>
                    <div>
                      <span className="font-semibold">Catégorie :</span>{' '}
                      {typeof scanResult.ticket.category === 'string'
                        ? scanResult.ticket.category
                        : scanResult.ticket.category?.name}
                    </div>
                    <div>
                      <span className="font-semibold">Événement :</span>{' '}
                      {scanResult.ticket.eventName || scanResult.ticket.event?.name}
                    </div>
                    {scanResult.ticket.buyerName && (
                      <div>
                        <span className="font-semibold">Titulaire :</span> {scanResult.ticket.buyerName}
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      )}

      {/* MODAL: CREATE/EDIT CATEGORY */}
      {showCatModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 space-y-5 shadow-2xl">
            <div className="flex items-center justify-between">
              <h3 className="font-display font-bold text-xl text-[#101828]">
                {editingCat ? 'Modifier la catégorie' : 'Nouvelle catégorie de ticket'}
              </h3>
              <button type="button" onClick={() => setShowCatModal(false)} className="p-1 text-[#667085]">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveCategory} className="space-y-4">
              {!editingCat && (
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-[#344054] mb-1">
                    Événement
                  </label>
                  <select
                    required
                    value={catForm.eventId}
                    onChange={(e) => setCatForm({ ...catForm, eventId: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#E4E7EC] text-sm"
                  >
                    <option value="">Sélectionner une émission ou un événement</option>
                    {events.map((ev) => (
                      <option key={ev.id} value={ev.id}>
                        [{ev.type === 'event' ? 'Événement' : 'Émission'}] {ev.name}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-[#344054] mb-1">
                  Nom de la catégorie (ex: VIP, Standard, Early Bird)
                </label>
                <input
                  type="text"
                  required
                  value={catForm.name}
                  onChange={(e) => setCatForm({ ...catForm, name: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#E4E7EC] text-sm"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-[#344054] mb-1">
                    Prix (XOF)
                  </label>
                  <input
                    type="number"
                    min="0"
                    required
                    value={catForm.price}
                    onChange={(e) => setCatForm({ ...catForm, price: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#E4E7EC] text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-[#344054] mb-1">
                    Quantité
                  </label>
                  <input
                    type="number"
                    min="1"
                    required
                    value={catForm.quantity}
                    onChange={(e) => setCatForm({ ...catForm, quantity: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#E4E7EC] text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-[#344054] mb-1">
                  Description (optionnel)
                </label>
                <textarea
                  rows={2}
                  value={catForm.description}
                  onChange={(e) => setCatForm({ ...catForm, description: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#E4E7EC] text-sm"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowCatModal(false)}
                  className="px-4 py-2.5 rounded-xl border border-[#E4E7EC] text-xs font-semibold text-[#475467]"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  disabled={savingCategory}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-orange-500 hover:bg-orange-600 text-white text-xs font-semibold disabled:opacity-50"
                >
                  {savingCategory && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                  <span>{savingCategory ? 'Enregistrement...' : 'Enregistrer'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: ISSUE TICKET */}
      {showTicketModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 space-y-5 shadow-2xl">
            <div className="flex items-center justify-between">
              <h3 className="font-display font-bold text-xl text-[#101828]">Créer un ticket</h3>
              <button type="button" onClick={() => setShowTicketModal(false)} className="p-1 text-[#667085]">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleIssueTickets} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-[#344054] mb-1">
                  Catégorie de ticket
                </label>
                <select
                  required
                  value={ticketForm.categoryId}
                  onChange={(e) => setTicketForm({ ...ticketForm, categoryId: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#E4E7EC] text-sm"
                >
                  <option value="">Sélectionner une catégorie</option>
                  {categories.map((cat) => (
                    <option key={cat.id} value={cat.id}>
                      {cat.event?.name} — {cat.name} ({cat.price} XOF)
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-[#344054] mb-1">
                    Nom du titulaire
                  </label>
                  <input
                    type="text"
                    required
                    value={ticketForm.buyerName}
                    onChange={(e) => setTicketForm({ ...ticketForm, buyerName: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#E4E7EC] text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-[#344054] mb-1">
                    Quantité
                  </label>
                  <input
                    type="number"
                    min="1"
                    max="100"
                    required
                    value={ticketForm.quantity}
                    onChange={(e) => setTicketForm({ ...ticketForm, quantity: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#E4E7EC] text-sm"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-[#344054] mb-1">
                    Email (optionnel)
                  </label>
                  <input
                    type="email"
                    value={ticketForm.buyerEmail}
                    onChange={(e) => setTicketForm({ ...ticketForm, buyerEmail: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#E4E7EC] text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-[#344054] mb-1">
                    Téléphone (optionnel)
                  </label>
                  <input
                    type="tel"
                    value={ticketForm.buyerPhone}
                    onChange={(e) => setTicketForm({ ...ticketForm, buyerPhone: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#E4E7EC] text-sm"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowTicketModal(false)}
                  className="px-4 py-2.5 rounded-xl border border-[#E4E7EC] text-xs font-semibold text-[#475467]"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  disabled={issuingTickets}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-orange-500 hover:bg-orange-600 text-white text-xs font-semibold disabled:opacity-50"
                >
                  {issuingTickets && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                  <span>{issuingTickets ? 'Génération...' : 'Générer'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: QR CODE PREVIEW */}
      {qrModalTicket && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-sm w-full p-6 text-center space-y-4 shadow-2xl">
            <div className="flex items-center justify-between">
              <h3 className="font-display font-bold text-lg text-[#101828]">Ticket QR Code</h3>
              <button type="button" onClick={() => setQrModalTicket(null)} className="p-1 text-[#667085]">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="text-xs text-[#475467]">
              <p className="font-semibold text-[#101828]">{qrModalTicket.event?.name}</p>
              <p>
                {qrModalTicket.category?.name} · {qrModalTicket.buyerName}
              </p>
            </div>

            <QrCodeDisplay
              value={qrModalTicket.qrCodeData || qrModalTicket.code}
              codeLabel={qrModalTicket.code}
              ticketInfo={{
                eventName: qrModalTicket.event?.name,
                eventImage: qrModalTicket.event?.image,
                eventType: qrModalTicket.event?.type,
                location: qrModalTicket.event?.location,
                startDate: qrModalTicket.event?.startDate,
                categoryName: qrModalTicket.category?.name,
                price: qrModalTicket.category?.price,
                buyerName: qrModalTicket.buyerName,
                buyerEmail: qrModalTicket.buyerEmail,
                status: qrModalTicket.status,
              }}
            />

            <div className="pt-2">
              <span
                className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold ${
                  qrModalTicket.status === 'valid'
                    ? 'bg-[#ECFDF3] text-[#027A48]'
                    : 'bg-orange-50 text-orange-700'
                }`}
              >
                {qrModalTicket.status === 'valid' ? 'Valide (non utilisé)' : 'Déjà utilisé'}
              </span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default function AdminTicketsPage() {
  return (
    <Suspense
      fallback={
        <div className="py-20 flex justify-center">
          <Loader2 className="w-7 h-7 animate-spin text-orange-500" />
        </div>
      }
    >
      <AdminTicketsContent />
    </Suspense>
  );
}
