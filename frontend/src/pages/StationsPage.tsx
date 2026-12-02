import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { Search } from 'lucide-react';
import { api } from '../api/client';
import { StatusBadge } from '../components/StatusBadge';
import { EmptyState, ErrorState, LoadingState } from '../components/DataState';

export default function StationsPage() {
  const [query, setQuery] = useState('');
  const [lineFilter, setLineFilter] = useState<string>('');

  const stationsQuery = useQuery({
    queryKey: ['stations-search', query, lineFilter],
    queryFn: () => api.searchStations(query, lineFilter || undefined)
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Station Explorer</h1>
        <p className="text-sm text-[var(--mm-text-secondary)]">
          Search verified PMRDA Line 3 stations and District Court MahaMetro interchange hubs by
          name, alias, Marathi, or Hindi name.
        </p>
      </div>

      <div className="flex flex-wrap gap-3">
        <div className="relative flex-1 min-w-[240px]">
          <Search className="absolute left-3 top-3.5 h-4 w-4 text-[var(--mm-text-secondary)]" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by station name or alias (e.g. SPPU, Civil Court, Balewadi)..."
            aria-label="Search stations"
            className="w-full min-h-[44px] rounded-lg border border-[var(--mm-border)] bg-[var(--mm-surface)] pl-9 pr-3 text-sm"
          />
        </div>
        <select
          value={lineFilter}
          onChange={(e) => setLineFilter(e.target.value)}
          aria-label="Filter by metro line"
          className="min-h-[44px] rounded-lg border border-[var(--mm-border)] bg-[var(--mm-surface)] px-3 text-sm"
        >
          <option value="">All Lines</option>
          <option value="PINK_LINE_3">Pink Line 3 (PMRDA)</option>
          <option value="PURPLE_LINE_1">Purple Line 1 (MahaMetro)</option>
          <option value="AQUA_LINE_2">Aqua Line 2 (MahaMetro)</option>
        </select>
      </div>

      {stationsQuery.isLoading && <LoadingState message="Searching stations..." />}
      {stationsQuery.isError && (
        <ErrorState
          message={stationsQuery.error.message}
          onRetry={() => void stationsQuery.refetch()}
        />
      )}
      {stationsQuery.data && stationsQuery.data.stations.length === 0 && (
        <EmptyState
          title="No matching stations"
          description={`No stations matched "${query}". Try searching for Maan, Wakad, SPPU, or District Court.`}
        />
      )}
      {stationsQuery.data && stationsQuery.data.stations.length > 0 && (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {stationsQuery.data.stations.map((s) => (
            <article
              key={s.id}
              className="rounded-xl border border-[var(--mm-border)] bg-[var(--mm-surface)] p-4 space-y-2"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="rounded bg-[#142238] px-2 py-0.5 text-xs font-mono text-white">
                  {s.id}
                </span>
                <StatusBadge status={s.verificationStatus} />
              </div>
              <h2 className="text-base font-bold">
                <Link to={`/stations/${s.id}`} className="hover:text-[#E83E8C] hover:underline">
                  {s.name}
                </Link>
              </h2>
              <p className="text-xs text-[var(--mm-text-secondary)]">
                मराठी: {s.marathiName} · हिंदी: {s.hindiName}
              </p>
              {s.alternateNames.length > 0 && (
                <p className="text-xs text-[var(--mm-text-secondary)]">
                  Aliases: {s.alternateNames.join(', ')}
                </p>
              )}
              <div className="pt-2 border-t border-[var(--mm-border)] text-[11px] text-[var(--mm-text-secondary)] flex justify-between">
                <span>{s.metroLineId}</span>
                <span>{s.dataSource}</span>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
