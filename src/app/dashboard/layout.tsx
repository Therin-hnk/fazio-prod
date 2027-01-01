'use client';

import { useEffect, useState, useMemo } from 'react';
import { usePathname } from 'next/navigation';
import Topbar from './components/Topbar';
import Sidebar from './components/Sidebar';

const HIDDEN_LAYOUT_PATHS = ['/dashboard/login'];

export default function AuthenticatedLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [isSmallScreen, setIsSmallScreen] = useState(false);
  const pathname = usePathname();

  const isHiddenLayout = useMemo(
    () => HIDDEN_LAYOUT_PATHS.some((path) => pathname?.startsWith(path)),
    [pathname]
  );

  useEffect(() => {
    const checkIfSmallScreen = () => {
      setIsSmallScreen(window.innerWidth < 1024);
    };
    checkIfSmallScreen();
    window.addEventListener('resize', checkIfSmallScreen);
    return () => window.removeEventListener('resize', checkIfSmallScreen);
  }, []);

  if (isHiddenLayout) {
    return <>{children}</>;
  }

  return (
    <div className="bg-[#FAFAF9] min-h-screen flex flex-col text-[#101828]">
      {/* Fixed Dark Topbar */}
      <div className="fixed top-0 left-0 right-0 h-16 z-30">
        <Topbar
          onMenuToggle={() => setSidebarOpen((prev) => !prev)}
          isMobile={isSmallScreen}
        />
      </div>

      <div className="flex flex-1 pt-16 overflow-hidden">
        {/* Sidebar */}
        <aside
          className={`
            ${isSmallScreen ? 'fixed inset-y-0 left-0 top-16 z-30' : 'fixed left-0 top-16 z-20'}
            ${sidebarOpen || !isSmallScreen ? 'translate-x-0' : '-translate-x-full'}
            w-64 h-[calc(100vh-4rem)] transition-transform duration-300 ease-in-out lg:translate-x-0
          `}
        >
          <Sidebar onClose={() => setSidebarOpen(false)} />
        </aside>

        {/* Mobile Overlay */}
        {isSmallScreen && sidebarOpen && (
          <div
            className="fixed inset-0 top-16 bg-black/60 backdrop-blur-xs z-20"
            onClick={() => setSidebarOpen(false)}
            aria-hidden="true"
          />
        )}

        {/* Main Workspace */}
        <main
          className={`flex-1 flex flex-col min-w-0 overflow-y-auto transition-all duration-300 ${
            isSmallScreen ? 'ml-0' : 'ml-64'
          }`}
        >
          <div className="flex-1 p-4 sm:p-6 lg:p-8 max-w-[1600px] w-full mx-auto">
            {children}
          </div>

          <footer className="border-t border-[#E4E7EC] bg-white/80 py-3.5 px-6 text-xs text-[#667085] flex items-center justify-between">
            <span suppressHydrationWarning>© {new Date().getFullYear()} Fazio Prod — Espace Administrateur</span>
            <span className="hidden sm:inline">Gestion des émissions & votes</span>
          </footer>
        </main>
      </div>
    </div>
  );
}
