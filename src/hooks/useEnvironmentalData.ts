import { useQuery } from '@tanstack/react-query';
import { fetchAirQuality, fetchIndiaAirQuality, fetchWeather } from '../api/environmentalService';
import { useLocationContext } from '../context/LocationContext';
import { INDIAN_CITIES } from '../constants/indiaLocations';
import { CityLocation } from '../types';
import { queryClient, STALE_TIME } from '../lib/queryClient';

const airOptions = (city: CityLocation) => ({
  queryKey: ['air', city.id],
  queryFn: () => fetchAirQuality(city.latitude, city.longitude),
  staleTime: STALE_TIME,
});

const weatherOptions = (city: CityLocation) => ({
  queryKey: ['weather', city.id],
  queryFn: () => fetchWeather(city.latitude, city.longitude),
  staleTime: STALE_TIME,
});

export function useEnvironmentalData() {
  const { selectedCity, isIndiaOverview } = useLocationContext();
  const air = useQuery({ ...airOptions(selectedCity), enabled: !isIndiaOverview });
  const weather = useQuery({ ...weatherOptions(selectedCity), enabled: !isIndiaOverview });

  return {
    air: air.data ?? null,
    weather: weather.data?.current ?? null,
    forecast: weather.data?.forecast ?? [],
    hourly: weather.data?.hourly ?? [],
    isLoading: air.isLoading || weather.isLoading,
    isError: air.isError || weather.isError,
    isFetching: air.isFetching || weather.isFetching,
    refetchAll: () => Promise.all([air.refetch(), weather.refetch()]),
  };
}

export function useIndiaOverviewAQI() {
  return useQuery({
    queryKey: ['india-aqi'],
    queryFn: () => fetchIndiaAirQuality(INDIAN_CITIES),
    staleTime: 15 * 60 * 1000,
  });
}

export function prefetchCityEnvironmentalData(city: CityLocation): void {
  queryClient.prefetchQuery(airOptions(city));
  queryClient.prefetchQuery(weatherOptions(city));
}
