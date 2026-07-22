import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { CityLocation, StationData, IndustrialZone, RouteDetails } from '../types';
import {
  DEFAULT_CITY,
  getCityById,
  INDIA_OVERVIEW,
  INDIA_OVERVIEW_ID,
  getRegionalStations,
  getRegionalIndustrialZones,
  getRegionalTruckRoutes,
  INDIAN_CITIES,
} from '../constants/indiaLocations';
import { prefetchCityEnvironmentalData } from '../hooks/useEnvironmentalData';

const STORAGE_KEY = 'dustshield-selected-city';

interface LocationContextValue {
  selectedCity: CityLocation;
  isIndiaOverview: boolean;
  stations: StationData[];
  industrialZones: IndustrialZone[];
  truckRoutes: RouteDetails[];
  selectCity: (cityId: string) => void;
}

const LocationContext = createContext<LocationContextValue | null>(null);

function resolveCity(storedId: string | null): CityLocation {
  if (!storedId) return DEFAULT_CITY;
  return getCityById(storedId);
}

export const LocationProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [selectedCity, setSelectedCity] = useState<CityLocation>(() => {
    try {
      return resolveCity(localStorage.getItem(STORAGE_KEY));
    } catch {
      return DEFAULT_CITY;
    }
  });

  const isIndiaOverview = selectedCity.id === INDIA_OVERVIEW_ID;

  const selectCity = useCallback((cityId: string) => {
    const city = getCityById(cityId);
    setSelectedCity(city);
    try {
      localStorage.setItem(STORAGE_KEY, cityId);
    } catch {
      /* ignore storage errors */
    }
    if (cityId !== INDIA_OVERVIEW_ID) {
      prefetchCityEnvironmentalData(city);
    }
  }, []);

  useEffect(() => {
    INDIAN_CITIES.slice(0, 6).forEach((city) => prefetchCityEnvironmentalData(city));
  }, []);

  useEffect(() => {
    document.title = isIndiaOverview
      ? 'DustShield – India Air Quality Monitor'
      : `DustShield – ${selectedCity.name}, ${selectedCity.state}`;
  }, [selectedCity, isIndiaOverview]);

  const activeCity = isIndiaOverview ? DEFAULT_CITY : selectedCity;

  const value: LocationContextValue = {
    selectedCity,
    isIndiaOverview,
    stations: getRegionalStations(activeCity),
    industrialZones: getRegionalIndustrialZones(activeCity),
    truckRoutes: getRegionalTruckRoutes(activeCity),
    selectCity,
  };

  return <LocationContext.Provider value={value}>{children}</LocationContext.Provider>;
};

export function useLocationContext(): LocationContextValue {
  const ctx = useContext(LocationContext);
  if (!ctx) {
    throw new Error('useLocationContext must be used within LocationProvider');
  }
  return ctx;
}

export { INDIA_OVERVIEW, INDIA_OVERVIEW_ID };
