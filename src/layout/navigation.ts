import {
  BookOpen, Calculator, ClipboardList, CloudSun, FileText, GraduationCap, Home, LayoutDashboard, LayoutGrid, Map, ShieldCheck, Sliders, Truck, Wind,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';

export interface NavItem {
  name: string;
  path: string;
  description: string;
  icon: LucideIcon;
}

export interface NavGroup {
  label: string;
  items: NavItem[];
}

export const NAV_GROUPS: NavGroup[] = [
  {
    label: 'Monitor',
    items: [
      { name: 'Overview', path: '/', description: 'Today’s air and health advice', icon: LayoutDashboard },
      { name: 'Air Quality', path: '/aqi', description: 'Pollutants, limits and forecast', icon: Wind },
      { name: 'Weather', path: '/weather', description: 'Wind, humidity and 7-day outlook', icon: CloudSun },
      { name: 'Map & Directions', path: '/map', description: 'City AQI map and route planner', icon: Map },
    ],
  },
  {
    label: 'Plan',
    items: [
      { name: 'Haulage Planner', path: '/traffic', description: 'Lowest-dust hours to move cargo', icon: Truck },
      { name: 'Action Plan', path: '/recommendations', description: 'What to do today', icon: ClipboardList },
      { name: 'Dust Simulator', path: '/simulator', description: 'Test loads, speed and controls', icon: Sliders },
    ],
  },
  {
    label: 'Reduce',
    items: [
      { name: 'Dust Controls', path: '/solutions', description: 'Compare practical control options', icon: ShieldCheck },
      { name: 'Savings Calculator', path: '/cost', description: 'Estimate payback for a fleet', icon: Calculator },
    ],
  },
  {
    label: 'Resources',
    items: [
      { name: 'Learn', path: '/learn', description: 'Health facts, NCAP, GRAP and dust rules', icon: GraduationCap },
      { name: 'Reports', path: '/reports', description: 'Download or print a summary', icon: FileText },
      { name: 'Data & Methods', path: '/methodology', description: 'Sources, standards and limits', icon: BookOpen },
    ],
  },
];

export const NAV_ITEMS = NAV_GROUPS.flatMap((g) => g.items);

/** Bottom tab bar in the mobile app. "More" opens a sheet with every page. */
export const TAB_ITEMS: { name: string; path: string | null; icon: LucideIcon }[] = [
  { name: 'Home', path: '/', icon: Home },
  { name: 'Air', path: '/aqi', icon: Wind },
  { name: 'Map', path: '/map', icon: Map },
  { name: 'Haulage', path: '/traffic', icon: Truck },
  { name: 'More', path: null, icon: LayoutGrid },
];
