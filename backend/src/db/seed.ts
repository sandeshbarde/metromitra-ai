import {
  ACCESSIBILITY_FEATURES,
  ALL_STATIONS,
  CROWD_OBSERVATIONS,
  DISTRICT_COURT_INTERCHANGES,
  INTERCHANGE_CORRIDOR_CONNECTIONS,
  METRO_LINES,
  PINK_LINE_CONNECTIONS,
  SERVICE_ALERTS
} from '@metromitra/shared';
import { getPrisma, closeDatabase } from './prisma.js';

async function seed(): Promise<void> {
  const prisma = getPrisma();
  if (!prisma) {
    console.error('DATABASE_URL is not configured. Cannot seed PostgreSQL.');
    process.exit(1);
  }

  for (const line of METRO_LINES) {
    await prisma.metroLine.upsert({
      where: { id: line.id },
      update: {
        name: line.name,
        shortName: line.shortName,
        operator: line.operator,
        colorHex: line.colorHex,
        corridor: line.corridor,
        verificationStatus: line.verificationStatus,
        dataSource: line.dataSource,
        lastUpdated: new Date(line.lastUpdated)
      },
      create: {
        id: line.id,
        name: line.name,
        shortName: line.shortName,
        operator: line.operator,
        colorHex: line.colorHex,
        corridor: line.corridor,
        verificationStatus: line.verificationStatus,
        dataSource: line.dataSource,
        lastUpdated: new Date(line.lastUpdated)
      }
    });
  }

  for (const station of ALL_STATIONS) {
    await prisma.station.upsert({
      where: { id: station.id },
      update: {
        sequenceNumber: station.sequenceNumber,
        name: station.name,
        marathiName: station.marathiName,
        hindiName: station.hindiName,
        metroLineId: station.metroLineId,
        isInterchange: station.isInterchange,
        lat: station.coordinates?.lat ?? null,
        lng: station.coordinates?.lng ?? null,
        schematicX: station.schematicPosition.x,
        schematicY: station.schematicPosition.y,
        verificationStatus: station.verificationStatus,
        wheelchairAccessible: station.wheelchairAccessible,
        dataSource: station.dataSource,
        lastUpdated: new Date(station.lastUpdated)
      },
      create: {
        id: station.id,
        sequenceNumber: station.sequenceNumber,
        name: station.name,
        marathiName: station.marathiName,
        hindiName: station.hindiName,
        metroLineId: station.metroLineId,
        isInterchange: station.isInterchange,
        lat: station.coordinates?.lat ?? null,
        lng: station.coordinates?.lng ?? null,
        schematicX: station.schematicPosition.x,
        schematicY: station.schematicPosition.y,
        verificationStatus: station.verificationStatus,
        wheelchairAccessible: station.wheelchairAccessible,
        dataSource: station.dataSource,
        lastUpdated: new Date(station.lastUpdated)
      }
    });

    for (const alias of station.alternateNames) {
      await prisma.stationAlias.upsert({
        where: { stationId_alias: { stationId: station.id, alias } },
        update: {},
        create: { stationId: station.id, alias }
      });
    }
  }

  for (const conn of [...PINK_LINE_CONNECTIONS, ...INTERCHANGE_CORRIDOR_CONNECTIONS]) {
    await prisma.stationConnection.upsert({
      where: { id: conn.id },
      update: {
        distanceKm: conn.distanceKm,
        estimatedTravelTimeMinutes: conn.estimatedTravelTimeMinutes,
        serviceStatus: conn.serviceStatus,
        enabled: conn.enabled,
        accessible: conn.accessible,
        lastUpdated: new Date(conn.lastUpdated)
      },
      create: {
        id: conn.id,
        fromStationId: conn.fromStationId,
        toStationId: conn.toStationId,
        metroLineId: conn.metroLineId,
        distanceKm: conn.distanceKm,
        estimatedTravelTimeMinutes: conn.estimatedTravelTimeMinutes,
        connectionType: conn.connectionType,
        serviceStatus: conn.serviceStatus,
        enabled: conn.enabled,
        accessible: conn.accessible,
        dataSource: conn.dataSource,
        lastUpdated: new Date(conn.lastUpdated)
      }
    });
  }

  for (const inter of DISTRICT_COURT_INTERCHANGES) {
    await prisma.interchange.upsert({
      where: { id: inter.id },
      update: {
        walkingDistanceMeters: inter.walkingDistanceMeters,
        estimatedWalkMinutes: inter.estimatedWalkMinutes,
        transferDescription: inter.transferDescription,
        wheelchairAccessible: inter.wheelchairAccessible,
        serviceStatus: inter.serviceStatus,
        lastUpdated: new Date(inter.lastUpdated)
      },
      create: {
        id: inter.id,
        stationId: inter.stationId,
        targetStationId: inter.targetStationId,
        fromLineId: inter.fromLineId,
        toLineId: inter.toLineId,
        walkingDistanceMeters: inter.walkingDistanceMeters,
        estimatedWalkMinutes: inter.estimatedWalkMinutes,
        transferDescription: inter.transferDescription,
        wheelchairAccessible: inter.wheelchairAccessible,
        serviceStatus: inter.serviceStatus,
        dataSource: inter.dataSource,
        lastUpdated: new Date(inter.lastUpdated)
      }
    });
  }

  for (const acc of ACCESSIBILITY_FEATURES) {
    await prisma.accessibilityFeature.upsert({
      where: { stationId: acc.stationId },
      update: {
        stepFreeAccess: acc.stepFreeAccess,
        elevatorAvailable: acc.elevatorAvailable,
        rampAvailable: acc.rampAvailable,
        tactilePaving: acc.tactilePaving,
        brailleSignage: acc.brailleSignage,
        accessibleRestroom: acc.accessibleRestroom,
        wheelchairGateWidthCm: acc.wheelchairGateWidthCm,
        verificationStatus: acc.verificationStatus,
        dataSource: acc.dataSource,
        lastUpdated: new Date(acc.lastUpdated)
      },
      create: {
        stationId: acc.stationId,
        stepFreeAccess: acc.stepFreeAccess,
        elevatorAvailable: acc.elevatorAvailable,
        rampAvailable: acc.rampAvailable,
        tactilePaving: acc.tactilePaving,
        brailleSignage: acc.brailleSignage,
        accessibleRestroom: acc.accessibleRestroom,
        wheelchairGateWidthCm: acc.wheelchairGateWidthCm,
        verificationStatus: acc.verificationStatus,
        dataSource: acc.dataSource,
        lastUpdated: new Date(acc.lastUpdated)
      }
    });
  }

  for (const crowd of CROWD_OBSERVATIONS) {
    await prisma.crowdObservation.upsert({
      where: { id: crowd.id },
      update: {
        crowdLevel: crowd.crowdLevel,
        occupancyPercentEstimate: crowd.occupancyPercentEstimate,
        classification: crowd.classification,
        lastUpdated: new Date(crowd.lastUpdated)
      },
      create: {
        id: crowd.id,
        stationId: crowd.stationId,
        timeWindow: crowd.timeWindow,
        crowdLevel: crowd.crowdLevel,
        occupancyPercentEstimate: crowd.occupancyPercentEstimate,
        classification: crowd.classification,
        dataSource: crowd.dataSource,
        lastUpdated: new Date(crowd.lastUpdated)
      }
    });
  }

  for (const alert of SERVICE_ALERTS) {
    await prisma.serviceAlert.upsert({
      where: { id: alert.id },
      update: {
        severity: alert.severity,
        title: alert.title,
        message: alert.message,
        verificationStatus: alert.verificationStatus,
        lastUpdated: new Date(alert.lastUpdated)
      },
      create: {
        id: alert.id,
        lineId: alert.lineId,
        stationId: alert.stationId,
        severity: alert.severity,
        title: alert.title,
        message: alert.message,
        verificationStatus: alert.verificationStatus,
        dataSource: alert.dataSource,
        publishedAt: new Date(alert.publishedAt),
        lastUpdated: new Date(alert.lastUpdated)
      }
    });
  }

  console.log('MetroMitra database seeded successfully.');
  await closeDatabase();
}

seed().catch((err) => {
  console.error('Seed failed:', err);
  process.exit(1);
});
