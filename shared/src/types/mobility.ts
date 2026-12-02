export type VerificationStatus =
  | 'OPERATIONAL_VERIFIED'
  | 'PROJECT_PLANNED'
  | 'NOT_OPERATIONAL'
  | 'SERVICE_STATUS_UNKNOWN'
  | 'DATA_UNAVAILABLE';

export type CrowdDataClassification =
  | 'VERIFIED_LIVE'
  | 'VERIFIED_HISTORICAL'
  | 'SIMULATED_DEMO'
  | 'DATA_UNAVAILABLE';

export type MetroLineId = 'PINK_LINE_3' | 'PURPLE_LINE_1' | 'AQUA_LINE_2';

export type RoutePreference =
  | 'fastest'
  | 'fewest_transfers'
  | 'less_walking'
  | 'accessible';

export type ConnectionType = 'METRO_CORRIDOR' | 'INTERCHANGE_WALKWAY';

export type LastMileMode = 'WALKING' | 'AUTO_RICKSHAW' | 'BUS' | 'FEEDER_SHUTTLE';

export interface Coordinates {
  lat: number;
  lng: number;
}

export interface SchematicPosition {
  x: number;
  y: number;
}

export interface MetroLineRecord {
  id: MetroLineId;
  name: string;
  shortName: string;
  operator: string;
  colorHex: string;
  corridor: string;
  verificationStatus: VerificationStatus;
  dataSource: string;
  lastUpdated: string;
}

export interface StationRecord {
  id: string;
  sequenceNumber: number;
  name: string;
  marathiName: string;
  hindiName: string;
  alternateNames: string[];
  metroLineId: MetroLineId;
  isInterchange: boolean;
  interchangeLines: MetroLineId[];
  coordinates: Coordinates | null;
  schematicPosition: SchematicPosition;
  verificationStatus: VerificationStatus;
  wheelchairAccessible: boolean;
  dataSource: string;
  lastUpdated: string;
  notes?: string;
}

export interface StationConnection {
  id: string;
  fromStationId: string;
  toStationId: string;
  metroLineId: MetroLineId;
  distanceKm: number;
  estimatedTravelTimeMinutes: number | null;
  connectionType: ConnectionType;
  serviceStatus: VerificationStatus;
  enabled: boolean;
  accessible: boolean;
  dataSource: string;
  lastUpdated: string;
}

export interface InterchangeRecord {
  id: string;
  stationId: string;
  stationName: string;
  fromLineId: MetroLineId;
  toLineId: MetroLineId;
  targetStationId: string;
  targetStationName: string;
  walkingDistanceMeters: number;
  estimatedWalkMinutes: number;
  transferDescription: string;
  wheelchairAccessible: boolean;
  serviceStatus: VerificationStatus;
  dataSource: string;
  lastUpdated: string;
}

export interface LastMileOption {
  id: string;
  stationId: string;
  mode: LastMileMode;
  connectionPoint: string;
  approximateDistanceKm: number;
  estimatedDurationMinutes: number | null;
  availabilityStatus: 'ESTIMATED_STATIC' | 'DATA_UNAVAILABLE';
  liveAvailabilitySupported: false;
  isEstimated: true;
  dataSource: string;
  lastUpdated: string;
  notes: string;
}

export interface CrowdObservation {
  id: string;
  stationId: string;
  stationName: string;
  timeWindow: string;
  crowdLevel: 'LOW' | 'MODERATE' | 'HIGH' | 'UNKNOWN';
  occupancyPercentEstimate: number | null;
  peakHours: string[];
  classification: CrowdDataClassification;
  dataSource: string;
  lastUpdated: string;
}

export interface AccessibilityFeature {
  stationId: string;
  stepFreeAccess: boolean;
  elevatorAvailable: boolean;
  rampAvailable: boolean;
  tactilePaving: boolean;
  brailleSignage: boolean;
  accessibleRestroom: boolean;
  wheelchairGateWidthCm: number | null;
  verificationStatus: VerificationStatus;
  dataSource: string;
  lastUpdated: string;
}

export interface ServiceAlert {
  id: string;
  lineId: MetroLineId;
  stationId: string | null;
  severity: 'INFO' | 'ADVISORY' | 'WARNING' | 'CRITICAL';
  title: string;
  message: string;
  verificationStatus: VerificationStatus;
  dataSource: string;
  publishedAt: string;
  lastUpdated: string;
}

export interface JourneySegment {
  fromStation: StationRecord;
  toStation: StationRecord;
  metroLineId: MetroLineId;
  connectionType: ConnectionType;
  distanceKm: number;
  estimatedDurationMinutes: number | null;
  serviceStatus: VerificationStatus;
  dataSource: string;
}

export interface JourneyAlternative {
  routeId: string;
  label: string;
  preferenceMatched: RoutePreference;
  origin: StationRecord;
  destination: StationRecord;
  stations: StationRecord[];
  segments: JourneySegment[];
  linesUsed: MetroLineId[];
  transfers: number;
  interchangeDetails: InterchangeRecord[];
  totalDistanceKm: number;
  estimatedDurationMinutes: number | null;
  hasMissingDurationData: boolean;
  walkingDistanceMeters: number;
  serviceAvailability: VerificationStatus;
  dataConfidence: 'VERIFIED_OPERATIONAL' | 'PROJECT_ALIGNMENT_ESTIMATE' | 'PARTIAL_DATA';
  warnings: string[];
}

export interface JourneyPlanRequest {
  origin: string;
  destination: string;
  preference?: RoutePreference;
  operationalOnly?: boolean;
  includeInterchangeExtensions?: boolean;
  allowedLines?: MetroLineId[];
}

export interface JourneyPlanResult {
  success: boolean;
  alternatives: JourneyAlternative[];
  errorCode?:
    | 'INVALID_ORIGIN'
    | 'INVALID_DESTINATION'
    | 'SAME_ORIGIN_DESTINATION'
    | 'NO_ROUTE_FOUND'
    | 'SERVICE_UNAVAILABLE'
    | 'DISCONNECTED_NETWORK';
  errorMessage?: string;
}
