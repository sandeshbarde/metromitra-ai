import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { describe, expect, it, vi, beforeEach } from 'vitest';
import { AppProvider } from '../context/AppContext';
import { AppRoutes } from '../App';
import { PINK_LINE_STATIONS } from '@metromitra/shared';

function renderWithRouter(initialPath = '/') {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } }
  });
  return render(
    <QueryClientProvider client={queryClient}>
      <AppProvider>
        <MemoryRouter initialEntries={[initialPath]}>
          <AppRoutes />
        </MemoryRouter>
      </AppProvider>
    </QueryClientProvider>
  );
}

describe('MetroMitra Frontend (Part 15.F)', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    localStorage.clear();
  });

  it('1. renders landing page with tagline and quick journey form', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(
      new Response(
        JSON.stringify({
          line: {
            id: 'PINK_LINE_3',
            corridor: 'Maan – District Court',
            verificationStatus: 'PROJECT_PLANNED'
          },
          totalStations: 23,
          statusCounts: { PROJECT_PLANNED: 22, SERVICE_STATUS_UNKNOWN: 1 },
          alerts: [],
          lastUpdated: '2026-12-01T00:00:00Z'
        }),
        { status: 200 }
      )
    );

    renderWithRouter('/');
    expect(
      await screen.findByText('A Better Way to Move Through Pune.', {}, { timeout: 5000 })
    ).toBeInTheDocument();
    expect(await screen.findByText(/23 Stations/i, {}, { timeout: 5000 })).toBeInTheDocument();
  });

  it('provides the five primary destinations in phone navigation', async () => {
    renderWithRouter('/');

    const navigation = screen.getByRole('navigation', { name: 'Quick navigation' });
    expect(navigation).toHaveClass('lg:hidden');

    for (const label of ['Home', 'Route', 'Map', 'Ask AI', 'Updates']) {
      expect(within(navigation).getByRole('link', { name: label })).toBeInTheDocument();
    }
  });

  it('swaps the home journey stations', async () => {
    renderWithRouter('/');

    await userEvent.setup().click(screen.getByRole('button', { name: 'Swap stations' }));

    expect(screen.getByLabelText('Origin Station')).toHaveValue('District Court, Pune');
    expect(screen.getByLabelText('Destination Station')).toHaveValue('Maan');
  });

  it('2. switches language and dark/light theme in header', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(
      new Response(
        JSON.stringify({
          line: { id: 'PINK_LINE_3', corridor: 'Maan – District Court', verificationStatus: 'PROJECT_PLANNED' },
          totalStations: 23,
          statusCounts: {},
          alerts: [],
          lastUpdated: '2026-12-01T00:00:00Z'
        }),
        { status: 200 }
      )
    );
    const user = userEvent.setup();
    renderWithRouter('/');

    const mrBtn = await screen.findByRole('button', { name: 'मरा' });
    await user.click(mrBtn);
    expect(mrBtn).toHaveAttribute('aria-pressed', 'true');

    const themeBtn = screen.getByRole('button', { name: /Switch to dark mode/i });
    await user.click(themeBtn);
    expect(document.documentElement.classList.contains('dark')).toBe(true);
  });

  it('3. submits Journey Planner form and renders route alternatives', async () => {
    const origin = PINK_LINE_STATIONS[0]!;
    const dest = PINK_LINE_STATIONS[22]!;
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(
      new Response(
        JSON.stringify({
          success: true,
          alternatives: [
            {
              routeId: 'route-primary',
              label: 'Recommended Route',
              preferenceMatched: 'fastest',
              origin,
              destination: dest,
              stations: [origin, dest],
              segments: [],
              linesUsed: ['PINK_LINE_3'],
              transfers: 0,
              interchangeDetails: [],
              totalDistanceKm: 23.2,
              estimatedDurationMinutes: 46,
              hasMissingDurationData: false,
              walkingDistanceMeters: 0,
              serviceAvailability: 'PROJECT_PLANNED',
              dataConfidence: 'PROJECT_ALIGNMENT_ESTIMATE',
              warnings: []
            }
          ]
        }),
        { status: 200 }
      )
    );

    const user = userEvent.setup();
    renderWithRouter('/planner');

    const submitBtn = await screen.findByRole('button', { name: /Find Routes/i });
    await user.click(screen.getByRole('button', { name: 'Swap stations' }));
    expect(screen.getByLabelText('Origin Station')).toHaveValue('District Court, Pune');
    expect(screen.getByLabelText('Destination Station')).toHaveValue('Maan');
    await user.click(screen.getByRole('button', { name: 'Swap stations' }));
    await user.click(submitBtn);

    expect(await screen.findByText(/Route Alternatives \(1\)/i)).toBeInTheDocument();
    expect(screen.getByText('23.2 km')).toBeInTheDocument();
  });

  it('4. renders interactive Pink Line map and opens station details on click', async () => {
    const user = userEvent.setup();
    renderWithRouter('/map');

    const maanMarker = await screen.findByRole(
      'button',
      { name: /Maan - PROJECT_PLANNED/i },
      { timeout: 5000 }
    );
    await user.click(maanMarker);

    expect(await screen.findByText('PMR-01')).toBeInTheDocument();
    expect(screen.getByText(/Megapolis Circle/i)).toBeInTheDocument();
  });

  it('5. sends AI chat message in Marathi and displays verified response', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(
      new Response(
        JSON.stringify({
          reply: 'माण ते जिल्हा न्यायालय पिंक लाईन ३ वर २३ स्थानके आहेत.',
          language: 'mr',
          toolsUsed: ['calculateJourney'],
          verifiedStationsReferenced: ['PMR-01', 'PMR-23'],
          provenance: ['PMRDA'],
          isFallback: false,
          warnings: []
        }),
        { status: 200 }
      )
    );

    const user = userEvent.setup();
    renderWithRouter('/assistant');

    const input = await screen.findByLabelText('Ask MetroMitra AI', {}, { timeout: 5000 });
    await user.type(input, 'Maan ते District Court मार्ग सांगा');
    await user.click(screen.getByRole('button', { name: /Send/i }));

    await waitFor(() => {
      expect(
        screen.getByText(/माण ते जिल्हा न्यायालय पिंक लाईन ३ वर २३ स्थानके आहेत/i)
      ).toBeInTheDocument();
    });
    expect(screen.getByText('calculateJourney()')).toBeInTheDocument();
  });

  it('6. shows error state with Retry button when API fails', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(
      new Response(JSON.stringify({ message: 'Service temporarily down' }), { status: 500 })
    );

    renderWithRouter('/alerts');
    expect(await screen.findByRole('alert')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Retry/i })).toBeInTheDocument();
  });
});
