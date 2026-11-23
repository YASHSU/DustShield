import { PollutantKey } from '../types';

export interface AqiBand {
  label: 'Good' | 'Satisfactory' | 'Moderate' | 'Poor' | 'Very Poor' | 'Severe';
  min: number;
  max: number;
  color: string;
  text: string;
  /** Likely health effect, following the CPCB National AQI descriptions. */
  health: string;
  everyone: string;
  sensitive: string;
}

export const AQI_BANDS: AqiBand[] = [
  {
    label: 'Good', min: 0, max: 50, color: '#00B050', text: '#07130B',
    health: 'Minimal health impact.',
    everyone: 'A good time for outdoor activity.',
    sensitive: 'No special precautions needed.',
  },
  {
    label: 'Satisfactory', min: 51, max: 100, color: '#92D050', text: '#10180A',
    health: 'Minor breathing discomfort for sensitive people.',
    everyone: 'Outdoor activity is fine.',
    sensitive: 'Watch for symptoms during long or hard exertion.',
  },
  {
    label: 'Moderate', min: 101, max: 200, color: '#F2D600', text: '#1C1900',
    health: 'Breathing discomfort for people with lung disease, asthma or heart disease.',
    everyone: 'Take breaks during long outdoor exertion.',
    sensitive: 'Shorten hard outdoor activity and keep inhalers or medicines close.',
  },
  {
    label: 'Poor', min: 201, max: 300, color: '#FF7A00', text: '#1F0F00',
    health: 'Breathing discomfort for most people on prolonged exposure.',
    everyone: 'Cut back on long or hard outdoor activity.',
    sensitive: 'Stay indoors where possible. Wear a well-fitted N95 if you must go out.',
  },
  {
    label: 'Very Poor', min: 301, max: 400, color: '#E5262B', text: '#FFFFFF',
    health: 'Respiratory illness on prolonged exposure.',
    everyone: 'Avoid outdoor exertion. Wear a well-fitted N95 outdoors.',
    sensitive: 'Remain indoors, keep windows closed and use an air purifier if available.',
  },
  {
    label: 'Severe', min: 401, max: 500, color: '#8E0F14', text: '#FFFFFF',
    health: 'Affects healthy people and seriously affects those with existing disease.',
    everyone: 'Avoid going outdoors unless essential.',
    sensitive: 'Stay indoors and contact a doctor if you develop symptoms.',
  },
];

export function getAqiBand(aqi: number): AqiBand {
  return AQI_BANDS.find((b) => aqi <= b.max) ?? AQI_BANDS[AQI_BANDS.length - 1];
}

const INDEX_STEPS = [0, 50, 100, 200, 300, 400, 500];

/**
 * Upper concentration of each CPCB band. CPCB publishes no ceiling for the top
 * band, so the last value is 1.25x its threshold, used only to scale towards 500.
 */
export const BREAKPOINTS: Record<PollutantKey, number[]> = {
  pm10: [50, 100, 250, 350, 430, 537.5],
  pm25: [30, 60, 90, 120, 250, 312.5],
  no2: [40, 80, 180, 280, 400, 500],
  so2: [40, 80, 380, 800, 1600, 2000],
  co: [1, 2, 10, 17, 34, 42.5],
  o3: [50, 100, 168, 208, 748, 935],
};

export function subIndex(pollutant: PollutantKey, value: number): number {
  const points = BREAKPOINTS[pollutant];
  let low = 0;
  for (let i = 0; i < points.length; i += 1) {
    if (value <= points[i]) {
      const ratio = (value - low) / (points[i] - low);
      return Math.round(INDEX_STEPS[i] + ratio * (INDEX_STEPS[i + 1] - INDEX_STEPS[i]));
    }
    low = points[i];
  }
  return 500;
}

export interface PollutantInfo {
  key: PollutantKey;
  label: string;
  name: string;
  unit: string;
  window: number;
  naaqs: number;
  naaqsPeriod: string;
  who: number;
  whoPeriod: string;
  source: string;
}

/** India NAAQS 2009 short-term limits and WHO 2021 short-term guideline levels. */
export const POLLUTANTS: PollutantInfo[] = [
  { key: 'pm25', label: 'PM2.5', name: 'Fine particles', unit: 'µg/m³', window: 24, naaqs: 60, naaqsPeriod: '24-hour', who: 15, whoPeriod: '24-hour', source: 'Combustion, vehicles, industry, secondary aerosols' },
  { key: 'pm10', label: 'PM10', name: 'Coarse dust', unit: 'µg/m³', window: 24, naaqs: 100, naaqsPeriod: '24-hour', who: 45, whoPeriod: '24-hour', source: 'Road dust, construction, haulage, mining' },
  { key: 'no2', label: 'NO₂', name: 'Nitrogen dioxide', unit: 'µg/m³', window: 24, naaqs: 80, naaqsPeriod: '24-hour', who: 25, whoPeriod: '24-hour', source: 'Diesel engines, traffic, power generation' },
  { key: 'so2', label: 'SO₂', name: 'Sulphur dioxide', unit: 'µg/m³', window: 24, naaqs: 80, naaqsPeriod: '24-hour', who: 40, whoPeriod: '24-hour', source: 'Coal burning, smelters, refineries' },
  { key: 'o3', label: 'O₃', name: 'Ozone', unit: 'µg/m³', window: 8, naaqs: 100, naaqsPeriod: '8-hour', who: 100, whoPeriod: '8-hour', source: 'Formed in sunlight from NOx and VOCs' },
  { key: 'co', label: 'CO', name: 'Carbon monoxide', unit: 'mg/m³', window: 8, naaqs: 2, naaqsPeriod: '8-hour', who: 4, whoPeriod: '24-hour', source: 'Incomplete combustion, traffic' },
];

export const getPollutant = (key: PollutantKey): PollutantInfo =>
  POLLUTANTS.find((p) => p.key === key) ?? POLLUTANTS[0];

export const SOURCES = [
  { name: 'Open-Meteo Air Quality API', use: 'Hourly pollutant model data (CAMS)', url: 'https://open-meteo.com/en/docs/air-quality-api' },
  { name: 'Open-Meteo Forecast API', use: 'Current weather and 7-day forecast', url: 'https://open-meteo.com/en/docs' },
  { name: 'CPCB National Air Quality Index', use: 'AQI categories and breakpoints', url: 'https://cpcb.nic.in/National-Air-Quality-Index/' },
  { name: 'India NAAQS 2009 notification', use: 'Legal ambient air limits', url: 'https://leap.unep.org/akn/in/act/2009/b-29016-20-90-pci-l/eng@2009-11-18' },
  { name: 'WHO Global Air Quality Guidelines 2021', use: 'Health-based guideline levels', url: 'https://www.who.int/publications/i/item/9789240034228' },
  { name: 'US EPA AP-42, Section 13.2.2', use: 'Background on road dust and watering', url: 'https://www.epa.gov/sites/default/files/2020-10/documents/13.2.2_unpaved_roads.pdf' },
  { name: 'CREA NCAP Progress Report 2026', use: 'National Clean Air Programme context', url: 'https://energyandcleanair.org/publication/2026-progress-report-on-national-clean-air-programme/' },
];
