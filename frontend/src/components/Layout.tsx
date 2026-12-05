import React, { useState } from 'react';
import { Link, NavLink, Outlet } from 'react-router-dom';
import {
  Accessibility,
  Bell,
  Bookmark,
  Bot,
  Compass,
  History,
  Info,
  Map as MapIcon,
  Menu,
  Moon,
  Navigation,
  Settings,
  Sun,
  TrainFront,
  Users,
  X
} from 'lucide-react';
import { useApp, type Language } from '../context/AppContext';

const PRIMARY_NAV = [
  { to: '/', label: 'Home', icon: TrainFront },
  { to: '/planner', label: 'Journey Planner', icon: Navigation },
  { to: '/map', label: 'Pink Line Map', icon: MapIcon },
  { to: '/stations', label: 'Stations', icon: Compass },
  { to: '/assistant', label: 'AI Copilot', icon: Bot },
  { to: '/alerts', label: 'Alerts', icon: Bell }
];

const SECONDARY_NAV = [
  { to: '/dashboard', label: 'Dashboard', icon: TrainFront },
  { to: '/journey-details', label: 'Journey Details', icon: Navigation },
  { to: '/last-mile', label: 'Last-Mile', icon: Compass },
  { to: '/crowd', label: 'Crowd Insights', icon: Users },
  { to: '/accessibility', label: 'Accessibility', icon: Accessibility },
  { to: '/history', label: 'Travel History', icon: History },
  { to: '/saved', label: 'Saved Routes', icon: Bookmark },
  { to: '/profile', label: 'Profile', icon: Settings },
  { to: '/preferences', label: 'Settings', icon: Settings },
  { to: '/login', label: 'Sign In', icon: Settings },
  { to: '/admin', label: 'Admin', icon: Info },
  { to: '/about', label: 'About', icon: Info }
];

const MOBILE_NAV = [
  { to: '/', label: 'Home', icon: TrainFront },
  { to: '/planner', label: 'Route', icon: Navigation },
  { to: '/map', label: 'Map', icon: MapIcon },
  { to: '/assistant', label: 'Ask AI', icon: Bot },
  { to: '/alerts', label: 'Updates', icon: Bell }
];

const LANG_LABELS: Record<Language, string> = {
  en: 'EN',
  hi: 'हिं',
  mr: 'मरा'
};

export function Layout() {
  const { language, setLanguage, theme, toggleTheme } = useApp();
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <div className="min-h-screen flex flex-col bg-[var(--mm-bg)] text-[var(--mm-text)]">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:absolute focus:z-50 focus:bg-[#E83E8C] focus:px-4 focus:py-2 focus:text-white"
      >
        Skip to main content
      </a>

      {/* Top Transit Header */}
      <header className="sticky top-0 z-40 border-b border-white/10 bg-[#142238] text-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6">
          <Link to="/" className="flex items-center gap-2.5 focus-visible:outline-2 focus-visible:outline-[#E83E8C]">
            <img
              src="/metromitra-logo.png"
              alt="MetroMitra AI — Pune Pink Line"
              className="h-10 w-auto max-w-[160px] rounded-lg bg-white px-2 py-1 object-contain"
            />
            <div className="hidden sm:block">
              <span className="block text-base font-bold tracking-tight">MetroMitra AI</span>
              <span className="block text-[11px] text-slate-300">Pune Metro Mobility</span>
            </div>
          </Link>

          {/* Desktop Primary Nav */}
          <nav aria-label="Primary navigation" className="hidden lg:flex items-center gap-1">
            {PRIMARY_NAV.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.to === '/'}
                  className={({ isActive }) =>
                    `inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                      isActive
                        ? 'bg-[#E83E8C] text-white'
                        : 'text-slate-200 hover:bg-white/10 hover:text-white'
                    }`
                  }
                >
                  <Icon className="h-4 w-4" aria-hidden="true" />
                  {item.label}
                </NavLink>
              );
            })}
          </nav>

          {/* Controls */}
          <div className="flex items-center gap-2">
            <div
              role="group"
              aria-label="Language selector"
              className="flex items-center rounded-lg border border-white/15 bg-white/5 p-0.5"
            >
              {(['en', 'hi', 'mr'] as Language[]).map((lang) => (
                <button
                  key={lang}
                  type="button"
                  onClick={() => setLanguage(lang)}
                  aria-pressed={language === lang}
                  className={`min-h-[32px] rounded-md px-2 text-xs font-semibold transition-colors ${
                    language === lang
                      ? 'bg-[#E83E8C] text-white'
                      : 'text-slate-300 hover:text-white'
                  }`}
                >
                  {LANG_LABELS[lang]}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={toggleTheme}
              aria-label={`Switch to ${theme === 'light' ? 'dark' : 'light'} mode`}
              className="inline-flex min-h-[36px] min-w-[36px] items-center justify-center rounded-lg border border-white/15 bg-white/5 text-slate-200 hover:bg-white/10"
            >
              {theme === 'light' ? <Moon className="h-4 w-4" /> : <Sun className="h-4 w-4" />}
            </button>

            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={mobileOpen}
              className="inline-flex min-h-[40px] min-w-[40px] items-center justify-center rounded-lg border border-white/15 bg-white/5 text-white lg:hidden"
            >
              {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {/* Desktop Secondary Strip */}
        <div className="hidden lg:block border-t border-white/10 bg-[#0F1B2D]">
          <nav
            aria-label="Secondary mobility tools"
            className="mx-auto flex max-w-7xl items-center gap-1 overflow-x-auto px-6 py-1.5"
          >
            {SECONDARY_NAV.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  `whitespace-nowrap rounded-md px-2.5 py-1 text-xs font-medium transition-colors ${
                    isActive
                      ? 'bg-white/15 text-[#20B8C5]'
                      : 'text-slate-300 hover:bg-white/5 hover:text-white'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>
        </div>

        {/* Mobile Drawer */}
        {mobileOpen && (
          <nav
            aria-label="Mobile navigation"
            className="border-t border-white/10 bg-[#142238] px-4 py-3 lg:hidden"
          >
            <div className="grid grid-cols-2 gap-2">
              {[...PRIMARY_NAV, ...SECONDARY_NAV].map((item) => {
                const Icon = item.icon;
                return (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    end={item.to === '/'}
                    onClick={() => setMobileOpen(false)}
                    className={({ isActive }) =>
                      `flex min-h-[44px] items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium ${
                        isActive
                          ? 'bg-[#E83E8C] text-white'
                          : 'bg-white/5 text-slate-200 hover:bg-white/10'
                      }`
                    }
                  >
                    <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span className="truncate">{item.label}</span>
                  </NavLink>
                );
              })}
            </div>
          </nav>
        )}
      </header>

      {/* Provenance Notice Bar */}
      <div className="border-b border-[var(--mm-border)] bg-[var(--mm-surface)] px-4 py-2 text-xs text-[var(--mm-text-secondary)]">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2">
          <span>
            <strong className="text-[#E83E8C]">Unified Pune Metro Network:</strong> MahaMetro
            Purple (L1) &amp; Aqua (L2) operational · PMRDA Pink (L3) modeled from verified alignment
            with District Court interchange.
          </span>
          <Link to="/about" className="font-medium text-[#20B8C5] hover:underline">
            Data Provenance &amp; Scope
          </Link>
        </div>
      </div>

      {/* Main Content */}
      <main id="main-content" className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 pb-24 sm:px-6 lg:pb-6">
        <Outlet />
      </main>

      {/* Footer */}
      <footer className="border-t border-[var(--mm-border)] bg-[var(--mm-surface)] px-4 py-6 text-xs text-[var(--mm-text-secondary)]">
        <div className="mx-auto flex max-w-7xl flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <div>
            <p className="font-semibold text-[var(--mm-text)]">
              MetroMitra AI — A Better Way to Move Through Pune.
            </p>
            <p>Built by Sandesh Barde · Powered by Google Gemini · Verified PMRDA Alignment</p>
          </div>
          <div className="flex flex-wrap gap-4">
            <Link to="/accessibility" className="hover:text-[var(--mm-text)]">
              Accessibility
            </Link>
            <Link to="/alerts" className="hover:text-[var(--mm-text)]">
              Service Status
            </Link>
            <Link to="/about" className="hover:text-[var(--mm-text)]">
              About &amp; Provenance
            </Link>
          </div>
        </div>
      </footer>

      <nav
        aria-label="Quick navigation"
        className="fixed inset-x-0 bottom-0 z-50 border-t border-[var(--mm-border)] bg-[var(--mm-surface)] pb-[env(safe-area-inset-bottom)] shadow-[0_-4px_16px_rgb(20_34_56_/_0.08)] lg:hidden"
      >
        <div className="mx-auto grid max-w-lg grid-cols-5">
          {MOBILE_NAV.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/'}
                className={({ isActive }) =>
                  `flex min-h-[56px] flex-col items-center justify-center gap-1 px-1 text-[10px] font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[#E83E8C] ${
                    isActive
                      ? 'text-[#E83E8C]'
                      : 'text-[var(--mm-text-secondary)] hover:text-[var(--mm-text)]'
                  }`
                }
              >
                <Icon className="h-5 w-5" aria-hidden="true" />
                <span>{item.label}</span>
              </NavLink>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
