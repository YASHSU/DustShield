import React from 'react';
import { AlertTriangle, Info, MapPin, RefreshCw } from 'lucide-react';
import { Card, CardContent } from './ui/Card';
import { Button } from './ui/Button';
import { FetchingIndicator } from './ui/FetchingIndicator';
import { AQI_BANDS, getAqiBand } from '../constants/airQuality';
import { LOGO } from '../constants/branding';
import { useLocationContext } from '../context/LocationContext';
import { useEnvironmentalData } from '../hooks/useEnvironmentalData';
import { AirQualityReading, ForecastDay, HourlyWeather, WeatherData } from '../types';

export const BrandLogo: React.FC<{ size: number; decorative?: boolean }> = ({ size, decorative }) => (
  <img src={LOGO.src} alt={decorative ? '' : LOGO.alt} width={size} height={size} className="brand-logo shrink-0" style={{ width: size, height: size }} />
);

export const PageHeader: React.FC<{ eyebrow: string; title: string; description: string; actions?: React.ReactNode }> = ({ eyebrow, title, description, actions }) => (
  <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
    <div className="max-w-3xl">
      <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">{eyebrow}</p>
      <h1 className="mt-1 text-2xl lg:text-3xl font-bold tracking-tight text-foreground">{title}</h1>
      <p className="mt-2 text-sm lg:text-base text-muted-foreground leading-relaxed">{description}</p>
    </div>
    {actions && <div className="flex flex-wrap gap-2 shrink-0 print:hidden">{actions}</div>}
  </div>
);

export const StatCard: React.FC<{ label: string; value: React.ReactNode; unit?: string; hint?: React.ReactNode; icon?: React.ElementType }> = ({ label, value, unit, hint, icon: Icon }) => (
  <Card>
    <CardContent className="p-5">
      <div className="flex items-center justify-between gap-2">
        <span className="text-sm font-medium text-muted-foreground">{label}</span>
        {Icon && <Icon className="h-4.5 w-4.5 text-muted-foreground" aria-hidden="true" />}
      </div>
      <p className="mt-2 text-2xl font-bold text-foreground">
        {value} {unit && <span className="text-sm font-medium text-muted-foreground">{unit}</span>}
      </p>
      {hint && <div className="mt-1 text-xs text-muted-foreground leading-relaxed">{hint}</div>}
    </CardContent>
  </Card>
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
    <div className="shimmer h-40 rounded-2xl bg-muted" />
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
      {[0, 1, 2, 3].map((i) => <div key={i} className="shimmer h-28 rounded-2xl bg-muted" />)}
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
          {POPULAR.map((id) => <Button key={id} variant="outline" size="sm" onClick={() => selectCity(id)}>{POPULAR_NAMES[id]}</Button>)}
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

export const formatUpdated = (time: string) =>
  new Date(time).toLocaleString('en-IN', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });

export const formatINR = (value: number) => `₹${Math.round(value).toLocaleString('en-IN')}`;
