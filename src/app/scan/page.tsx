'use client';

import React, { useEffect, useState } from 'react';
import Cookies from 'js-cookie';
import { LogOut, ScanLine, Loader2 } from 'lucide-react';
import DashboardScanPage from '../dashboard/scan/page';

export default function DedicatedScannerSpacePage() {
  const [authorized, setAuthorized] = useState(false);

  useEffect(() => {
    const token = Cookies.get('managerToken');
    const role = localStorage.getItem('userRole');
    if (!token || (role !== 'scanner' && role !== 'admin')) {
      window.location.href = '/scan/login';
      return;
    }
    setAuthorized(true);
  }, []);

  const handleLogout = () => {
    Cookies.remove('managerToken', { path: '/' });
    document.cookie = 'managerToken=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;';
    localStorage.removeItem('managerId');
    localStorage.removeItem('userRole');
    window.location.href = '/scan/login';
  };

  if (!authorized) {
    return (
      <div className="min-h-screen bg-[#0D1117] text-white flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-emerald-400" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0D1117] text-white flex flex-col">
      {/* Dedicated Controller Header */}
      <header className="sticky top-0 z-30 h-16 bg-[#0A0A0B]/95 backdrop-blur border-b border-white/10 px-4 sm:px-6 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <img src="/logo.png" alt="Fazio Prod" className="w-8 h-8 object-contain" />
          <div className="flex items-center gap-2">
            <span className="font-bold text-base tracking-tight">
              Fazio<span className="text-orange-500">Prod</span>
            </span>
            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 text-[11px] font-semibold">
              <ScanLine className="w-3 h-3" />
              <span>Contrôleur</span>
            </span>
          </div>
        </div>

        <button
          type="button"
          onClick={handleLogout}
          className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-white/5 hover:bg-red-500/15 border border-white/15 hover:border-red-500/30 text-xs sm:text-sm font-semibold text-white/80 hover:text-red-300 transition-colors"
        >
          <LogOut className="w-4 h-4" />
          <span>Déconnexion</span>
        </button>
      </header>

      {/* Scanner Workspace */}
      <main className="flex-1 max-w-7xl w-full mx-auto">
        <DashboardScanPage />
      </main>
    </div>
  );
}
