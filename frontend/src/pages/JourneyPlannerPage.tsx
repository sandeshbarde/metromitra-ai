import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useMutation } from '@tanstack/react-query';
import {
  ArrowRightLeft,
  ArrowUpDown,
  BookmarkPlus,
  CheckCircle2,
  Map as MapIcon,
  Navigation
} from 'lucide-react';
import {
  ALL_STATIONS,
  type JourneyAlternative,
  type RoutePreference
} from '@metromitra/shared';
import { api } from '../api/client';
import { useApp } from '../context/AppContext';
import { StatusBadge } from '../components/StatusBadge';
import { ErrorState, LoadingState } from '../components/DataState';

export default function JourneyPlannerPage() {
  const [searchParams] = useSearchParams();
  const { defaultPreference, setActiveJourney, saveRoute, addHistory } = useApp();

  const [origin, setOrigin] = useState(searchParams.get('origin') ?? 'Maan');
  const [destination, setDestination] = useState(
    searchParams.get('destination') ?? 'District Court, Pune'
  );
  const [preference, setPreference] = useState<RoutePreference>(defaultPreference);
  const [operationalOnly, setOperationalOnly] = useState(false);
  const [savedNotice, setSavedNotice] = useState(false);

  const planMutation = useMutation({
    mutationFn: api.planJourney,
    onSuccess: (data) => {
      const primary = data.alternatives[0];
      if (primary) {
        setActiveJourney(primary);
        addHistory({
          origin: primary.origin.name,
          destination: primary.destination.name,
          preference: primary.preferenceMatched,
          distanceKm: primary.totalDistanceKm
        });
      }
    }
  });

  useEffect(() => {
    if (searchParams.get('origin') && searchParams.get('destination')) {
      planMutation.mutate({
        origin: searchParams.get('origin')!,
        destination: searchParams.get('destination')!,
        preference,
        operationalOnly
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSavedNotice(false);
    planMutation.mutate({
      origin: origin.trim(),
      destination: destination.trim(),
      preference,
      operationalOnly
    });
  };

  const swapStations = () => {
    setOrigin(destination);
    setDestination(origin);
  };

  const handleSelectAlternative = (alt: JourneyAlternative) => {
    setActiveJourney(alt);
  };

  const handleSave = (alt: JourneyAlternative) => {
    saveRoute({
      label: `${alt.origin.name} → ${alt.destination.name}`,
      origin: alt.origin.id,
      destination: alt.destination.id,
      preference: alt.preferenceMatched
    });
    setSavedNotice(true);
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Pink Line Journey Planner</h1>
        <p className="text-sm text-[var(--mm-text-secondary)]">
          Deterministic Dijkstra routing across PMRDA Pink Line 3 and verified District Court
          interchanges.
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="rounded-xl border border-[var(--mm-border)] bg-[var(--mm-surface)] p-5 space-y-4"
      >
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <label htmlFor="planner-origin" className="block text-xs font-semibold mb-1">
              Origin Station
            </label>
            <input
              id="planner-origin"
              list="all-stations-list"
              value={origin}
              onChange={(e) => setOrigin(e.target.value)}
              placeholder="e.g. Maan, Wakad Chowk, SPPU"
              className="w-full min-h-[44px] rounded-lg border border-[var(--mm-border)] bg-[var(--mm-bg)] px-3 text-sm"
              required
            />
          </div>

          <div className="flex items-end">
            <button
              type="button"
              onClick={swapStations}
              aria-label="Swap stations"
              className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-lg border border-[var(--mm-border)] px-3 text-sm font-medium hover:bg-[var(--mm-bg)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E83E8C]"
            >
              <ArrowUpDown className="h-4 w-4" aria-hidden="true" />
              Swap
            </button>
          </div>

          <div>
            <label htmlFor="planner-destination" className="block text-xs font-semibold mb-1">
              Destination Station
            </label>
            <input
              id="planner-destination"
              list="all-stations-list"
              value={destination}
              onChange={(e) => setDestination(e.target.value)}
              placeholder="e.g. District Court, PMC, Kasba Peth"
              className="w-full min-h-[44px] rounded-lg border border-[var(--mm-border)] bg-[var(--mm-bg)] px-3 text-sm"
              required
            />
          </div>

          <div>
            <label htmlFor="planner-preference" className="block text-xs font-semibold mb-1">
              Route Preference
            </label>
            <select
              id="planner-preference"
              value={preference}
              onChange={(e) => setPreference(e.target.value as RoutePreference)}
              className="w-full min-h-[44px] rounded-lg border border-[var(--mm-border)] bg-[var(--mm-bg)] px-3 text-sm"
            >
              <option value="fastest">Fastest Alignment</option>
              <option value="fewest_transfers">Fewest Transfers</option>
              <option value="less_walking">Less Walking</option>
              <option value="accessible">Step-Free Accessible</option>
            </select>
          </div>

          <div className="flex items-end">
            <button
              type="submit"
              disabled={planMutation.isPending}
              className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-lg bg-[#E83E8C] px-4 py-2 text-sm font-semibold text-white hover:bg-[#d1327b] disabled:opacity-60"
            >
              <Navigation className="h-4 w-4" />
              {planMutation.isPending ? 'Calculating...' : 'Find Routes'}
            </button>
          </div>
        </div>

        <label className="inline-flex items-center gap-2 text-xs text-[var(--mm-text-secondary)] cursor-pointer">
          <input
            type="checkbox"
            checked={operationalOnly}
            onChange={(e) => setOperationalOnly(e.target.checked)}
            className="h-4 w-4 accent-[#E83E8C]"
          />
          Strict operational-only mode (rejects PROJECT_PLANNED Pink Line segments)
        </label>

        <datalist id="all-stations-list">
          {ALL_STATIONS.map((s) => (
            <option key={s.id} value={s.name} />
          ))}
        </datalist>
      </form>

      {planMutation.isPending && <LoadingState message="Running Dijkstra route calculation..." />}

      {planMutation.isError && (
        <ErrorState
          title="Route Not Available"
          message={planMutation.error.message}
          onRetry={() =>
            planMutation.mutate({ origin, destination, preference, operationalOnly })
          }
        />
      )}

      {savedNotice && (
        <div
          role="status"
          className="flex items-center gap-2 rounded-lg border border-[#23865B]/30 bg-[#23865B]/10 px-4 py-2.5 text-sm text-[#23865B]"
        >
          <CheckCircle2 className="h-4 w-4" />
          Route saved! View it anytime in Saved Routes.
        </div>
      )}

      {planMutation.data && planMutation.data.alternatives.length > 0 && (
        <div className="space-y-4">
          <h2 className="text-lg font-bold">
            Route Alternatives ({planMutation.data.alternatives.length})
          </h2>
          {planMutation.data.alternatives.map((alt) => (
            <article
              key={alt.routeId}
              className="rounded-xl border border-[var(--mm-border)] bg-[var(--mm-surface)] p-5 space-y-4"
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded bg-[#E83E8C]/10 px-2.5 py-0.5 text-xs font-semibold text-[#E83E8C]">
                      {alt.label}
                    </span>
                    <StatusBadge status={alt.serviceAvailability} />
                    <span className="text-xs text-[var(--mm-text-secondary)]">
                      Confidence: {alt.dataConfidence}
                    </span>
                  </div>
                  <h3 className="mt-2 text-lg font-bold">
                    {alt.origin.name} → {alt.destination.name}
                  </h3>
                </div>

                <div className="flex flex-wrap gap-2">
                  <Link
                    to="/map"
                    onClick={() => handleSelectAlternative(alt)}
                    className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-[var(--mm-border)] px-3 py-1.5 text-xs font-semibold hover:bg-[var(--mm-bg)]"
                  >
                    <MapIcon className="h-3.5 w-3.5" />
                    View on Map
                  </Link>
                  <Link
                    to="/journey-details"
                    onClick={() => handleSelectAlternative(alt)}
                    className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg bg-[#142238] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#1e3354]"
                  >
                    Full Details
                  </Link>
                  <button
                    type="button"
                    onClick={() => handleSave(alt)}
                    className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-[#E83E8C]/40 px-3 py-1.5 text-xs font-semibold text-[#E83E8C] hover:bg-[#E83E8C]/10"
                  >
                    <BookmarkPlus className="h-3.5 w-3.5" />
                    Save Route
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 text-sm">
                <div className="rounded-lg bg-[var(--mm-bg)] p-3">
                  <span className="block text-xs text-[var(--mm-text-secondary)]">Stations</span>
                  <strong className="text-base">{alt.stations.length}</strong>
                </div>
                <div className="rounded-lg bg-[var(--mm-bg)] p-3">
                  <span className="block text-xs text-[var(--mm-text-secondary)]">Distance</span>
                  <strong className="text-base">{alt.totalDistanceKm} km</strong>
                </div>
                <div className="rounded-lg bg-[var(--mm-bg)] p-3">
                  <span className="block text-xs text-[var(--mm-text-secondary)]">Est. Time</span>
                  <strong className="text-base">
                    {alt.estimatedDurationMinutes !== null
                      ? `${alt.estimatedDurationMinutes} min`
                      : 'Unavailable'}
                  </strong>
                </div>
                <div className="rounded-lg bg-[var(--mm-bg)] p-3">
                  <span className="block text-xs text-[var(--mm-text-secondary)]">Transfers</span>
                  <strong className="text-base">{alt.transfers}</strong>
                </div>
              </div>

              {alt.interchangeDetails.length > 0 && (
                <div className="rounded-lg border border-[#20B8C5]/30 bg-[#20B8C5]/10 p-3 text-xs">
                  <div className="flex items-center gap-1.5 font-semibold text-[#0E7490] dark:text-[#20B8C5]">
                    <ArrowRightLeft className="h-4 w-4" />
                    District Court Interchange
                  </div>
                  {alt.interchangeDetails.map((inter) => (
                    <p key={inter.id} className="mt-1 text-[var(--mm-text)]">
                      {inter.fromLineId} → {inter.toLineId} ({inter.walkingDistanceMeters}m walk, ~
                      {inter.estimatedWalkMinutes} min): {inter.transferDescription}
                    </p>
                  ))}
                </div>
              )}

              <div className="flex flex-wrap items-center gap-1.5 text-xs">
                {alt.stations.map((s, idx) => (
                  <span key={s.id} className="inline-flex items-center gap-1">
                    <span className="rounded border border-[var(--mm-border)] px-2 py-0.5 font-medium">
                      {s.name}
                    </span>
                    {idx < alt.stations.length - 1 && (
                      <span className="text-[var(--mm-text-secondary)]">→</span>
                    )}
                  </span>
                ))}
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
