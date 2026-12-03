import { Suspense, lazy } from 'react';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { AppProvider } from './context/AppContext';
import { ErrorBoundary } from './components/ErrorBoundary';
import { Layout } from './components/Layout';
import { LoadingState } from './components/DataState';

const HomePage = lazy(() => import('./pages/HomePage'));
const LoginPage = lazy(() => import('./pages/LoginPage'));
const GuestPage = lazy(() => import('./pages/GuestPage'));
const DashboardPage = lazy(() => import('./pages/DashboardPage'));
const JourneyPlannerPage = lazy(() => import('./pages/JourneyPlannerPage'));
const MapPage = lazy(() => import('./pages/MapPage'));
const StationsPage = lazy(() => import('./pages/StationsPage'));
const StationDetailPage = lazy(() => import('./pages/StationDetailPage'));
const JourneyDetailsPage = lazy(() => import('./pages/JourneyDetailsPage'));
const AssistantPage = lazy(() => import('./pages/AssistantPage'));
const LastMilePage = lazy(() => import('./pages/LastMilePage'));
const CrowdInsightsPage = lazy(() => import('./pages/CrowdInsightsPage'));
const AccessibilityPage = lazy(() => import('./pages/AccessibilityPage'));
const AlertsPage = lazy(() => import('./pages/AlertsPage'));
const HistoryPage = lazy(() => import('./pages/HistoryPage'));
const SavedRoutesPage = lazy(() => import('./pages/SavedRoutesPage'));
const ProfilePage = lazy(() => import('./pages/ProfilePage'));
const PreferencesPage = lazy(() => import('./pages/PreferencesPage'));
const AdminPage = lazy(() => import('./pages/AdminPage'));
const AboutPage = lazy(() => import('./pages/AboutPage'));

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      staleTime: 30_000
    }
  }
});

export function AppRoutes() {
  return (
    <Suspense fallback={<LoadingState message="Loading page..." />}>
      <Routes>
        <Route element={<Layout />}>
          <Route path="/" element={<HomePage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/guest" element={<GuestPage />} />
          <Route path="/dashboard" element={<DashboardPage />} />
          <Route path="/planner" element={<JourneyPlannerPage />} />
          <Route path="/map" element={<MapPage />} />
          <Route path="/stations" element={<StationsPage />} />
          <Route path="/stations/:id" element={<StationDetailPage />} />
          <Route path="/journey-details" element={<JourneyDetailsPage />} />
          <Route path="/assistant" element={<AssistantPage />} />
          <Route path="/last-mile" element={<LastMilePage />} />
          <Route path="/crowd" element={<CrowdInsightsPage />} />
          <Route path="/accessibility" element={<AccessibilityPage />} />
          <Route path="/alerts" element={<AlertsPage />} />
          <Route path="/history" element={<HistoryPage />} />
          <Route path="/saved" element={<SavedRoutesPage />} />
          <Route path="/profile" element={<ProfilePage />} />
          <Route path="/preferences" element={<PreferencesPage />} />
          <Route path="/admin" element={<AdminPage />} />
          <Route path="/about" element={<AboutPage />} />
        </Route>
      </Routes>
    </Suspense>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <QueryClientProvider client={queryClient}>
        <AppProvider>
          <BrowserRouter>
            <AppRoutes />
          </BrowserRouter>
        </AppProvider>
      </QueryClientProvider>
    </ErrorBoundary>
  );
}
