import { createContext, useContext } from 'react';
import { CityLocation, IndustrialZone, RouteDetails } from '../types';

export interface LocationContextValue {
  selectedCity: CityLocation;
  isIndiaOverview: boolean;
  industrialZones: IndustrialZone[];
  truckRoutes: RouteDetails[];
  selectCity: (cityId: string) => void;
}

export const LocationContext = createContext<LocationContextValue | null>(null);

export function useLocationContext(): LocationContextValue {
  const ctx = useContext(LocationContext);
  if (!ctx) throw new Error('useLocationContext must be used within LocationProvider');
  return ctx;
}
