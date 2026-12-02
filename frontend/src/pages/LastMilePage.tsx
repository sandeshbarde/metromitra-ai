import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Bus, Car, Footprints } from 'lucide-react';
import { ALL_STATIONS } from '@metromitra/shared';
import { api } from '../api/client';
import { EmptyState, ErrorState, LoadingState } from '../components/DataState';

export default function LastMilePage() {
  const [stationId, setStationId] = useState('PMR-01');
  const [mode, setMode] = useState<string>('');

  const lmQuery = useQuery({
    queryKey: ['last-mile', stationId, mode],
    queryFn: () => api.recommendLastMile(stationId, mode || undefined)
  });

  const modeIcon = (m: string) => {
    if (m === 'BUS') return <Bus className="h-4 w-4 text-[#20B8C5]" />;
    if (m === 'AUTO_RICKSHAW') return <Car className="h-4 w-4 text-[#D99B35]" />;
    return <Footprints className="h-4 w-4 text-[#23865B]" />;
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Last-Mile Connectivity</h1>
        <p className="text-sm text-[var(--mm-text-secondary)]">
          Static estimated connections (walking, PMPML bus, auto-rickshaw). Live vehicle
          availability is not claimed.
        </p>
      </div>

      <div className="flex flex-wrap gap-3">
        <select
          value={stationId}
          onChange={(e) => setStationId(e.target.value)}
          aria-label="Select Pink Line station"
          className="min-h-[44px] rounded-lg border border-[var(--mm-border)] bg-[var(--mm-surface)] px-3 text-sm"
        >
          {ALL_STATIONS.map((s) => (
            <option key={s.id} value={s.id}>
              {s.name} ({s.metroLineId} · {s.id})
            </option>
          ))}
        </select>

        <select
          value={mode}
          onChange={(e) => setMode(e.target.value)}
          aria-label="Filter last-mile mode"
          className="min-h-[44px] rounded-lg border border-[var(--mm-border)] bg-[var(--mm-surface)] px-3 text-sm"
        >
          <option value="">All Modes</option>
          <option value="WALKING">Walking</option>
          <option value="BUS">PMPML Bus</option>
          <option value="AUTO_RICKSHAW">Auto-Rickshaw</option>
        </select>
      </div>

      {lmQuery.isLoading && <LoadingState message="Loading last-mile options..." />}
      {lmQuery.isError && (
        <ErrorState message={lmQuery.error.message} onRetry={() => void lmQuery.refetch()} />
      )}
      {lmQuery.data && (
        <div className="space-y-4">
          <div className="rounded-lg border border-[#D99B35]/30 bg-[#D99B35]/10 px-4 py-2.5 text-xs text-[#B7791F] dark:text-[#D99B35]">
            {lmQuery.data.notice}
          </div>

          {lmQuery.data.options.length === 0 ? (
            <EmptyState
              title="No specific last-mile records"
              description="No static last-mile entries were found for this station/mode filter."
            />
          ) : (
            <div className="grid gap-4 sm:grid-cols-2">
              {lmQuery.data.options.map((opt) => (
                <article
                  key={opt.id}
                  className="rounded-xl border border-[var(--mm-border)] bg-[var(--mm-surface)] p-4 space-y-2"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2 font-semibold text-sm">
                      {modeIcon(opt.mode)}
                      {opt.connectionPoint}
                    </div>
                    <span className="rounded-full bg-[#20B8C5]/15 px-2.5 py-0.5 text-[11px] font-medium text-[#0E7490] dark:text-[#20B8C5]">
                      Estimated
                    </span>
                  </div>
                  <p className="text-xs text-[var(--mm-text-secondary)]">{opt.notes}</p>
                  <div className="flex justify-between pt-2 border-t border-[var(--mm-border)] text-xs">
                    <span>
                      ~{opt.approximateDistanceKm} km ·{' '}
                      {opt.estimatedDurationMinutes !== null
                        ? `${opt.estimatedDurationMinutes} min`
                        : 'N/A'}
                    </span>
                    <span className="text-[var(--mm-text-secondary)]">{opt.dataSource}</span>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
