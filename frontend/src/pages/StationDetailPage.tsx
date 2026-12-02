import { Link, useParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { ArrowLeft, Navigation } from 'lucide-react';
import { api } from '../api/client';
import { StatusBadge } from '../components/StatusBadge';
import { ErrorState, LoadingState } from '../components/DataState';

export default function StationDetailPage() {
  const { id = '' } = useParams();

  const detailQuery = useQuery({
    queryKey: ['station-detail', id],
    queryFn: () => api.getStationDetails(id),
    enabled: Boolean(id)
  });

  if (detailQuery.isLoading) return <LoadingState message="Loading station details..." />;
  if (detailQuery.isError || !detailQuery.data) {
    return (
      <ErrorState
        title="Station not found"
        message={detailQuery.error?.message ?? 'Unable to load station details.'}
        onRetry={() => void detailQuery.refetch()}
      />
    );
  }

  const { station, accessibility, lastMile, crowd, alerts } = detailQuery.data;

  return (
    <div className="space-y-6">
      <Link
        to="/stations"
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#20B8C5] hover:underline"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        Back to Station Explorer
      </Link>

      <div className="rounded-xl border border-[var(--mm-border)] bg-[var(--mm-surface)] p-6 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="rounded bg-[#142238] px-2.5 py-1 text-xs font-mono text-white">
              {station.id}
            </span>
            <StatusBadge status={station.verificationStatus} />
          </div>
          <Link
            to={`/planner?origin=${encodeURIComponent(station.name)}&destination=${encodeURIComponent('District Court, Pune')}`}
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg bg-[#E83E8C] px-3 py-1.5 text-xs font-semibold text-white"
          >
            <Navigation className="h-3.5 w-3.5" />
            Plan From Here
          </Link>
        </div>

        <h1 className="text-2xl font-bold">{station.name}</h1>
        <p className="text-sm text-[var(--mm-text-secondary)]">
          मराठी: {station.marathiName} · हिंदी: {station.hindiName}
        </p>
        {station.alternateNames.length > 0 && (
          <p className="text-xs text-[var(--mm-text-secondary)]">
            Alternate names: {station.alternateNames.join(', ')}
          </p>
        )}
        <p className="text-xs text-[var(--mm-text-secondary)]">
          Source: {station.dataSource} · Last verified:{' '}
          {new Date(station.lastUpdated).toLocaleDateString()}
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <section className="rounded-xl border border-[var(--mm-border)] bg-[var(--mm-surface)] p-5 space-y-2">
          <h2 className="text-base font-bold">Accessibility</h2>
          {accessibility ? (
            <ul className="text-sm space-y-1">
              <li>Step-free access: {accessibility.stepFreeAccess ? 'Yes' : 'No'}</li>
              <li>Elevator available: {accessibility.elevatorAvailable ? 'Yes' : 'No'}</li>
              <li>Tactile paving: {accessibility.tactilePaving ? 'Yes' : 'No'}</li>
              <li>Braille signage: {accessibility.brailleSignage ? 'Yes' : 'No'}</li>
            </ul>
          ) : (
            <p className="text-xs text-[var(--mm-text-secondary)]">No accessibility record.</p>
          )}
        </section>

        <section className="rounded-xl border border-[var(--mm-border)] bg-[var(--mm-surface)] p-5 space-y-2">
          <h2 className="text-base font-bold">Crowd &amp; Last-Mile</h2>
          {crowd ? (
            <div className="text-sm space-y-1">
              <div className="flex items-center gap-2">
                <span>Peak level: {crowd.crowdLevel}</span>
                <StatusBadge status={crowd.classification} />
              </div>
              <p className="text-xs text-[var(--mm-text-secondary)]">{crowd.timeWindow}</p>
            </div>
          ) : (
            <p className="text-xs text-[var(--mm-text-secondary)]">
              No station-specific crowd observation recorded.
            </p>
          )}
          <p className="text-xs text-[var(--mm-text-secondary)] pt-2">
            Last-mile static records: {lastMile.length}
          </p>
        </section>
      </div>

      {alerts.length > 0 && (
        <section className="rounded-xl border border-[var(--mm-border)] bg-[var(--mm-surface)] p-5 space-y-2">
          <h2 className="text-base font-bold">Relevant Advisories</h2>
          {alerts.map((a) => (
            <div key={a.id} className="text-sm border-t border-[var(--mm-border)] pt-2">
              <strong>{a.title}</strong>
              <p className="text-xs text-[var(--mm-text-secondary)]">{a.message}</p>
            </div>
          ))}
        </section>
      )}
    </div>
  );
}
