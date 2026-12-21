import React from 'react';
import { AlertTriangle, Info, MapPin, RefreshCw } from 'lucide-react';
import { Card, CardContent } from './ui/Card';
import { Button } from './ui/Button';
import { FetchingIndicator } from './ui/FetchingIndicator';
import { AQI_BANDS, getAqiBand } from '../constants/airQuality';
import { LOGO } from '../constants/branding';
import { useLocationContext } from '../context/locationStore';
import { useEnvironmentalData } from '../hooks/useEnvironmentalData';
import { AirQualityReading, ForecastDay, HourlyWeather, WeatherData } from '../types';
import { motion } from 'framer-motion';
import { CountUp, Reveal } from './motion';
import { fadeUp, staggerParent } from './motionPresets';

export const BrandLogo: React.FC<{ size: number; decorative?: boolean }> = ({ size, decorative }) => (
  <img src={LOGO.src} alt={decorative ? '' : LOGO.alt} width={size} height={size} className="brand-logo shrink-0" style={{ width: size, height: size }} />
);

export const PageHeader: React.FC<{ eyebrow: string; title: string; description: string; actions?: React.ReactNode }> = ({ eyebrow, title, description, actions }) => (
  <motion.div className="flex flex-col md:flex-row md:items-end justify-between gap-4" variants={staggerParent(0.07)} initial="hidden" animate="show">
    <div className="max-w-3xl">
      <motion.p variants={fadeUp} className="inline-flex items-center gap-1.5 rounded-full bg-highlight/15 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-foreground">
        <span className="h-1.5 w-1.5 rounded-full bg-highlight" aria-hidden="true" />{eyebrow}
      </motion.p>
      <motion.h1 variants={fadeUp} className="mt-3 text-[1.75rem] leading-[1.1] lg:text-[2.6rem] font-extrabold text-foreground">{title}</motion.h1>
      <motion.p variants={fadeUp} className="mt-3 text-sm lg:text-base text-muted-foreground leading-relaxed">{description}</motion.p>
    </div>
    {actions && <motion.div variants={fadeUp} className="flex flex-wrap gap-2 shrink-0 print:hidden">{actions}</motion.div>}
  </motion.div>
);

export const StatCard: React.FC<{ label: string; value: React.ReactNode; unit?: string; hint?: React.ReactNode; icon?: React.ElementType }> = ({ label, value, unit, hint, icon: Icon }) => (
  <Reveal className="h-full">
    <Card className="glass-panel-hover h-full">
      <CardContent className="p-4 sm:p-5">
        <div className="flex items-center justify-between gap-2">
          <span className="text-xs sm:text-sm font-semibold text-muted-foreground">{label}</span>
          {Icon && <span className="grid h-8 w-8 place-items-center rounded-xl bg-muted"><Icon className="h-4 w-4 text-foreground" aria-hidden="true" /></span>}
        </div>
        <p className="mt-2 text-xl sm:text-2xl font-extrabold text-foreground">
          {typeof value === 'number' ? <CountUp value={value} /> : value} {unit && <span className="text-sm font-semibold text-muted-foreground">{unit}</span>}
        </p>
        {hint && <div className="mt-1 text-xs text-muted-foreground leading-relaxed">{hint}</div>}
      </CardContent>
    </Card>
  </Reveal>
);

export const AqiBadge: React.FC<{ aqi: number; showValue?: boolean }> = ({ aqi, showValue }) => {
  const band = getAqiBand(aqi);
  return (
    <span className="inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold whitespace-nowrap" style={{ backgroundColor: band.color, color: band.text }}>
      {showValue ? `${aqi} · ` : ''}{band.label}
    </span>
  );
};

export const AqiScale: React.FC<{ value?: number }> = ({ value }) => (
  <div>
    <div className="relative flex h-2.5 rounded-full overflow-hidden" role="presentation">
      {AQI_BANDS.map((b) => <div key={b.label} style={{ backgroundColor: b.color, flex: b.max - b.min + 1 }} />)}
    </div>
    {value != null && (
      <div className="relative h-2">
        <span className="absolute -top-0.5 -translate-x-1/2 text-[10px] leading-none text-foreground" style={{ left: `${Math.min(100, (value / 500) * 100)}%` }} aria-hidden="true">▲</span>
      </div>
    )}
    <div className="mt-1 flex justify-between text-[10px] text-muted-foreground"><span>0</span><span>100</span><span>200</span><span>300</span><span>400</span><span>500</span></div>
  </div>
);

export const SourceNote: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <p className="flex items-start gap-2 text-xs text-muted-foreground leading-relaxed">
    <Info className="h-3.5 w-3.5 mt-0.5 shrink-0" aria-hidden="true" />
    <span>{children}</span>
  </p>
);

export const RefreshButton: React.FC<{ onClick: () => void; busy?: boolean }> = ({ onClick, busy }) => (
  <Button variant="outline" size="sm" onClick={onClick} className="gap-1.5">
    <RefreshCw className={`h-3.5 w-3.5 ${busy ? 'animate-spin' : ''}`} /> Refresh
  </Button>
);

export const LoadingBlock: React.FC = () => (
  <div className="space-y-4" role="status" aria-label="Loading data">
    <div className="shimmer h-8 w-48 rounded-full bg-muted" />
    <div className="shimmer h-56 rounded-[1.75rem] bg-muted" />
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
      {[0, 1, 2, 3].map((i) => <div key={i} className="shimmer h-28 rounded-[1.25rem] bg-muted" />)}
    </div>
  </div>
);

export const ErrorBlock: React.FC<{ onRetry: () => void }> = ({ onRetry }) => (
  <Card>
    <CardContent className="py-12 text-center space-y-3">
      <AlertTriangle className="h-8 w-8 mx-auto text-destructive" aria-hidden="true" />
      <h2 className="text-lg font-semibold">Live data is unavailable</h2>
      <p className="text-sm text-muted-foreground">We could not reach the data service, so no values are shown. Please try again.</p>
      <Button onClick={onRetry}>Try again</Button>
    </CardContent>
  </Card>
);

const POPULAR = ['raipur-bhilai', 'delhi', 'mumbai', 'bangalore', 'kolkata', 'chennai', 'hyderabad', 'pune'];
const POPULAR_NAMES: Record<string, string> = { 'raipur-bhilai': 'Raipur–Bhilai', delhi: 'Delhi', mumbai: 'Mumbai', bangalore: 'Bengaluru', kolkata: 'Kolkata', chennai: 'Chennai', hyderabad: 'Hyderabad', pune: 'Pune' };

export const CityPrompt: React.FC = () => {
  const { selectCity } = useLocationContext();
  return (
    <Card>
      <CardContent className="py-12 text-center space-y-4">
        <MapPin className="h-8 w-8 mx-auto text-muted-foreground" aria-hidden="true" />
        <h2 className="text-lg font-semibold">Choose a city to continue</h2>
        <p className="text-sm text-muted-foreground">This page shows local conditions. Pick a city here or from the location menu at the top.</p>
        <div className="flex flex-wrap justify-center gap-2">
          {POPULAR.map((id, i) => (
            <motion.button
              key={id}
              onClick={() => selectCity(id)}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ type: 'spring', stiffness: 400, damping: 26, delay: i * 0.04 }}
              whileTap={{ scale: 0.92 }}
              className="h-9 px-4 rounded-full border border-border bg-card text-sm font-semibold hover:bg-accent cursor-pointer"
            >
              {POPULAR_NAMES[id]}
            </motion.button>
          ))}
        </div>
      </CardContent>
    </Card>
  );
};

export interface CityData {
  air: AirQualityReading;
  weather: WeatherData;
  forecast: ForecastDay[];
  hourly: HourlyWeather[];
  refetchAll: () => void;
  isFetching: boolean;
}

/** Handles the no-city, loading and error states shared by every city page. */
export const CityDataGate: React.FC<{ children: (data: CityData) => React.ReactNode }> = ({ children }) => {
  const { isIndiaOverview } = useLocationContext();
  const { air, weather, forecast, hourly, isLoading, isFetching, refetchAll } = useEnvironmentalData();
  if (isIndiaOverview) return <CityPrompt />;
  if (isLoading) return <LoadingBlock />;
  if (!air || !weather) return <ErrorBlock onRetry={() => void refetchAll()} />;
  return (
    <>
      <FetchingIndicator show={isFetching} />
      {children({ air, weather, forecast, hourly, isFetching, refetchAll: () => void refetchAll() })}
    </>
  );
};


