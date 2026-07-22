import { AQIReading, AlertItem, WeatherData, TrafficReading } from '../types';
import { CityLocation } from '../types';

export function generateRegionalAlerts(
  city: CityLocation,
  aqiList: AQIReading[],
  weather: WeatherData | null,
  traffic: TrafficReading | null
): AlertItem[] {
  const alerts: AlertItem[] = [];
  const now = new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' });

  const worst = [...aqiList].sort((a, b) => b.aqi - a.aqi)[0];
  if (worst && worst.aqi > 200) {
    alerts.push({
      id: 'a1',
      title: 'Elevated PM10 Levels Detected',
      message: `${worst.stationName} reports PM10 at ${Math.round(worst.pollutants.pm10)} µg/m³. AQI index at ${worst.aqi} exceeds safe operational limits.`,
      timestamp: now,
      severity: worst.aqi > 300 ? 'critical' : 'high',
      location: `${city.name} — ${worst.stationName}`,
      read: false,
    });
  }

  if (traffic && traffic.congestionLevel > 70) {
    alerts.push({
      id: 'a2',
      title: 'High Traffic Congestion Alert',
      message: `Average vehicle speed dropped to ${traffic.averageSpeed} km/h in ${city.name}. Idle emissions and dust resuspension risks are elevated.`,
      timestamp: now,
      severity: traffic.congestionLevel > 85 ? 'high' : 'medium',
      location: `${city.name} Transit Network`,
      read: false,
    });
  }

  if (weather && weather.humidity < 35) {
    alerts.push({
      id: 'a3',
      title: 'Low Humidity — Dust Dispersion Risk',
      message: `Regional humidity has fallen to ${weather.humidity}% in ${city.name}. Dry conditions increase particulate suspension along roadways and industrial zones.`,
      timestamp: now,
      severity: 'medium',
      location: `${city.name}, ${city.state}`,
      read: false,
    });
  }

  if (weather && weather.windSpeed > 25) {
    alerts.push({
      id: 'a4',
      title: 'High Wind Shear Warning',
      message: `Crosswind velocities reaching ${Math.round(weather.windSpeed)} km/h may carry particulate matter downwind across ${city.name} residential sectors.`,
      timestamp: now,
      severity: 'high',
      location: `${city.name} Airshed`,
      read: false,
    });
  }

  if (alerts.length === 0 && aqiList.length > 0) {
    const avg = Math.round(aqiList.reduce((s, r) => s + r.aqi, 0) / aqiList.length);
    alerts.push({
      id: 'a0',
      title: 'Monitoring Active — Levels Normal',
      message: `${city.name} average AQI is ${avg}. All ${aqiList.length} monitoring stations report within acceptable thresholds.`,
      timestamp: now,
      severity: 'low',
      location: `${city.name}, ${city.state}`,
      read: false,
    });
  }

  return alerts;
}
