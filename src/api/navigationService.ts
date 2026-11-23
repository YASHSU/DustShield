import axios from 'axios';

/** Free, keyless services. Both are community-run, so keep request volume low. */
const PHOTON_URL = 'https://photon.komoot.io/api/';
const OSRM_URL = 'https://router.project-osrm.org/route/v1/driving';
const INDIA_BBOX = '68,6,98,37';

export interface Place {
  id: string;
  name: string;
  detail: string;
  lat: number;
  lng: number;
}

export interface RouteStep {
  instruction: string;
  distance: number;
}

export interface NavRoute {
  id: string;
  distanceKm: number;
  durationMin: number;
  coordinates: [number, number][];
  steps: RouteStep[];
}

interface PhotonFeature {
  geometry: { coordinates: [number, number] };
  properties: { osm_id?: number; name?: string; street?: string; city?: string; district?: string; state?: string; country?: string };
}

export async function searchPlaces(query: string, signal?: AbortSignal): Promise<Place[]> {
  const { data } = await axios.get(PHOTON_URL, {
    params: { q: query, limit: 6, lang: 'en', bbox: INDIA_BBOX },
    timeout: 8000,
    signal,
  });
  return (data.features as PhotonFeature[])
    .filter((f) => f.properties.country === 'India' && (f.properties.name || f.properties.street))
    .map((f, i) => {
      const p = f.properties;
      const name = p.name ?? p.street ?? 'Unnamed place';
      const detail = [p.city ?? p.district, p.state].filter((v) => v && v !== name).join(', ');
      return { id: `${p.osm_id ?? i}-${i}`, name, detail, lat: f.geometry.coordinates[1], lng: f.geometry.coordinates[0] };
    });
}

interface OsrmStep {
  name: string;
  distance: number;
  maneuver: { type: string; modifier?: string };
}

function describeStep(step: OsrmStep): string {
  const { type, modifier } = step.maneuver;
  const road = step.name ? ` onto ${step.name}` : '';
  const direction = modifier ? modifier.replace('uturn', 'U-turn') : '';
  switch (type) {
    case 'depart': return `Start${step.name ? ` on ${step.name}` : ''}`;
    case 'arrive': return 'Arrive at your destination';
    case 'roundabout':
    case 'rotary': return `Take the roundabout${road}`;
    case 'merge': return `Merge${road}`;
    case 'on ramp': return `Take the ramp${road}`;
    case 'off ramp': return `Take the exit${road}`;
    case 'fork': return `Keep ${direction}${road}`;
    case 'continue':
    case 'new name': return `Continue${road}`;
    default: return direction ? `Turn ${direction}${road}` : `Continue${road}`;
  }
}

export async function fetchRoutes(from: Place, to: Place): Promise<NavRoute[]> {
  const { data } = await axios.get(`${OSRM_URL}/${from.lng},${from.lat};${to.lng},${to.lat}`, {
    params: { alternatives: true, steps: true, overview: 'full', geometries: 'geojson' },
    timeout: 15000,
  });
  if (data.code !== 'Ok' || !data.routes?.length) throw new Error('No route found');
  return data.routes.map((r: {
    distance: number;
    duration: number;
    geometry: { coordinates: [number, number][] };
    legs: { steps: OsrmStep[] }[];
  }, i: number) => ({
    id: `route-${i}`,
    distanceKm: r.distance / 1000,
    durationMin: r.duration / 60,
    coordinates: r.geometry.coordinates.map(([lng, lat]) => [lat, lng] as [number, number]),
    steps: r.legs.flatMap((leg) => leg.steps).map((s) => ({ instruction: describeStep(s), distance: s.distance })),
  }));
}

/** Evenly spaced points along a route, used to sample air quality. */
export function samplePoints(coordinates: [number, number][], count = 5): [number, number][] {
  if (coordinates.length <= count) return coordinates;
  return Array.from({ length: count }, (_, i) => coordinates[Math.round((i * (coordinates.length - 1)) / (count - 1))]);
}
