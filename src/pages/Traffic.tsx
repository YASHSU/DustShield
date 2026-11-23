import React from 'react';
import { Link } from 'react-router-dom';
import { Clock, Droplets, Route as RouteIcon, Truck, Wind } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/Card';
import { TrendChart } from '../components/charts/DashboardCharts';
import { CityDataGate, PageHeader, RefreshButton, SourceNote, StatCard } from '../components/common';
import { useLocationContext } from '../context/LocationContext';
import { bestHaulWindow, dustRisk } from '../utils/alerts';

const levelStyle = { Low: 'bg-[#00B050] text-[#07130B]', Moderate: 'bg-[#F2D600] text-[#1C1900]', High: 'bg-[#E5262B] text-white' };

function routeLengthKm(coords: [number, number][]): number {
  const rad = Math.PI / 180;
  return coords.slice(1).reduce((sum, [lat, lng], i) => {
    const [pLat, pLng] = coords[i];
    const a = Math.sin(((lat - pLat) * rad) / 2) ** 2 + Math.cos(pLat * rad) * Math.cos(lat * rad) * Math.sin(((lng - pLng) * rad) / 2) ** 2;
    return sum + 12742 * Math.asin(Math.sqrt(a));
  }, 0);
}

export const Traffic: React.FC = () => {
  const { selectedCity, truckRoutes } = useLocationContext();
  return (
    <div className="space-y-6">
      <CityDataGate>
        {({ weather, hourly, refetchAll, isFetching }) => {
          const next = hourly.slice(0, 24).map((h) => ({ ...h, risk: dustRisk(h.windSpeed, h.humidity, h.precipitation) }));
          const now = dustRisk(weather.windSpeed, weather.humidity, weather.precipitation);
          const best = bestHaulWindow(hourly);
          const peak = next.reduce((w, h) => (h.risk.score > w.risk.score ? h : w), next[0]);
          return (
            <>
              <PageHeader eyebrow="Haulage Planner" title={`Best times to move dusty cargo in ${selectedCity.name}`} description="Plan trips using forecast wind, humidity and rain. Use Map & Directions to compare actual routes." actions={<RefreshButton onClick={refetchAll} busy={isFetching} />} />
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <StatCard label="Dust risk now" icon={Truck} value={now.level} hint={`Score ${now.score} of 100`} />
                <StatCard label="Best window" icon={Clock} value={best ? `${best.hours} hours` : 'None today'} hint={best ? `${best.start} to ${best.end}` : 'No low-risk hours in the next 24 h'} />
                <StatCard label="Highest risk hour" icon={Wind} value={peak?.label ?? '–'} hint={peak ? `${peak.risk.level}, score ${peak.risk.score}` : undefined} />
              </div>
              <Card>
                <CardHeader className="p-5"><CardTitle className="text-base">Next 24 hours</CardTitle><CardDescription>Each block is one hour. Hover or tap for details.</CardDescription></CardHeader>
                <CardContent className="p-5">
                  <div className="grid grid-cols-6 sm:grid-cols-8 lg:grid-cols-12 gap-1.5">
                    {next.map((h) => (
                      <div key={h.time} title={`${h.label}: ${h.risk.level}, wind ${Math.round(h.windSpeed)} km/h, humidity ${h.humidity}%`} className={`rounded-md py-2 text-center text-xs font-semibold ${levelStyle[h.risk.level]}`}>
                        {h.time.slice(11, 13)}h
                        <span className="block text-[10px] font-medium">{h.risk.level}</span>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
              <Card>
                <CardHeader className="p-5"><CardTitle className="text-base">Dust risk score</CardTitle><CardDescription>Lower is better</CardDescription></CardHeader>
                <CardContent className="p-4">
                  <TrendChart data={next.map((h) => ({ time: h.label, 'Dust risk': h.risk.score }))} xKey="time" dataKeys={['Dust risk']} colors={['#8A6D3B']} type="area" references={[{ value: 35, label: 'Moderate', color: '#F2D600' }, { value: 60, label: 'High', color: '#E5262B' }]} />
                </CardContent>
              </Card>
              <div className="grid lg:grid-cols-2 gap-6">
                <Card>
                  <CardHeader className="p-5"><CardTitle className="text-base flex items-center gap-2"><RouteIcon className="h-4 w-4" aria-hidden="true" /> Known freight corridors</CardTitle></CardHeader>
                  {truckRoutes.length ? (
                    <ul className="divide-y divide-border">
                      {truckRoutes.map((r) => (
                        <li key={r.id} className="p-4 flex justify-between gap-4 text-sm">
                          <span><span className="font-semibold">{r.name}</span><span className="block text-xs text-muted-foreground">{r.cargo}</span></span>
                          <span className="text-muted-foreground whitespace-nowrap">≈ {Math.round(routeLengthKm(r.coordinates))} km</span>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <CardContent className="p-5 text-sm text-muted-foreground">No corridors are mapped for {selectedCity.name} yet. <Link to="/map" className="font-semibold text-foreground underline">Plan a route on the map</Link>.</CardContent>
                  )}
                </Card>
                <Card>
                  <CardHeader className="p-5"><CardTitle className="text-base flex items-center gap-2"><Droplets className="h-4 w-4" aria-hidden="true" /> Before each trip</CardTitle></CardHeader>
                  <CardContent className="p-5">
                    <ul className="list-disc pl-5 space-y-2 text-sm text-muted-foreground">
                      <li>Cover the load fully and check that the tarp is secured.</li>
                      <li>Close and seal the tailgate, then clear spilled material from the truck body.</li>
                      <li>Wash wheels before leaving the site to avoid tracking dust onto roads.</li>
                      <li>Slow down on unpaved sections and near homes and schools.</li>
                    </ul>
                  </CardContent>
                </Card>
              </div>
              <SourceNote>DustShield has no live traffic feed, so it does not show congestion or truck counts. Risk is a screening score from weather forecasts.</SourceNote>
            </>
          );
        }}
      </CityDataGate>
    </div>
  );
};

export default Traffic;
