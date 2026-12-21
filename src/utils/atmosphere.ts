/**
 * Screening indicators built from Open-Meteo / CAMS fields. They help explain why
 * pollution builds up or clears, and are not regulatory measures.
 */

export type Tone = 'good' | 'fair' | 'poor';

export interface Indicator {
  value: number;
  label: string;
  tone: Tone;
  note: string;
}

/**
 * Ventilation index = mixing height (m) × wind speed (m/s).
 * Below about 6,000 m²/s air is widely treated as stagnant (used in IITM / IMD
 * dispersion outlooks for Delhi). The 12,000 split is a DustShield choice.
 * Uses 10 m wind, which understates wind higher up, so the result is conservative.
 */
export function ventilationIndex(mixingHeightM: number | null, windKmh: number): Indicator | null {
  if (mixingHeightM == null) return null;
  const value = Math.round(mixingHeightM * (windKmh / 3.6));
  if (value < 6000) return { value, label: 'Stagnant', tone: 'poor', note: 'Pollution is trapped near the ground.' };
  if (value < 12000) return { value, label: 'Fair', tone: 'fair', note: 'Some mixing; pollution clears slowly.' };
  return { value, label: 'Good', tone: 'good', note: 'Air mixes well and pollution disperses.' };
}

/** Aerosol optical depth at 550 nm: haze in the whole air column. */
export function hazeLevel(aod: number | null): Indicator | null {
  if (aod == null) return null;
  if (aod < 0.2) return { value: aod, label: 'Clear', tone: 'good', note: 'Little haze overhead.' };
  if (aod < 0.5) return { value: aod, label: 'Hazy', tone: 'fair', note: 'Noticeable haze; distant views soften.' };
  if (aod < 1) return { value: aod, label: 'Heavy haze', tone: 'poor', note: 'Thick haze; sunlight is dimmed.' };
  return { value: aod, label: 'Very heavy', tone: 'poor', note: 'Dense haze, smoke or a dust event.' };
}

/** Top 1 cm soil moisture. Thresholds are indicative for loose, bare soil. */
export function topsoilDryness(moisture: number | null): Indicator | null {
  if (moisture == null) return null;
  if (moisture < 0.12) return { value: moisture, label: 'Dry', tone: 'poor', note: 'Bare ground and haul roads lift dust easily.' };
  if (moisture < 0.22) return { value: moisture, label: 'Slightly damp', tone: 'fair', note: 'Some natural binding; watering still helps.' };
  return { value: moisture, label: 'Moist', tone: 'good', note: 'Moist ground holds dust down.' };
}

/** Mineral dust near the surface, µg/m³. Indicative bands for desert-dust episodes. */
export function desertDust(dust: number | null): Indicator | null {
  if (dust == null) return null;
  if (dust < 25) return { value: dust, label: 'Low', tone: 'good', note: 'No dust episode.' };
  if (dust < 100) return { value: dust, label: 'Elevated', tone: 'fair', note: 'Wind-blown dust is adding to PM10.' };
  return { value: dust, label: 'Dust episode', tone: 'poor', note: 'A dust storm or long-range dust is likely.' };
}

export const TONE_STYLE: Record<Tone, string> = {
  good: 'bg-[#00B050]/15 text-[#0a7a3a] dark:text-[#6fe39c]',
  fair: 'bg-[#F2D600]/20 text-[#7a6500] dark:text-[#f5df4d]',
  poor: 'bg-[#E5262B]/15 text-[#b3141a] dark:text-[#ff8a8d]',
};

export interface GrapStage {
  stage: 'I' | 'II' | 'III' | 'IV';
  name: string;
  range: string;
}

/** GRAP stage that the AQI would fall in for Delhi-NCR (CAQM schedule). */
export function grapStage(aqi: number): GrapStage | null {
  if (aqi <= 200) return null;
  if (aqi <= 300) return { stage: 'I', name: 'Poor', range: '201–300' };
  if (aqi <= 400) return { stage: 'II', name: 'Very Poor', range: '301–400' };
  if (aqi <= 450) return { stage: 'III', name: 'Severe', range: '401–450' };
  return { stage: 'IV', name: 'Severe+', range: 'Above 450' };
}

export const formatClock = (iso: string) => (iso ? iso.slice(11, 16) : '–');
