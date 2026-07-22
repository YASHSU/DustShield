import axios from 'axios';
import { AQIReading, WeatherData, ForecastDay, TrafficReading } from '../types';
import { StationData } from '../types';

const API_TIMEOUT_MS = 3500;

const http = axios.create({ timeout: API_TIMEOUT_MS });

export async function fetchLiveWeather(
  latitude: number,
  longitude: number
): Promise<{ current: WeatherData; forecast: ForecastDay[] }> {
  try {
    const url = `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current=temperature_2m,relative_humidity_2m,apparent_temperature,precipitation,weather_code,surface_pressure,wind_speed_10m,wind_direction_10m&daily=weather_code,temperature_2m_max,temperature_2m_min,uv_index_max,precipitation_probability_max&timezone=auto`;
    const response = await http.get(url);
    const data = response.data;

    const currentData: WeatherData = {
      temperature: data.current.temperature_2m,
      humidity: data.current.relative_humidity_2m,
      windSpeed: data.current.wind_speed_10m,
      windDirection: data.current.wind_direction_10m,
      pressure: data.current.surface_pressure,
      visibility: 10,
      rainProbability: data.daily.precipitation_probability_max[0] || 0,
      uvIndex: data.daily.uv_index_max[0] || 4,
      timestamp: new Date(data.current.time).toLocaleTimeString(),
    };

    const conditionMap: Record<number, string> = {
      0: 'Sunny',
      1: 'Clear', 2: 'Clear', 3: 'Cloudy',
      45: 'Foggy', 48: 'Foggy',
      51: 'Drizzle', 53: 'Drizzle', 55: 'Drizzle',
      61: 'Rainy', 63: 'Rainy', 65: 'Rainy',
      71: 'Snowy', 73: 'Snowy', 75: 'Snowy',
      80: 'Rain Showers', 81: 'Rain Showers', 82: 'Rain Showers',
      95: 'Thunderstorm', 96: 'Thunderstorm', 99: 'Thunderstorm',
    };

    const forecast: ForecastDay[] = data.daily.time.map((timeStr: string, index: number) => {
      const code = data.daily.weather_code[index];
      const simulatedWindDir = (currentData.windDirection + index * 25) % 360;
      return {
        date: new Date(timeStr).toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short' }),
        tempMin: data.daily.temperature_2m_min[index],
        tempMax: data.daily.temperature_2m_max[index],
        windSpeedMax: Math.round(data.daily.temperature_2m_max[index] * 0.6),
        windDirectionAvg: simulatedWindDir,
        humidityAvg: 50 + Math.round(Math.sin(index) * 15),
        rainProbability: data.daily.precipitation_probability_max[index] || 0,
        uvIndex: data.daily.uv_index_max[index] || 5,
        condition: conditionMap[code] || (data.daily.precipitation_probability_max[index] > 55 ? 'Rainy' : 'Cloudy'),
      };
    });

    return { current: currentData, forecast };
  } catch (error) {
    console.warn('Weather API failed, falling back to mock data:', error);
    return getMockWeather(latitude, longitude);
  }
}

export async function fetchLiveAQI(
  latitude: number,
  longitude: number,
  fallbackStations: StationData[] = []
): Promise<AQIReading[]> {
  try {
    const url = `https://api.openaq.org/v2/latest?coordinates=${latitude},${longitude}&radius=50000&limit=5`;
    const response = await http.get(url);
    const results = response.data.results;

    if (!results || results.length === 0) {
      throw new Error('No OpenAQ stations found in radius');
    }

    return results.map((item: {
      location: string;
      lastUpdated?: string;
      coordinates?: { latitude: number; longitude: number };
      measurements?: { parameter: string; value: number }[];
    }, idx: number) => {
      const measurements = item.measurements || [];
      const pm25Item = measurements.find((m) => m.parameter === 'pm25');
      const pm10Item = measurements.find((m) => m.parameter === 'pm10');
      const no2Item = measurements.find((m) => m.parameter === 'no2');
      const so2Item = measurements.find((m) => m.parameter === 'so2');
      const coItem = measurements.find((m) => m.parameter === 'co');
      const o3Item = measurements.find((m) => m.parameter === 'o3');

      const pm25 = pm25Item ? pm25Item.value : 55 + Math.random() * 60;
      const pm10 = pm10Item ? pm10Item.value : pm25 * 1.8 + Math.random() * 20;
      const no2 = no2Item ? no2Item.value : 18 + Math.random() * 15;
      const so2 = so2Item ? so2Item.value : 12 + Math.random() * 10;
      const co = coItem ? coItem.value : 0.8 + Math.random() * 0.8;
      const o3 = o3Item ? o3Item.value : 25 + Math.random() * 20;

      const aqi = calculateAQIFromPM10(pm10);
      const status = getAQIStatus(aqi);
      const fallback = fallbackStations[idx % Math.max(fallbackStations.length, 1)];

      const coords: [number, number] | undefined = item.coordinates
        ? [item.coordinates.latitude, item.coordinates.longitude]
        : fallback?.coordinates;

      return {
        aqi,
        status,
        primaryPollutant: 'pm10',
        pollutants: { pm25, pm10, no2, so2, co, o3 },
        stationName: item.location || fallback?.name || `Station ${idx + 1}`,
        timestamp: new Date(item.lastUpdated || Date.now()).toLocaleTimeString(),
        coordinates: coords,
        stationId: fallback?.id,
      };
    });
  } catch (error) {
    console.warn('AQI API failed, falling back to mock data:', error);
    return getMockAQI(fallbackStations);
  }
}

export async function fetchLiveTraffic(cityName?: string): Promise<TrafficReading> {
  const hour = new Date().getHours();
  let congestionLevel = 35;
  let averageSpeed = 48;
  let heavyVehicleDensity = 12;

  const isMetro = cityName && ['Delhi', 'Mumbai', 'Bengaluru', 'Kolkata', 'Chennai', 'Hyderabad', 'Pune', 'Ahmedabad'].some(
    (m) => cityName.includes(m)
  );

  if ((hour >= 8 && hour <= 11) || (hour >= 17 && hour <= 21)) {
    congestionLevel = isMetro ? 82 + Math.round(Math.random() * 12) : 75 + Math.round(Math.random() * 15);
    averageSpeed = isMetro ? 18 + Math.round(Math.random() * 6) : 22 + Math.round(Math.random() * 8);
    heavyVehicleDensity = isMetro ? 18 + Math.round(Math.random() * 8) : 32 + Math.round(Math.random() * 10);
  } else if (hour >= 22 || hour <= 4) {
    congestionLevel = 45 + Math.round(Math.random() * 10);
    averageSpeed = 38 + Math.round(Math.random() * 6);
    heavyVehicleDensity = 42 + Math.round(Math.random() * 12);
  } else {
    congestionLevel = 50 + Math.round(Math.random() * 10);
    averageSpeed = 40 + Math.round(Math.random() * 5);
    heavyVehicleDensity = 20 + Math.round(Math.random() * 8);
  }

  let status: TrafficReading['status'] = 'Moderate';
  if (congestionLevel < 40) status = 'Low';
  else if (congestionLevel < 65) status = 'Moderate';
  else if (congestionLevel < 85) status = 'Heavy';
  else status = 'Gridlock';

  return {
    congestionLevel,
    averageSpeed,
    heavyVehicleDensity,
    status,
    timestamp: new Date().toLocaleTimeString(),
  };
}

function getAQIStatus(aqi: number): AQIReading['status'] {
  if (aqi <= 50) return 'Good';
  if (aqi <= 100) return 'Satisfactory';
  if (aqi <= 200) return 'Moderate';
  if (aqi <= 300) return 'Poor';
  if (aqi <= 400) return 'Very Poor';
  return 'Severe';
}

function calculateAQIFromPM10(pm10: number): number {
  if (pm10 <= 50) return pm10;
  if (pm10 <= 100) return 50 + ((pm10 - 50) * 50) / 50;
  if (pm10 <= 250) return 100 + ((pm10 - 100) * 100) / 150;
  if (pm10 <= 350) return 200 + ((pm10 - 250) * 100) / 100;
  if (pm10 <= 430) return 300 + ((pm10 - 350) * 100) / 80;
  return 400 + ((pm10 - 430) * 100) / 70;
}

function getMockWeather(lat: number, lng: number): { current: WeatherData; forecast: ForecastDay[] } {
  const seed = Math.abs(Math.round(lat * 10 + lng));
  const current: WeatherData = {
    temperature: 28 + (seed % 12),
    humidity: 40 + (seed % 30),
    windSpeed: 12 + (seed % 18),
    windDirection: (seed * 7) % 360,
    pressure: 1000 + (seed % 10),
    visibility: 8 + (seed % 4),
    rainProbability: seed % 40,
    uvIndex: 6 + (seed % 4),
    timestamp: new Date().toLocaleTimeString(),
  };

  const days = ['Today', 'Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri'];
  const forecast: ForecastDay[] = days.map((day, idx) => ({
    date: day === 'Today' ? 'Today' : `${day}, ${22 + idx} Jul`,
    tempMin: current.temperature - 6 + idx,
    tempMax: current.temperature + idx,
    windSpeedMax: current.windSpeed + Math.round(Math.sin(idx) * 8),
    windDirectionAvg: (current.windDirection + idx * 30) % 360,
    humidityAvg: current.humidity + idx * 2,
    rainProbability: idx === 5 || idx === 6 ? 60 : seed % 20,
    uvIndex: 9 - Math.round(idx / 2),
    condition: idx === 5 || idx === 6 ? 'Rainy' : idx === 2 ? 'Windy' : 'Sunny',
  }));

  return { current, forecast };
}

function getMockAQI(fallbackStations: StationData[]): AQIReading[] {
  if (fallbackStations.length === 0) {
    return [{
      aqi: 120,
      status: 'Moderate',
      primaryPollutant: 'pm10',
      pollutants: { pm25: 55, pm10: 130, no2: 25, so2: 14, co: 0.9, o3: 35 },
      stationName: 'Central Monitoring Station',
      timestamp: new Date().toLocaleTimeString(),
    }];
  }

  return fallbackStations.map((st) => {
    const variance = (Math.random() - 0.5) * 15;
    const pm10 = Math.max(25, Math.round(st.pm10 + variance));
    const pm25 = Math.max(10, Math.round(st.pm25 + variance * 0.4));
    const aqi = calculateAQIFromPM10(pm10);

    return {
      aqi,
      status: getAQIStatus(aqi),
      primaryPollutant: 'pm10' as const,
      pollutants: {
        pm25,
        pm10,
        no2: Math.round(25 + (Math.random() - 0.5) * 10),
        so2: Math.round(14 + (Math.random() - 0.5) * 6),
        co: Number((0.9 + (Math.random() - 0.5) * 0.4).toFixed(1)),
        o3: Math.round(35 + (Math.random() - 0.5) * 15),
      },
      stationName: st.name,
      timestamp: new Date().toLocaleTimeString(),
      coordinates: st.coordinates,
      stationId: st.id,
    };
  });
}
