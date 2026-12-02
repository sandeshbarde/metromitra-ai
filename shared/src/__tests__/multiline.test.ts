import { describe, expect, it } from 'vitest';
import {
  ALL_STATIONS,
  AQUA_LINE_STATIONS,
  METRO_LINES,
  PINK_LINE_STATIONS,
  PURPLE_LINE_STATIONS,
  planJourney
} from '../index.js';

describe('Unified Multi-Line Pune Metro Network', () => {
  it('contains all 53 stations across Purple Line 1 (14), Aqua Line 2 (16), and Pink Line 3 (23)', () => {
    expect(METRO_LINES).toHaveLength(3);
    expect(PURPLE_LINE_STATIONS).toHaveLength(14);
    expect(AQUA_LINE_STATIONS).toHaveLength(16);
    expect(PINK_LINE_STATIONS).toHaveLength(23);
    expect(ALL_STATIONS).toHaveLength(53);
  });

  it('distinguishes MahaMetro (Lines 1 & 2) from PMRDA (Line 3) operators and statuses', () => {
    const purple = METRO_LINES.find((l) => l.id === 'PURPLE_LINE_1');
    const aqua = METRO_LINES.find((l) => l.id === 'AQUA_LINE_2');
    const pink = METRO_LINES.find((l) => l.id === 'PINK_LINE_3');
    expect(purple?.operator).toBe('MahaMetro');
    expect(purple?.verificationStatus).toBe('OPERATIONAL_VERIFIED');
    expect(aqua?.operator).toBe('MahaMetro');
    expect(aqua?.verificationStatus).toBe('OPERATIONAL_VERIFIED');
    expect(pink?.operator).toContain('PMRDA');
    expect(pink?.verificationStatus).toBe('PROJECT_PLANNED');
  });

  it('plans a 1-line operational journey on Purple Line 1 (PCMC to Swargate)', () => {
    const res = planJourney({
      origin: 'PCMC',
      destination: 'Swargate',
      operationalOnly: true
    });
    expect(res.success).toBe(true);
    expect(res.alternatives[0]?.stations).toHaveLength(14);
    expect(res.alternatives[0]?.transfers).toBe(0);
    expect(res.alternatives[0]?.serviceAvailability).toBe('OPERATIONAL_VERIFIED');
  });

  it('plans a 1-line operational journey on Aqua Line 2 (Vanaz to Ramwadi)', () => {
    const res = planJourney({
      origin: 'Vanaz',
      destination: 'Ramwadi',
      operationalOnly: true
    });
    expect(res.success).toBe(true);
    expect(res.alternatives[0]?.stations).toHaveLength(16);
    expect(res.alternatives[0]?.transfers).toBe(0);
    expect(res.alternatives[0]?.serviceAvailability).toBe('OPERATIONAL_VERIFIED');
  });

  it('plans an operational 2-line interchange journey (PCMC to Ramwadi via District Court)', () => {
    const res = planJourney({
      origin: 'PCMC',
      destination: 'Ramwadi',
      operationalOnly: true
    });
    expect(res.success).toBe(true);
    const route = res.alternatives[0]!;
    expect(route.transfers).toBe(1);
    expect(route.linesUsed).toContain('PURPLE_LINE_1');
    expect(route.linesUsed).toContain('AQUA_LINE_2');
    expect(route.serviceAvailability).toBe('OPERATIONAL_VERIFIED');
    expect(route.interchangeDetails[0]?.walkingDistanceMeters).toBe(110);
  });

  it('plans a Pink Line to Aqua Line 2-line journey (Maan to Pune Railway Station)', () => {
    const res = planJourney({
      origin: 'Maan',
      destination: 'Pune Railway Station'
    });
    expect(res.success).toBe(true);
    const route = res.alternatives[0]!;
    expect(route.transfers).toBe(1);
    expect(route.linesUsed).toContain('PINK_LINE_3');
    expect(route.linesUsed).toContain('AQUA_LINE_2');
    expect(route.serviceAvailability).toBe('SERVICE_STATUS_UNKNOWN');
  });

  it('respects allowedLines filter by blocking routes requiring excluded lines', () => {
    const res = planJourney({
      origin: 'PCMC',
      destination: 'Ramwadi',
      allowedLines: ['PURPLE_LINE_1']
    });
    expect(res.success).toBe(false);
    expect(res.errorCode).toBe('DISCONNECTED_NETWORK');
  });

  it('plans a 3-line bridged journey (Pink -> Purple -> Aqua) when direct Pink-Aqua link is removed', async () => {
    const { getDefaultGraphDataset } = await import('../index.js');
    const dataset = getDefaultGraphDataset();
    dataset.interchanges = dataset.interchanges.filter(
      (i) => !(i.fromLineId === 'PINK_LINE_3' && i.toLineId === 'AQUA_LINE_2')
    );
    const res = planJourney({ origin: 'Maan', destination: 'Ramwadi' }, dataset);
    expect(res.success).toBe(true);
    const route = res.alternatives[0]!;
    expect(route.linesUsed).toContain('PINK_LINE_3');
    expect(route.linesUsed).toContain('PURPLE_LINE_1');
    expect(route.linesUsed).toContain('AQUA_LINE_2');
    expect(route.transfers).toBe(2);
  });
});
