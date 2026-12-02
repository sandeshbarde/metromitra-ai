import { Link } from 'react-router-dom';
import { ArrowRightLeft, Navigation } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { EmptyState } from '../components/DataState';
import { StatusBadge } from '../components/StatusBadge';

export default function JourneyDetailsPage() {
  const { activeJourney } = useApp();

  if (!activeJourney) {
    return (
      <div className="space-y-4">
        <h1 className="text-2xl font-bold">Journey Details</h1>
        <EmptyState
          title="No active journey selected"
          description="Plan a Pink Line journey first to inspect segment-by-segment distances, transfer instructions, and provenance."
        />
        <Link
          to="/planner"
          className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-[#E83E8C] px-4 py-2 text-sm font-semibold text-white"
        >
          <Navigation className="h-4 w-4" />
          Open Journey Planner
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold">
            {activeJourney.origin.name} → {activeJourney.destination.name}
          </h1>
          <p className="text-sm text-[var(--mm-text-secondary)]">
            {activeJourney.stations.length} stations · {activeJourney.totalDistanceKm} km ·{' '}
            {activeJourney.estimatedDurationMinutes !== null
              ? `~${activeJourney.estimatedDurationMinutes} min`
              : 'Duration unavailable'}
          </p>
        </div>
        <StatusBadge status={activeJourney.serviceAvailability} />
      </div>

      {activeJourney.warnings.length > 0 && (
        <div className="rounded-xl border border-[#D99B35]/40 bg-[#D99B35]/10 p-4 text-xs space-y-1">
          <strong className="block text-sm text-[#B7791F] dark:text-[#D99B35]">
            Corridor &amp; Verification Notices
          </strong>
          {activeJourney.warnings.map((w, i) => (
            <p key={i}>{w}</p>
          ))}
        </div>
      )}

      <div className="rounded-xl border border-[var(--mm-border)] bg-[var(--mm-surface)] divide-y divide-[var(--mm-border)]">
        {activeJourney.segments.map((seg, i) => (
          <div key={`${seg.fromStation.id}-${seg.toStation.id}-${i}`} className="p-4 flex flex-wrap items-center justify-between gap-3">
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-mono text-[var(--mm-text-secondary)]">
                  #{i + 1}
                </span>
                {seg.connectionType === 'INTERCHANGE_WALKWAY' && (
                  <span className="inline-flex items-center gap-1 rounded bg-[#20B8C5]/15 px-2 py-0.5 text-xs font-semibold text-[#0E7490] dark:text-[#20B8C5]">
                    <ArrowRightLeft className="h-3 w-3" />
                    Interchange Transfer
                  </span>
                )}
                <span className="font-semibold text-sm">
                  {seg.fromStation.name} → {seg.toStation.name}
                </span>
              </div>
              <p className="mt-1 text-xs text-[var(--mm-text-secondary)]">
                Line: {seg.metroLineId} · Source: {seg.dataSource}
              </p>
            </div>
            <div className="text-right text-xs">
              <p className="font-semibold">
                {seg.distanceKm} km ·{' '}
                {seg.estimatedDurationMinutes !== null
                  ? `${seg.estimatedDurationMinutes} min`
                  : 'N/A'}
              </p>
              <StatusBadge status={seg.serviceStatus} />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
