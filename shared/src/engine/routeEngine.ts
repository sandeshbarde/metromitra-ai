import {
  ALL_STATIONS,
  DISTRICT_COURT_INTERCHANGES,
  INTERCHANGE_CORRIDOR_CONNECTIONS,
  PINK_LINE_CONNECTIONS
} from '../data/pinkLineData.js';
import type {
  InterchangeRecord,
  JourneyAlternative,
  JourneyPlanRequest,
  JourneyPlanResult,
  JourneySegment,
  MetroLineId,
  RoutePreference,
  StationConnection,
  StationRecord,
  VerificationStatus
} from '../types/mobility.js';

export interface RouteGraphDataset {
  stations: StationRecord[];
  connections: StationConnection[];
  interchanges: InterchangeRecord[];
}

export function getDefaultGraphDataset(): RouteGraphDataset {
  return {
    stations: ALL_STATIONS,
    connections: [...PINK_LINE_CONNECTIONS, ...INTERCHANGE_CORRIDOR_CONNECTIONS],
    interchanges: DISTRICT_COURT_INTERCHANGES
  };
}

function normalize(value: string): string {
  return value.trim().toLowerCase().replace(/\s+/g, ' ');
}

export function resolveStation(
  query: string,
  stations: StationRecord[] = ALL_STATIONS
): StationRecord | null {
  const q = normalize(query);
  if (!q) return null;

  // 1. Exact ID match
  const byId = stations.find((s) => normalize(s.id) === q);
  if (byId) return byId;

  // 2. Exact name, Marathi name, or Hindi name match
  const byExactName = stations.find(
    (s) =>
      normalize(s.name) === q ||
      normalize(s.marathiName) === q ||
      normalize(s.hindiName) === q
  );
  if (byExactName) return byExactName;

  // 3. Exact alternate name match
  const byAlias = stations.find((s) =>
    s.alternateNames.some((alt) => normalize(alt) === q)
  );
  if (byAlias) return byAlias;

  return null;
}

export function searchStations(
  query: string,
  stations: StationRecord[] = ALL_STATIONS,
  lineFilter?: MetroLineId
): StationRecord[] {
  const q = normalize(query);
  const pool = lineFilter
    ? stations.filter((s) => s.metroLineId === lineFilter)
    : stations;

  if (!q) return pool;

  return pool.filter(
    (s) =>
      normalize(s.id).includes(q) ||
      normalize(s.name).includes(q) ||
      normalize(s.marathiName).includes(q) ||
      normalize(s.hindiName).includes(q) ||
      s.alternateNames.some((alt) => normalize(alt).includes(q))
  );
}

interface InternalEdge {
  from: string;
  to: string;
  metroLineId: MetroLineId;
  connectionType: 'METRO_CORRIDOR' | 'INTERCHANGE_WALKWAY';
  distanceKm: number;
  estimatedDurationMinutes: number | null;
  walkingDistanceMeters: number;
  serviceStatus: VerificationStatus;
  accessible: boolean;
  dataSource: string;
  interchangeRecord?: InterchangeRecord;
}

function buildAdjacency(
  dataset: RouteGraphDataset,
  options: {
    operationalOnly: boolean;
    accessibleOnly: boolean;
    includeInterchangeExtensions: boolean;
    allowedLines?: MetroLineId[];
  }
): Map<string, InternalEdge[]> {
  const stationMap = new Map(dataset.stations.map((s) => [s.id, s]));
  const adj = new Map<string, InternalEdge[]>();
  const lineAllowSet = options.allowedLines?.length ? new Set(options.allowedLines) : null;

  for (const s of dataset.stations) {
    adj.set(s.id, []);
  }

  for (const conn of dataset.connections) {
    if (!conn.enabled) continue;
    if (lineAllowSet && !lineAllowSet.has(conn.metroLineId)) continue;
    const fromStation = stationMap.get(conn.fromStationId);
    const toStation = stationMap.get(conn.toStationId);
    if (!fromStation || !toStation) continue;

    if (options.accessibleOnly && (!conn.accessible || !fromStation.wheelchairAccessible || !toStation.wheelchairAccessible)) {
      continue;
    }

    if (
      options.operationalOnly &&
      (conn.serviceStatus !== 'OPERATIONAL_VERIFIED' ||
        fromStation.verificationStatus !== 'OPERATIONAL_VERIFIED' ||
        toStation.verificationStatus !== 'OPERATIONAL_VERIFIED')
    ) {
      continue;
    }

    adj.get(conn.fromStationId)?.push({
      from: conn.fromStationId,
      to: conn.toStationId,
      metroLineId: conn.metroLineId,
      connectionType: conn.connectionType,
      distanceKm: conn.distanceKm,
      estimatedDurationMinutes: conn.estimatedTravelTimeMinutes,
      walkingDistanceMeters: 0,
      serviceStatus: conn.serviceStatus,
      accessible: conn.accessible,
      dataSource: conn.dataSource
    });
  }

  if (options.includeInterchangeExtensions) {
    for (const inter of dataset.interchanges) {
      if (lineAllowSet && (!lineAllowSet.has(inter.fromLineId) || !lineAllowSet.has(inter.toLineId))) {
        continue;
      }
      const fromStation = stationMap.get(inter.stationId);
      const toStation = stationMap.get(inter.targetStationId);
      if (!fromStation || !toStation) continue;

      if (options.accessibleOnly && !inter.wheelchairAccessible) {
        continue;
      }

      if (options.operationalOnly && inter.serviceStatus !== 'OPERATIONAL_VERIFIED') {
        continue;
      }

      const forwardEdge: InternalEdge = {
        from: inter.stationId,
        to: inter.targetStationId,
        metroLineId: inter.toLineId,
        connectionType: 'INTERCHANGE_WALKWAY',
        distanceKm: Number((inter.walkingDistanceMeters / 1000).toFixed(3)),
        estimatedDurationMinutes: inter.estimatedWalkMinutes,
        walkingDistanceMeters: inter.walkingDistanceMeters,
        serviceStatus: inter.serviceStatus,
        accessible: inter.wheelchairAccessible,
        dataSource: inter.dataSource,
        interchangeRecord: inter
      };

      const reverseEdge: InternalEdge = {
        from: inter.targetStationId,
        to: inter.stationId,
        metroLineId: inter.fromLineId,
        connectionType: 'INTERCHANGE_WALKWAY',
        distanceKm: Number((inter.walkingDistanceMeters / 1000).toFixed(3)),
        estimatedDurationMinutes: inter.estimatedWalkMinutes,
        walkingDistanceMeters: inter.walkingDistanceMeters,
        serviceStatus: inter.serviceStatus,
        accessible: inter.wheelchairAccessible,
        dataSource: inter.dataSource,
        interchangeRecord: inter
      };

      adj.get(inter.stationId)?.push(forwardEdge);
      adj.get(inter.targetStationId)?.push(reverseEdge);
    }
  }

  return adj;
}

function computeEdgeWeight(edge: InternalEdge, preference: RoutePreference): number {
  const baseMinutes = edge.estimatedDurationMinutes ?? edge.distanceKm * 2.5;
  switch (preference) {
    case 'fewest_transfers':
      return baseMinutes + (edge.connectionType === 'INTERCHANGE_WALKWAY' ? 1000 : 0);
    case 'less_walking':
      return baseMinutes + edge.walkingDistanceMeters * 0.5;
    case 'accessible':
      return baseMinutes + (edge.connectionType === 'INTERCHANGE_WALKWAY' ? 5 : 0);
    case 'fastest':
    default:
      return baseMinutes;
  }
}

function runDijkstra(
  originId: string,
  destinationId: string,
  adj: Map<string, InternalEdge[]>,
  preference: RoutePreference
): InternalEdge[] | null {
  const dist = new Map<string, number>();
  const prevEdge = new Map<string, InternalEdge>();
  const visited = new Set<string>();

  for (const nodeId of adj.keys()) {
    dist.set(nodeId, Infinity);
  }
  dist.set(originId, 0);

  while (true) {
    let current: string | null = null;
    let bestDist = Infinity;

    for (const [nodeId, d] of dist.entries()) {
      if (!visited.has(nodeId) && d < bestDist) {
        bestDist = d;
        current = nodeId;
      }
    }

    if (current === null || bestDist === Infinity) break;
    if (current === destinationId) break;

    visited.add(current);
    const neighbors = adj.get(current) ?? [];

    for (const edge of neighbors) {
      if (visited.has(edge.to)) continue;
      const weight = computeEdgeWeight(edge, preference);
      const alt = bestDist + weight;
      if (alt < (dist.get(edge.to) ?? Infinity)) {
        dist.set(edge.to, alt);
        prevEdge.set(edge.to, edge);
      }
    }
  }

  if (!prevEdge.has(destinationId)) {
    return null;
  }

  const path: InternalEdge[] = [];
  let curr = destinationId;
  while (curr !== originId) {
    const edge = prevEdge.get(curr);
    if (!edge) return null;
    path.unshift(edge);
    curr = edge.from;
  }
  return path;
}

function buildAlternative(
  routeId: string,
  label: string,
  preference: RoutePreference,
  edges: InternalEdge[],
  stationMap: Map<string, StationRecord>
): JourneyAlternative {
  const firstEdge = edges[0]!;
  const origin = stationMap.get(firstEdge.from)!;
  const destination = stationMap.get(edges[edges.length - 1]!.to)!;

  const stations: StationRecord[] = [origin];
  const segments: JourneySegment[] = [];
  const interchangeDetails: InterchangeRecord[] = [];
  const linesUsedSet = new Set<MetroLineId>();

  let totalDistanceKm = 0;
  let totalMinutes = 0;
  let hasMissingDurationData = false;
  let walkingDistanceMeters = 0;
  let transfers = 0;
  const warnings = new Set<string>();

  for (const edge of edges) {
    const fromStation = stationMap.get(edge.from)!;
    const toStation = stationMap.get(edge.to)!;
    stations.push(toStation);
    linesUsedSet.add(edge.metroLineId);

    totalDistanceKm += edge.distanceKm;
    walkingDistanceMeters += edge.walkingDistanceMeters;

    if (edge.estimatedDurationMinutes === null) {
      hasMissingDurationData = true;
      warnings.add('Duration data is missing for one or more corridor segments.');
    } else {
      totalMinutes += edge.estimatedDurationMinutes;
    }

    if (edge.connectionType === 'INTERCHANGE_WALKWAY') {
      transfers += 1;
      if (edge.interchangeRecord) {
        interchangeDetails.push(edge.interchangeRecord);
      }
    }

    if (edge.serviceStatus !== 'OPERATIONAL_VERIFIED') {
      warnings.add(
        `Segment ${fromStation.name} → ${toStation.name} has status ${edge.serviceStatus}.`
      );
    }

    segments.push({
      fromStation,
      toStation,
      metroLineId: edge.metroLineId,
      connectionType: edge.connectionType,
      distanceKm: Number(edge.distanceKm.toFixed(2)),
      estimatedDurationMinutes: edge.estimatedDurationMinutes,
      serviceStatus: edge.serviceStatus,
      dataSource: edge.dataSource
    });
  }

  const allOperational =
    segments.every((s) => s.serviceStatus === 'OPERATIONAL_VERIFIED') &&
    stations.every((s) => s.verificationStatus === 'OPERATIONAL_VERIFIED');

  const hasUnknown =
    segments.some((s) => s.serviceStatus === 'SERVICE_STATUS_UNKNOWN') ||
    stations.some((s) => s.verificationStatus === 'SERVICE_STATUS_UNKNOWN');

  const serviceAvailability: VerificationStatus = allOperational
    ? 'OPERATIONAL_VERIFIED'
    : hasUnknown
      ? 'SERVICE_STATUS_UNKNOWN'
      : 'PROJECT_PLANNED';

  const dataConfidence = allOperational
    ? 'VERIFIED_OPERATIONAL'
    : hasMissingDurationData
      ? 'PARTIAL_DATA'
      : 'PROJECT_ALIGNMENT_ESTIMATE';

  return {
    routeId,
    label,
    preferenceMatched: preference,
    origin,
    destination,
    stations,
    segments,
    linesUsed: Array.from(linesUsedSet),
    transfers,
    interchangeDetails,
    totalDistanceKm: Number(totalDistanceKm.toFixed(2)),
    estimatedDurationMinutes: hasMissingDurationData ? null : totalMinutes,
    hasMissingDurationData,
    walkingDistanceMeters,
    serviceAvailability,
    dataConfidence,
    warnings: Array.from(warnings)
  };
}

export function planJourney(
  request: JourneyPlanRequest,
  dataset: RouteGraphDataset = getDefaultGraphDataset()
): JourneyPlanResult {
  const originStation = resolveStation(request.origin, dataset.stations);
  if (!originStation) {
    return {
      success: false,
      alternatives: [],
      errorCode: 'INVALID_ORIGIN',
      errorMessage: `Origin station "${request.origin}" was not found in the verified station inventory.`
    };
  }

  const destinationStation = resolveStation(request.destination, dataset.stations);
  if (!destinationStation) {
    return {
      success: false,
      alternatives: [],
      errorCode: 'INVALID_DESTINATION',
      errorMessage: `Destination station "${request.destination}" was not found in the verified station inventory.`
    };
  }

  if (originStation.id === destinationStation.id) {
    return {
      success: false,
      alternatives: [],
      errorCode: 'SAME_ORIGIN_DESTINATION',
      errorMessage: 'Origin and destination stations cannot be the same.'
    };
  }

  const operationalOnly = request.operationalOnly ?? false;
  const includeInterchangeExtensions = request.includeInterchangeExtensions ?? true;
  const preference = request.preference ?? 'fastest';

  if (
    operationalOnly &&
    (originStation.verificationStatus !== 'OPERATIONAL_VERIFIED' ||
      destinationStation.verificationStatus !== 'OPERATIONAL_VERIFIED')
  ) {
    return {
      success: false,
      alternatives: [],
      errorCode: 'SERVICE_UNAVAILABLE',
      errorMessage: `Passenger service is not verified operational between ${originStation.name} (${originStation.verificationStatus}) and ${destinationStation.name} (${destinationStation.verificationStatus}).`
    };
  }

  const stationMap = new Map(dataset.stations.map((s) => [s.id, s]));
  const adj = buildAdjacency(dataset, {
    operationalOnly,
    accessibleOnly: preference === 'accessible',
    includeInterchangeExtensions,
    allowedLines: request.allowedLines
  });

  const primaryEdges = runDijkstra(originStation.id, destinationStation.id, adj, preference);
  if (!primaryEdges) {
    return {
      success: false,
      alternatives: [],
      errorCode: operationalOnly ? 'SERVICE_UNAVAILABLE' : 'DISCONNECTED_NETWORK',
      errorMessage: operationalOnly
        ? 'No verified operational route connects the selected stations.'
        : 'No connected route exists between the selected stations with the current constraints.'
    };
  }

  const alternatives: JourneyAlternative[] = [
    buildAlternative('route-primary', 'Recommended Route', preference, primaryEdges, stationMap)
  ];

  // Attempt to compute a distinct alternative with a secondary preference
  const secondaryPreference: RoutePreference =
    preference === 'fastest' ? 'fewest_transfers' : 'fastest';
  const secondaryEdges = runDijkstra(
    originStation.id,
    destinationStation.id,
    adj,
    secondaryPreference
  );

  if (secondaryEdges) {
    const primaryKey = primaryEdges.map((e) => `${e.from}->${e.to}`).join('|');
    const secondaryKey = secondaryEdges.map((e) => `${e.from}->${e.to}`).join('|');
    if (primaryKey !== secondaryKey) {
      alternatives.push(
        buildAlternative(
          'route-secondary',
          secondaryPreference === 'fewest_transfers' ? 'Fewest Transfers' : 'Fastest Alignment',
          secondaryPreference,
          secondaryEdges,
          stationMap
        )
      );
    }
  }

  return {
    success: true,
    alternatives
  };
}

export function getDistrictCourtInterchangeDetails(
  dataset: RouteGraphDataset = getDefaultGraphDataset()
): {
  station: StationRecord | undefined;
  interchanges: InterchangeRecord[];
} {
  const station = dataset.stations.find((s) => s.id === 'PMR-23');
  const interchanges = dataset.interchanges.filter(
    (i) => i.stationId === 'PMR-23' || i.targetStationId === 'PMR-23'
  );
  return { station, interchanges };
}
