import axios from 'axios';
import {
  AirDailyOutlook,
  AirQualityReading,
  AirSeriesPoint,
  CityAqi,
  CityLocation,
  ForecastDay,
  HourlyWeather,
  PollutantKey,
  PollutantValues,
  WeatherData,
} from '../types';
import { POLLUTANTS, subIndex } from '../constants/airQuality';

const http = axios.create({ timeout: 12000 });
const AIR_URL = 'https://air-quality-api.open-meteo.com/v1/air-quality';
const WEATHER_URL = 'https://api.open-meteo.com/v1/forecast';
const TIMEZONE = 'Asia/Kolkata';
const AIR_FIELDS = 'pm10,pm2_5,carbon_monoxide,nitrogen_dioxide,sulphur_dioxide,ozone';

const WEATHER_CODES: Record<number, string> = {
  0: 'Clear', 1: 'Mainly clear', 2: 'Partly cloudy', 3: 'Overcast',
  45: 'Fog', 48: 'Rime fog',
  51: 'Light drizzle', 53: 'Drizzle', 55: 'Heavy drizzle', 56: 'Freezing drizzle', 57: 'Freezing drizzle',
  61: 'Light rain', 63: 'Rain', 65: 'Heavy rain', 66: 'Freezing rain', 67: 'Freezing rain',
  71: 'Light snow', 73: 'Snow', 75: 'Heavy snow', 77: 'Snow grains',
  80: 'Light showers', 81: 'Showers', 82: 'Violent showers', 85: 'Snow showers', 86: 'Snow showers',
  95: 'Thunderstorm', 96: 'Thunderstorm with hail', 99: 'Thunderstorm with hail',
};

interface AirHourly {
  time: string[];
  pm10: (number | null)[];
  pm2_5: (number | null)[];
  carbon_monoxide: (number | null)[];
  nitrogen_dioxide: (number | null)[];
  sulphur_dioxide: (number | null)[];
  ozone: (number | null)[];
  /** Only requested for single-city reads. */
  dust?: (number | null)[];
  aerosol_optical_depth?: (number | null)[];
  us_aqi?: (number | null)[];
}

/** Extra CAMS fields that help explain dust and haze. Not part of the CPCB AQI. */
const ATMOSPHERE_FIELDS = 'dust,aerosol_optical_depth,us_aqi';

function seriesFor(hourly: AirHourly, key: PollutantKey): (number | null)[] {
  switch (key) {
    case 'pm10': return hourly.pm10;
    case 'pm25': return hourly.pm2_5;
    case 'no2': return hourly.nitrogen_dioxide;
    case 'so2': return hourly.sulphur_dioxide;
    case 'o3': return hourly.ozone;
    // API reports CO in µg/m³; CPCB breakpoints use mg/m³.
    case 'co': return hourly.carbon_monoxide.map((v) => (v == null ? null : v / 1000));
  }
}

/** Mean of the trailing window, requiring at least 75% of hours to be present. */
function rollingMean(values: (number | null)[], end: number, window: number): number | null {
  const slice = values.slice(Math.max(0, end - window + 1), end + 1).filter((v): v is number => v != null);
  if (slice.length < Math.ceil(window * 0.75)) return null;
  return slice.reduce((sum, v) => sum + v, 0) / slice.length;
}

/** CPCB rule: at least three pollutants, including PM2.5 or PM10; AQI is the worst sub-index. */
function aqiAt(all: Record<PollutantKey, (number | null)[]>, index: number) {
  const averages = {} as PollutantValues;
  const subIndices: Partial<Record<PollutantKey, number>> = {};
  for (const p of POLLUTANTS) {
    const mean = rollingMean(all[p.key], index, p.window);
    averages[p.key] = mean;
    if (mean != null) subIndices[p.key] = subIndex(p.key, mean);
  }
  const entries = Object.entries(subIndices) as [PollutantKey, number][];
  const hasPm = subIndices.pm10 != null || subIndices.pm25 != null;
  if (entries.length < 3 || !hasPm) return null;
  const [dominant, aqi] = entries.reduce((worst, e) => (e[1] > worst[1] ? e : worst));
  return { aqi, dominant, averages, subIndices };
}

function istHourKey(): string {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: TIMEZONE, year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', hourCycle: 'h23',
  }).formatToParts(new Date());
  const get = (type: string) => parts.find((p) => p.type === type)?.value ?? '00';
  return `${get('year')}-${get('month')}-${get('day')}T${get('hour')}:00`;
}

export const formatDay = (date: string) =>
  new Date(`${date}T00:00:00`).toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short' });

const formatHour = (time: string) => {
  const d = new Date(time);
  return `${d.toLocaleDateString('en-IN', { weekday: 'short' })} ${time.slice(11, 16)}`;
};

function parseAir(hourly: AirHourly): AirQualityReading {
  const all = Object.fromEntries(POLLUTANTS.map((p) => [p.key, seriesFor(hourly, p.key)])) as Record<PollutantKey, (number | null)[]>;
  const key = istHourKey();
  let nowIndex = hourly.time.indexOf(key);
  if (nowIndex < 0) nowIndex = hourly.time.filter((t) => t <= key).length - 1;

  // Model data can lag: step back to the most recent hour that yields a valid AQI.
  let index = nowIndex;
  let result = index >= 0 ? aqiAt(all, index) : null;
  while (!result && index > 0 && nowIndex - index < 12) {
    index -= 1;
    result = aqiAt(all, index);
  }
  if (!result) throw new Error('Not enough pollutant data to calculate AQI');

  const latest = Object.fromEntries(POLLUTANTS.map((p) => [p.key, all[p.key][index] ?? null])) as PollutantValues;

  const series: AirSeriesPoint[] = [];
  const peaks = new Map<string, number>();
  hourly.time.forEach((time, i) => {
    const point = aqiAt(all, i);
    if (i >= index - 24) {
      series.push({
        time,
        label: formatHour(time),
        aqi: point?.aqi ?? null,
        pm10: hourly.pm10[i] == null ? null : Math.round(hourly.pm10[i] as number),
        pm25: hourly.pm2_5[i] == null ? null : Math.round(hourly.pm2_5[i] as number),
        dust: hourly.dust?.[i] == null ? null : Math.round(hourly.dust[i] as number),
        isForecast: i > index,
      });
    }
    if (point && i >= index) {
      const date = time.slice(0, 10);
      peaks.set(date, Math.max(peaks.get(date) ?? 0, point.aqi));
    }
  });

  const daily: AirDailyOutlook[] = [...peaks.entries()].map(([date, aqi]) => ({ date, label: formatDay(date), aqi }));

  return {
    aqi: result.aqi,
    dominant: result.dominant,
    averages: result.averages,
    subIndices: result.subIndices,
    latest,
    updatedAt: hourly.time[index],
    series,
    daily,
    atmosphere: {
      dust: hourly.dust?.[index] ?? null,
      aod: hourly.aerosol_optical_depth?.[index] ?? null,
      usAqi: hourly.us_aqi?.[index] ?? null,
    },
  };
}

export async function fetchAirQuality(latitude: number, longitude: number): Promise<AirQualityReading> {
  const { data } = await http.get(AIR_URL, {
    params: { latitude, longitude, hourly: `${AIR_FIELDS},${ATMOSPHERE_FIELDS}`, past_days: 2, forecast_days: 5, timezone: TIMEZONE },
  });
  return parseAir(data.hourly);
}

export async function fetchIndiaAirQuality(cities: CityLocation[]): Promise<CityAqi[]> {
  const { data } = await http.get(AIR_URL, {
    timeout: 20000,
    params: {
      latitude: cities.map((c) => c.latitude).join(','),
      longitude: cities.map((c) => c.longitude).join(','),
      hourly: AIR_FIELDS,
      past_days: 2,
      forecast_days: 1,
      timezone: TIMEZONE,
    },
  });
  const rows = Array.isArray(data) ? data : [data];
  const results: CityAqi[] = [];
  rows.forEach((row: { hourly: AirHourly }, i: number) => {
    try {
      const reading = parseAir(row.hourly);
      results.push({ city: cities[i], aqi: reading.aqi, dominant: reading.dominant });
    } catch {
      /* Leave out cities without enough data rather than estimating them. */
    }
  });
  return results.sort((a, b) => b.aqi - a.aqi);
}

/** AQI at arbitrary coordinates; null where the model lacks enough data. */
export async function fetchAqiAtPoints(points: [number, number][]): Promise<(number | null)[]> {
  const { data } = await http.get(AIR_URL, {
    timeout: 15000,
    params: {
      latitude: points.map((p) => p[0].toFixed(3)).join(','),
      longitude: points.map((p) => p[1].toFixed(3)).join(','),
      hourly: AIR_FIELDS,
      past_days: 2,
      forecast_days: 1,
      timezone: TIMEZONE,
    },
  });
  const rows = Array.isArray(data) ? data : [data];
  return rows.map((row: { hourly: AirHourly }) => {
    try {
      return parseAir(row.hourly).aqi;
    } catch {
      return null;
    }
  });
}

export async function fetchWeather(latitude: number, longitude: number): Promise<{
  current: WeatherData;
  forecast: ForecastDay[];
  hourly: HourlyWeather[];
}> {
  const { data } = await http.get(WEATHER_URL, {
    params: {
      latitude,
      longitude,
      current: 'temperature_2m,relative_humidity_2m,apparent_temperature,precipitation,weather_code,surface_pressure,wind_speed_10m,wind_direction_10m,wind_gusts_10m,visibility,is_day',
      hourly: 'relative_humidity_2m,wind_speed_10m,precipitation_probability,precipitation,boundary_layer_height,soil_moisture_0_to_1cm',
      daily: 'weather_code,temperature_2m_max,temperature_2m_min,uv_index_max,precipitation_probability_max,precipitation_sum,wind_speed_10m_max,wind_direction_10m_dominant,relative_humidity_2m_mean,sunrise,sunset',
      forecast_days: 7,
      timezone: TIMEZONE,
    },
  });

  const c = data.current;
  const d = data.daily;
  const h = data.hourly;
  const nowKey = istHourKey();
  const nowIndex = Math.max(0, h.time.filter((t: string) => t <= nowKey).length - 1);
  const current: WeatherData = {
    temperature: c.temperature_2m,
    feelsLike: c.apparent_temperature,
    humidity: c.relative_humidity_2m,
    windSpeed: c.wind_speed_10m,
    windGust: c.wind_gusts_10m,
    windDirection: c.wind_direction_10m,
    pressure: c.surface_pressure,
    visibility: (c.visibility ?? 0) / 1000,
    precipitation: c.precipitation,
    rainProbability: d.precipitation_probability_max[0] ?? 0,
    uvIndex: d.uv_index_max[0] ?? 0,
    condition: WEATHER_CODES[c.weather_code] ?? 'Unknown',
    timestamp: c.time,
    isDay: c.is_day === 1,
    mixingHeight: h.boundary_layer_height?.[nowIndex] ?? null,
    soilMoisture: h.soil_moisture_0_to_1cm?.[nowIndex] ?? null,
  };

  const forecast: ForecastDay[] = d.time.map((date: string, i: number) => ({
    date,
    label: i === 0 ? 'Today' : formatDay(date),
    tempMin: d.temperature_2m_min[i],
    tempMax: d.temperature_2m_max[i],
    windSpeedMax: d.wind_speed_10m_max[i],
    windDirection: d.wind_direction_10m_dominant[i],
    humidityAvg: d.relative_humidity_2m_mean[i],
    rainProbability: d.precipitation_probability_max[i] ?? 0,
    rainTotal: d.precipitation_sum[i] ?? 0,
    uvIndex: d.uv_index_max[i] ?? 0,
    condition: WEATHER_CODES[d.weather_code[i]] ?? 'Unknown',
    sunrise: d.sunrise?.[i] ?? '',
    sunset: d.sunset?.[i] ?? '',
  }));

  const hourly: HourlyWeather[] = h.time
    .map((time: string, i: number) => ({
      time,
      label: formatHour(time),
      windSpeed: h.wind_speed_10m[i],
      humidity: h.relative_humidity_2m[i],
      rainProbability: h.precipitation_probability[i] ?? 0,
      precipitation: h.precipitation[i] ?? 0,
      mixingHeight: h.boundary_layer_height?.[i] ?? null,
      soilMoisture: h.soil_moisture_0_to_1cm?.[i] ?? null,
    }))
    .filter((row: HourlyWeather) => row.time >= nowKey)
    .slice(0, 48);

  return { current, forecast, hourly };
}
