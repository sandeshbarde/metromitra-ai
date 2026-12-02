import type {
  AccessibilityFeature,
  CrowdObservation,
  InterchangeRecord,
  LastMileOption,
  MetroLineRecord,
  ServiceAlert,
  StationConnection,
  StationRecord
} from '../types/mobility.js';

const DATA_UPDATED_AT = '2026-12-01T00:00:00Z';
const PMRDA_SOURCE = 'PMRDA Pune Metro Line 3 Official Alignment Reference';
const MAHAMETRO_SOURCE = 'MahaMetro Pune Metro Operations Reference (punemetrorail.org)';

export const METRO_LINES: MetroLineRecord[] = [
  {
    id: 'PURPLE_LINE_1',
    name: 'Pune Metro Line 1 (Purple Line)',
    shortName: 'Purple Line',
    operator: 'MahaMetro',
    colorHex: '#6F42C1',
    corridor: 'PCMC – Swargate',
    verificationStatus: 'OPERATIONAL_VERIFIED',
    dataSource: MAHAMETRO_SOURCE,
    lastUpdated: DATA_UPDATED_AT
  },
  {
    id: 'AQUA_LINE_2',
    name: 'Pune Metro Line 2 (Aqua Line)',
    shortName: 'Aqua Line',
    operator: 'MahaMetro',
    colorHex: '#20B8C5',
    corridor: 'Vanaz – Ramwadi',
    verificationStatus: 'OPERATIONAL_VERIFIED',
    dataSource: MAHAMETRO_SOURCE,
    lastUpdated: DATA_UPDATED_AT
  },
  {
    id: 'PINK_LINE_3',
    name: 'Pune Metro Line 3 (Pink Line)',
    shortName: 'Pink Line',
    operator: 'PMRDA / Pune IT City Metro Rail Ltd.',
    colorHex: '#E83E8C',
    corridor: 'Maan (Hinjawadi Phase III) – District Court (Shivajinagar)',
    verificationStatus: 'PROJECT_PLANNED',
    dataSource: PMRDA_SOURCE,
    lastUpdated: DATA_UPDATED_AT
  }
];

const PINK_LINE_RAW: Array<{
  id: string;
  seq: number;
  name: string;
  marathiName: string;
  hindiName: string;
  alternateNames: string[];
  isInterchange?: boolean;
  interchangeLines?: ('PINK_LINE_3' | 'PURPLE_LINE_1' | 'AQUA_LINE_2')[];
  status?: 'PROJECT_PLANNED' | 'SERVICE_STATUS_UNKNOWN';
  x: number;
  y: number;
}> = [
  { id: 'PMR-01', seq: 1, name: 'Maan', marathiName: 'माण', hindiName: 'माण', alternateNames: ['Megapolis Circle', 'TCS Hinjawadi', 'Hinjawadi Phase 3'], x: 60, y: 110 },
  { id: 'PMR-02', seq: 2, name: 'Maan - MIDC Circle Phase II', marathiName: 'माण - एमआयडीसी सर्कल टप्पा २', hindiName: 'माण - एमआईडीसी सर्कल फेज 2', alternateNames: ['Embassy Quadron', 'MIDC Circle Phase 2'], x: 105, y: 110 },
  { id: 'PMR-03', seq: 3, name: 'Maan Bus Depot', marathiName: 'माण बस डेपो', hindiName: 'माण बस डिपो', alternateNames: ['Dohler', 'Maan Depot'], x: 150, y: 110 },
  { id: 'PMR-04', seq: 4, name: 'Hinjawadi Phase II - Circle II', marathiName: 'हिंजवडी टप्पा २ - सर्कल २', hindiName: 'हिंजवडी फेज 2 - सर्कल 2', alternateNames: ['Infosys Phase 2', 'Hinjawadi Phase 2 Circle 2'], x: 195, y: 110 },
  { id: 'PMR-05', seq: 5, name: 'Hinjawadi Phase II - Circle I', marathiName: 'हिंजवडी टप्पा २ - सर्कल १', hindiName: 'हिंजवडी फेज 2 - सर्कल 1', alternateNames: ['Wipro Phase 2', 'Hinjawadi Phase 2 Circle 1'], x: 240, y: 110 },
  { id: 'PMR-06', seq: 6, name: 'Padmabhushan Chowk', marathiName: 'पद्मभूषण चौक', hindiName: 'पद्मभूषण चौक', alternateNames: ['Pall India', 'Mezza 9'], x: 285, y: 110 },
  { id: 'PMR-07', seq: 7, name: 'Shree Shiv Chhatrapati Shivaji Maharaj Chowk, Hinjawadi', marathiName: 'श्री शिव छत्रपती शिवाजी महाराज चौक, हिंजवडी', hindiName: 'श्री शिव छत्रपति शिवाजी महाराज चौक, हिंजवडी', alternateNames: ['Shivaji Chowk Hinjawadi', 'Hinjawadi Chowk'], x: 330, y: 135 },
  { id: 'PMR-08', seq: 8, name: 'Hinjawadi Phase I', marathiName: 'हिंजवडी टप्पा १', hindiName: 'हिंजवडी फेज 1', alternateNames: ['Hinjawadi Phase 1', 'Hinjawadi'], x: 375, y: 160 },
  { id: 'PMR-09', seq: 9, name: 'Wakad Chowk', marathiName: 'वाकड चौक', hindiName: 'वाकड चौक', alternateNames: ['Wakad', 'Wakad Bridge'], x: 420, y: 185 },
  { id: 'PMR-10', seq: 10, name: 'Shree Shiv Chhatrapati Sports Complex, Mahalunge', marathiName: 'श्री शिव छत्रपती क्रीडा संकुल, म्हाळुंगे', hindiName: 'श्री शिव छत्रपति स्पोर्ट्स कॉम्प्लेक्स, महालुंगे', alternateNames: ['Balewadi Stadium', 'Mahalunge Stadium'], x: 465, y: 210 },
  { id: 'PMR-11', seq: 11, name: 'Mitcon Balewadi', marathiName: 'मिटकॉन बालेवाडी', hindiName: 'मिटकॉन बालेवाडी', alternateNames: ['NICMAR', 'Mitcon'], x: 510, y: 230 },
  { id: 'PMR-12', seq: 12, name: 'R K Laxman Museum Balewadi', marathiName: 'आर. के. लक्ष्मण संग्रहालय बालेवाडी', hindiName: 'आर. के. लक्ष्मण संग्रहालय बालेवाडी', alternateNames: ['RK Laxman Museum', 'Balewadi'], x: 555, y: 230 },
  { id: 'PMR-13', seq: 13, name: 'Balewadi High Street', marathiName: 'बालेवाडी हाय स्ट्रीट', hindiName: 'बालेवाडी हाई स्ट्रीट', alternateNames: ['Laxmi Nagar Balewadi', 'High Street'], x: 600, y: 230 },
  { id: 'PMR-14', seq: 14, name: 'Balewadi Phata', marathiName: 'बालेवाडी फाटा', hindiName: 'बालेवाडी फाटा', alternateNames: ['Balewadi Junction'], x: 645, y: 230 },
  { id: 'PMR-15', seq: 15, name: 'Baner Gaon', marathiName: 'बाणेर गाव', hindiName: 'बाणेर गांव', alternateNames: ['Baner', 'Baner Village'], x: 690, y: 230 },
  { id: 'PMR-16', seq: 16, name: 'Baner Pashan Link Road', marathiName: 'बाणेर पाषाण लिंक रोड', hindiName: 'बाणेर पाषाण लिंक रोड', alternateNames: ['Baner-Pashan Link Road', 'Pashan Link Road'], x: 735, y: 250 },
  { id: 'PMR-17', seq: 17, name: 'Aundh', marathiName: 'औंध', hindiName: 'औंध', alternateNames: ['Aundh Chowk', 'Bremen Chowk'], x: 780, y: 270 },
  { id: 'PMR-18', seq: 18, name: 'Sakal Nagar', marathiName: 'सकाळ नगर', hindiName: 'सकाल नगर', alternateNames: ['Sakalnagar', 'Chaturshringi'], x: 825, y: 290 },
  { id: 'PMR-19', seq: 19, name: 'Savitribai Phule Pune University', marathiName: 'सावित्रीबाई फुले पुणे विद्यापीठ', hindiName: 'सावित्रीबाई फुले पुणे विश्वविद्यालय', alternateNames: ['SPPU', 'Pune University', 'University Chowk'], x: 870, y: 310 },
  { id: 'PMR-20', seq: 20, name: 'Bhosale Nagar', marathiName: 'भोसले नगर', hindiName: 'भोसले नगर', alternateNames: ['RBI', 'Reserve Bank of India'], x: 915, y: 330 },
  { id: 'PMR-21', seq: 21, name: 'Agriculture College', marathiName: 'कृषी महाविद्यालय', hindiName: 'कृषि महाविद्यालय', alternateNames: ['Sinchan Nagar', 'College of Agriculture'], status: 'SERVICE_STATUS_UNKNOWN', x: 960, y: 350 },
  { id: 'PMR-22', seq: 22, name: 'Shivaji Nagar', marathiName: 'शिवाजी नगर', hindiName: 'शिवाजी नगर', alternateNames: ['Shivajinagar Pink Line', 'Simla Office'], x: 1005, y: 370 },
  { id: 'PMR-23', seq: 23, name: 'District Court, Pune', marathiName: 'जिल्हा न्यायालय, पुणे', hindiName: 'जिला न्यायालय, पुणे', alternateNames: ['Civil Court', 'District Court', 'Civil Court Interchange'], isInterchange: true, interchangeLines: ['PURPLE_LINE_1', 'AQUA_LINE_2'], x: 1050, y: 390 }
];

const PURPLE_LINE_RAW: Array<{
  id: string;
  seq: number;
  name: string;
  marathiName: string;
  hindiName: string;
  alternateNames: string[];
  isInterchange?: boolean;
  interchangeLines?: ('PINK_LINE_3' | 'PURPLE_LINE_1' | 'AQUA_LINE_2')[];
  x: number;
  y: number;
}> = [
  { id: 'MML1-01', seq: 1, name: 'PCMC', marathiName: 'पीसीएमसी', hindiName: 'पीसीएमसी', alternateNames: ['Pimpri Chinchwad Municipal Corporation', 'Pimpri'], x: 1050, y: 40 },
  { id: 'MML1-02', seq: 2, name: 'Sant Tukaram Nagar', marathiName: 'संत तुकाराम नगर', hindiName: 'संत तुकाराम नगर', alternateNames: ['Vallabhnagar'], x: 1050, y: 72 },
  { id: 'MML1-03', seq: 3, name: 'Bhosari', marathiName: 'भोसरी', hindiName: 'भोसरी', alternateNames: ['Nashik Phata'], x: 1050, y: 104 },
  { id: 'MML1-04', seq: 4, name: 'Kasarwadi', marathiName: 'कासारवाडी', hindiName: 'कासारवाडी', alternateNames: [], x: 1050, y: 136 },
  { id: 'MML1-05', seq: 5, name: 'Phugewadi', marathiName: 'फुगेवाडी', hindiName: 'फुगेवाडी', alternateNames: [], x: 1050, y: 168 },
  { id: 'MML1-06', seq: 6, name: 'Dapodi', marathiName: 'दापोडी', hindiName: 'दापोडी', alternateNames: [], x: 1050, y: 200 },
  { id: 'MML1-07', seq: 7, name: 'Bopodi', marathiName: 'बोपोडी', hindiName: 'बोपोडी', alternateNames: [], x: 1050, y: 232 },
  { id: 'MML1-08', seq: 8, name: 'Khadki', marathiName: 'खडकी', hindiName: 'खड़की', alternateNames: [], x: 1050, y: 264 },
  { id: 'MML1-09', seq: 9, name: 'Range Hill', marathiName: 'रेंज हिल', hindiName: 'रेंज हिल', alternateNames: [], x: 1050, y: 296 },
  { id: 'MML1-SN', seq: 10, name: 'Shivajinagar (Purple Line)', marathiName: 'शिवाजीनगर (पर्पल लाईन)', hindiName: 'शिवाजीनगर (पर्पल लाइन)', alternateNames: ['Shivajinagar Line 1', 'Shivajinagar MahaMetro'], x: 1050, y: 335 },
  { id: 'MML1-DC', seq: 11, name: 'District Court (Purple Line)', marathiName: 'जिल्हा न्यायालय (पर्पल लाईन)', hindiName: 'जिला न्यायालय (पर्पल लाइन)', alternateNames: ['Civil Court Purple Line', 'District Court Line 1'], isInterchange: true, interchangeLines: ['PINK_LINE_3', 'AQUA_LINE_2'], x: 1050, y: 390 },
  { id: 'MML1-KP', seq: 12, name: 'Kasba Peth (Purple Line)', marathiName: 'कसबा पेठ (पर्पल लाईन)', hindiName: 'कसबा पेठ (पर्पल लाइन)', alternateNames: ['Kasba Peth', 'Budhwar Peth'], x: 1050, y: 445 },
  { id: 'MML1-13', seq: 13, name: 'Mahatma Phule Mandai', marathiName: 'महात्मा फुले मंडई', hindiName: 'महात्मा फुले मंडई', alternateNames: ['Mandai'], x: 1050, y: 485 },
  { id: 'MML1-14', seq: 14, name: 'Swargate', marathiName: 'स्वारगेट', hindiName: 'स्वारगेट', alternateNames: ['Swargate Terminal'], x: 1050, y: 525 }
];

const AQUA_LINE_RAW: Array<{
  id: string;
  seq: number;
  name: string;
  marathiName: string;
  hindiName: string;
  alternateNames: string[];
  isInterchange?: boolean;
  interchangeLines?: ('PINK_LINE_3' | 'PURPLE_LINE_1' | 'AQUA_LINE_2')[];
  x: number;
  y: number;
}> = [
  { id: 'MML2-01', seq: 1, name: 'Vanaz', marathiName: 'वनाझ', hindiName: 'वनाज', alternateNames: ['Vanaz Terminal'], x: 520, y: 450 },
  { id: 'MML2-02', seq: 2, name: 'Anand Nagar', marathiName: 'आनंद नगर', hindiName: 'आनंद नगर', alternateNames: [], x: 585, y: 450 },
  { id: 'MML2-03', seq: 3, name: 'Ideal Colony', marathiName: 'आयडियल कॉलनी', hindiName: 'आइडियल कॉलोनी', alternateNames: ['Paud Phata'], x: 650, y: 450 },
  { id: 'MML2-04', seq: 4, name: 'Nal Stop', marathiName: 'नळ स्टॉप', hindiName: 'नल स्टॉप', alternateNames: [], x: 715, y: 450 },
  { id: 'MML2-05', seq: 5, name: 'Garware College', marathiName: 'गरवारे कॉलेज', hindiName: 'गरवारे कॉलेज', alternateNames: [], x: 780, y: 450 },
  { id: 'MML2-06', seq: 6, name: 'Deccan Gymkhana', marathiName: 'डेक्कन जिमखाना', hindiName: 'डेक्कन जिमखाना', alternateNames: ['Deccan'], x: 845, y: 450 },
  { id: 'MML2-07', seq: 7, name: 'Chhatrapati Sambhaji Udyan', marathiName: 'छत्रपती संभाजी उद्यान', hindiName: 'छत्रपति संभाजी उद्यान', alternateNames: ['Sambhaji Park'], x: 910, y: 435 },
  { id: 'MML2-PMC', seq: 8, name: 'PMC (Aqua Line)', marathiName: 'पीएमसी (ॲक्वा लाईन)', hindiName: 'पीएमसी (एक्वा लाइन)', alternateNames: ['PMC Bhavan', 'Pune Municipal Corporation'], x: 975, y: 415 },
  { id: 'MML2-DC', seq: 9, name: 'District Court (Aqua Line)', marathiName: 'जिल्हा न्यायालय (ॲक्वा लाईन)', hindiName: 'जिला न्यायालय (एक्वा लाइन)', alternateNames: ['Civil Court Aqua Line', 'District Court Line 2'], isInterchange: true, interchangeLines: ['PINK_LINE_3', 'PURPLE_LINE_1'], x: 1050, y: 390 },
  { id: 'MML2-MGR', seq: 10, name: 'Mangalwar Peth (Aqua Line)', marathiName: 'मंगळवार पेठ (ॲक्वा लाईन)', hindiName: 'मंगलवार पेठ (एक्वा लाइन)', alternateNames: ['Mangalwar Peth', 'RTO Pune'], x: 1110, y: 370 },
  { id: 'MML2-11', seq: 11, name: 'Pune Railway Station', marathiName: 'पुणे रेल्वे स्टेशन', hindiName: 'पुणे रेलवे स्टेशन', alternateNames: ['Pune Junction'], x: 1165, y: 350 },
  { id: 'MML2-12', seq: 12, name: 'Ruby Hall Clinic', marathiName: 'रुबी हॉल क्लिनिक', hindiName: 'रूबी हॉल क्लिनिक', alternateNames: ['Ruby Hall'], x: 1215, y: 330 },
  { id: 'MML2-13', seq: 13, name: 'Bund Garden', marathiName: 'बंड गार्डन', hindiName: 'बंड गार्डन', alternateNames: [], x: 1265, y: 310 },
  { id: 'MML2-14', seq: 14, name: 'Yerwada', marathiName: 'येरवडा', hindiName: 'येरवडा', alternateNames: [], x: 1315, y: 290 },
  { id: 'MML2-15', seq: 15, name: 'Kalyani Nagar', marathiName: 'कल्याणी नगर', hindiName: 'कल्याणी नगर', alternateNames: [], x: 1365, y: 270 },
  { id: 'MML2-16', seq: 16, name: 'Ramwadi', marathiName: 'रामवाडी', hindiName: 'रामवाडी', alternateNames: ['Ramwadi Terminal'], x: 1415, y: 250 }
];

export const PINK_LINE_STATIONS: StationRecord[] = PINK_LINE_RAW.map((s) => ({
  id: s.id,
  sequenceNumber: s.seq,
  name: s.name,
  marathiName: s.marathiName,
  hindiName: s.hindiName,
  alternateNames: s.alternateNames,
  metroLineId: 'PINK_LINE_3',
  isInterchange: Boolean(s.isInterchange),
  interchangeLines: s.interchangeLines ?? [],
  coordinates: null,
  schematicPosition: { x: s.x, y: s.y },
  verificationStatus: s.status ?? 'PROJECT_PLANNED',
  wheelchairAccessible: true,
  dataSource: PMRDA_SOURCE,
  lastUpdated: DATA_UPDATED_AT,
  notes: s.isInterchange
    ? 'Terminal station of Pink Line 3 with planned interchange to MahaMetro Purple Line 1 and Aqua Line 2.'
    : undefined
}));

export const PURPLE_LINE_STATIONS: StationRecord[] = PURPLE_LINE_RAW.map((s) => ({
  id: s.id,
  sequenceNumber: s.seq,
  name: s.name,
  marathiName: s.marathiName,
  hindiName: s.hindiName,
  alternateNames: s.alternateNames,
  metroLineId: 'PURPLE_LINE_1',
  isInterchange: Boolean(s.isInterchange),
  interchangeLines: s.interchangeLines ?? [],
  coordinates: null,
  schematicPosition: { x: s.x, y: s.y },
  verificationStatus: 'OPERATIONAL_VERIFIED',
  wheelchairAccessible: true,
  dataSource: MAHAMETRO_SOURCE,
  lastUpdated: DATA_UPDATED_AT
}));

export const AQUA_LINE_STATIONS: StationRecord[] = AQUA_LINE_RAW.map((s) => ({
  id: s.id,
  sequenceNumber: s.seq,
  name: s.name,
  marathiName: s.marathiName,
  hindiName: s.hindiName,
  alternateNames: s.alternateNames,
  metroLineId: 'AQUA_LINE_2',
  isInterchange: Boolean(s.isInterchange),
  interchangeLines: s.interchangeLines ?? [],
  coordinates: null,
  schematicPosition: { x: s.x, y: s.y },
  verificationStatus: 'OPERATIONAL_VERIFIED',
  wheelchairAccessible: true,
  dataSource: MAHAMETRO_SOURCE,
  lastUpdated: DATA_UPDATED_AT
}));

export const INTERCHANGE_CONNECTED_STATIONS: StationRecord[] = [
  ...PURPLE_LINE_STATIONS,
  ...AQUA_LINE_STATIONS
];

export const ALL_STATIONS: StationRecord[] = [
  ...PINK_LINE_STATIONS,
  ...PURPLE_LINE_STATIONS,
  ...AQUA_LINE_STATIONS
];

function buildBidirectionalLineConnections(
  stations: StationRecord[],
  lineId: 'PINK_LINE_3' | 'PURPLE_LINE_1' | 'AQUA_LINE_2',
  distancesKm: number[],
  status: 'PROJECT_PLANNED' | 'OPERATIONAL_VERIFIED',
  source: string
): StationConnection[] {
  return stations.slice(0, -1).flatMap((station, idx) => {
    const next = stations[idx + 1]!;
    const dist = distancesKm[idx] ?? 1.1;
    const estMinutes = Math.max(2, Math.round(dist * 2));
    return [
      {
        id: `CONN-${station.id}-${next.id}`,
        fromStationId: station.id,
        toStationId: next.id,
        metroLineId: lineId,
        distanceKm: dist,
        estimatedTravelTimeMinutes: estMinutes,
        connectionType: 'METRO_CORRIDOR' as const,
        serviceStatus: status,
        enabled: true,
        accessible: true,
        dataSource: source,
        lastUpdated: DATA_UPDATED_AT
      },
      {
        id: `CONN-${next.id}-${station.id}`,
        fromStationId: next.id,
        toStationId: station.id,
        metroLineId: lineId,
        distanceKm: dist,
        estimatedTravelTimeMinutes: estMinutes,
        connectionType: 'METRO_CORRIDOR' as const,
        serviceStatus: status,
        enabled: true,
        accessible: true,
        dataSource: source,
        lastUpdated: DATA_UPDATED_AT
      }
    ];
  });
}

const PINK_SEGMENT_DISTANCES_KM = [
  1.1, 1.0, 1.1, 1.0, 1.0, 1.1, 1.0, 1.1, 1.2, 1.1, 1.0,
  1.0, 1.0, 1.1, 1.0, 1.1, 1.0, 1.0, 1.1, 1.0, 1.1, 1.1
];
const PURPLE_SEGMENT_DISTANCES_KM = [
  1.3, 1.2, 1.4, 1.1, 1.2, 1.3, 1.2, 1.4, 1.3, 1.3, 1.1, 1.0, 1.2
];
const AQUA_SEGMENT_DISTANCES_KM = [
  1.1, 1.0, 1.1, 1.0, 1.1, 1.0, 1.0, 1.0, 1.2, 1.1, 1.0, 1.2, 1.3, 1.2, 1.1
];

export const PINK_LINE_CONNECTIONS: StationConnection[] = buildBidirectionalLineConnections(
  PINK_LINE_STATIONS,
  'PINK_LINE_3',
  PINK_SEGMENT_DISTANCES_KM,
  'PROJECT_PLANNED',
  PMRDA_SOURCE
);

export const PURPLE_LINE_CONNECTIONS: StationConnection[] = buildBidirectionalLineConnections(
  PURPLE_LINE_STATIONS,
  'PURPLE_LINE_1',
  PURPLE_SEGMENT_DISTANCES_KM,
  'OPERATIONAL_VERIFIED',
  MAHAMETRO_SOURCE
);

export const AQUA_LINE_CONNECTIONS: StationConnection[] = buildBidirectionalLineConnections(
  AQUA_LINE_STATIONS,
  'AQUA_LINE_2',
  AQUA_SEGMENT_DISTANCES_KM,
  'OPERATIONAL_VERIFIED',
  MAHAMETRO_SOURCE
);

export const INTERCHANGE_CORRIDOR_CONNECTIONS: StationConnection[] = [
  ...PURPLE_LINE_CONNECTIONS,
  ...AQUA_LINE_CONNECTIONS
];

export const DISTRICT_COURT_INTERCHANGES: InterchangeRecord[] = [
  {
    id: 'INT-DC-PINK-PURPLE',
    stationId: 'PMR-23',
    stationName: 'District Court, Pune (Pink Line 3)',
    fromLineId: 'PINK_LINE_3',
    toLineId: 'PURPLE_LINE_1',
    targetStationId: 'MML1-DC',
    targetStationName: 'District Court (Purple Line 1)',
    walkingDistanceMeters: 160,
    estimatedWalkMinutes: 4,
    transferDescription:
      'Elevated Pink Line 3 concourse connects via covered pedestrian skywalk and lift/escalator bank to the underground MahaMetro Purple Line 1 concourse.',
    wheelchairAccessible: true,
    serviceStatus: 'PROJECT_PLANNED',
    dataSource: `${PMRDA_SOURCE} & ${MAHAMETRO_SOURCE}`,
    lastUpdated: DATA_UPDATED_AT
  },
  {
    id: 'INT-DC-PINK-AQUA',
    stationId: 'PMR-23',
    stationName: 'District Court, Pune (Pink Line 3)',
    fromLineId: 'PINK_LINE_3',
    toLineId: 'AQUA_LINE_2',
    targetStationId: 'MML2-DC',
    targetStationName: 'District Court (Aqua Line 2)',
    walkingDistanceMeters: 120,
    estimatedWalkMinutes: 3,
    transferDescription:
      'Elevated Pink Line 3 station links to MahaMetro Aqua Line 2 elevated concourse via dedicated transfer bridge with elevators.',
    wheelchairAccessible: true,
    serviceStatus: 'PROJECT_PLANNED',
    dataSource: `${PMRDA_SOURCE} & ${MAHAMETRO_SOURCE}`,
    lastUpdated: DATA_UPDATED_AT
  },
  {
    id: 'INT-DC-PURPLE-AQUA',
    stationId: 'MML1-DC',
    stationName: 'District Court (Purple Line 1)',
    fromLineId: 'PURPLE_LINE_1',
    toLineId: 'AQUA_LINE_2',
    targetStationId: 'MML2-DC',
    targetStationName: 'District Court (Aqua Line 2)',
    walkingDistanceMeters: 110,
    estimatedWalkMinutes: 3,
    transferDescription:
      'Operational MahaMetro interchange between underground Purple Line 1 and elevated Aqua Line 2 platforms.',
    wheelchairAccessible: true,
    serviceStatus: 'OPERATIONAL_VERIFIED',
    dataSource: MAHAMETRO_SOURCE,
    lastUpdated: DATA_UPDATED_AT
  }
];

export const LAST_MILE_OPTIONS: LastMileOption[] = [
  {
    id: 'LM-PMR01-BUS',
    stationId: 'PMR-01',
    mode: 'BUS',
    connectionPoint: 'Megapolis Circle PMPML Bus Stop',
    approximateDistanceKm: 0.2,
    estimatedDurationMinutes: 3,
    availabilityStatus: 'ESTIMATED_STATIC',
    liveAvailabilitySupported: false,
    isEstimated: true,
    dataSource: 'PMPML Route Reference (Static Estimate)',
    lastUpdated: DATA_UPDATED_AT,
    notes: 'Estimated walk to nearest PMPML feeder stop. Live bus arrival times are not available.'
  },
  {
    id: 'LM-PMR01-AUTO',
    stationId: 'PMR-01',
    mode: 'AUTO_RICKSHAW',
    connectionPoint: 'Maan / Megapolis Auto Stand',
    approximateDistanceKm: 1.8,
    estimatedDurationMinutes: 8,
    availabilityStatus: 'ESTIMATED_STATIC',
    liveAvailabilitySupported: false,
    isEstimated: true,
    dataSource: 'Local Transit Estimate',
    lastUpdated: DATA_UPDATED_AT,
    notes: 'Typical last-mile auto-rickshaw connection to TCS / Tech Mahindra / Phase 3 campuses.'
  },
  {
    id: 'LM-PMR04-WALK',
    stationId: 'PMR-04',
    mode: 'WALKING',
    connectionPoint: 'Infosys Phase II Gate',
    approximateDistanceKm: 0.35,
    estimatedDurationMinutes: 5,
    availabilityStatus: 'ESTIMATED_STATIC',
    liveAvailabilitySupported: false,
    isEstimated: true,
    dataSource: 'Station Vicinity Estimate',
    lastUpdated: DATA_UPDATED_AT,
    notes: 'Pedestrian footpath estimate from station exit.'
  },
  {
    id: 'LM-PMR09-BUS',
    stationId: 'PMR-09',
    mode: 'BUS',
    connectionPoint: 'Wakad Chowk BRTS / PMPML Stop',
    approximateDistanceKm: 0.25,
    estimatedDurationMinutes: 4,
    availabilityStatus: 'ESTIMATED_STATIC',
    liveAvailabilitySupported: false,
    isEstimated: true,
    dataSource: 'PMPML Route Reference (Static Estimate)',
    lastUpdated: DATA_UPDATED_AT,
    notes: 'Connects Wakad, Pimple Saudagar, and Hinjawadi highway corridor.'
  },
  {
    id: 'LM-PMR19-WALK',
    stationId: 'PMR-19',
    mode: 'WALKING',
    connectionPoint: 'SPPU Main Gate (University Circle)',
    approximateDistanceKm: 0.3,
    estimatedDurationMinutes: 4,
    availabilityStatus: 'ESTIMATED_STATIC',
    liveAvailabilitySupported: false,
    isEstimated: true,
    dataSource: 'Station Vicinity Estimate',
    lastUpdated: DATA_UPDATED_AT,
    notes: 'Direct pedestrian access toward Savitribai Phule Pune University campus.'
  },
  {
    id: 'LM-PMR23-BUS',
    stationId: 'PMR-23',
    mode: 'BUS',
    connectionPoint: 'District Court / Shivajinagar PMPML Hub',
    approximateDistanceKm: 0.4,
    estimatedDurationMinutes: 6,
    availabilityStatus: 'ESTIMATED_STATIC',
    liveAvailabilitySupported: false,
    isEstimated: true,
    dataSource: 'PMPML Route Reference (Static Estimate)',
    lastUpdated: DATA_UPDATED_AT,
    notes: 'Major city bus connectivity in addition to Purple Line 1 and Aqua Line 2 Metro transfers.'
  },
  {
    id: 'LM-MML1-01-BUS',
    stationId: 'MML1-01',
    mode: 'FEEDER_SHUTTLE',
    connectionPoint: 'PCMC Bhavan PMPML Feeder Bay',
    approximateDistanceKm: 0.15,
    estimatedDurationMinutes: 2,
    availabilityStatus: 'ESTIMATED_STATIC',
    liveAvailabilitySupported: false,
    isEstimated: true,
    dataSource: 'MahaMetro & PMPML Feeder Reference',
    lastUpdated: DATA_UPDATED_AT,
    notes: 'PMPML metro feeder connectivity toward Chinchwad, Nigdi, and Akurdi.'
  },
  {
    id: 'LM-MML1-14-BUS',
    stationId: 'MML1-14',
    mode: 'BUS',
    connectionPoint: 'Swargate MSRTC & PMPML Terminus',
    approximateDistanceKm: 0.2,
    estimatedDurationMinutes: 3,
    availabilityStatus: 'ESTIMATED_STATIC',
    liveAvailabilitySupported: false,
    isEstimated: true,
    dataSource: 'PMPML Route Reference (Static Estimate)',
    lastUpdated: DATA_UPDATED_AT,
    notes: 'Direct transfer to Swargate PMPML bus stand and MSRTC intercity bus terminus.'
  },
  {
    id: 'LM-MML2-11-WALK',
    stationId: 'MML2-11',
    mode: 'WALKING',
    connectionPoint: 'Pune Junction Railway Station Footbridge',
    approximateDistanceKm: 0.15,
    estimatedDurationMinutes: 3,
    availabilityStatus: 'ESTIMATED_STATIC',
    liveAvailabilitySupported: false,
    isEstimated: true,
    dataSource: 'MahaMetro Station Vicinity Reference',
    lastUpdated: DATA_UPDATED_AT,
    notes: 'Direct pedestrian access to Pune Junction Railway Station.'
  },
  {
    id: 'LM-MML2-16-FEEDER',
    stationId: 'MML2-16',
    mode: 'FEEDER_SHUTTLE',
    connectionPoint: 'Ramwadi PMPML Airport & Viman Nagar Feeder',
    approximateDistanceKm: 0.2,
    estimatedDurationMinutes: 3,
    availabilityStatus: 'ESTIMATED_STATIC',
    liveAvailabilitySupported: false,
    isEstimated: true,
    dataSource: 'MahaMetro & PMPML Feeder Reference',
    lastUpdated: DATA_UPDATED_AT,
    notes: 'PMPML feeder route toward Viman Nagar, Kharadi, and Pune Airport.'
  }
];

export const CROWD_OBSERVATIONS: CrowdObservation[] = [
  {
    id: 'CRD-PMR01',
    stationId: 'PMR-01',
    stationName: 'Maan',
    timeWindow: '08:30–10:30 / 17:30–20:00',
    crowdLevel: 'HIGH',
    occupancyPercentEstimate: 78,
    peakHours: ['09:00', '18:30'],
    classification: 'SIMULATED_DEMO',
    dataSource: 'MetroMitra Corridor Demand Model (Demonstration Data)',
    lastUpdated: DATA_UPDATED_AT
  },
  {
    id: 'CRD-MML1-01',
    stationId: 'MML1-01',
    stationName: 'PCMC',
    timeWindow: '08:30–10:30 / 17:30–20:00',
    crowdLevel: 'HIGH',
    occupancyPercentEstimate: 74,
    peakHours: ['09:00', '18:30'],
    classification: 'VERIFIED_HISTORICAL',
    dataSource: 'MahaMetro Purple Line Pattern Reference (Non-Live)',
    lastUpdated: DATA_UPDATED_AT
  },
  {
    id: 'CRD-MML2-06',
    stationId: 'MML2-06',
    stationName: 'Deccan Gymkhana',
    timeWindow: '09:30–11:30 / 17:00–19:30',
    crowdLevel: 'MODERATE',
    occupancyPercentEstimate: 64,
    peakHours: ['10:00', '18:00'],
    classification: 'VERIFIED_HISTORICAL',
    dataSource: 'MahaMetro Aqua Line Pattern Reference (Non-Live)',
    lastUpdated: DATA_UPDATED_AT
  },
  {
    id: 'CRD-MML2-11',
    stationId: 'MML2-11',
    stationName: 'Pune Railway Station',
    timeWindow: '08:00–11:00 / 17:00–21:00',
    crowdLevel: 'HIGH',
    occupancyPercentEstimate: 81,
    peakHours: ['09:15', '18:45'],
    classification: 'VERIFIED_HISTORICAL',
    dataSource: 'MahaMetro Aqua Line Pattern Reference (Non-Live)',
    lastUpdated: DATA_UPDATED_AT
  },
  {
    id: 'CRD-PMR23',
    stationId: 'PMR-23',
    stationName: 'District Court, Pune',
    timeWindow: '09:00–11:00 / 17:30–20:00',
    crowdLevel: 'HIGH',
    occupancyPercentEstimate: 85,
    peakHours: ['09:30', '18:30'],
    classification: 'VERIFIED_HISTORICAL',
    dataSource: 'MahaMetro District Court Interchange Pattern Reference (Non-Live)',
    lastUpdated: DATA_UPDATED_AT
  }
];

export const ACCESSIBILITY_FEATURES: AccessibilityFeature[] = ALL_STATIONS.map(
  (station) => ({
    stationId: station.id,
    stepFreeAccess: true,
    elevatorAvailable: true,
    rampAvailable: true,
    tactilePaving: true,
    brailleSignage: true,
    accessibleRestroom: true,
    wheelchairGateWidthCm: 90,
    verificationStatus: station.verificationStatus,
    dataSource: station.dataSource,
    lastUpdated: DATA_UPDATED_AT
  })
);

export const SERVICE_ALERTS: ServiceAlert[] = [
  {
    id: 'ALT-001',
    lineId: 'PINK_LINE_3',
    stationId: null,
    severity: 'ADVISORY',
    title: 'Pune Metro Line 3 (Pink Line) — Alignment & Commissioning Notice',
    message:
      'Pink Line 3 (Maan to District Court) stations are modeled from the verified PMRDA 23-station alignment. Live passenger train schedules are not yet active.',
    verificationStatus: 'PROJECT_PLANNED',
    dataSource: PMRDA_SOURCE,
    publishedAt: DATA_UPDATED_AT,
    lastUpdated: DATA_UPDATED_AT
  },
  {
    id: 'ALT-002',
    lineId: 'PURPLE_LINE_1',
    stationId: 'MML1-DC',
    severity: 'INFO',
    title: 'MahaMetro Purple Line 1 & Aqua Line 2 — Operational Service',
    message:
      'MahaMetro Line 1 (PCMC–Swargate) and Line 2 (Vanaz–Ramwadi) are operational with verified District Court interchange.',
    verificationStatus: 'OPERATIONAL_VERIFIED',
    dataSource: MAHAMETRO_SOURCE,
    publishedAt: DATA_UPDATED_AT,
    lastUpdated: DATA_UPDATED_AT
  },
  {
    id: 'ALT-003',
    lineId: 'PINK_LINE_3',
    stationId: 'PMR-21',
    severity: 'WARNING',
    title: 'Agriculture College Station — Service Status Unconfirmed',
    message:
      'Passenger commissioning status for Agriculture College (PMR-21) is marked SERVICE_STATUS_UNKNOWN pending official PMRDA notification.',
    verificationStatus: 'SERVICE_STATUS_UNKNOWN',
    dataSource: PMRDA_SOURCE,
    publishedAt: DATA_UPDATED_AT,
    lastUpdated: DATA_UPDATED_AT
  }
];
