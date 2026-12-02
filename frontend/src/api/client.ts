import type {
  AccessibilityFeature,
  CrowdObservation,
  InterchangeRecord,
  JourneyPlanRequest,
  JourneyPlanResult,
  LastMileOption,
  MetroLineRecord,
  RoutePreference,
  ServiceAlert,
  StationRecord
} from '@metromitra/shared';

export class ApiError extends Error {
  status: number;
  code: string;
  constructor(status: number, code: string, message: string) {
    super(message);
    this.status = status;
    this.code = code;
  }
}

async function apiFetch<T>(
  path: string,
  init: RequestInit = {},
  authToken?: string
): Promise<T> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 15_000);

  try {
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      ...(init.headers as Record<string, string> | undefined)
    };
    if (authToken) {
      headers['Authorization'] = `Bearer ${authToken}`;
    }
    const res = await fetch(path, {
      ...init,
      headers,
      signal: controller.signal
    });
    if (res.status === 204) {
      return undefined as T;
    }
    const body = await res.json().catch(() => ({}));
    if (!res.ok) {
      throw new ApiError(
        res.status,
        body.error ?? body.errorCode ?? 'API_ERROR',
        body.errorMessage ?? body.message ?? `Request failed (${res.status})`
      );
    }
    return body as T;
  } finally {
    clearTimeout(timeout);
  }
}

export const api = {
  getHealth: () =>
    apiFetch<{ status: string; database: string; geminiConfigured: boolean }>('/api/v1/health'),

  getPinkLineStations: () =>
    apiFetch<{ line: MetroLineRecord; stations: StationRecord[] }>('/api/v1/pink-line/stations'),

  getPinkLineStatus: () =>
    apiFetch<{
      line: MetroLineRecord;
      totalStations: number;
      statusCounts: Record<string, number>;
      alerts: ServiceAlert[];
      lastUpdated: string;
    }>('/api/v1/pink-line/status'),

  searchStations: (q: string, lineId?: string) => {
    const params = new URLSearchParams({ q });
    if (lineId) params.set('lineId', lineId);
    return apiFetch<{ count: number; stations: StationRecord[] }>(
      `/api/v1/stations/search?${params.toString()}`
    );
  },

  planJourney: (payload: JourneyPlanRequest) =>
    apiFetch<JourneyPlanResult>('/api/v1/journey/plan', {
      method: 'POST',
      body: JSON.stringify(payload)
    }),

  compareJourneys: (origin: string, destination: string, operationalOnly = false) =>
    apiFetch<{
      origin: string;
      destination: string;
      comparisons: Array<{ preference: RoutePreference; result: JourneyPlanResult }>;
    }>('/api/v1/journey/compare', {
      method: 'POST',
      body: JSON.stringify({ origin, destination, operationalOnly })
    }),

  getDistrictCourtInterchange: () =>
    apiFetch<{
      station: StationRecord;
      interchanges: InterchangeRecord[];
      connectedLines: MetroLineRecord[];
    }>('/api/v1/interchange/district-court'),

  recommendLastMile: (station: string, mode?: string) =>
    apiFetch<{
      found: boolean;
      station: StationRecord;
      options: LastMileOption[];
      notice: string;
    }>('/api/v1/last-mile/recommend', {
      method: 'POST',
      body: JSON.stringify({ station, mode })
    }),

  getCrowdInsights: (stationId?: string) =>
    apiFetch<{ observations: CrowdObservation[]; disclaimer: string }>(
      stationId ? `/api/v1/crowd/insights?stationId=${encodeURIComponent(stationId)}` : '/api/v1/crowd/insights'
    ),

  getAlerts: () => apiFetch<{ alerts: ServiceAlert[] }>('/api/v1/alerts'),

  getAccessibility: (stationId?: string) =>
    apiFetch<{ features: AccessibilityFeature[] }>(
      stationId ? `/api/v1/accessibility?stationId=${encodeURIComponent(stationId)}` : '/api/v1/accessibility'
    ),

  getStationDetails: (id: string) =>
    apiFetch<{
      station: StationRecord;
      accessibility: AccessibilityFeature | null;
      lastMile: LastMileOption[];
      crowd: CrowdObservation | null;
      alerts: ServiceAlert[];
    }>(`/api/v1/stations/${encodeURIComponent(id)}`),

  register: (payload: { email: string; password: string; displayName: string }) =>
    apiFetch<{
      token: string;
      user: { id: string; email: string | null; displayName: string; role: string; isGuest: boolean };
    }>('/api/v1/auth/register', { method: 'POST', body: JSON.stringify(payload) }),

  login: (payload: { email: string; password: string }) =>
    apiFetch<{
      token: string;
      user: { id: string; email: string | null; displayName: string; role: string; isGuest: boolean };
    }>('/api/v1/auth/login', { method: 'POST', body: JSON.stringify(payload) }),

  startGuestSession: (displayName?: string) =>
    apiFetch<{
      token: string;
      user: { id: string; email: string | null; displayName: string; role: string; isGuest: boolean };
    }>('/api/v1/auth/guest', { method: 'POST', body: JSON.stringify({ displayName }) }),

  askAi: (payload: {
    message: string;
    language: 'en' | 'hi' | 'mr';
    origin?: string;
    destination?: string;
  }) =>
    apiFetch<{
      reply: string;
      language: 'en' | 'hi' | 'mr';
      toolsUsed: string[];
      verifiedStationsReferenced: string[];
      provenance: string[];
      isFallback: boolean;
      warnings: string[];
    }>('/api/v1/ai/chat', {
      method: 'POST',
      body: JSON.stringify(payload)
    }),

  getUserPreferences: (authToken: string) =>
    apiFetch<{
      preferences: {
        language: 'en' | 'hi' | 'mr';
        routePreference: RoutePreference;
        theme: 'light' | 'dark';
        accessibleOnly: boolean;
      };
    }>('/api/v1/user/preferences', {}, authToken),

  saveUserPreferences: (
    authToken: string,
    prefs: {
      language: 'en' | 'hi' | 'mr';
      routePreference: RoutePreference;
      theme: 'light' | 'dark';
      accessibleOnly: boolean;
    }
  ) =>
    apiFetch('/api/v1/user/preferences', { method: 'POST', body: JSON.stringify(prefs) }, authToken),

  getAdminOverview: (authToken: string) =>
    apiFetch<{
      pinkLineStatus: { totalStations: number };
      alertsCount: number;
      crowdCount: number;
    }>('/api/v1/admin/overview', {}, authToken)
};
