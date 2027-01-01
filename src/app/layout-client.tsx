'use client';

import { ReactNode, useMemo, useEffect, useState } from 'react';
import { usePathname } from 'next/navigation';
import Link from 'next/link';
import { Menu, X, ShieldCheck, ArrowUp } from 'lucide-react';
import { isFestiveSeason } from './lib/isFestiveSeason';

const HIDDEN_LAYOUT_PATHS = ['/dashboard', '/scan'];
const SITE_NAME = 'Fazio Prod';

export function PublicLayout({ children }: { children?: ReactNode }) {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [festive, setFestive] = useState(false);
  const [activeHash, setActiveHash] = useState('');

  const isHiddenLayout = useMemo(
    () =>
      HIDDEN_LAYOUT_PATHS.some((path) => pathname?.startsWith(path)) &&
      pathname !== '/dashboard/login',
    [pathname]
  );

  const isHomePage = pathname === '/';

  useEffect(() => {
    setFestive(isFestiveSeason());
    const syncHash = () => {
      setActiveHash(window.location.hash || '');
    };
    syncHash();
    const handleScroll = () => {
      setScrolled(window.scrollY > 36);
      if (pathname === '/') {
        const evenementsEl = document.getElementById('evenements');
        const emissionsEl = document.getElementById('emissions');
        if (evenementsEl && evenementsEl.getBoundingClientRect().top <= 140) {
          setActiveHash('#evenements');
        } else if (emissionsEl && emissionsEl.getBoundingClientRect().top <= 140) {
          setActiveHash('#emissions');
        } else {
          setActiveHash('');
        }
      }
    };
    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener('hashchange', syncHash);
    return () => {
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('hashchange', syncHash);
    };
  }, [pathname]);

  if (isHiddenLayout) return null;

  const isNavActive = (href: string) => {
    if (href === '/') {
      return pathname === '/' && activeHash !== '#emissions' && activeHash !== '#evenements';
    }
    if (href === '/#emissions') {
      return (pathname === '/' && activeHash === '#emissions') || Boolean(pathname?.startsWith('/emissions'));
    }
    if (href === '/#evenements') {
      return pathname === '/' && activeHash === '#evenements';
    }
    return Boolean(pathname?.startsWith(href));
  };

  const navLinks = [
    { href: '/', label: 'Accueil' },
    { href: '/#emissions', label: 'Émissions' },
    { href: '/#evenements', label: 'Événements' },
    { href: '/tickets', label: 'Tickets' },
    { href: '/nominee', label: 'Espace Nominé' },
    { href: '/contact', label: 'Contact' },
  ];

  // Transparent over hero on homepage before scroll (Shine a Light),
  // solid deep slate/noir with glass blur on scroll or inner pages (Zekin).
  const isTransparent = isHomePage && !scrolled && !mobileMenuOpen;

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        isTransparent
          ? 'bg-gradient-to-b from-black/70 via-black/35 to-transparent border-b border-white/10'
          : 'bg-[#0A0A0B]/95 backdrop-blur-xl border-b border-white/10 shadow-[0_8px_30px_rgba(0,0,0,0.22)]'
      }`}
      role="banner"
    >
      <nav
        className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between h-16 lg:h-[72px]"
        aria-label="Navigation principale"
      >
        {festive && (
          <style>{`
            @keyframes festiveLogoFloat {
              0%, 100% {
                transform: translateY(0) rotate(0deg) scale(1);
                filter: drop-shadow(0 0 8px rgba(249, 115, 22, 0.55));
              }
              50% {
                transform: translateY(-2px) rotate(-3deg) scale(1.05);
                filter: drop-shadow(0 0 14px rgba(239, 68, 68, 0.75));
              }
            }
            .festive-logo-anim {
              animation: festiveLogoFloat 2.8s ease-in-out infinite;
            }
          `}</style>
        )}

        {/* Logo */}
        <Link
          href="/"
          onClick={() => setActiveHash('')}
          className="relative flex items-center gap-2.5 flex-shrink-0 group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-500/50 rounded-lg"
          aria-label={`${SITE_NAME} — Accueil`}
        >
          <div className="relative">
            <img
              src="/logo.png"
              alt={SITE_NAME}
              className={`w-10 h-10 object-contain transition-transform duration-300 group-hover:scale-105 ${
                festive ? 'festive-logo-anim' : ''
              }`}
            />
            {festive && (
              <img
                src="/images/festive/santa-hat.svg"
                alt=""
                aria-hidden="true"
                className="pointer-events-none absolute -top-3 -left-2 w-6 h-6 -rotate-12 drop-shadow-md"
              />
            )}
          </div>
          <span className="font-display font-extrabold text-lg lg:text-xl tracking-tight text-white">
            Fazio<span className="text-orange-500">Prod</span>
          </span>
        </Link>

        {/* Desktop Navigation */}
        <div className="hidden lg:flex items-center gap-1">
          {navLinks.map((link) => {
            const isActive = isNavActive(link.href);

            return (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setActiveHash(link.href.startsWith('/#') ? link.href.slice(1) : '')}
                className={`relative px-3.5 py-2 rounded-lg text-[13px] font-medium uppercase tracking-[0.08em] transition-all duration-200 ${
                  isActive
                    ? 'text-white bg-white/10'
                    : 'text-white/75 hover:text-white hover:bg-white/5'
                }`}
              >
                {link.label}
                {isActive && (
                  <span className="absolute bottom-1 left-3.5 right-3.5 h-[2px] bg-orange-500 rounded-full" />
                )}
              </Link>
            );
          })}
        </div>

        {/* Right Actions */}
        <div className="flex items-center gap-2.5">
          <Link
            href="/dashboard/login"
            className="hidden sm:inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold tracking-wide bg-orange-500 hover:bg-orange-600 text-white shadow-lg shadow-orange-500/20 transition-all duration-200 active:translate-y-px"
          >
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>Espace Admin</span>
          </Link>

          {/* Mobile Menu Button */}
          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            className="lg:hidden p-2 rounded-lg text-white hover:bg-white/10 border border-white/15 transition-colors"
            aria-expanded={mobileMenuOpen}
            aria-controls="mobile-menu"
            aria-label={mobileMenuOpen ? 'Fermer le menu' : 'Ouvrir le menu'}
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </nav>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div
          id="mobile-menu"
          className="lg:hidden bg-[#0A0A0B]/98 backdrop-blur-2xl border-t border-white/10 px-4 pt-3 pb-6 space-y-1.5"
          role="navigation"
          aria-label="Menu mobile"
        >
          {navLinks.map((link) => {
            const isActive = isNavActive(link.href);

            return (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => {
                  setActiveHash(link.href.startsWith('/#') ? link.href.slice(1) : '');
                  setMobileMenuOpen(false);
                }}
                className={`block px-4 py-3 rounded-xl text-sm font-medium uppercase tracking-wider transition-colors ${
                  isActive
                    ? 'bg-orange-500/15 text-orange-400 border border-orange-500/30'
                    : 'text-white/80 hover:text-white hover:bg-white/5'
                }`}
              >
                {link.label}
              </Link>
            );
          })}
          <div className="pt-3 mt-3 border-t border-white/10">
            <Link
              href="/dashboard/login"
              onClick={() => setMobileMenuOpen(false)}
              className="flex items-center justify-center gap-1.5 w-full px-3 py-2.5 rounded-xl text-xs font-semibold bg-orange-500 text-white hover:bg-orange-600"
            >
              <ShieldCheck className="w-3.5 h-3.5" />
              Espace Admin
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}

export function Footer() {
  const pathname = usePathname();
  const [festive, setFestive] = useState(false);

  useEffect(() => {
    setFestive(isFestiveSeason());
  }, []);

  const isHiddenLayout = useMemo(
    () =>
      HIDDEN_LAYOUT_PATHS.some((path) => pathname?.startsWith(path)) &&
      pathname !== '/dashboard/login',
    [pathname]
  );

  if (isHiddenLayout) return null;

  const currentYear = new Date().getFullYear();

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer className="bg-[#0A0A0B] text-white relative overflow-hidden border-t border-white/10" role="contentinfo">
      {/* Subtle atmospheric glow (Shine a Light + Zekin warmth) */}
      <div
        className="pointer-events-none absolute -top-40 left-1/2 -translate-x-1/2 w-[720px] h-[360px] rounded-full bg-orange-500/10 blur-[140px]"
        aria-hidden="true"
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative py-14 lg:py-20">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10 lg:gap-12 mb-12">
          {/* Brand Column */}
          <div className="space-y-5">
            <Link href="/" className="relative inline-flex items-center gap-2.5" aria-label={`${SITE_NAME} — Accueil`}>
              <div className="relative">
                <img
                  src="/logo.png"
                  alt={SITE_NAME}
                  className={`w-10 h-10 object-contain ${festive ? 'festive-logo-anim' : ''}`}
                />
                {festive && (
                  <img
                    src="/images/festive/santa-hat.svg"
                    alt=""
                    aria-hidden="true"
                    className="pointer-events-none absolute -top-3 -left-2 w-6 h-6 -rotate-12 drop-shadow-md"
                  />
                )}
              </div>
              <span className="font-display font-extrabold text-xl tracking-tight text-white">
                Fazio<span className="text-orange-500">Prod</span>
              </span>
            </Link>
            <p className="text-sm text-white/65 leading-relaxed max-w-xs">
              Plateforme événementielle et de vote en ligne au Bénin. Révéler les talents, sublimer la culture et connecter les audiences.
            </p>
            <div className="flex items-center gap-2.5">
              <span className="px-3 py-1 rounded-full text-[11px] font-medium bg-white/5 border border-white/15 text-white/80">
                🇧🇯 Bénin
              </span>
              <span className="px-3 py-1 rounded-full text-[11px] font-medium bg-white/5 border border-white/15 text-white/80">
                #Culture & Talents
              </span>
            </div>
          </div>

          {/* Navigation */}
          <div className="space-y-4">
            <h3 className="text-xs font-semibold uppercase tracking-[0.18em] text-white/50">
              Navigation
            </h3>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link href="/" className="text-white/75 hover:text-orange-400 transition-colors">
                  Accueil
                </Link>
              </li>
              <li>
                <Link href="/#emissions" className="text-white/75 hover:text-orange-400 transition-colors">
                  Émissions & Concours
                </Link>
              </li>
              <li>
                <Link href="/#evenements" className="text-white/75 hover:text-orange-400 transition-colors">
                  Événements
                </Link>
              </li>
              <li>
                <Link href="/tickets" className="text-white/75 hover:text-orange-400 transition-colors">
                  Billetterie & Tickets
                </Link>
              </li>
              <li>
                <Link href="/tickets/verify" className="text-white/75 hover:text-orange-400 transition-colors">
                  Vérifier / Retrouver un ticket
                </Link>
              </li>
              <li>
                <Link href="/contact" className="text-white/75 hover:text-orange-400 transition-colors">
                  Contact & FAQ
                </Link>
              </li>
            </ul>
          </div>

          {/* Espaces */}
          <div className="space-y-4">
            <h3 className="text-xs font-semibold uppercase tracking-[0.18em] text-white/50">
              Espaces dédiés
            </h3>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link href="/nominee" className="text-white/75 hover:text-orange-400 transition-colors">
                  Espace des nominés
                </Link>
              </li>
              <li>
                <Link href="/dashboard/login" className="text-white/75 hover:text-orange-400 transition-colors">
                  Espace administrateur
                </Link>
              </li>
              <li>
                <Link href="/#stats" className="text-white/75 hover:text-orange-400 transition-colors">
                  Audience & Chiffres
                </Link>
              </li>
            </ul>
          </div>

          {/* Contact */}
          <div className="space-y-4">
            <h3 className="text-xs font-semibold uppercase tracking-[0.18em] text-white/50">
              Contact
            </h3>
            <ul className="space-y-2.5 text-sm text-white/75">
              <li>Cotonou, Littoral — Bénin</li>
              <li>
                <Link href="/contact" className="inline-flex items-center gap-2 text-orange-400 hover:text-orange-300 font-medium transition-colors">
                  Organiser un événement →
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="pt-8 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-white/50">
          <p>© {currentYear} {SITE_NAME}. Tous droits réservés.</p>
          <div className="flex items-center gap-4">
            <span>Conçu pour les talents africains</span>
            <button
              type="button"
              onClick={scrollToTop}
              aria-label="Retour en haut"
              className="w-9 h-9 rounded-full border border-white/20 flex items-center justify-center text-white/75 hover:text-white hover:border-orange-500 hover:bg-orange-500/15 transition-all duration-200"
            >
              <ArrowUp className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
}
