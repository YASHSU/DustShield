import { useState } from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { QueryClientProvider } from '@tanstack/react-query';
import { ToastProvider } from './components/ui/Toast';
import { LocationProvider } from './context/LocationContext';
import { queryClient } from './lib/queryClient';
import AppLayout from './layout/AppLayout';

import Dashboard from './pages/Dashboard';
import AirQuality from './pages/AirQuality';
import Weather from './pages/Weather';
import Traffic from './pages/Traffic';
import MapPage from './pages/MapPage';
import Simulator from './pages/Simulator';
import Solutions from './pages/Solutions';
import CostCalculator from './pages/CostCalculator';
import Recommendations from './pages/Recommendations';
import Reports from './pages/Reports';

import { AlertItem } from './types';

function App() {
  const [alerts, setAlerts] = useState<AlertItem[]>([]);

  const clearAlerts = () => {
    setAlerts((prev) => prev.map((a) => ({ ...a, read: true })));
  };

  return (
    <QueryClientProvider client={queryClient}>
      <ToastProvider>
        <LocationProvider>
          <BrowserRouter>
            <Routes>
              <Route element={<AppLayout alerts={alerts} onMarkAllRead={clearAlerts} />}>
                <Route path="/" element={<Dashboard alerts={alerts} setAlerts={setAlerts} />} />
                <Route path="/aqi" element={<AirQuality />} />
                <Route path="/weather" element={<Weather />} />
                <Route path="/traffic" element={<Traffic />} />
                <Route path="/map" element={<MapPage />} />
                <Route path="/simulator" element={<Simulator />} />
                <Route path="/solutions" element={<Solutions />} />
                <Route path="/cost" element={<CostCalculator />} />
                <Route path="/recommendations" element={<Recommendations />} />
                <Route path="/reports" element={<Reports />} />
              </Route>
            </Routes>
          </BrowserRouter>
        </LocationProvider>
      </ToastProvider>
    </QueryClientProvider>
  );
}

export default App;
