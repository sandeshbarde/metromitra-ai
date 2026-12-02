import { Link } from 'react-router-dom';
import { Trash2 } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { EmptyState } from '../components/DataState';

export default function HistoryPage() {
  const { history, clearHistory } = useApp();

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Travel History</h1>
          <p className="text-sm text-[var(--mm-text-secondary)]">
            Recent Pink Line journey searches stored in your browser session.
          </p>
        </div>
        {history.length > 0 && (
          <button
            type="button"
            onClick={clearHistory}
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-[#D64A4A]/40 px-3 py-1.5 text-xs font-semibold text-[#D64A4A] hover:bg-[#D64A4A]/10"
          >
            <Trash2 className="h-3.5 w-3.5" />
            Clear History
          </button>
        )}
      </div>

      {history.length === 0 ? (
        <EmptyState
          title="No travel history yet"
          description="Plan a journey on the Pink Line Journey Planner to see your recent searches here."
        />
      ) : (
        <div className="space-y-3">
          {history.map((item) => (
            <div
              key={item.id}
              className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[var(--mm-border)] bg-[var(--mm-surface)] p-4"
            >
              <div>
                <h2 className="text-sm font-bold">
                  {item.origin} → {item.destination}
                </h2>
                <p className="text-xs text-[var(--mm-text-secondary)]">
                  {item.distanceKm} km · Preference: {item.preference} ·{' '}
                  {new Date(item.timestamp).toLocaleString()}
                </p>
              </div>
              <Link
                to={`/planner?origin=${encodeURIComponent(item.origin)}&destination=${encodeURIComponent(item.destination)}`}
                className="inline-flex min-h-[38px] items-center rounded-lg bg-[#142238] px-3 py-1.5 text-xs font-semibold text-white"
              >
                Re-plan
              </Link>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
