import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { CityLocation, IndustrialZone, RouteDetails } from '../types';
import {
  DEFAULT_CITY,
  getCityById,
  INDIA_OVERVIEW,
  INDIA_OVERVIEW_ID,
  getRegionalIndustrialZones,
  getRegionalTruckRoutes,
} from '../constants/indiaLocations';

const STORAGE_KEY = 'dustshield-selected-city';

interface LocationContextValue {
  selectedCity: CityLocation;
  isIndiaOverview: boolean;
  industrialZones: IndustrialZone[];
  truckRoutes: RouteDetails[];
  selectCity: (cityId: string) => void;
}

const LocationContext = createContext<LocationContextValue | null>(null);

export const LocationProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [selectedCity, setSelectedCity] = useState<CityLocation>(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      return stored ? getCityById(stored) : DEFAULT_CITY;
    } catch {
      return DEFAULT_CITY;
    }
  });

  const isIndiaOverview = selectedCity.id === INDIA_OVERVIEW_ID;

  const selectCity = useCallback((cityId: string) => {
    setSelectedCity(getCityById(cityId));
    try {
      localStorage.setItem(STORAGE_KEY, cityId);
    } catch {
      /* ignore storage errors */
    }
  }, []);

  useEffect(() => {
    document.title = isIndiaOverview
      ? 'DustShield – India Air Quality'
      : `DustShield – ${selectedCity.name} Air Quality`;
  }, [selectedCity, isIndiaOverview]);

  const value: LocationContextValue = {
    selectedCity,
    isIndiaOverview,
    industrialZones: isIndiaOverview ? [] : getRegionalIndustrialZones(selectedCity),
    truckRoutes: isIndiaOverview ? [] : getRegionalTruckRoutes(selectedCity),
    selectCity,
  };

  return <LocationContext.Provider value={value}>{children}</LocationContext.Provider>;
};

export function useLocationContext(): LocationContextValue {
  const ctx = useContext(LocationContext);
  if (!ctx) throw new Error('useLocationContext must be used within LocationProvider');
  return ctx;
}

export { INDIA_OVERVIEW, INDIA_OVERVIEW_ID };
