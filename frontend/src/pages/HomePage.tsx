import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { ArrowRight, ArrowUpDown, Bot, Map as MapIcon, Navigation, ShieldCheck } from 'lucide-react';
import { ALL_STATIONS, METRO_LINES } from '@metromitra/shared';
import { api } from '../api/client';
import { StatusBadge } from '../components/StatusBadge';
import { LoadingState, ErrorState } from '../components/DataState';

export default function HomePage() {
  const navigate = useNavigate();
  const [origin, setOrigin] = useState('Maan');
  const [destination, setDestination] = useState('District Court, Pune');

  const statusQuery = useQuery({
    queryKey: ['pink-line-status'],
    queryFn: api.getPinkLineStatus
  });

  const handleQuickPlan = (e: React.FormEvent) => {
    e.preventDefault();
    navigate(
      `/planner?origin=${encodeURIComponent(origin)}&destination=${encodeURIComponent(destination)}`
    );
  };

  const swapStations = () => {
    setOrigin(destination);
    setDestination(origin);
  };

  return (
    <div className="space-y-8">
      {/* Hero / Quick Journey Bar */}
      <section className="rounded-2xl border border-[var(--mm-border)] bg-[#142238] p-6 text-white sm:p-8">
        <div className="grid gap-8 lg:grid-cols-12 lg:items-center">
          <div className="lg:col-span-7 space-y-4">
            <div className="flex flex-wrap items-center gap-4">
              <img
                src="/metromitra-logo.png"
                alt="MetroMitra AI — Pune Pink Line: A Better Way to Move Through Pune"
                className="h-24 w-auto max-w-full rounded-xl bg-white p-2.5 object-contain shadow-sm sm:h-28"
              />
              <div className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-xs font-medium text-[#20B8C5]">
                <ShieldCheck className="h-3.5 w-3.5" />
                PMRDA Pune Metro Line 3 · Verified Alignment
              </div>
            </div>
            <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
              A Better Way to Move Through Pune.
            </h1>
            <p className="max-w-2xl text-sm leading-relaxed text-slate-300 sm:text-base">
              MetroMitra AI delivers deterministic Pink Line route planning from Hinjawadi (Maan) to
              District Court, verified MahaMetro Line 1 &amp; 2 interchange guidance, last-mile
              estimates, and multilingual Gemini AI assistance in English, Marathi, and Hindi.
            </p>
            <div className="flex flex-wrap gap-3 pt-1">
              <Link
                to="/map"
                className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-white/10 px-4 py-2 text-sm font-medium text-white hover:bg-white/20"
              >
                <MapIcon className="h-4 w-4" />
                Explore Pink Line Map
              </Link>
              <Link
                to="/assistant"
                className="inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-white/20 px-4 py-2 text-sm font-medium text-white hover:bg-white/10"
              >
                <Bot className="h-4 w-4" />
                Ask Gemini Copilot
              </Link>
            </div>
          </div>

          {/* Quick Planner Card */}
          <form
            onSubmit={handleQuickPlan}
            className="lg:col-span-5 rounded-xl bg-[var(--mm-surface)] p-5 text-[var(--mm-text)] shadow-sm"
          >
            <h2 className="text-base font-bold">Quick Pink Line Journey</h2>
            <p className="mt-0.5 text-xs text-[var(--mm-text-secondary)]">
              Enter station names or aliases (e.g. SPPU, Civil Court, Balewadi Stadium)
            </p>
            <div className="mt-4 space-y-3">
              <div>
                <label htmlFor="quick-origin" className="block text-xs font-semibold mb-1">
                  Origin Station
                </label>
                <input
                  id="quick-origin"
                  list="pink-stations-datalist"
                  value={origin}
                  onChange={(e) => setOrigin(e.target.value)}
                  className="w-full min-h-[44px] rounded-lg border border-[var(--mm-border)] bg-[var(--mm-bg)] px-3 text-sm"
                  required
                />
              </div>
              <button
                type="button"
                onClick={swapStations}
                aria-label="Swap stations"
                className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg border border-[var(--mm-border)] px-3 text-sm font-medium hover:bg-[var(--mm-bg)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E83E8C]"
              >
                <ArrowUpDown className="h-4 w-4" aria-hidden="true" />
                Swap
              </button>
              <div>
                <label htmlFor="quick-dest" className="block text-xs font-semibold mb-1">
                  Destination Station
                </label>
                <input
                  id="quick-dest"
                  list="pink-stations-datalist"
                  value={destination}
                  onChange={(e) => setDestination(e.target.value)}
                  className="w-full min-h-[44px] rounded-lg border border-[var(--mm-border)] bg-[var(--mm-bg)] px-3 text-sm"
                  required
                />
              </div>
              <datalist id="pink-stations-datalist">
                {ALL_STATIONS.map((s) => (
                  <option key={s.id} value={s.name} />
                ))}
              </datalist>
              <button
                type="submit"
                className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-lg bg-[#E83E8C] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#d1327b]"
              >
                <Navigation className="h-4 w-4" />
                Plan Pink Line Route
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </form>
        </div>
      </section>

      {/* Corridor Status & Interchange Overview */}
      <section aria-labelledby="corridor-status-heading" className="space-y-4">
        <h2 id="corridor-status-heading" className="text-lg font-bold">
          Corridor Verification &amp; Network Separation
        </h2>

        {statusQuery.isLoading && <LoadingState message="Checking Pink Line corridor status..." />}
        {statusQuery.isError && (
          <ErrorState
            message={statusQuery.error.message}
            onRetry={() => void statusQuery.refetch()}
          />
        )}
        {statusQuery.data && !statusQuery.data.line?.verificationStatus && (
          <ErrorState
            message="Pink Line status data is incomplete."
            onRetry={() => void statusQuery.refetch()}
          />
        )}
        {statusQuery.data?.line?.verificationStatus && (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <div className="rounded-xl border border-[var(--mm-border)] bg-[var(--mm-surface)] p-5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wider text-[var(--mm-text-secondary)]">
                  Pink Line 3 (PMRDA)
                </span>
                <StatusBadge status={statusQuery.data.line.verificationStatus} />
              </div>
              <p className="mt-2 text-2xl font-bold">
                {statusQuery.data.totalStations} Stations (Pink)
              </p>
              <p className="mt-1 text-xs text-[var(--mm-text-secondary)]">
                {METRO_LINES.length} Pune Metro corridors supported ({ALL_STATIONS.length} total
                stations).
              </p>
            </div>

            <div className="rounded-xl border border-[var(--mm-border)] bg-[var(--mm-surface)] p-5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wider text-[var(--mm-text-secondary)]">
                  District Court Interchange
                </span>
                <StatusBadge status="OPERATIONAL_VERIFIED" />
              </div>
              <p className="mt-2 text-lg font-bold">MahaMetro Line 1 &amp; 2</p>
              <p className="mt-1 text-xs text-[var(--mm-text-secondary)]">
                Verified transfer hub connecting Pink Line 3 with Purple Line (PCMC–Swargate) and
                Aqua Line (Vanaz–Ramwadi).
              </p>
            </div>

            <div className="rounded-xl border border-[var(--mm-border)] bg-[var(--mm-surface)] p-5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wider text-[var(--mm-text-secondary)]">
                  Multilingual AI Copilot
                </span>
                <span className="rounded-full bg-[#20B8C5]/15 px-2.5 py-0.5 text-xs font-medium text-[#0E7490] dark:text-[#20B8C5]">
                  EN · हिं · मरा
                </span>
              </div>
              <p className="mt-2 text-lg font-bold">Grounded Tool Calling</p>
              <p className="mt-1 text-xs text-[var(--mm-text-secondary)]">
                Every AI response is validated against verified station and route engine outputs.
              </p>
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
