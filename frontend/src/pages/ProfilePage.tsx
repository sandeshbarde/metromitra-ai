import { Link } from 'react-router-dom';
import { LogOut, User } from 'lucide-react';
import { useApp } from '../context/AppContext';

export default function ProfilePage() {
  const { authSession, setAuthSession, language, defaultPreference, savedRoutes, history } =
    useApp();

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold">User Profile</h1>
        <p className="text-sm text-[var(--mm-text-secondary)]">
          Session identity, active preferences, and commuter activity summary.
        </p>
      </div>

      <div className="rounded-xl border border-[var(--mm-border)] bg-[var(--mm-surface)] p-6 space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <span className="flex h-11 w-11 items-center justify-center rounded-full bg-[#E83E8C]/15 text-[#E83E8C]">
              <User className="h-5 w-5" />
            </span>
            <div>
              <h2 className="text-base font-bold">
                {authSession?.user.displayName ?? 'Local Browser Session'}
              </h2>
              <p className="text-xs text-[var(--mm-text-secondary)]">
                {authSession?.user.email ?? (authSession?.user.isGuest ? 'Guest Commuter' : 'Not signed in')}
                {' · '}Role: {authSession?.user.role ?? 'GUEST'}
              </p>
            </div>
          </div>

          {authSession ? (
            <button
              type="button"
              onClick={() => setAuthSession(null)}
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-[var(--mm-border)] px-3 text-xs font-semibold hover:bg-[var(--mm-bg)]"
            >
              <LogOut className="h-3.5 w-3.5" />
              Sign Out
            </button>
          ) : (
            <Link
              to="/login"
              className="inline-flex min-h-[38px] items-center rounded-lg bg-[#E83E8C] px-3 text-xs font-semibold text-white"
            >
              Sign In
            </Link>
          )}
        </div>

        <div className="grid grid-cols-2 gap-3 pt-2 border-t border-[var(--mm-border)] text-sm">
          <div>
            <span className="text-xs text-[var(--mm-text-secondary)]">Language</span>
            <p className="font-semibold uppercase">{language}</p>
          </div>
          <div>
            <span className="text-xs text-[var(--mm-text-secondary)]">Default Route Mode</span>
            <p className="font-semibold">{defaultPreference}</p>
          </div>
          <div>
            <span className="text-xs text-[var(--mm-text-secondary)]">Saved Journeys</span>
            <p className="font-semibold">{savedRoutes.length}</p>
          </div>
          <div>
            <span className="text-xs text-[var(--mm-text-secondary)]">Search History</span>
            <p className="font-semibold">{history.length}</p>
          </div>
        </div>
      </div>
    </div>
  );
}
