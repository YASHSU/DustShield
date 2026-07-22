import { useQuery } from '@tanstack/react-query';
import {
  fetchLiveWeather,
  fetchLiveAQI,
  fetchLiveTraffic,
} from '../api/environmentalService';
import { useLocationContext } from '../context/LocationContext';
import {
  INDIA_CITY_AQI_ESTIMATES,
  getRegionalStations,
} from '../constants/indiaLocations';
import { CityLocation, StationData } from '../types';
import { queryClient, STALE_TIME } from '../lib/queryClient';

export interface DataCityTarget {
  id: string;
  lat: number;
  lng: number;
  name: string;
}

export function resolveDataCity(
  selectedCity: CityLocation,
  isIndiaOverview: boolean
): DataCityTarget {
  if (isIndiaOverview) {
    return { id: 'india-ref-delhi', lat: 28.6139, lng: 77.209, name: 'Delhi' };
  }
  return {
    id: selectedCity.id,
    lat: selectedCity.latitude,
    lng: selectedCity.longitude,
    name: selectedCity.name,
  };
}

export function useEnvironmentalData(stations?: StationData[]) {
  const { selectedCity, isIndiaOverview, stations: contextStations } = useLocationContext();
  const activeStations = stations ?? contextStations;
  const target = resolveDataCity(selectedCity, isIndiaOverview);

  const weatherQuery = useQuery({
    queryKey: ['weather', target.id, target.lat, target.lng],
    queryFn: () => fetchLiveWeather(target.lat, target.lng),
    staleTime: STALE_TIME,
  });

  const aqiQuery = useQuery({
    queryKey: ['aqi', target.id, target.lat, target.lng],
    queryFn: () => fetchLiveAQI(target.lat, target.lng, activeStations),
    staleTime: STALE_TIME,
  });

  const trafficQuery = useQuery({
    queryKey: ['traffic', target.id, target.name],
    queryFn: () => fetchLiveTraffic(target.name),
    staleTime: 2 * 60 * 1000,
  });

  const hasAnyData = Boolean(weatherQuery.data || aqiQuery.data || trafficQuery.data);
  const isInitialLoading =
    !hasAnyData && (weatherQuery.isLoading || aqiQuery.isLoading || trafficQuery.isLoading);

  return {
    target,
    weather: weatherQuery.data?.current ?? null,
    forecast: weatherQuery.data?.forecast ?? [],
    aqiList: aqiQuery.data ?? [],
    traffic: trafficQuery.data ?? null,
    isInitialLoading,
    isFetching: weatherQuery.isFetching || aqiQuery.isFetching || trafficQuery.isFetching,
    refetchAll: () =>
      Promise.all([weatherQuery.refetch(), aqiQuery.refetch(), trafficQuery.refetch()]),
    refetchWeather: () => weatherQuery.refetch(),
    refetchAQI: () => aqiQuery.refetch(),
    refetchTraffic: () => trafficQuery.refetch(),
  };
}

/** Instant India map markers — no live API fan-out on overview mode. */
export function useIndiaOverviewAQI() {
  return useQuery({
    queryKey: ['india-overview-aqi'],
    queryFn: async () => INDIA_CITY_AQI_ESTIMATES,
    initialData: INDIA_CITY_AQI_ESTIMATES,
    staleTime: Infinity,
    gcTime: Infinity,
  });
}

export function prefetchCityEnvironmentalData(city: CityLocation): void {
  const stations = getRegionalStations(city);
  const target = resolveDataCity(city, false);
  queryClient.prefetchQuery({
    queryKey: ['weather', target.id, target.lat, target.lng],
    queryFn: () => fetchLiveWeather(target.lat, target.lng),
    staleTime: STALE_TIME,
  });
  queryClient.prefetchQuery({
    queryKey: ['aqi', target.id, target.lat, target.lng],
    queryFn: () => fetchLiveAQI(target.lat, target.lng, stations),
    staleTime: STALE_TIME,
  });
  queryClient.prefetchQuery({
    queryKey: ['traffic', target.id, target.name],
    queryFn: () => fetchLiveTraffic(target.name),
    staleTime: 2 * 60 * 1000,
  });
}
