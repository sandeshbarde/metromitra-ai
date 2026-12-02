import { describe, expect, it } from 'vitest';
import {
  getDefaultGraphDataset,
  getDistrictCourtInterchangeDetails,
  planJourney
} from '../index.js';

describe('District Court Interchange (Part 15.D)', () => {
  it('1. verifies District Court station identity on Pink Line 3', () => {
    const { station } = getDistrictCourtInterchangeDetails();
    expect(station?.id).toBe('PMR-23');
    expect(station?.isInterchange).toBe(true);
    expect(station?.metroLineId).toBe('PINK_LINE_3');
  });

  it('2. handles Pink Line terminal arrival at District Court', () => {
    const res = planJourney({ origin: 'Maan', destination: 'Civil Court' });
    expect(res.success).toBe(true);
    expect(res.alternatives[0]?.destination.id).toBe('PMR-23');
    expect(res.alternatives[0]?.transfers).toBe(0);
  });

  it('3. looks up Purple Line 1 connection at District Court', () => {
    const { interchanges } = getDistrictCourtInterchangeDetails();
    const line1 = interchanges.find((i) => i.toLineId === 'PURPLE_LINE_1');
    expect(line1).toBeDefined();
    expect(line1?.targetStationId).toBe('MML1-DC');
  });

  it('4. looks up Aqua Line 2 connection at District Court', () => {
    const { interchanges } = getDistrictCourtInterchangeDetails();
    const line2 = interchanges.find((i) => i.toLineId === 'AQUA_LINE_2');
    expect(line2).toBeDefined();
    expect(line2?.targetStationId).toBe('MML2-DC');
  });

  it('5. handles missing interchange records gracefully', () => {
    const dataset = getDefaultGraphDataset();
    dataset.interchanges = [];
    const res = planJourney({ origin: 'PMR-22', destination: 'MML1-KP' }, dataset);
    expect(res.success).toBe(false);
    expect(res.errorCode).toBe('DISCONNECTED_NETWORK');
  });

  it('6. rejects invalid/inaccessible transfer paths when accessible preference is set', () => {
    const dataset = getDefaultGraphDataset();
    dataset.interchanges = dataset.interchanges.map((i) => ({
      ...i,
      wheelchairAccessible: false
    }));
    const res = planJourney(
      { origin: 'PMR-22', destination: 'MML1-KP', preference: 'accessible' },
      dataset
    );
    expect(res.success).toBe(false);
  });

  it('7. includes transfer walking distance and minutes in interchange journeys', () => {
    const res = planJourney({ origin: 'PMR-22', destination: 'MML1-KP' });
    expect(res.success).toBe(true);
    expect(res.alternatives[0]?.walkingDistanceMeters).toBe(160);
    expect(res.alternatives[0]?.interchangeDetails[0]?.estimatedWalkMinutes).toBe(4);
  });

  it('8. blocks unavailable connected line when operationalOnly is enabled', () => {
    const res = planJourney({
      origin: 'PMR-22',
      destination: 'MML1-KP',
      operationalOnly: true
    });
    expect(res.success).toBe(false);
    expect(res.errorCode).toBe('SERVICE_UNAVAILABLE');
  });
});
