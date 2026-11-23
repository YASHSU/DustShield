import React from 'react';
import { ExternalLink } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/Card';
import { PageHeader } from '../components/common';
import { AQI_BANDS, BREAKPOINTS, POLLUTANTS, SOURCES } from '../constants/airQuality';

const NAV_SERVICES = [
  { name: 'OpenStreetMap', use: 'Map tiles and base data', url: 'https://www.openstreetmap.org/copyright' },
  { name: 'Photon', use: 'Free place search', url: 'https://photon.komoot.io/' },
  { name: 'OSRM', use: 'Free driving directions', url: 'https://project-osrm.org/' },
];

const LIMITS = [
  { title: 'Modelled, not measured', text: 'Air data comes from an atmospheric model at about 40 km resolution. It can miss local hotspots and differ from CPCB stations.' },
  { title: 'Six pollutants', text: 'The CPCB index also covers NH₃ and lead, but this data feed does not provide them for India.' },
  { title: 'No live traffic', text: 'Directions use road data with typical car speeds. They do not reflect congestion or truck restrictions.' },
  { title: 'Planning estimates', text: 'Dust loss, control effects, prices and payback are assumptions to help compare options. Validate them with site data.' },
];

export const Methodology: React.FC = () => (
  <div className="space-y-6">
    <PageHeader eyebrow="Data & Methods" title="How DustShield works" description="Where the numbers come from, how they are calculated and what they cannot tell you." />
    <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
      {LIMITS.map((l) => (
        <Card key={l.title}><CardContent className="p-5"><h2 className="font-semibold">{l.title}</h2><p className="mt-1 text-sm text-muted-foreground">{l.text}</p></CardContent></Card>
      ))}
    </div>
    <Card>
      <CardHeader className="p-5"><CardTitle className="text-base">How AQI is calculated</CardTitle></CardHeader>
      <CardContent className="p-5 space-y-3 text-sm text-muted-foreground">
        <p>DustShield follows the CPCB National AQI method. Each pollutant is averaged over 24 hours, or 8 hours for CO and O₃, and converted to a sub-index using the breakpoints below.</p>
        <p>The overall AQI is the highest sub-index. At least three pollutants are required, including PM2.5 or PM10. CPCB sets no ceiling for the top band, so values there are scaled to reach 500 at 1.25 times the threshold.</p>
      </CardContent>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[720px] text-sm">
          <thead><tr className="border-b border-border text-left text-xs text-muted-foreground">
            <th className="p-3 font-semibold">Category</th>
            {POLLUTANTS.map((p) => <th key={p.key} className="p-3 font-semibold">{p.label} <span className="font-normal">({p.unit})</span></th>)}
          </tr></thead>
          <tbody className="divide-y divide-border">
            {AQI_BANDS.map((band, i) => (
              <tr key={band.label}>
                <td className="p-3"><span className="rounded-full px-2.5 py-0.5 text-xs font-semibold whitespace-nowrap" style={{ backgroundColor: band.color, color: band.text }}>{band.label} {band.min}–{band.max}</span></td>
                {POLLUTANTS.map((p) => {
                  const points = BREAKPOINTS[p.key];
                  return <td key={p.key} className="p-3 whitespace-nowrap">{i === 5 ? `>${points[4]}` : `${i === 0 ? 0 : points[i - 1]}–${points[i]}`}</td>;
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Card>
    <Card>
      <CardHeader className="p-5"><CardTitle className="text-base">Dust risk score</CardTitle></CardHeader>
      <CardContent className="p-5 text-sm text-muted-foreground">
        A 0–100 screening score: up to 55 points for wind (maximum at 35 km/h) and up to 45 for dry air (maximum at 25% humidity). Rain lowers the score. Below 35 is Low, 35–59 is Moderate and 60 or more is High. It is a DustShield planning aid, not a regulatory measure.
      </CardContent>
    </Card>
    <Card>
      <CardHeader className="p-5"><CardTitle className="text-base">Sources and services</CardTitle></CardHeader>
      <ul className="divide-y divide-border">
        {[...SOURCES, ...NAV_SERVICES].map((s) => (
          <li key={s.name}>
            <a href={s.url} target="_blank" rel="noopener noreferrer" className="flex items-center justify-between gap-4 p-4 hover:bg-accent">
              <span><span className="block text-sm font-semibold">{s.name}</span><span className="block text-xs text-muted-foreground">{s.use}</span></span>
              <ExternalLink className="h-4 w-4 text-muted-foreground shrink-0" aria-hidden="true" />
            </a>
          </li>
        ))}
      </ul>
    </Card>
  </div>
);

export default Methodology;
