export type PollutantKey = 'pm25' | 'pm10' | 'no2' | 'so2' | 'co' | 'o3';
export type PollutantValues = Record<PollutantKey, number | null>;

export interface AirSeriesPoint {
  time: string;
  label: string;
  aqi: number | null;
  pm10: number | null;
  pm25: number | null;
  /** Mineral (desert) dust, µg/m³. */
  dust: number | null;
  isForecast: boolean;
}

export interface AirDailyOutlook {
  date: string;
  label: string;
  aqi: number;
}

export interface AirQualityReading {
  aqi: number;
  dominant: PollutantKey;
  /** Rolling averages used for the AQI: 24 h, or 8 h for CO and O3. */
  averages: PollutantValues;
  latest: PollutantValues;
  subIndices: Partial<Record<PollutantKey, number>>;
  updatedAt: string;
  series: AirSeriesPoint[];
  daily: AirDailyOutlook[];
  atmosphere: AtmosphereReading;
}

/** Extra CAMS fields for the same hour as the AQI. */
export interface AtmosphereReading {
  /** Mineral (desert) dust near the surface, µg/m³. */
  dust: number | null;
  /** Aerosol optical depth at 550 nm: how hazy the whole air column is. */
  aod: number | null;
  /** US EPA AQI, for comparison with international apps. */
  usAqi: number | null;
}

export interface CityAqi {
  city: CityLocation;
  aqi: number;
  dominant: PollutantKey;
}

export interface CityLocation {
  id: string;
  name: string;
  state: string;
  latitude: number;
  longitude: number;
  zoom: number;
  pollutionBoard?: string;
  hasDetailedData?: boolean;
}

export interface WeatherData {
  temperature: number;
  feelsLike: number;
  humidity: number;
  windSpeed: number;
  windGust: number;
  windDirection: number;
  pressure: number;
  visibility: number;
  precipitation: number;
  rainProbability: number;
  uvIndex: number;
  condition: string;
  timestamp: string;
  isDay: boolean;
  /** Atmospheric boundary layer (mixing) height in metres, for the current hour. */
  mixingHeight: number | null;
  /** Top 1 cm soil moisture in m³/m³, for the current hour. */
  soilMoisture: number | null;
}

export interface ForecastDay {
  date: string;
  label: string;
  tempMin: number;
  tempMax: number;
  windSpeedMax: number;
  windDirection: number;
  humidityAvg: number;
  rainProbability: number;
  rainTotal: number;
  uvIndex: number;
  condition: string;
  sunrise: string;
  sunset: string;
}

export interface HourlyWeather {
  time: string;
  label: string;
  windSpeed: number;
  humidity: number;
  rainProbability: number;
  precipitation: number;
  mixingHeight: number | null;
  soilMoisture: number | null;
}

export interface RouteDetails {
  id: string;
  name: string;
  cargo: string;
  coordinates: [number, number][];
}

export interface SimulatorInputs {
  cargoType: 'Coal' | 'Fly Ash' | 'Iron Ore' | 'Cement' | 'Sand' | 'Aggregates';
  payload: number;
  truckCount: number;
  avgSpeed: number;
  windSpeed: number;
  humidity: number;
  roadDryness: number;
  hasCover: boolean;
  filterInstalled: boolean;
  filterEfficiency: number;
  rearDustCurtain: boolean;
  aerodynamicDiffuser: boolean;
  tailgateSeal: boolean;
}

export interface SimulatorOutputs {
  totalDailyDustLeakage: number;
  beforeDailyLeakage: number;
  materialLossValueINR: number;
  dustReductionPercent: number;
  dailySavingsINR: number;
  annualSavingsINR: number;
  beforeLeakage: number;
  afterLeakage: number;
}

export interface RetrofitInputs {
  fleetSize: number;
  retrofitCostPerTruck: number;
  annualMaintenancePerTruck: number;
  tripsPerDayPerTruck: number;
  otherBenefitPerTruck: number;
}

export interface RetrofitOutputs {
  totalInvestment: number;
  annualMaintenanceTotal: number;
  annualDustSavedKg: number;
  grossAnnualSavingsINR: number;
  netAnnualSavingsINR: number;
  /** Null when the retrofit never pays back. */
  paybackPeriodMonths: number | null;
  roiPercent: number;
}

export interface Recommendation {
  id: string;
  title: string;
  why: string;
  action: string;
  priority: 'Do now' | 'Plan today' | 'Routine';
  audience: 'Public' | 'Haulage' | 'Site managers';
}

export interface AlertItem {
  id: string;
  title: string;
  message: string;
  severity: 'medium' | 'high' | 'critical';
  location: string;
}

export interface IndustrialZone {
  id: string;
  name: string;
  type: string;
  coordinates: [number, number];
  description: string;
}
