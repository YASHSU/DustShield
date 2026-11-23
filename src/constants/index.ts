import { IndustrialZone, RouteDetails, SimulatorInputs } from '../types';

export const INDUSTRIAL_ZONES: IndustrialZone[] = [
  { id: 'bsp', name: 'Bhilai Steel Plant', type: 'Integrated steel', coordinates: [21.185, 81.39], description: 'Large integrated steel plant with heavy movement of ore, coal and slag.' },
  { id: 'urla', name: 'Urla Industrial Area', type: 'Metal casting and rolling mills', coordinates: [21.31, 81.615], description: 'Industrial cluster near Raipur with frequent coal and steel billet transport.' },
  { id: 'siltara', name: 'Siltara Industrial Growth Centre', type: 'Sponge iron and power', coordinates: [21.365, 81.65], description: 'Sponge iron and captive power hub that generates coal and fly ash haulage.' },
  { id: 'jamul', name: 'Jamul Cement Works', type: 'Cement', coordinates: [21.238, 81.378], description: 'Cement manufacturing with movement of limestone and bulk cement.' },
  { id: 'kumhari', name: 'Kumhari Industrial Belt', type: 'Mixed industry', coordinates: [21.218, 81.515], description: 'Industrial cluster on the road link between Raipur and Bhilai.' },
];

/** Approximate corridor alignments for planning. */
export const TRUCK_ROUTES: RouteDetails[] = [
  { id: 'r_siltara_urla_bsp', name: 'Siltara – Urla – Bhilai', cargo: 'Coal, fly ash, steel', coordinates: [[21.365, 81.65], [21.31, 81.615], [21.248, 81.583], [21.218, 81.515], [21.185, 81.39]] },
  { id: 'r_jamul_durg', name: 'Jamul – Durg', cargo: 'Limestone, cement', coordinates: [[21.238, 81.378], [21.21, 81.33], [21.19, 81.285]] },
  { id: 'r_bsp_durg', name: 'Bhilai Steel Plant – Durg', cargo: 'Raw materials, slag', coordinates: [[21.185, 81.39], [21.178, 81.332], [21.19, 81.285]] },
];

export const TRIP_DISTANCE_KM = 35;
export const HAUL_DAYS_PER_YEAR = 300;

/** Assumed cargo value, INR per tonne. */
export const CARGO_VALUATION: Record<string, number> = {
  Coal: 6500, 'Fly Ash': 1200, 'Iron Ore': 8000, Cement: 9000, Sand: 1800, Aggregates: 1400,
};

/** Assumed loss, kg per tonne-km, for an uncovered load in dry conditions. */
export const BASE_LEAKAGE_FACTORS: Record<string, number> = {
  Coal: 0.045, 'Fly Ash': 0.095, 'Iron Ore': 0.035, Cement: 0.075, Sand: 0.06, Aggregates: 0.03,
};

/** Share of dust remaining after each control (planning assumptions). */
export const CONTROL_FACTORS = { cover: 0.3, curtain: 0.85, diffuser: 0.8, seal: 0.75 };

export const DEFAULT_SIMULATOR_INPUTS: SimulatorInputs = {
  cargoType: 'Coal',
  payload: 25,
  truckCount: 150,
  avgSpeed: 45,
  windSpeed: 18,
  humidity: 45,
  roadDryness: 75,
  hasCover: false,
  filterInstalled: false,
  filterEfficiency: 85,
  rearDustCurtain: false,
  aerodynamicDiffuser: false,
  tailgateSeal: false,
};
