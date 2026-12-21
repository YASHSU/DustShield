import { lazy } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { QueryClientProvider } from '@tanstack/react-query';
import { ToastProvider } from './components/ui/Toast';
import { LocationProvider } from './context/LocationContext';
import { queryClient } from './lib/queryClient';
import AppLayout from './layout/AppLayout';

const Dashboard = lazy(() => import('./pages/Dashboard'));
const AirQuality = lazy(() => import('./pages/AirQuality'));
const Weather = lazy(() => import('./pages/Weather'));
const Traffic = lazy(() => import('./pages/Traffic'));
const MapPage = lazy(() => import('./pages/MapPage'));
const Simulator = lazy(() => import('./pages/Simulator'));
const Solutions = lazy(() => import('./pages/Solutions'));
const CostCalculator = lazy(() => import('./pages/CostCalculator'));
const Recommendations = lazy(() => import('./pages/Recommendations'));
const Reports = lazy(() => import('./pages/Reports'));
const Methodology = lazy(() => import('./pages/Methodology'));
const Learn = lazy(() => import('./pages/Learn'));

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <ToastProvider>
        <LocationProvider>
          <BrowserRouter>
            <Routes>
              <Route element={<AppLayout />}>
                <Route path="/" element={<Dashboard />} />
                <Route path="/aqi" element={<AirQuality />} />
                <Route path="/weather" element={<Weather />} />
                <Route path="/traffic" element={<Traffic />} />
                <Route path="/map" element={<MapPage />} />
                <Route path="/simulator" element={<Simulator />} />
                <Route path="/solutions" element={<Solutions />} />
                <Route path="/cost" element={<CostCalculator />} />
                <Route path="/recommendations" element={<Recommendations />} />
                <Route path="/reports" element={<Reports />} />
                <Route path="/methodology" element={<Methodology />} />
                <Route path="/learn" element={<Learn />} />
                <Route path="*" element={<Navigate to="/" replace />} />
              </Route>
            </Routes>
          </BrowserRouter>
        </LocationProvider>
      </ToastProvider>
    </QueryClientProvider>
  );
}

export default App;
