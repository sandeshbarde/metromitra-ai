import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { Bookmark, Bot, Compass, History, Map as MapIcon, Navigation } from 'lucide-react';
import { api } from '../api/client';
import { useApp } from '../context/AppContext';
import { StatusBadge } from '../components/StatusBadge';
import { LoadingState, ErrorState } from '../components/DataState';

export default function DashboardPage() {
  const { authSession, savedRoutes, history } = useApp();
  const statusQuery = useQuery({
    queryKey: ['pink-line-status'],
    queryFn: api.getPinkLineStatus
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold">Mobility Dashboard</h1>
          <p className="text-sm text-[var(--mm-text-secondary)]">
            Welcome{authSession?.user.displayName ? `, ${authSession.user.displayName}` : ''}. Access
            Pink Line route planning, District Court interchanges, and recent commutes.
          </p>
        </div>
        <Link
          to="/planner"
          className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-[#E83E8C] px-4 py-2 text-sm font-semibold text-white hover:bg-[#d1327b]"
        >
          <Navigation className="h-4 w-4" />
          New Journey
        </Link>
      </div>

      {statusQuery.isLoading && <LoadingState message="Loading corridor summary..." />}
      {statusQuery.isError && (
        <ErrorState message={statusQuery.error.message} onRetry={() => void statusQuery.refetch()} />
      )}
      {statusQuery.data && !statusQuery.data.line?.verificationStatus && (
        <ErrorState
          message="Pink Line status data is incomplete."
          onRetry={() => void statusQuery.refetch()}
        />
      )}
      {statusQuery.data?.line?.verificationStatus && (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-xl border border-[var(--mm-border)] bg-[var(--mm-surface)] p-4">
            <span className="text-xs text-[var(--mm-text-secondary)]">Pink Line Stations</span>
            <p className="mt-1 text-2xl font-bold">{statusQuery.data.totalStations}</p>
            <div className="mt-2">
              <StatusBadge status={statusQuery.data.line.verificationStatus} />
            </div>
          </div>
          <div className="rounded-xl border border-[var(--mm-border)] bg-[var(--mm-surface)] p-4">
            <span className="text-xs text-[var(--mm-text-secondary)]">Saved Journeys</span>
            <p className="mt-1 text-2xl font-bold">{savedRoutes.length}</p>
            <Link to="/saved" className="mt-2 inline-block text-xs font-semibold text-[#20B8C5]">
              Manage Saved →
            </Link>
          </div>
          <div className="rounded-xl border border-[var(--mm-border)] bg-[var(--mm-surface)] p-4">
            <span className="text-xs text-[var(--mm-text-secondary)]">Recent Searches</span>
            <p className="mt-1 text-2xl font-bold">{history.length}</p>
            <Link to="/history" className="mt-2 inline-block text-xs font-semibold text-[#20B8C5]">
              View History →
            </Link>
          </div>
          <div className="rounded-xl border border-[var(--mm-border)] bg-[var(--mm-surface)] p-4">
            <span className="text-xs text-[var(--mm-text-secondary)]">Active Advisories</span>
            <p className="mt-1 text-2xl font-bold">{statusQuery.data.alerts.length}</p>
            <Link to="/alerts" className="mt-2 inline-block text-xs font-semibold text-[#20B8C5]">
              Read Alerts →
            </Link>
          </div>
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-3">
        <Link
          to="/map"
          className="rounded-xl border border-[var(--mm-border)] bg-[var(--mm-surface)] p-5 hover:border-[#E83E8C]"
        >
          <MapIcon className="h-5 w-5 text-[#E83E8C]" />
          <h2 className="mt-2 text-base font-bold">Interactive Metro Map</h2>
          <p className="mt-1 text-xs text-[var(--mm-text-secondary)]">
            Inspect all 23 Pink Line stations and District Court transfers.
          </p>
        </Link>
        <Link
          to="/stations"
          className="rounded-xl border border-[var(--mm-border)] bg-[var(--mm-surface)] p-5 hover:border-[#20B8C5]"
        >
          <Compass className="h-5 w-5 text-[#20B8C5]" />
          <h2 className="mt-2 text-base font-bold">Station Explorer</h2>
          <p className="mt-1 text-xs text-[var(--mm-text-secondary)]">
            Search stations by English, Marathi, Hindi, or alternate aliases.
          </p>
        </Link>
        <Link
          to="/assistant"
          className="rounded-xl border border-[var(--mm-border)] bg-[var(--mm-surface)] p-5 hover:border-[#E83E8C]"
        >
          <Bot className="h-5 w-5 text-[#E83E8C]" />
          <h2 className="mt-2 text-base font-bold">Gemini AI Copilot</h2>
          <p className="mt-1 text-xs text-[var(--mm-text-secondary)]">
            Get verified route and interchange explanations in EN, हिं, or मरा.
          </p>
        </Link>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <section className="rounded-xl border border-[var(--mm-border)] bg-[var(--mm-surface)] p-5">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-base font-bold flex items-center gap-2">
              <Bookmark className="h-4 w-4 text-[#E83E8C]" />
              Saved Commutes
            </h2>
            <Link to="/saved" className="text-xs font-semibold text-[#20B8C5]">
              All Saved
            </Link>
          </div>
          {savedRoutes.length === 0 ? (
            <p className="text-xs text-[var(--mm-text-secondary)]">No saved routes yet.</p>
          ) : (
            <ul className="space-y-2 text-sm">
              {savedRoutes.slice(0, 3).map((r) => (
                <li key={r.id} className="flex justify-between border-b border-[var(--mm-border)] pb-2">
                  <span>{r.label}</span>
                  <Link
                    to={`/planner?origin=${encodeURIComponent(r.origin)}&destination=${encodeURIComponent(r.destination)}`}
                    className="text-xs font-semibold text-[#E83E8C]"
                  >
                    Open
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="rounded-xl border border-[var(--mm-border)] bg-[var(--mm-surface)] p-5">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-base font-bold flex items-center gap-2">
              <History className="h-4 w-4 text-[#20B8C5]" />
              Recent Searches
            </h2>
            <Link to="/history" className="text-xs font-semibold text-[#20B8C5]">
              All History
            </Link>
          </div>
          {history.length === 0 ? (
            <p className="text-xs text-[var(--mm-text-secondary)]">No recent searches yet.</p>
          ) : (
            <ul className="space-y-2 text-sm">
              {history.slice(0, 3).map((h) => (
                <li key={h.id} className="flex justify-between border-b border-[var(--mm-border)] pb-2">
                  <span>
                    {h.origin} → {h.destination}
                  </span>
                  <span className="text-xs text-[var(--mm-text-secondary)]">{h.distanceKm} km</span>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}
