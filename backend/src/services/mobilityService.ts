import {
  ACCESSIBILITY_FEATURES,
  ALL_STATIONS,
  CROWD_OBSERVATIONS,
  LAST_MILE_OPTIONS,
  METRO_LINES,
  PINK_LINE_STATIONS,
  SERVICE_ALERTS,
  getDistrictCourtInterchangeDetails,
  planJourney,
  resolveStation,
  searchStations,
  type JourneyPlanRequest,
  type RoutePreference
} from '@metromitra/shared';

export function getAllLinesSummary() {
  return METRO_LINES.map((line) => {
    const stations = ALL_STATIONS.filter((s) => s.metroLineId === line.id);
    return {
      ...line,
      stationCount: stations.length
    };
  });
}

export function getStationsByLine(lineId: 'PINK_LINE_3' | 'PURPLE_LINE_1' | 'AQUA_LINE_2') {
  const line = METRO_LINES.find((l) => l.id === lineId);
  if (!line) return null;
  const stations = ALL_STATIONS.filter((s) => s.metroLineId === lineId);
  return { line, stations };
}

export function getPinkLineStations() {
  return {
    line: METRO_LINES.find((l) => l.id === 'PINK_LINE_3')!,
    stations: PINK_LINE_STATIONS
  };
}

export function getPinkLineStatus() {
  const line = METRO_LINES.find((l) => l.id === 'PINK_LINE_3');
  if (!line) {
    throw new Error('PINK_LINE_NOT_FOUND');
  }
  const statusCounts = PINK_LINE_STATIONS.reduce<Record<string, number>>((acc, s) => {
    acc[s.verificationStatus] = (acc[s.verificationStatus] ?? 0) + 1;
    return acc;
  }, {});
  return {
    line,
    totalStations: PINK_LINE_STATIONS.length,
    statusCounts,
    alerts: SERVICE_ALERTS.filter((a) => a.lineId === 'PINK_LINE_3'),
    lastUpdated: line.lastUpdated
  };
}

export function findStations(query: string, lineId?: 'PINK_LINE_3' | 'PURPLE_LINE_1' | 'AQUA_LINE_2') {
  return searchStations(query, ALL_STATIONS, lineId);
}

export function getStationByIdOrName(query: string) {
  const station = resolveStation(query, ALL_STATIONS);
  if (!station) return null;
  const accessibility = ACCESSIBILITY_FEATURES.find((a) => a.stationId === station.id) ?? null;
  const lastMile = LAST_MILE_OPTIONS.filter((l) => l.stationId === station.id);
  const crowd = CROWD_OBSERVATIONS.find((c) => c.stationId === station.id) ?? null;
  const alerts = SERVICE_ALERTS.filter(
    (a) => a.stationId === station.id || (a.stationId === null && a.lineId === station.metroLineId)
  );
  return { station, accessibility, lastMile, crowd, alerts };
}

export function computeJourney(request: JourneyPlanRequest) {
  return planJourney(request);
}

export function compareJourneyPreferences(
  origin: string,
  destination: string,
  preferences: RoutePreference[] = ['fastest', 'fewest_transfers', 'less_walking', 'accessible'],
  operationalOnly = false
) {
  const results = preferences.map((preference) => ({
    preference,
    result: planJourney({ origin, destination, preference, operationalOnly })
  }));
  return {
    origin,
    destination,
    comparisons: results
  };
}

export function getInterchangeSummary() {
  const details = getDistrictCourtInterchangeDetails();
  const connectedLines = METRO_LINES.filter(
    (l) => l.id === 'PURPLE_LINE_1' || l.id === 'AQUA_LINE_2'
  );
  return {
    ...details,
    connectedLines
  };
}

export function recommendLastMile(stationQuery: string, mode?: string) {
  const station = resolveStation(stationQuery, ALL_STATIONS);
  if (!station) {
    return { found: false as const, station: null, options: [] };
  }
  let options = LAST_MILE_OPTIONS.filter((o) => o.stationId === station.id);
  if (mode) {
    options = options.filter((o) => o.mode.toLowerCase() === mode.toLowerCase());
  }
  return {
    found: true as const,
    station,
    options,
    notice:
      options.length === 0
        ? 'No specific last-mile records exist for this station. Standard walking or local auto-rickshaw estimates apply.'
        : 'All last-mile connections are static estimates; live vehicle availability is not claimed.'
  };
}

export function getCrowdInsightsList(stationId?: string) {
  const observations = stationId
    ? CROWD_OBSERVATIONS.filter((c) => c.stationId.toLowerCase() === stationId.toLowerCase())
    : CROWD_OBSERVATIONS;
  return {
    observations,
    disclaimer:
      'Crowd observations are explicitly tagged as SIMULATED_DEMO or VERIFIED_HISTORICAL. Live turnstile counts are not available.'
  };
}

export function getAlertsList(lineId?: string) {
  return lineId
    ? SERVICE_ALERTS.filter((a) => a.lineId === lineId)
    : SERVICE_ALERTS;
}

export function getAccessibilityList(stationId?: string) {
  if (stationId) {
    const station = resolveStation(stationId, ALL_STATIONS);
    if (!station) return [];
    return ACCESSIBILITY_FEATURES.filter((a) => a.stationId === station.id);
  }
  return ACCESSIBILITY_FEATURES;
}
