import { Link } from 'react-router-dom';
import { Trash2 } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { EmptyState } from '../components/DataState';

export default function SavedRoutesPage() {
  const { savedRoutes, removeSavedRoute } = useApp();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Saved Routes</h1>
        <p className="text-sm text-[var(--mm-text-secondary)]">
          Your bookmarked Pink Line and District Court interchange commutes.
        </p>
      </div>

      {savedRoutes.length === 0 ? (
        <EmptyState
          title="No saved routes"
          description="Use the Save Route button on any journey result to keep quick access here."
        />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          {savedRoutes.map((route) => (
            <article
              key={route.id}
              className="rounded-xl border border-[var(--mm-border)] bg-[var(--mm-surface)] p-4 flex items-center justify-between gap-3"
            >
              <div>
                <h2 className="text-sm font-bold">{route.label}</h2>
                <p className="text-xs text-[var(--mm-text-secondary)]">
                  Preference: {route.preference} · Saved{' '}
                  {new Date(route.createdAt).toLocaleDateString()}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <Link
                  to={`/planner?origin=${encodeURIComponent(route.origin)}&destination=${encodeURIComponent(route.destination)}`}
                  className="inline-flex min-h-[38px] items-center rounded-lg bg-[#E83E8C] px-3 py-1.5 text-xs font-semibold text-white"
                >
                  Open
                </Link>
                <button
                  type="button"
                  onClick={() => removeSavedRoute(route.id)}
                  aria-label={`Delete saved route ${route.label}`}
                  className="inline-flex min-h-[38px] min-w-[38px] items-center justify-center rounded-lg border border-[var(--mm-border)] text-[#D64A4A] hover:bg-[#D64A4A]/10"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
