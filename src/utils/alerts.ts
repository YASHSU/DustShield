import { AirQualityReading, AlertItem, CityLocation, HourlyWeather, Recommendation, WeatherData } from '../types';
import { getAqiBand, getPollutant } from '../constants/airQuality';

export interface DustRisk {
  score: number;
  level: 'Low' | 'Moderate' | 'High';
}

/** Screening score from wind, dryness and rain. It is not a measured emission. */
export function dustRisk(windSpeed: number, humidity: number, rainMm = 0): DustRisk {
  const wind = Math.min(windSpeed / 35, 1) * 55;
  const dryness = Math.min(Math.max(85 - humidity, 0) / 60, 1) * 45;
  const rainFactor = rainMm >= 1 ? 0.3 : rainMm > 0 ? 0.7 : 1;
  const score = Math.round((wind + dryness) * rainFactor);
  return { score, level: score < 35 ? 'Low' : score < 60 ? 'Moderate' : 'High' };
}

export function compassPoint(degrees: number): string {
  const points = ['N', 'NNE', 'NE', 'ENE', 'E', 'ESE', 'SE', 'SSE', 'S', 'SSW', 'SW', 'WSW', 'W', 'WNW', 'NW', 'NNW'];
  return points[Math.round(degrees / 22.5) % 16];
}

export interface HaulWindow {
  start: string;
  end: string;
  hours: number;
}

/** Longest run of low-risk hours in the next 24 hours. */
export function bestHaulWindow(hourly: HourlyWeather[]): HaulWindow | null {
  let best: HaulWindow | null = null;
  let startIndex = -1;
  const next = hourly.slice(0, 24);
  next.forEach((h, i) => {
    const low = dustRisk(h.windSpeed, h.humidity, h.precipitation).level === 'Low';
    if (low && startIndex < 0) startIndex = i;
    if (startIndex >= 0 && (!low || i === next.length - 1)) {
      const last = low ? i : i - 1;
      const hours = last - startIndex + 1;
      if (!best || hours > best.hours) best = { start: next[startIndex].label, end: next[last].label, hours };
      startIndex = -1;
    }
  });
  return best;
}

export function generateRegionalAlerts(city: CityLocation, air: AirQualityReading | null, weather: WeatherData | null): AlertItem[] {
  const alerts: AlertItem[] = [];
  const location = `${city.name}, ${city.state}`;

  if (air && air.aqi > 200) {
    const band = getAqiBand(air.aqi);
    alerts.push({
      id: `aqi-${band.label}`,
      title: `Air quality is ${band.label} (AQI ${air.aqi})`,
      message: `${getPollutant(air.dominant).label} is the main pollutant. ${band.everyone}`,
      severity: air.aqi > 300 ? 'critical' : 'high',
      location,
    });
  }
  const worstAhead = air?.daily.slice(1).reduce<typeof air.daily[number] | null>((w, d) => (!w || d.aqi > w.aqi ? d : w), null);
  if (air && worstAhead && worstAhead.aqi > 200 && getAqiBand(worstAhead.aqi).min > getAqiBand(air.aqi).min) {
    alerts.push({
      id: `outlook-${worstAhead.date}`,
      title: `Air quality may worsen by ${worstAhead.label}`,
      message: `Forecast AQI peaks near ${worstAhead.aqi} (${getAqiBand(worstAhead.aqi).label}).`,
      severity: 'medium',
      location,
    });
  }
  if (weather && weather.windSpeed > 25) {
    alerts.push({
      id: 'wind',
      title: 'Strong wind can lift dust',
      message: `Wind is ${Math.round(weather.windSpeed)} km/h from the ${compassPoint(weather.windDirection)}. Cover loads and stockpiles.`,
      severity: 'high',
      location,
    });
  }
  if (weather && weather.humidity < 35) {
    alerts.push({
      id: 'dry',
      title: 'Dry air raises dust risk',
      message: `Humidity is ${weather.humidity}%. Water haul roads more often.`,
      severity: 'medium',
      location,
    });
  }
  return alerts;
}

export function generateRecommendations(city: CityLocation, air: AirQualityReading, weather: WeatherData, hourly: HourlyWeather[]): Recommendation[] {
  const band = getAqiBand(air.aqi);
  const risk = dustRisk(weather.windSpeed, weather.humidity, weather.precipitation);
  const window = bestHaulWindow(hourly);
  const main = getPollutant(air.dominant).label;
  const list: Recommendation[] = [
    {
      id: 'public',
      title: air.aqi > 200 ? 'Limit outdoor exposure' : 'Outdoor activity guidance',
      why: `AQI in ${city.name} is ${air.aqi} (${band.label}), driven by ${main}.`,
      action: `${band.everyone} People with asthma, heart disease, older adults and children: ${band.sensitive.toLowerCase()}`,
      priority: air.aqi > 200 ? 'Do now' : 'Routine',
      audience: 'Public',
    },
    {
      id: 'covers',
      title: 'Cover every dusty load',
      why: `Wind is ${Math.round(weather.windSpeed)} km/h and dust risk is ${risk.level.toLowerCase()}.`,
      action: 'Check tarps and tailgate seals before dispatch, especially for fly ash, cement and coal.',
      priority: risk.level === 'High' ? 'Do now' : 'Plan today',
      audience: 'Haulage',
    },
    {
      id: 'window',
      title: window ? 'Use the lowest-risk haul window' : 'No low-risk haul window today',
      why: window ? `The longest low-risk period in the next 24 hours is ${window.hours} h.` : 'Wind and humidity keep dust risk above low for the next 24 hours.',
      action: window ? `Schedule fine-material trips between ${window.start} and ${window.end}.` : 'Reduce speed on unpaved sections and prioritise covered trucks.',
      priority: 'Plan today',
      audience: 'Haulage',
    },
    {
      id: 'watering',
      title: weather.humidity < 45 ? 'Increase road watering' : 'Keep routine road watering',
      why: `Humidity is ${weather.humidity}% with ${weather.precipitation} mm of rain now. Watering controls dust only until the surface dries.`,
      action: weather.humidity < 45 ? 'Shorten the interval between watering rounds on unpaved and high-traffic sections.' : 'Maintain the normal schedule and recheck if the afternoon turns dry.',
      priority: weather.humidity < 45 ? 'Do now' : 'Routine',
      audience: 'Site managers',
    },
  ];
  if (weather.windSpeed > 20) {
    list.push({
      id: 'stockpile',
      title: 'Pause open material handling',
      why: `Winds of ${Math.round(weather.windSpeed)} km/h can carry dust to the ${compassPoint((weather.windDirection + 180) % 360)}.`,
      action: 'Delay open loading, screening and demolition, and cover or wet stockpiles.',
      priority: 'Do now',
      audience: 'Site managers',
    });
  }
  const order = { 'Do now': 0, 'Plan today': 1, Routine: 2 };
  return list.sort((a, b) => order[a.priority] - order[b.priority]);
}
