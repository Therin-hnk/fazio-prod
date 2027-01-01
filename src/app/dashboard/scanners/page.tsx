'use client';

import React, { useCallback, useEffect, useState } from 'react';
import {
  UserPlus,
  Trash2,
  ShieldCheck,
  Copy,
  Check,
  Mail,
  Lock,
  User,
  Loader2,
  ExternalLink,
  ScanLine,
} from 'lucide-react';
import Swal from 'sweetalert2';

interface ScannerUser {
  id: string;
  email: string;
  firstName?: string | null;
  lastName?: string | null;
  role: string;
  createdAt: string;
}

export default function DashboardScannersPage() {
  const [scanners, setScanners] = useState<ScannerUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);

  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const fetchScanners = useCallback(async () => {
    const userId = localStorage.getItem('managerId');
    if (!userId) return;
    setLoading(true);
    try {
      const res = await fetch('/api/admin/scanners', {
        headers: { 'x-user-id': userId },
      });
      if (!res.ok) return;
      const data = await res.json();
      setScanners(Array.isArray(data.scanners) ? data.scanners : []);
    } catch {
      // Ignore
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchScanners();
  }, [fetchScanners]);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    const userId = localStorage.getItem('managerId');
    if (!userId) return;

    setSubmitting(true);
    try {
      const res = await fetch('/api/admin/scanners', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-user-id': userId,
        },
        body: JSON.stringify({ firstName, lastName, email, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        Swal.fire({
          title: 'Erreur',
          text: data.error || 'Impossible de créer ce contrôleur',
          icon: 'error',
        });
      } else {
        Swal.fire({
          title: 'Contrôleur ajouté',
          text: `${firstName} ${lastName} peut maintenant se connecter sur /scan/login.`,
          icon: 'success',
          timer: 3000,
          showConfirmButton: false,
        });
        setFirstName('');
        setLastName('');
        setEmail('');
        setPassword('');
        fetchScanners();
      }
    } catch {
      Swal.fire({ title: 'Erreur', text: 'Erreur réseau', icon: 'error' });
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (scanner: ScannerUser) => {
    const confirm = await Swal.fire({
      title: 'Supprimer ce contrôleur ?',
      text: `${scanner.firstName || ''} ${scanner.lastName || ''} (${scanner.email}) n'aura plus accès au scanner.`,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#ef4444',
      cancelButtonText: 'Annuler',
      confirmButtonText: 'Supprimer',
    });
    if (!confirm.isConfirmed) return;

    const userId = localStorage.getItem('managerId');
    if (!userId) return;

    try {
      const res = await fetch(
        `/api/admin/scanners?scannerId=${encodeURIComponent(scanner.id)}`,
        {
          method: 'DELETE',
          headers: { 'x-user-id': userId },
        }
      );
      if (res.ok) {
        setScanners((prev) => prev.filter((s) => s.id !== scanner.id));
        Swal.fire({
          title: 'Supprimé',
          icon: 'success',
          timer: 2000,
          showConfirmButton: false,
        });
      } else {
        const data = await res.json();
        Swal.fire({ title: 'Erreur', text: data.error || 'Suppression échouée', icon: 'error' });
      }
    } catch {
      Swal.fire({ title: 'Erreur', text: 'Erreur réseau', icon: 'error' });
    }
  };

  const copyLoginLink = () => {
    const url = `${window.location.origin}/scan/login`;
    navigator.clipboard.writeText(url);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2500);
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-semibold mb-2">
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>Équipe d&apos;accueil & Contrôle d&apos;accès</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold text-[#101828]">
            Gestion des Contrôleurs (Scan)
          </h1>
          <p className="text-sm text-[#667085] mt-1">
            Ajoutez manuellement les agents chargés de scanner les tickets à l&apos;entrée. Ils accèdent uniquement à leur espace dédié.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={copyLoginLink}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white border border-[#D0D5DD] hover:border-[#101828] text-sm font-semibold text-[#344054] transition-colors"
          >
            {copiedLink ? <Check className="w-4 h-4 text-emerald-600" /> : <Copy className="w-4 h-4" />}
            <span>{copiedLink ? 'Lien copié !' : 'Copier lien contrôleur (/scan/login)'}</span>
          </button>
          <a
            href="/scan/login"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#0A0A0B] hover:bg-emerald-700 text-white text-sm font-semibold transition-colors"
          >
            <ScanLine className="w-4 h-4" />
            <span>Ouvrir l&apos;espace scan</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </a>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Form: Add Controller */}
        <div className="lg:col-span-5">
          <div className="bg-white rounded-2xl border border-[#E4E7EC] p-6 shadow-xs space-y-5">
            <div className="flex items-center gap-2.5">
              <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-700 flex items-center justify-center">
                <UserPlus className="w-5 h-5" />
              </div>
              <div>
                <h2 className="font-bold text-base text-[#101828]">Ajouter un contrôleur</h2>
                <p className="text-xs text-[#667085]">Création manuelle d&apos;accès scan uniquement</p>
              </div>
            </div>

            <form onSubmit={handleCreate} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[#344054] mb-1">Prénom</label>
                  <div className="relative">
                    <User className="w-4 h-4 text-[#98A2B3] absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      required
                      value={firstName}
                      onChange={(e) => setFirstName(e.target.value)}
                      placeholder="Jean"
                      className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-[#D0D5DD] bg-white text-[#101828] text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#344054] mb-1">Nom</label>
                  <input
                    type="text"
                    required
                    value={lastName}
                    onChange={(e) => setLastName(e.target.value)}
                    placeholder="Dupont"
                    className="w-full px-3 py-2.5 rounded-xl border border-[#D0D5DD] bg-white text-[#101828] text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#344054] mb-1">
                  Adresse email de connexion
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-[#98A2B3] absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="controleur@fazioprod.com"
                    className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-[#D0D5DD] bg-white text-[#101828] text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#344054] mb-1">
                  Mot de passe (min. 6 caractères)
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-[#98A2B3] absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="password"
                    required
                    minLength={6}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-[#D0D5DD] bg-white text-[#101828] text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full inline-flex items-center justify-center gap-2 py-3 rounded-xl bg-[#0A0A0B] hover:bg-emerald-700 text-white font-semibold text-sm disabled:opacity-50 transition-colors"
              >
                {submitting ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Création...</span>
                  </>
                ) : (
                  <>
                    <UserPlus className="w-4 h-4" />
                    <span>Créer le compte contrôleur</span>
                  </>
                )}
              </button>
            </form>
          </div>
        </div>

        {/* List: Existing Controllers */}
        <div className="lg:col-span-7">
          <div className="bg-white rounded-2xl border border-[#E4E7EC] p-6 shadow-xs space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-bold text-base text-[#101828]">
                Contrôleurs actifs ({scanners.length})
              </h2>
            </div>

            {loading ? (
              <div className="py-12 flex justify-center">
                <Loader2 className="w-6 h-6 animate-spin text-emerald-600" />
              </div>
            ) : scanners.length === 0 ? (
              <div className="py-12 text-center text-sm text-[#667085] border border-dashed border-[#E4E7EC] rounded-xl">
                Aucun contrôleur ajouté pour le moment. Utilisez le formulaire à gauche pour en créer un.
              </div>
            ) : (
              <div className="divide-y divide-[#F2F4F7]">
                {scanners.map((scanner) => (
                  <div
                    key={scanner.id}
                    className="py-3.5 flex items-center justify-between gap-4"
                  >
                    <div className="min-w-0">
                      <p className="font-semibold text-sm text-[#101828] truncate">
                        {scanner.firstName} {scanner.lastName}
                      </p>
                      <p className="text-xs text-[#667085] truncate">{scanner.email}</p>
                      <p className="text-[11px] text-[#98A2B3] mt-0.5">
                        Ajouté le {new Date(scanner.createdAt).toLocaleDateString('fr-FR')}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleDelete(scanner)}
                      title="Supprimer ce contrôleur"
                      className="p-2 rounded-lg text-[#667085] hover:text-red-600 hover:bg-red-50 transition-colors shrink-0"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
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
