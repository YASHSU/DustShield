import React, { useEffect, useRef, useState } from 'react';
import { ArrowUpDown, Crosshair, Loader2, MapPin, Navigation, X } from 'lucide-react';
import { Button } from '../ui/Button';
import { AqiBadge } from '../common';
import { fetchRoutes, NavRoute, Place, samplePoints, searchPlaces } from '../../api/navigationService';
import { fetchAqiAtPoints } from '../../api/environmentalService';

export interface RatedRoute extends NavRoute {
  avgAqi: number | null;
  maxAqi: number | null;
}

const formatDuration = (min: number) => {
  const h = Math.floor(min / 60);
  const m = Math.round(min % 60);
  return h ? `${h} h ${m} min` : `${m} min`;
};

const formatDistance = (m: number) => (m >= 1000 ? `${(m / 1000).toFixed(1)} km` : `${Math.round(m)} m`);

const PlaceInput: React.FC<{
  label: string;
  value: Place | null;
  onChange: (place: Place | null) => void;
  allowLocate?: boolean;
}> = ({ label, value, onChange, allowLocate }) => {
  const [text, setText] = useState(value?.name ?? '');
  const [results, setResults] = useState<Place[]>([]);
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const boxRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setText(value?.name ?? '');
  }, [value]);

  useEffect(() => {
    const q = text.trim();
    if (!open || q.length < 3 || q === value?.name) {
      setResults([]);
      return;
    }
    const controller = new AbortController();
    // Debounced to respect the free geocoder's fair-use limits.
    const timer = setTimeout(async () => {
      setBusy(true);
      try {
        const places = await searchPlaces(q, controller.signal);
        setResults(places);
        setMessage(places.length ? '' : 'No places found in India.');
      } catch {
        if (!controller.signal.aborted) setMessage('Place search is unavailable right now.');
      } finally {
        if (!controller.signal.aborted) setBusy(false);
      }
    }, 400);
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [text, open, value]);

  useEffect(() => {
    const close = (e: MouseEvent) => {
      if (boxRef.current && !boxRef.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('mousedown', close);
    return () => document.removeEventListener('mousedown', close);
  }, []);

  const locate = () => {
    if (!navigator.geolocation) {
      setMessage('Location is not supported by this browser.');
      return;
    }
    setBusy(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setBusy(false);
        setMessage('');
        onChange({ id: 'my-location', name: 'My location', detail: '', lat: pos.coords.latitude, lng: pos.coords.longitude });
      },
      () => {
        setBusy(false);
        setMessage('Could not get your location. Check browser permission.');
      },
      { timeout: 10000 },
    );
  };

  return (
    <div ref={boxRef} className="relative">
      <label className="text-xs font-medium text-muted-foreground">{label}</label>
      <div className="mt-1 flex items-center gap-1 rounded-lg border border-border bg-background px-2.5 focus-within:ring-2 focus-within:ring-ring">
        <MapPin className="h-4 w-4 text-muted-foreground shrink-0" aria-hidden="true" />
        <input
          value={text}
          onChange={(e) => {
            setText(e.target.value);
            setMessage('');
            setOpen(true);
            if (value) onChange(null);
          }}
          onFocus={() => setOpen(true)}
          placeholder="Search a place in India"
          aria-label={label}
          className="h-10 w-full min-w-0 bg-transparent text-sm text-foreground placeholder:text-muted-foreground focus:outline-none"
        />
        {busy && <Loader2 className="h-4 w-4 animate-spin text-muted-foreground shrink-0" />}
        {text && !busy && (
          <button type="button" onClick={() => { setText(''); onChange(null); }} aria-label={`Clear ${label}`} className="p-1 text-muted-foreground hover:text-foreground cursor-pointer">
            <X className="h-3.5 w-3.5" />
          </button>
        )}
        {allowLocate && (
          <button type="button" onClick={locate} title="Use my location" aria-label="Use my location" className="p-1 text-muted-foreground hover:text-foreground cursor-pointer">
            <Crosshair className="h-4 w-4" />
          </button>
        )}
      </div>
      {message && <p className="mt-1 text-xs text-muted-foreground">{message}</p>}
      {open && results.length > 0 && (
        <ul className="absolute z-[1000] mt-1 w-full max-h-60 overflow-y-auto rounded-lg border border-border bg-popover shadow-xl">
          {results.map((place) => (
            <li key={place.id}>
              <button
                type="button"
                onClick={() => { onChange(place); setOpen(false); setResults([]); }}
                className="w-full px-3 py-2 text-left hover:bg-accent cursor-pointer"
              >
                <span className="block text-sm font-medium text-foreground">{place.name}</span>
                {place.detail && <span className="block text-xs text-muted-foreground">{place.detail}</span>}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};

interface RoutePlannerProps {
  routes: RatedRoute[];
  activeId: string | null;
  onRoutes: (routes: RatedRoute[], from: Place | null, to: Place | null) => void;
  onSelect: (id: string) => void;
}

export const RoutePlanner: React.FC<RoutePlannerProps> = ({ routes, activeId, onRoutes, onSelect }) => {
  const [from, setFrom] = useState<Place | null>(null);
  const [to, setTo] = useState<Place | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const plan = async () => {
    if (!from || !to) return;
    setLoading(true);
    setError('');
    try {
      const found = await fetchRoutes(from, to);
      const samples = found.map((r) => samplePoints(r.coordinates));
      let values: (number | null)[] = [];
      try {
        values = await fetchAqiAtPoints(samples.flat());
      } catch {
        /* Directions still work if the air quality lookup fails. */
      }
      let offset = 0;
      const rated = found.map((route, i) => {
        const slice = values.slice(offset, offset + samples[i].length).filter((v): v is number => v != null);
        offset += samples[i].length;
        return {
          ...route,
          avgAqi: slice.length ? Math.round(slice.reduce((s, v) => s + v, 0) / slice.length) : null,
          maxAqi: slice.length ? Math.max(...slice) : null,
        };
      });
      onRoutes(rated, from, to);
    } catch {
      onRoutes([], null, null);
      setError('No route found, or the routing service is busy. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const swap = () => {
    setFrom(to);
    setTo(from);
    onRoutes([], null, null);
  };

  const active = routes.find((r) => r.id === activeId);
  const fastest = routes.length ? Math.min(...routes.map((r) => r.durationMin)) : 0;
  const rated = routes.filter((r) => r.avgAqi != null);
  const cleanest = rated.length > 1 ? Math.min(...rated.map((r) => r.avgAqi as number)) : null;

  return (
    <div className="space-y-4">
      <div className="space-y-2">
        <PlaceInput label="From" value={from} onChange={setFrom} allowLocate />
        <div className="flex justify-end -my-1">
          <button type="button" onClick={swap} aria-label="Swap start and destination" className="p-1.5 rounded-full border border-border text-muted-foreground hover:bg-accent cursor-pointer">
            <ArrowUpDown className="h-3.5 w-3.5" />
          </button>
        </div>
        <PlaceInput label="To" value={to} onChange={setTo} />
      </div>
      <Button onClick={plan} disabled={!from || !to || loading} className="w-full gap-2">
        {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Navigation className="h-4 w-4" />}
        {loading ? 'Finding routes…' : 'Get directions'}
      </Button>
      {error && <p className="text-sm text-destructive" role="alert">{error}</p>}

      {routes.length > 0 && (
        <div className="space-y-2">
          {routes.map((route, i) => (
            <button
              key={route.id}
              type="button"
              onClick={() => onSelect(route.id)}
              aria-pressed={route.id === activeId}
              className={`w-full rounded-lg border p-3 text-left transition-colors cursor-pointer ${route.id === activeId ? 'border-[#1565C0] bg-[#1565C0]/10' : 'border-border hover:bg-accent'}`}
            >
              <span className="flex items-center justify-between gap-2">
                <span className="text-sm font-semibold text-foreground">{formatDuration(route.durationMin)}</span>
                {route.avgAqi != null && <AqiBadge aqi={route.avgAqi} showValue />}
              </span>
              <span className="mt-1 block text-xs text-muted-foreground">
                {route.distanceKm.toFixed(1)} km · Route {i + 1}
                {route.durationMin === fastest && routes.length > 1 ? ' · Fastest' : ''}
                {cleanest != null && route.avgAqi === cleanest ? ' · Cleanest air' : ''}
              </span>
            </button>
          ))}
        </div>
      )}

      {active && (
        <details className="rounded-lg border border-border">
          <summary className="cursor-pointer px-3 py-2 text-sm font-medium text-foreground">Turn-by-turn directions ({active.steps.length})</summary>
          <ol className="max-h-64 overflow-y-auto divide-y divide-border">
            {active.steps.map((step, i) => (
              <li key={i} className="flex justify-between gap-3 px-3 py-2 text-xs">
                <span className="text-foreground">{step.instruction}</span>
                {step.distance > 0 && <span className="text-muted-foreground whitespace-nowrap">{formatDistance(step.distance)}</span>}
              </li>
            ))}
          </ol>
        </details>
      )}
    </div>
  );
};

export default RoutePlanner;
