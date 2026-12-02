import { useState } from 'react';
import { useMutation } from '@tanstack/react-query';
import type { RoutePreference } from '@metromitra/shared';
import { api } from '../api/client';
import { useApp, type Language, type Theme } from '../context/AppContext';

export default function PreferencesPage() {
  const {
    language,
    setLanguage,
    theme,
    setTheme,
    defaultPreference,
    setDefaultPreference,
    accessibleOnly,
    setAccessibleOnly,
    authSession
  } = useApp();

  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  const syncMutation = useMutation({
    mutationFn: async () => {
      const token = authSession?.token ?? (await api.startGuestSession()).token;
      return api.saveUserPreferences(token, {
        language,
        routePreference: defaultPreference,
        theme,
        accessibleOnly
      });
    },
    onSuccess: () => {
      setStatusMessage('Preferences saved to browser and synced with PostgreSQL backend.');
    },
    onError: (err) => {
      setStatusMessage(
        `Preferences saved locally in browser. Backend sync note: ${err.message}`
      );
    }
  });

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    setStatusMessage(null);
    syncMutation.mutate();
  };

  return (
    <div className="space-y-6 max-w-2xl">
      <div>
        <h1 className="text-2xl font-bold">User Preferences</h1>
        <p className="text-sm text-[var(--mm-text-secondary)]">
          Customize your default language, route priority, accessibility filter, and display theme.
        </p>
      </div>

      <form
        onSubmit={handleSave}
        className="rounded-xl border border-[var(--mm-border)] bg-[var(--mm-surface)] p-5 space-y-4"
      >
        <div>
          <label htmlFor="pref-lang" className="block text-xs font-semibold mb-1">
            Preferred Language
          </label>
          <select
            id="pref-lang"
            value={language}
            onChange={(e) => setLanguage(e.target.value as Language)}
            className="w-full min-h-[44px] rounded-lg border border-[var(--mm-border)] bg-[var(--mm-bg)] px-3 text-sm"
          >
            <option value="en">English</option>
            <option value="mr">मराठी (Marathi)</option>
            <option value="hi">हिंदी (Hindi)</option>
          </select>
        </div>

        <div>
          <label htmlFor="pref-route" className="block text-xs font-semibold mb-1">
            Default Route Preference
          </label>
          <select
            id="pref-route"
            value={defaultPreference}
            onChange={(e) => setDefaultPreference(e.target.value as RoutePreference)}
            className="w-full min-h-[44px] rounded-lg border border-[var(--mm-border)] bg-[var(--mm-bg)] px-3 text-sm"
          >
            <option value="fastest">Fastest Alignment</option>
            <option value="fewest_transfers">Fewest Transfers</option>
            <option value="less_walking">Less Walking</option>
            <option value="accessible">Step-Free Accessible</option>
          </select>
        </div>

        <div>
          <label htmlFor="pref-theme" className="block text-xs font-semibold mb-1">
            Appearance Theme
          </label>
          <select
            id="pref-theme"
            value={theme}
            onChange={(e) => setTheme(e.target.value as Theme)}
            className="w-full min-h-[44px] rounded-lg border border-[var(--mm-border)] bg-[var(--mm-bg)] px-3 text-sm"
          >
            <option value="light">Light Mode</option>
            <option value="dark">Dark Mode</option>
          </select>
        </div>

        <label className="flex items-center gap-2 text-sm cursor-pointer">
          <input
            type="checkbox"
            checked={accessibleOnly}
            onChange={(e) => setAccessibleOnly(e.target.checked)}
            className="h-4 w-4 accent-[#E83E8C]"
          />
          Always prioritize step-free wheelchair accessible paths
        </label>

        <button
          type="submit"
          disabled={syncMutation.isPending}
          className="inline-flex min-h-[44px] items-center rounded-lg bg-[#E83E8C] px-5 py-2 text-sm font-semibold text-white hover:bg-[#d1327b]"
        >
          {syncMutation.isPending ? 'Saving...' : 'Save Preferences'}
        </button>

        {statusMessage && (
          <p role="status" className="text-xs text-[var(--mm-text-secondary)]">
            {statusMessage}
          </p>
        )}
      </form>
    </div>
  );
}
