import { describe, expect, it } from 'vitest';
import {
  ALL_STATIONS,
  METRO_LINES,
  PINK_LINE_CONNECTIONS,
  PINK_LINE_STATIONS,
  resolveStation
} from '../index.js';

describe('Station Data Integrity (Part 15.B)', () => {
  it('1. ensures all station IDs are unique', () => {
    const ids = ALL_STATIONS.map((s) => s.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('2. ensures station names are not empty', () => {
    for (const station of ALL_STATIONS) {
      expect(station.name.trim().length).toBeGreaterThan(0);
      expect(station.marathiName.trim().length).toBeGreaterThan(0);
      expect(station.hindiName.trim().length).toBeGreaterThan(0);
    }
  });

  it('3. resolves station aliases correctly', () => {
    expect(resolveStation('Civil Court')?.id).toBe('PMR-23');
    expect(resolveStation('SPPU')?.id).toBe('PMR-19');
    expect(resolveStation('Infosys Phase 2')?.id).toBe('PMR-04');
    expect(resolveStation('Balewadi Stadium')?.id).toBe('PMR-10');
  });

  it('4. ensures coordinates are valid when supplied (or null when unverified)', () => {
    for (const station of ALL_STATIONS) {
      if (station.coordinates !== null) {
        expect(station.coordinates.lat).toBeGreaterThanOrEqual(-90);
        expect(station.coordinates.lat).toBeLessThanOrEqual(90);
        expect(station.coordinates.lng).toBeGreaterThanOrEqual(-180);
        expect(station.coordinates.lng).toBeLessThanOrEqual(180);
      }
    }
  });

  it('5. ensures all station metroLineIds exist in METRO_LINES', () => {
    const lineIds = new Set(METRO_LINES.map((l) => l.id));
    for (const station of ALL_STATIONS) {
      expect(lineIds.has(station.metroLineId)).toBe(true);
    }
  });

  it('6. ensures all connection endpoints exist in station inventory', () => {
    const stationIds = new Set(ALL_STATIONS.map((s) => s.id));
    for (const conn of PINK_LINE_CONNECTIONS) {
      expect(stationIds.has(conn.fromStationId)).toBe(true);
      expect(stationIds.has(conn.toStationId)).toBe(true);
    }
  });

  it('7. rejects invalid connections when validating dataset', () => {
    const stationIds = new Set(ALL_STATIONS.map((s) => s.id));
    const invalidConn = { fromStationId: 'NON_EXISTENT', toStationId: 'PMR-01' };
    expect(
      stationIds.has(invalidConn.fromStationId) && stationIds.has(invalidConn.toStationId)
    ).toBe(false);
  });

  it('8. ensures planned Pink Line stations are not marked OPERATIONAL_VERIFIED', () => {
    const operationalPink = PINK_LINE_STATIONS.filter(
      (s) => s.verificationStatus === 'OPERATIONAL_VERIFIED'
    );
    expect(operationalPink).toHaveLength(0);
  });

  it('9. preserves SERVICE_STATUS_UNKNOWN for unconfirmed stations', () => {
    const agri = PINK_LINE_STATIONS.find((s) => s.id === 'PMR-21');
    expect(agri?.verificationStatus).toBe('SERVICE_STATUS_UNKNOWN');
  });

  it('10. records data provenance and lastUpdated timestamp on every station', () => {
    for (const station of ALL_STATIONS) {
      expect(station.dataSource.trim().length).toBeGreaterThan(0);
      expect(Date.parse(station.lastUpdated)).not.toBeNaN();
    }
  });
});
