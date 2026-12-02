import { useQuery } from '@tanstack/react-query';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis
} from 'recharts';
import { api } from '../api/client';
import { StatusBadge } from '../components/StatusBadge';
import { ErrorState, LoadingState } from '../components/DataState';

export default function CrowdInsightsPage() {
  const crowdQuery = useQuery({
    queryKey: ['crowd-insights'],
    queryFn: () => api.getCrowdInsights()
  });

  const chartData =
    crowdQuery.data?.observations.map((o) => ({
      station: o.stationName.length > 14 ? `${o.stationName.slice(0, 12)}…` : o.stationName,
      occupancy: o.occupancyPercentEstimate ?? 0,
      classification: o.classification
    })) ?? [];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Crowd Intelligence</h1>
        <p className="text-sm text-[var(--mm-text-secondary)]">
          Corridor demand patterns with explicit data classification. Simulated demonstration data is
          never labeled as live.
        </p>
      </div>

      {crowdQuery.isLoading && <LoadingState message="Loading crowd insights..." />}
      {crowdQuery.isError && (
        <ErrorState
          message={crowdQuery.error.message}
          onRetry={() => void crowdQuery.refetch()}
        />
      )}
      {crowdQuery.data && (
        <div className="space-y-6">
          <div className="rounded-lg border border-[#20B8C5]/30 bg-[#20B8C5]/10 px-4 py-2.5 text-xs">
            {crowdQuery.data.disclaimer}
          </div>

          {/* Peak Occupancy Comparison Chart */}
          <section className="rounded-xl border border-[var(--mm-border)] bg-[var(--mm-surface)] p-5">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
              <h2 className="text-base font-bold">
                Peak-Hour Occupancy Comparison (Non-Live Estimates)
              </h2>
              <StatusBadge status="SIMULATED_DEMO" />
            </div>
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData} margin={{ top: 10, right: 16, left: 0, bottom: 10 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                  <XAxis dataKey="station" tick={{ fontSize: 11 }} />
                  <YAxis domain={[0, 100]} unit="%" tick={{ fontSize: 11 }} />
                  <Tooltip />
                  <Bar dataKey="occupancy" fill="#E83E8C" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </section>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {crowdQuery.data.observations.map((obs) => (
              <article
                key={obs.id}
                className="rounded-xl border border-[var(--mm-border)] bg-[var(--mm-surface)] p-4 space-y-3"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h2 className="text-base font-bold">{obs.stationName}</h2>
                    <p className="text-xs text-[var(--mm-text-secondary)]">{obs.timeWindow}</p>
                  </div>
                  <StatusBadge status={obs.classification} />
                </div>

                <div>
                  <div className="flex justify-between text-xs mb-1">
                    <span>Level: {obs.crowdLevel}</span>
                    <span>
                      {obs.occupancyPercentEstimate !== null
                        ? `${obs.occupancyPercentEstimate}% est.`
                        : 'N/A'}
                    </span>
                  </div>
                  <div className="h-2 w-full rounded-full bg-[var(--mm-bg)] overflow-hidden">
                    <div
                      className={`h-full ${
                        obs.crowdLevel === 'HIGH'
                          ? 'bg-[#D64A4A]'
                          : obs.crowdLevel === 'MODERATE'
                            ? 'bg-[#D99B35]'
                            : 'bg-[#23865B]'
                      }`}
                      style={{ width: `${obs.occupancyPercentEstimate ?? 0}%` }}
                    />
                  </div>
                </div>

                <p className="text-[11px] text-[var(--mm-text-secondary)]">
                  Source: {obs.dataSource}
                </p>
              </article>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
