import React, { createContext, useContext, useEffect, useState } from 'react';
import type { JourneyAlternative, RoutePreference } from '@metromitra/shared';

export type Language = 'en' | 'hi' | 'mr';
export type Theme = 'light' | 'dark';

export interface SavedRouteItem {
  id: string;
  label: string;
  origin: string;
  destination: string;
  preference: RoutePreference;
  createdAt: string;
}

export interface HistoryItem {
  id: string;
  origin: string;
  destination: string;
  preference: RoutePreference;
  distanceKm: number;
  timestamp: string;
}

export interface AuthUser {
  id: string;
  email: string | null;
  displayName: string;
  role: string;
  isGuest: boolean;
}

export interface AuthSession {
  token: string;
  user: AuthUser;
}

interface AppContextValue {
  language: Language;
  setLanguage: (lang: Language) => void;
  theme: Theme;
  toggleTheme: () => void;
  setTheme: (theme: Theme) => void;
  defaultPreference: RoutePreference;
  setDefaultPreference: (pref: RoutePreference) => void;
  accessibleOnly: boolean;
  setAccessibleOnly: (val: boolean) => void;
  userId: string;
  authSession: AuthSession | null;
  setAuthSession: (session: AuthSession | null) => void;
  activeJourney: JourneyAlternative | null;
  setActiveJourney: (journey: JourneyAlternative | null) => void;
  savedRoutes: SavedRouteItem[];
  saveRoute: (item: Omit<SavedRouteItem, 'id' | 'createdAt'>) => void;
  removeSavedRoute: (id: string) => void;
  history: HistoryItem[];
  addHistory: (item: Omit<HistoryItem, 'id' | 'timestamp'>) => void;
  clearHistory: () => void;
}

const AppContext = createContext<AppContextValue | null>(null);

const STORAGE_SAVED = 'metromitra_saved_routes_v1';
const STORAGE_HISTORY = 'metromitra_history_v1';
const STORAGE_PREFS = 'metromitra_prefs_v1';
const STORAGE_AUTH = 'metromitra_auth_v1';

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [language, setLanguageState] = useState<Language>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_PREFS);
      return raw ? (JSON.parse(raw).language ?? 'en') : 'en';
    } catch {
      return 'en';
    }
  });

  const [theme, setThemeState] = useState<Theme>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_PREFS);
      return raw ? (JSON.parse(raw).theme ?? 'light') : 'light';
    } catch {
      return 'light';
    }
  });

  const [defaultPreference, setDefaultPreference] = useState<RoutePreference>('fastest');
  const [accessibleOnly, setAccessibleOnly] = useState(false);
  const [authSession, setAuthSessionState] = useState<AuthSession | null>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_AUTH);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  });
  const setAuthSession = (session: AuthSession | null) => {
    setAuthSessionState(session);
    try {
      if (session) localStorage.setItem(STORAGE_AUTH, JSON.stringify(session));
      else localStorage.removeItem(STORAGE_AUTH);
    } catch {
      // ignore
    }
  };
  const userId = authSession?.user.id ?? 'commuter-local-01';
  const [activeJourney, setActiveJourney] = useState<JourneyAlternative | null>(null);

  const [savedRoutes, setSavedRoutes] = useState<SavedRouteItem[]>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_SAVED);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  });

  const [history, setHistory] = useState<HistoryItem[]>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_HISTORY);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') root.classList.add('dark');
    else root.classList.remove('dark');
    try {
      localStorage.setItem(
        STORAGE_PREFS,
        JSON.stringify({ language, theme, defaultPreference, accessibleOnly })
      );
    } catch {
      // ignore storage quota errors
    }
  }, [language, theme, defaultPreference, accessibleOnly]);

  const setLanguage = (lang: Language) => setLanguageState(lang);
  const setTheme = (t: Theme) => setThemeState(t);
  const toggleTheme = () => setThemeState((prev) => (prev === 'light' ? 'dark' : 'light'));

  const saveRoute = (item: Omit<SavedRouteItem, 'id' | 'createdAt'>) => {
    const next: SavedRouteItem = {
      ...item,
      id: `sr-${Date.now()}`,
      createdAt: new Date().toISOString()
    };
    setSavedRoutes((prev) => {
      const updated = [next, ...prev.filter((r) => r.origin !== item.origin || r.destination !== item.destination)];
      try {
        localStorage.setItem(STORAGE_SAVED, JSON.stringify(updated));
      } catch {
        // ignore
      }
      return updated;
    });
  };

  const removeSavedRoute = (id: string) => {
    setSavedRoutes((prev) => {
      const updated = prev.filter((r) => r.id !== id);
      try {
        localStorage.setItem(STORAGE_SAVED, JSON.stringify(updated));
      } catch {
        // ignore
      }
      return updated;
    });
  };

  const addHistory = (item: Omit<HistoryItem, 'id' | 'timestamp'>) => {
    const next: HistoryItem = {
      ...item,
      id: `hist-${Date.now()}`,
      timestamp: new Date().toISOString()
    };
    setHistory((prev) => {
      const updated = [next, ...prev].slice(0, 20);
      try {
        localStorage.setItem(STORAGE_HISTORY, JSON.stringify(updated));
      } catch {
        // ignore
      }
      return updated;
    });
  };

  const clearHistory = () => {
    setHistory([]);
    try {
      localStorage.removeItem(STORAGE_HISTORY);
    } catch {
      // ignore
    }
  };

  return (
    <AppContext.Provider
      value={{
        language,
        setLanguage,
        theme,
        toggleTheme,
        setTheme,
        defaultPreference,
        setDefaultPreference,
        accessibleOnly,
        setAccessibleOnly,
        userId,
        authSession,
        setAuthSession,
        activeJourney,
        setActiveJourney,
        savedRoutes,
        saveRoute,
        removeSavedRoute,
        history,
        addHistory,
        clearHistory
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
