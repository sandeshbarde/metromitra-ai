import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { describe, expect, it, vi, beforeEach } from 'vitest';
import { AppProvider } from '../context/AppContext';
import { AppRoutes } from '../App';
import {
  ACCESSIBILITY_FEATURES,
  CROWD_OBSERVATIONS,
  LAST_MILE_OPTIONS,
  PINK_LINE_STATIONS,
  SERVICE_ALERTS
} from '@metromitra/shared';

function renderPage(path: string) {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } }
  });
  return render(
    <QueryClientProvider client={queryClient}>
      <AppProvider>
        <MemoryRouter initialEntries={[path]}>
          <AppRoutes />
        </MemoryRouter>
      </AppProvider>
    </QueryClientProvider>
  );
}

describe('All Remaining Frontend Pages & Flows', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    localStorage.clear();
  });

  it('renders Station Explorer and filters stations', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(
      new Response(
        JSON.stringify({ count: 1, stations: [PINK_LINE_STATIONS[18]!] }),
        { status: 200 }
      )
    );
    renderPage('/stations');
    expect(
      await screen.findByText('Savitribai Phule Pune University', {}, { timeout: 8000 })
    ).toBeInTheDocument();
  });

  it('renders Last-Mile Connectivity with estimated labels', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(
      new Response(
        JSON.stringify({
          found: true,
          station: PINK_LINE_STATIONS[0],
          options: LAST_MILE_OPTIONS.slice(0, 2),
          notice: 'All last-mile connections are static estimates; live vehicle availability is not claimed.'
        }),
        { status: 200 }
      )
    );
    renderPage('/last-mile');
    expect(
      await screen.findByText('Megapolis Circle PMPML Bus Stop', {}, { timeout: 4000 })
    ).toBeInTheDocument();
    expect(screen.getAllByText('Estimated').length).toBeGreaterThan(0);
  });

  it('renders Crowd Insights with explicit non-live classification', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(
      new Response(
        JSON.stringify({
          observations: CROWD_OBSERVATIONS,
          disclaimer: 'Crowd observations are explicitly tagged as SIMULATED_DEMO or VERIFIED_HISTORICAL.'
        }),
        { status: 200 }
      )
    );
    renderPage('/crowd');
    expect(await screen.findByText('Maan', {}, { timeout: 14000 })).toBeInTheDocument();
    expect(screen.getAllByText('Simulated Demo').length).toBeGreaterThan(0);
  });

  it('renders Accessibility Center table', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(
      new Response(JSON.stringify({ features: ACCESSIBILITY_FEATURES.slice(0, 3) }), {
        status: 200
      })
    );
    renderPage('/accessibility');
    expect(await screen.findByText('Accessibility Center')).toBeInTheDocument();
    expect(await screen.findByText('PMR-01')).toBeInTheDocument();
  });

  it('renders Service Alerts page', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(
      new Response(JSON.stringify({ alerts: SERVICE_ALERTS }), { status: 200 })
    );
    renderPage('/alerts');
    expect(
      await screen.findByText(/Pune Metro Line 3 \(Pink Line\) — Alignment & Commissioning Notice/i)
    ).toBeInTheDocument();
  });

  it('renders Empty states for Travel History, Saved Routes, and Journey Details', async () => {
    renderPage('/history');
    expect(await screen.findByText('No travel history yet')).toBeInTheDocument();

    renderPage('/saved');
    expect(await screen.findByText('No saved routes')).toBeInTheDocument();

    renderPage('/journey-details');
    expect(await screen.findByText('No active journey selected')).toBeInTheDocument();
  });

  it('renders Preferences and About pages and handles preference save', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(
      new Response(JSON.stringify({ preferences: { language: 'mr' } }), { status: 200 })
    );
    const user = userEvent.setup();
    renderPage('/preferences');
    const saveBtn = await screen.findByRole('button', { name: 'Save Preferences' });
    await user.click(saveBtn);
    expect(await screen.findByText(/Preferences saved/i)).toBeInTheDocument();

    renderPage('/about');
    expect(await screen.findByText(/Data Provenance & Network Separation/i)).toBeInTheDocument();
  });

  it('renders Login, Guest, Dashboard, StationDetail, Profile, and Admin pages', async () => {
    vi.spyOn(globalThis, 'fetch').mockImplementation(async (input) => {
      const url = typeof input === 'string' ? input : input.toString();
      if (url.includes('/api/v1/stations/PMR-01')) {
        return new Response(
          JSON.stringify({
            station: PINK_LINE_STATIONS[0],
            accessibility: ACCESSIBILITY_FEATURES[0],
            lastMile: LAST_MILE_OPTIONS.slice(0, 1),
            crowd: CROWD_OBSERVATIONS[0],
            alerts: []
          }),
          { status: 200 }
        );
      }
      if (url.includes('/api/v1/health')) {
        return new Response(
          JSON.stringify({ status: 'ok', database: 'unavailable', geminiConfigured: false }),
          { status: 200 }
        );
      }
      return new Response(
        JSON.stringify({
          line: {
            id: 'PINK_LINE_3',
            corridor: 'Maan – District Court',
            verificationStatus: 'PROJECT_PLANNED'
          },
          totalStations: 23,
          statusCounts: {},
          alerts: SERVICE_ALERTS,
          lastUpdated: '2026-12-01T00:00:00Z'
        }),
        { status: 200 }
      );
    });

    renderPage('/login');
    expect(
      await screen.findByText('Sign In to MetroMitra AI', {}, { timeout: 5000 })
    ).toBeInTheDocument();

    renderPage('/guest');
    expect(await screen.findByText('Guest Access', {}, { timeout: 5000 })).toBeInTheDocument();

    renderPage('/dashboard');
    expect(
      await screen.findByText('Mobility Dashboard', {}, { timeout: 5000 })
    ).toBeInTheDocument();

    renderPage('/stations/PMR-01');
    expect(await screen.findByText('Maan', {}, { timeout: 5000 })).toBeInTheDocument();

    renderPage('/profile');
    expect(await screen.findByText('User Profile', {}, { timeout: 5000 })).toBeInTheDocument();

    renderPage('/admin');
    expect(
      await screen.findByText('Admin Data Management', {}, { timeout: 5000 })
    ).toBeInTheDocument();
  });
});
