'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  LayoutDashboard,
  Tv2,
  Calendar,
  FolderKanban,
  Layers,
  Users,
  Trophy,
  Building2,
  Megaphone,
  Ticket,
  ScanLine,
  UserCheck,
  LogOut,
  X,
} from 'lucide-react';
import Swal from 'sweetalert2';
import Cookies from 'js-cookie';

interface NavItem {
  label: string;
  href: string;
  key: string;
  icon: (isActive: boolean) => React.ReactNode;
}

const Sidebar = ({ onClose }: { onClose?: () => void }) => {
  const pathname = usePathname();
  const [role, setRole] = useState<string | null>(null);
  const [allowedNavItems, setAllowedNavItems] = useState<NavItem[]>([]);

  const roleNavItems: Record<string, string[]> = {
    admin: [
      'dashboard',
      'emission',
      'evenement',
      'tournament',
      'participant',
      'phase',
      'organizations',
      'advertissements',
      'tickets',
      'scan',
      'scanners',
      'classement',
    ],
  };

  const navItems: NavItem[] = [
    {
      label: 'Tableau de bord',
      href: '/dashboard',
      key: 'dashboard',
      icon: (isActive) => (
        <LayoutDashboard
          className={isActive ? 'text-white' : 'text-white/60'}
          size={18}
          aria-hidden="true"
        />
      ),
    },
    {
      label: 'Émissions',
      href: '/dashboard/emissions',
      key: 'emission',
      icon: (isActive) => (
        <Tv2
          className={isActive ? 'text-white' : 'text-white/60'}
          size={18}
          aria-hidden="true"
        />
      ),
    },
    {
      label: 'Événements',
      href: '/dashboard/evenements',
      key: 'evenement',
      icon: (isActive) => (
        <Calendar
          className={isActive ? 'text-white' : 'text-white/60'}
          size={18}
          aria-hidden="true"
        />
      ),
    },
    {
      label: 'Catégories',
      href: '/dashboard/tournaments',
      key: 'tournament',
      icon: (isActive) => (
        <FolderKanban
          className={isActive ? 'text-white' : 'text-white/60'}
          size={18}
          aria-hidden="true"
        />
      ),
    },
    {
      label: 'Phases',
      href: '/dashboard/phases',
      key: 'phase',
      icon: (isActive) => (
        <Layers
          className={isActive ? 'text-white' : 'text-white/60'}
          size={18}
          aria-hidden="true"
        />
      ),
    },
    {
      label: 'Participants',
      href: '/dashboard/participants',
      key: 'participant',
      icon: (isActive) => (
        <Users
          className={isActive ? 'text-white' : 'text-white/60'}
          size={18}
          aria-hidden="true"
        />
      ),
    },
    {
      label: 'Classements',
      href: '/dashboard/classements',
      key: 'classement',
      icon: (isActive) => (
        <Trophy
          className={isActive ? 'text-white' : 'text-white/60'}
          size={18}
          aria-hidden="true"
        />
      ),
    },
    {
      label: 'Organisations',
      href: '/dashboard/organizations',
      key: 'organizations',
      icon: (isActive) => (
        <Building2
          className={isActive ? 'text-white' : 'text-white/60'}
          size={18}
          aria-hidden="true"
        />
      ),
    },
    {
      label: 'Publicités',
      href: '/dashboard/advertissements',
      key: 'advertissements',
      icon: (isActive) => (
        <Megaphone
          className={isActive ? 'text-white' : 'text-white/60'}
          size={18}
          aria-hidden="true"
        />
      ),
    },
    {
      label: 'Tickets & Scan QR',
      href: '/dashboard/tickets',
      key: 'tickets',
      icon: (isActive) => (
        <Ticket
          className={isActive ? 'text-white' : 'text-white/60'}
          size={18}
          aria-hidden="true"
        />
      ),
    },
    {
      label: 'Scanner Entrée',
      href: '/dashboard/scan',
      key: 'scan',
      icon: (isActive) => (
        <ScanLine
          className={isActive ? 'text-white' : 'text-white/60'}
          size={18}
          aria-hidden="true"
        />
      ),
    },
    {
      label: 'Contrôleurs',
      href: '/dashboard/scanners',
      key: 'scanners',
      icon: (isActive) => (
        <UserCheck
          className={isActive ? 'text-white' : 'text-white/60'}
          size={18}
          aria-hidden="true"
        />
      ),
    },
  ];

  useEffect(() => {
    const currentRole = localStorage.getItem('userRole');
    const filteredNavItems =
      currentRole && roleNavItems[currentRole]
        ? navItems.filter((item) => roleNavItems[currentRole].includes(item.key))
        : [];
    setRole(currentRole);
    setAllowedNavItems(filteredNavItems);
  }, []);

  useEffect(() => {
    const token = Cookies.get('managerToken');
    if (!token && pathname !== '/dashboard/login') {
      window.location.href = '/dashboard/login';
      return;
    }
    const currentRole = localStorage.getItem('userRole');
    if (currentRole === 'scanner') {
      window.location.href = '/scan';
    }
  }, [pathname]);

  const handleLogout = async () => {
    try {
      Swal.fire({
        title: 'Déconnexion réussie',
        icon: 'success',
        position: 'top-end',
        toast: true,
        showConfirmButton: false,
        timer: 3000,
        timerProgressBar: true,
        width: '400px',
      });
      document.cookie = 'managerToken=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;';
      localStorage.removeItem('managerId');
      localStorage.removeItem('userRole');
      window.location.href = '/dashboard/login';
    } catch {
      Swal.fire({
        title: 'Erreur',
        text: 'Échec de la déconnexion. Veuillez réessayer.',
        icon: 'error',
        position: 'top-end',
        toast: true,
        showConfirmButton: false,
        timer: 3000,
        timerProgressBar: true,
        width: '400px',
      });
    }
  };

  if (!role || !roleNavItems[role]) {
    return (
      <div className="w-64 h-full bg-[#0A0A0B] border-r border-white/10 flex items-center justify-center p-6">
        <p className="text-white/60 text-xs text-center leading-relaxed">
          Accès non autorisé. Veuillez vous reconnecter.
        </p>
      </div>
    );
  }

  return (
    <div className="w-64 h-full bg-[#0A0A0B] border-r border-white/10 flex flex-col text-white">
      {/* Mobile Close */}
      <div className="lg:hidden flex items-center justify-between px-4 py-3 border-b border-white/10">
        <span className="text-[11px] font-semibold uppercase tracking-[0.18em] text-white/50">
          Navigation
        </span>
        <button
          type="button"
          onClick={onClose}
          className="p-1.5 rounded-lg text-white/70 hover:text-white hover:bg-white/10 transition-colors"
          aria-label="Fermer la barre de navigation"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Navigation Links */}
      <nav
        className="flex-1 overflow-y-auto px-3 py-5 space-y-1"
        role="navigation"
        aria-label="Menu principal"
      >
        {allowedNavItems.map((item) => {
          const isActive = pathname === item.href;

          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={onClose}
              aria-label={`Naviguer vers ${item.label}`}
              className={`flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 ${
                isActive
                  ? 'bg-orange-500 text-white shadow-lg shadow-orange-500/20 font-semibold'
                  : 'text-white/70 hover:text-white hover:bg-white/5'
              }`}
            >
              <span className="flex-shrink-0">{item.icon(isActive)}</span>
              <span className="truncate">{item.label}</span>
            </Link>
          );
        })}
      </nav>

      {/* Logout Button */}
      <div className="p-3 border-t border-white/10">
        <button
          type="button"
          onClick={handleLogout}
          aria-label="Se déconnecter"
          className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-xs font-semibold text-white/80 hover:text-white bg-white/5 hover:bg-red-500/20 border border-white/10 hover:border-red-500/40 transition-all duration-200"
        >
          <LogOut className="w-4 h-4" />
          <span>Déconnexion</span>
        </button>
      </div>
    </div>
  );
};

export default Sidebar;
