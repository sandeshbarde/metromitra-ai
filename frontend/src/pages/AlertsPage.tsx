import { useQuery } from '@tanstack/react-query';
import { api } from '../api/client';
import { StatusBadge } from '../components/StatusBadge';
import { EmptyState, ErrorState, LoadingState } from '../components/DataState';

export default function AlertsPage() {
  const alertsQuery = useQuery({
    queryKey: ['service-alerts'],
    queryFn: api.getAlerts
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Service Alerts &amp; Notices</h1>
        <p className="text-sm text-[var(--mm-text-secondary)]">
          Verified PMRDA Line 3 and MahaMetro District Court interchange status advisories.
        </p>
      </div>

      {alertsQuery.isLoading && <LoadingState message="Loading service alerts..." />}
      {alertsQuery.isError && (
        <ErrorState
          message={alertsQuery.error.message}
          onRetry={() => void alertsQuery.refetch()}
        />
      )}
      {alertsQuery.data && alertsQuery.data.alerts.length === 0 && (
        <EmptyState title="No active alerts" description="All monitored corridors report normal advisory status." />
      )}
      {alertsQuery.data && alertsQuery.data.alerts.length > 0 && (
        <div className="space-y-3">
          {alertsQuery.data.alerts.map((alert) => (
            <article
              key={alert.id}
              className="rounded-xl border border-[var(--mm-border)] bg-[var(--mm-surface)] p-5 space-y-2"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="rounded bg-[#142238] px-2 py-0.5 text-xs font-semibold text-white">
                    {alert.severity}
                  </span>
                  <span className="text-xs font-mono text-[var(--mm-text-secondary)]">
                    {alert.lineId}
                  </span>
                </div>
                <StatusBadge status={alert.verificationStatus} />
              </div>
              <h2 className="text-base font-bold">{alert.title}</h2>
              <p className="text-sm text-[var(--mm-text-secondary)]">{alert.message}</p>
              <p className="text-[11px] text-[var(--mm-text-secondary)]">
                Source: {alert.dataSource} · Updated: {new Date(alert.lastUpdated).toLocaleDateString()}
              </p>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
