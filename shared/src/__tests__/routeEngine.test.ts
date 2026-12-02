import { describe, expect, it } from 'vitest';
import { getDefaultGraphDataset, planJourney } from '../index.js';

describe('Route Engine (Part 15.C)', () => {
  it('1. plans a valid origin and destination route', () => {
    const res = planJourney({ origin: 'Maan', destination: 'District Court, Pune' });
    expect(res.success).toBe(true);
    expect(res.alternatives.length).toBeGreaterThan(0);
    expect(res.alternatives[0]?.stations[0]?.id).toBe('PMR-01');
    expect(res.alternatives[0]?.stations.at(-1)?.id).toBe('PMR-23');
  });

  it('2. handles origin equals destination', () => {
    const res = planJourney({ origin: 'Wakad Chowk', destination: 'PMR-09' });
    expect(res.success).toBe(false);
    expect(res.errorCode).toBe('SAME_ORIGIN_DESTINATION');
  });

  it('3. handles invalid origin', () => {
    const res = planJourney({ origin: 'Atlantis Metro', destination: 'Maan' });
    expect(res.success).toBe(false);
    expect(res.errorCode).toBe('INVALID_ORIGIN');
  });

  it('4. handles invalid destination', () => {
    const res = planJourney({ origin: 'Maan', destination: 'Mars Colony' });
    expect(res.success).toBe(false);
    expect(res.errorCode).toBe('INVALID_DESTINATION');
  });

  it('5. handles unconnected stations in a disconnected graph', () => {
    const dataset = getDefaultGraphDataset();
    dataset.connections = dataset.connections.filter(
      (c) => c.fromStationId !== 'PMR-10' && c.toStationId !== 'PMR-10'
    );
    const res = planJourney({ origin: 'PMR-01', destination: 'PMR-10' }, dataset);
    expect(res.success).toBe(false);
    expect(res.errorCode).toBe('DISCONNECTED_NETWORK');
  });

  it('6. calculates a direct single-line route on Pink Line', () => {
    const res = planJourney({ origin: 'PMR-08', destination: 'PMR-19' });
    expect(res.success).toBe(true);
    expect(res.alternatives[0]?.transfers).toBe(0);
    expect(res.alternatives[0]?.linesUsed).toEqual(['PINK_LINE_3']);
  });

  it('7. supports alternative routes when interchange network has multiple paths', () => {
    const dataset = getDefaultGraphDataset();
    // Add an alternate express connection with fewer transfers vs faster walk
    dataset.interchanges.push({
      id: 'INT-ALT-TEST',
      stationId: 'PMR-22',
      stationName: 'Shivaji Nagar',
      fromLineId: 'PINK_LINE_3',
      toLineId: 'PURPLE_LINE_1',
      targetStationId: 'MML1-SN',
      targetStationName: 'Shivajinagar (Purple Line)',
      walkingDistanceMeters: 450,
      estimatedWalkMinutes: 8,
      transferDescription: 'Test alternate walkway',
      wheelchairAccessible: true,
      serviceStatus: 'PROJECT_PLANNED',
      dataSource: 'Test',
      lastUpdated: '2026-12-01T00:00:00Z'
    });
    const res = planJourney(
      { origin: 'PMR-19', destination: 'MML1-KP', preference: 'fastest' },
      dataset
    );
    expect(res.success).toBe(true);
    expect(res.alternatives[0]?.transfers).toBeGreaterThanOrEqual(1);
  });

  it('8. identifies transfers accurately on multi-line journeys', () => {
    const res = planJourney({ origin: 'PMR-19', destination: 'MML2-PMC' });
    expect(res.success).toBe(true);
    const route = res.alternatives[0]!;
    expect(route.transfers).toBe(1);
    expect(route.linesUsed).toContain('PINK_LINE_3');
    expect(route.linesUsed).toContain('AQUA_LINE_2');
  });

  it('9. blocks routes through disabled connections', () => {
    const dataset = getDefaultGraphDataset();
    dataset.connections = dataset.connections.map((c) =>
      c.fromStationId === 'PMR-05' || c.toStationId === 'PMR-05'
        ? { ...c, enabled: false }
        : c
    );
    const res = planJourney({ origin: 'PMR-01', destination: 'PMR-10' }, dataset);
    expect(res.success).toBe(false);
    expect(res.errorCode).toBe('DISCONNECTED_NETWORK');
  });

  it('10. returns SERVICE_UNAVAILABLE when operationalOnly is true for planned stations', () => {
    const res = planJourney({
      origin: 'PMR-01',
      destination: 'PMR-23',
      operationalOnly: true
    });
    expect(res.success).toBe(false);
    expect(res.errorCode).toBe('SERVICE_UNAVAILABLE');
  });

  it('11. respects fewest_transfers preference', () => {
    const res = planJourney({
      origin: 'PMR-01',
      destination: 'PMR-23',
      preference: 'fewest_transfers'
    });
    expect(res.success).toBe(true);
    expect(res.alternatives[0]?.transfers).toBe(0);
  });

  it('12. respects fastest preference', () => {
    const res = planJourney({
      origin: 'PMR-01',
      destination: 'PMR-23',
      preference: 'fastest'
    });
    expect(res.success).toBe(true);
    expect(res.alternatives[0]?.estimatedDurationMinutes).toBeGreaterThan(0);
  });

  it('13. respects less_walking preference', () => {
    const res = planJourney({
      origin: 'PMR-20',
      destination: 'MML2-PMC',
      preference: 'less_walking'
    });
    expect(res.success).toBe(true);
    expect(res.alternatives[0]?.walkingDistanceMeters).toBe(120);
  });

  it('14. never manufactures duration when segment duration data is missing', () => {
    const dataset = getDefaultGraphDataset();
    dataset.connections = dataset.connections.map((c) =>
      c.fromStationId === 'PMR-01' && c.toStationId === 'PMR-02'
        ? { ...c, estimatedTravelTimeMinutes: null }
        : c
    );
    const res = planJourney({ origin: 'PMR-01', destination: 'PMR-03' }, dataset);
    expect(res.success).toBe(true);
    expect(res.alternatives[0]?.hasMissingDurationData).toBe(true);
    expect(res.alternatives[0]?.estimatedDurationMinutes).toBeNull();
  });

  it('15. produces deterministic route calculations across repeated calls', () => {
    const r1 = planJourney({ origin: 'PMR-01', destination: 'PMR-23' });
    const r2 = planJourney({ origin: 'PMR-01', destination: 'PMR-23' });
    expect(r1).toEqual(r2);
  });
});
