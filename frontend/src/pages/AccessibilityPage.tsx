import { useQuery } from '@tanstack/react-query';
import { Check, X } from 'lucide-react';
import { PINK_LINE_STATIONS } from '@metromitra/shared';
import { api } from '../api/client';
import { StatusBadge } from '../components/StatusBadge';
import { ErrorState, LoadingState } from '../components/DataState';

export default function AccessibilityPage() {
  const accQuery = useQuery({
    queryKey: ['accessibility'],
    queryFn: () => api.getAccessibility()
  });

  const stationMap = new Map(PINK_LINE_STATIONS.map((s) => [s.id, s]));

  const Flag = ({ ok }: { ok: boolean }) =>
    ok ? (
      <Check className="h-4 w-4 text-[#23865B]" aria-label="Yes" />
    ) : (
      <X className="h-4 w-4 text-[#D64A4A]" aria-label="No" />
    );

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Accessibility Center</h1>
        <p className="text-sm text-[var(--mm-text-secondary)]">
          Step-free access, elevator availability, tactile paving, and Braille signage specifications
          across Pink Line 3 stations.
        </p>
      </div>

      {accQuery.isLoading && <LoadingState message="Loading accessibility specifications..." />}
      {accQuery.isError && (
        <ErrorState message={accQuery.error.message} onRetry={() => void accQuery.refetch()} />
      )}
      {accQuery.data && (
        <div className="overflow-x-auto rounded-xl border border-[var(--mm-border)] bg-[var(--mm-surface)]">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-[var(--mm-border)] bg-[var(--mm-bg)] text-xs uppercase text-[var(--mm-text-secondary)]">
              <tr>
                <th className="px-4 py-3">Station</th>
                <th className="px-4 py-3">Step-Free</th>
                <th className="px-4 py-3">Elevator</th>
                <th className="px-4 py-3">Tactile</th>
                <th className="px-4 py-3">Braille</th>
                <th className="px-4 py-3">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--mm-border)]">
              {accQuery.data.features.map((f) => {
                const st = stationMap.get(f.stationId);
                return (
                  <tr key={f.stationId}>
                    <td className="px-4 py-3 font-medium">
                      {st?.name ?? f.stationId}
                      <span className="ml-2 text-xs font-mono text-[var(--mm-text-secondary)]">
                        {f.stationId}
                      </span>
                    </td>
                    <td className="px-4 py-3"><Flag ok={f.stepFreeAccess} /></td>
                    <td className="px-4 py-3"><Flag ok={f.elevatorAvailable} /></td>
                    <td className="px-4 py-3"><Flag ok={f.tactilePaving} /></td>
                    <td className="px-4 py-3"><Flag ok={f.brailleSignage} /></td>
                    <td className="px-4 py-3"><StatusBadge status={f.verificationStatus} /></td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
