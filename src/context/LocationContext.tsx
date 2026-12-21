import React, { useState, useEffect, useCallback } from 'react';
import { CityLocation } from '../types';
import { LocationContext, LocationContextValue } from './locationStore';
import {
  DEFAULT_CITY,
  getCityById,
  INDIA_OVERVIEW_ID,
  getRegionalIndustrialZones,
  getRegionalTruckRoutes,
} from '../constants/indiaLocations';

const STORAGE_KEY = 'dustshield-selected-city';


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


