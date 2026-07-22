import { CityLocation, IndustrialZone, RouteDetails, StationData } from '../types';
import { INDUSTRIAL_ZONES, AQI_STATIONS, TRUCK_ROUTES } from './index';

/** Generate monitoring stations around a city center when no detailed data exists. */
function generateCityStations(city: CityLocation): StationData[] {
  const { latitude: lat, longitude: lng, name } = city;
  const offsets: [number, number][] = [
    [0, 0],
    [0.04, 0.03],
    [-0.03, 0.04],
    [0.02, -0.04],
    [-0.04, -0.02],
  ];
  const labels = ['CPCB Central', 'Industrial Zone', 'Residential Sector', 'Transit Hub', 'Commercial District'];
  const baseAqi = 80 + (city.id.charCodeAt(0) % 80);

  return offsets.map(([dLat, dLng], i) => ({
    id: `${city.id}_st_${i}`,
    name: `${name} ${labels[i]} Station`,
    aqi: baseAqi + i * 12,
    pm25: Math.round(baseAqi * 0.45 + i * 5),
    pm10: Math.round(baseAqi * 0.85 + i * 10),
    coordinates: [lat + dLat, lng + dLng] as [number, number],
  }));
}

export const INDIA_OVERVIEW_ID = 'india-overview';

export const INDIA_OVERVIEW: CityLocation = {
  id: INDIA_OVERVIEW_ID,
  name: 'All India',
  state: 'National Overview',
  latitude: 22.5937,
  longitude: 78.9629,
  zoom: 5,
  pollutionBoard: 'Central Pollution Control Board (CPCB)',
};

export const INDIAN_CITIES: CityLocation[] = [
  // North
  { id: 'delhi', name: 'Delhi', state: 'Delhi', latitude: 28.6139, longitude: 77.209, zoom: 11, pollutionBoard: 'Delhi Pollution Control Committee' },
  { id: 'noida', name: 'Noida', state: 'Uttar Pradesh', latitude: 28.5355, longitude: 77.391, zoom: 12, pollutionBoard: 'UP Pollution Control Board' },
  { id: 'lucknow', name: 'Lucknow', state: 'Uttar Pradesh', latitude: 26.8467, longitude: 80.9462, zoom: 11, pollutionBoard: 'UP Pollution Control Board' },
  { id: 'kanpur', name: 'Kanpur', state: 'Uttar Pradesh', latitude: 26.4499, longitude: 80.3319, zoom: 11, pollutionBoard: 'UP Pollution Control Board' },
  { id: 'agra', name: 'Agra', state: 'Uttar Pradesh', latitude: 27.1767, longitude: 78.0081, zoom: 12, pollutionBoard: 'UP Pollution Control Board' },
  { id: 'jaipur', name: 'Jaipur', state: 'Rajasthan', latitude: 26.9124, longitude: 75.7873, zoom: 11, pollutionBoard: 'Rajasthan State Pollution Control Board' },
  { id: 'jodhpur', name: 'Jodhpur', state: 'Rajasthan', latitude: 26.2389, longitude: 73.0243, zoom: 11, pollutionBoard: 'Rajasthan State Pollution Control Board' },
  { id: 'chandigarh', name: 'Chandigarh', state: 'Chandigarh', latitude: 30.7333, longitude: 76.7794, zoom: 12, pollutionBoard: 'Chandigarh Pollution Control Committee' },
  { id: 'amritsar', name: 'Amritsar', state: 'Punjab', latitude: 31.634, longitude: 74.8723, zoom: 12, pollutionBoard: 'Punjab Pollution Control Board' },
  { id: 'ludhiana', name: 'Ludhiana', state: 'Punjab', latitude: 30.901, longitude: 75.8573, zoom: 11, pollutionBoard: 'Punjab Pollution Control Board' },
  { id: 'dehradun', name: 'Dehradun', state: 'Uttarakhand', latitude: 30.3165, longitude: 78.0322, zoom: 12, pollutionBoard: 'Uttarakhand Environment Protection & Pollution Control Board' },
  { id: 'srinagar', name: 'Srinagar', state: 'Jammu & Kashmir', latitude: 34.0837, longitude: 74.7973, zoom: 12, pollutionBoard: 'J&K Pollution Control Committee' },

  // West
  { id: 'mumbai', name: 'Mumbai', state: 'Maharashtra', latitude: 19.076, longitude: 72.8777, zoom: 11, pollutionBoard: 'Maharashtra Pollution Control Board' },
  { id: 'pune', name: 'Pune', state: 'Maharashtra', latitude: 18.5204, longitude: 73.8567, zoom: 11, pollutionBoard: 'Maharashtra Pollution Control Board' },
  { id: 'nagpur', name: 'Nagpur', state: 'Maharashtra', latitude: 21.1458, longitude: 79.0882, zoom: 11, pollutionBoard: 'Maharashtra Pollution Control Board' },
  { id: 'ahmedabad', name: 'Ahmedabad', state: 'Gujarat', latitude: 23.0225, longitude: 72.5714, zoom: 11, pollutionBoard: 'Gujarat Pollution Control Board' },
  { id: 'surat', name: 'Surat', state: 'Gujarat', latitude: 21.1702, longitude: 72.8311, zoom: 11, pollutionBoard: 'Gujarat Pollution Control Board' },
  { id: 'vadodara', name: 'Vadodara', state: 'Gujarat', latitude: 22.3072, longitude: 73.1812, zoom: 11, pollutionBoard: 'Gujarat Pollution Control Board' },
  { id: 'bhopal', name: 'Bhopal', state: 'Madhya Pradesh', latitude: 23.2599, longitude: 77.4126, zoom: 11, pollutionBoard: 'MP Pollution Control Board' },
  { id: 'indore', name: 'Indore', state: 'Madhya Pradesh', latitude: 22.7196, longitude: 75.8577, zoom: 11, pollutionBoard: 'MP Pollution Control Board' },
  { id: 'gwalior', name: 'Gwalior', state: 'Madhya Pradesh', latitude: 26.2183, longitude: 78.1828, zoom: 11, pollutionBoard: 'MP Pollution Control Board' },

  // South
  { id: 'bangalore', name: 'Bengaluru', state: 'Karnataka', latitude: 12.9716, longitude: 77.5946, zoom: 11, pollutionBoard: 'Karnataka State Pollution Control Board' },
  { id: 'chennai', name: 'Chennai', state: 'Tamil Nadu', latitude: 13.0827, longitude: 80.2707, zoom: 11, pollutionBoard: 'Tamil Nadu Pollution Control Board' },
  { id: 'hyderabad', name: 'Hyderabad', state: 'Telangana', latitude: 17.385, longitude: 78.4867, zoom: 11, pollutionBoard: 'Telangana State Pollution Control Board' },
  { id: 'kochi', name: 'Kochi', state: 'Kerala', latitude: 9.9312, longitude: 76.2673, zoom: 12, pollutionBoard: 'Kerala State Pollution Control Board' },
  { id: 'thiruvananthapuram', name: 'Thiruvananthapuram', state: 'Kerala', latitude: 8.5241, longitude: 76.9366, zoom: 12, pollutionBoard: 'Kerala State Pollution Control Board' },
  { id: 'coimbatore', name: 'Coimbatore', state: 'Tamil Nadu', latitude: 11.0168, longitude: 76.9558, zoom: 11, pollutionBoard: 'Tamil Nadu Pollution Control Board' },
  { id: 'visakhapatnam', name: 'Visakhapatnam', state: 'Andhra Pradesh', latitude: 17.6868, longitude: 83.2185, zoom: 11, pollutionBoard: 'AP Pollution Control Board' },
  { id: 'vijayawada', name: 'Vijayawada', state: 'Andhra Pradesh', latitude: 16.5062, longitude: 80.648, zoom: 11, pollutionBoard: 'AP Pollution Control Board' },
  { id: 'mysore', name: 'Mysuru', state: 'Karnataka', latitude: 12.2958, longitude: 76.6394, zoom: 12, pollutionBoard: 'Karnataka State Pollution Control Board' },

  // East
  { id: 'kolkata', name: 'Kolkata', state: 'West Bengal', latitude: 22.5726, longitude: 88.3639, zoom: 11, pollutionBoard: 'West Bengal Pollution Control Board' },
  { id: 'patna', name: 'Patna', state: 'Bihar', latitude: 25.5941, longitude: 85.1376, zoom: 11, pollutionBoard: 'Bihar State Pollution Control Board' },
  { id: 'ranchi', name: 'Ranchi', state: 'Jharkhand', latitude: 23.3441, longitude: 85.3096, zoom: 11, pollutionBoard: 'Jharkhand State Pollution Control Board' },
  { id: 'bhubaneswar', name: 'Bhubaneswar', state: 'Odisha', latitude: 20.2961, longitude: 85.8245, zoom: 11, pollutionBoard: 'Odisha State Pollution Control Board' },
  { id: 'guwahati', name: 'Guwahati', state: 'Assam', latitude: 26.1445, longitude: 91.7362, zoom: 11, pollutionBoard: 'Assam State Pollution Control Board' },

  // Central (detailed corridor data)
  {
    id: 'raipur-bhilai',
    name: 'Raipur–Bhilai',
    state: 'Chhattisgarh',
    latitude: 21.215,
    longitude: 81.45,
    zoom: 11,
    pollutionBoard: 'Chhattisgarh Environment Conservation Board',
    hasDetailedData: true,
  },
  { id: 'jabalpur', name: 'Jabalpur', state: 'Madhya Pradesh', latitude: 23.1815, longitude: 79.9864, zoom: 11, pollutionBoard: 'MP Pollution Control Board' },

  // Northeast
  { id: 'shillong', name: 'Shillong', state: 'Meghalaya', latitude: 25.5788, longitude: 91.8933, zoom: 12, pollutionBoard: 'Meghalaya State Pollution Control Board' },
  { id: 'imphal', name: 'Imphal', state: 'Manipur', latitude: 24.817, longitude: 93.9368, zoom: 12, pollutionBoard: 'Manipur Pollution Control Board' },
  { id: 'agartala', name: 'Agartala', state: 'Tripura', latitude: 23.8315, longitude: 91.2868, zoom: 12, pollutionBoard: 'Tripura State Pollution Control Board' },
];

export const DEFAULT_CITY = INDIAN_CITIES.find((c) => c.id === 'raipur-bhilai')!;

export function getCityById(id: string): CityLocation {
  if (id === INDIA_OVERVIEW_ID) return INDIA_OVERVIEW;
  return INDIAN_CITIES.find((c) => c.id === id) ?? DEFAULT_CITY;
}

export function getCitiesByState(): Record<string, CityLocation[]> {
  const grouped: Record<string, CityLocation[]> = {};
  for (const city of INDIAN_CITIES) {
    if (!grouped[city.state]) grouped[city.state] = [];
    grouped[city.state].push(city);
  }
  return grouped;
}

export function getRegionalStations(city: CityLocation): StationData[] {
  if (city.hasDetailedData) return AQI_STATIONS;
  return generateCityStations(city);
}

export function getRegionalIndustrialZones(city: CityLocation): IndustrialZone[] {
  if (city.hasDetailedData) return INDUSTRIAL_ZONES;
  return [];
}

export function getRegionalTruckRoutes(city: CityLocation): RouteDetails[] {
  if (city.hasDetailedData) return TRUCK_ROUTES;
  return [];
}

export function estimateCityAQI(city: CityLocation): number {
  const seed = city.id.charCodeAt(0) + Math.round(city.latitude * 2) + Math.round(city.longitude);
  return 70 + (seed % 130);
}

export const INDIA_CITY_AQI_ESTIMATES = INDIAN_CITIES.map((city) => ({
  city,
  avgAqi: estimateCityAQI(city),
}));

export function formatCoordinates(lat: number, lng: number): string {
  const latDir = lat >= 0 ? 'N' : 'S';
  const lngDir = lng >= 0 ? 'E' : 'W';
  return `${Math.abs(lat).toFixed(4)}° ${latDir}, ${Math.abs(lng).toFixed(4)}° ${lngDir}`;
}
