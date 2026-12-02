import { useQuery } from '@tanstack/react-query';
import { ShieldCheck } from 'lucide-react';
import {
  ALL_STATIONS,
  DISTRICT_COURT_INTERCHANGES,
  METRO_LINES,
  PINK_LINE_STATIONS
} from '@metromitra/shared';
import { api } from '../api/client';
import { useApp } from '../context/AppContext';
import { StatusBadge } from '../components/StatusBadge';

export default function AdminPage() {
  const { authSession } = useApp();
  const healthQuery = useQuery({
    queryKey: ['system-health'],
    queryFn: api.getHealth
  });

  const adminQuery = useQuery({
    queryKey: ['admin-overview', authSession?.token],
    queryFn: () => api.getAdminOverview(authSession!.token),
    enabled: Boolean(authSession?.token && authSession.user.role === 'ADMIN'),
    retry: false
  });

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-2">
        <ShieldCheck className="h-6 w-6 text-[#E83E8C]" />
        <div>
          <h1 className="text-2xl font-bold">Admin Data Management</h1>
          <p className="text-sm text-[var(--mm-text-secondary)]">
            Dataset verification audit, line separation summary, and backend health inspection.
          </p>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-[var(--mm-border)] bg-[var(--mm-surface)] p-4">
          <span className="text-xs text-[var(--mm-text-secondary)]">API &amp; Database Status</span>
          <p className="mt-1 text-base font-bold">
            {healthQuery.data
              ? `API: ${healthQuery.data.status.toUpperCase()} · DB: ${healthQuery.data.database}`
              : 'Checking...'}
          </p>
        </div>
        <div className="rounded-xl border border-[var(--mm-border)] bg-[var(--mm-surface)] p-4">
          <span className="text-xs text-[var(--mm-text-secondary)]">Total Inventory</span>
          <p className="mt-1 text-base font-bold">
            {PINK_LINE_STATIONS.length} Pink Line · {ALL_STATIONS.length} Total Nodes
          </p>
        </div>
        <div className="rounded-xl border border-[var(--mm-border)] bg-[var(--mm-surface)] p-4">
          <span className="text-xs text-[var(--mm-text-secondary)]">Verified Interchanges</span>
          <p className="mt-1 text-base font-bold">
            {DISTRICT_COURT_INTERCHANGES.length} District Court Links
          </p>
        </div>
      </div>

      <div className="rounded-lg border border-[var(--mm-border)] bg-[var(--mm-surface)] px-4 py-2.5 text-xs text-[var(--mm-text-secondary)]">
        {adminQuery.data
          ? `Admin API Verified: ${adminQuery.data.pinkLineStatus.totalStations} stations, ${adminQuery.data.alertsCount} alerts, ${adminQuery.data.crowdCount} crowd records.`
          : 'Protected admin actions require an ADMIN session token. Showing read-only verified dataset summary.'}
      </div>

      <section className="rounded-xl border border-[var(--mm-border)] bg-[var(--mm-surface)] p-5 space-y-3">
        <h2 className="text-base font-bold">Metro Line Datasets</h2>
        <div className="divide-y divide-[var(--mm-border)]">
          {METRO_LINES.map((line) => (
            <div key={line.id} className="py-3 flex flex-wrap items-center justify-between gap-2">
              <div>
                <p className="font-semibold text-sm">{line.name}</p>
                <p className="text-xs text-[var(--mm-text-secondary)]">
                  {line.operator} · {line.corridor} · Source: {line.dataSource}
                </p>
              </div>
              <StatusBadge status={line.verificationStatus} />
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
