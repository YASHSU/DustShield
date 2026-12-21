import React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/Card';
import { TrendChart } from '../components/charts/DashboardCharts';
import { AqiBadge, AqiScale, CityDataGate, PageHeader, RefreshButton, SourceNote } from '../components/common';
import { formatUpdated } from '../utils/format';
import { AQI_BANDS, getAqiBand, getPollutant, POLLUTANTS } from '../constants/airQuality';
import { useLocationContext } from '../context/locationStore';

const format = (value: number | null, unit: string) => (value == null ? '–' : unit === 'mg/m³' ? value.toFixed(2) : Math.round(value).toString());

export const AirQuality: React.FC = () => {
  const { selectedCity } = useLocationContext();
  return (
    <div className="space-y-6">
      <CityDataGate>
        {({ air, refetchAll, isFetching }) => {
          const band = getAqiBand(air.aqi);
          const chart = air.series.map((p) => ({ time: p.label, PM10: p.pm10, 'PM2.5': p.pm25 }));
          return (
            <>
              <PageHeader eyebrow="Air Quality" title={`What’s in the air in ${selectedCity.name}`} description="See each pollutant against India’s legal limit and the stricter WHO health guideline." actions={<RefreshButton onClick={refetchAll} busy={isFetching} />} />
              <Card>
                <CardContent className="p-6 grid md:grid-cols-[auto_1fr] gap-6 items-center">
                  <div>
                    <p className="text-5xl font-extrabold">{air.aqi}</p>
                    <div className="mt-2"><AqiBadge aqi={air.aqi} /></div>
                  </div>
                  <div className="space-y-3">
                    <p className="text-sm text-muted-foreground">{band.health} The main pollutant is <strong className="text-foreground">{getPollutant(air.dominant).label}</strong>. Updated {formatUpdated(air.updatedAt)} IST.</p>
                    <AqiScale value={air.aqi} />
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="p-5"><CardTitle className="text-base">Pollutants vs limits</CardTitle><CardDescription>Averaged over the period each standard uses</CardDescription></CardHeader>
                <div className="overflow-x-auto">
                  <table className="w-full min-w-180 text-sm">
                    <thead><tr className="border-b border-border text-left text-xs text-muted-foreground">
                      <th className="p-4 font-semibold">Pollutant</th><th className="p-4 font-semibold">Current average</th><th className="p-4 font-semibold">India limit</th><th className="p-4 font-semibold">WHO guideline</th><th className="p-4 font-semibold">Sub-index</th><th className="p-4 font-semibold">Common sources</th>
                    </tr></thead>
                    <tbody className="divide-y divide-border">
                      {POLLUTANTS.map((p) => {
                        const value = air.averages[p.key];
                        const over = value != null && value > p.naaqs;
                        const sub = air.subIndices[p.key];
                        return (
                          <tr key={p.key}>
                            <td className="p-4"><span className="font-semibold">{p.label}</span><span className="block text-xs text-muted-foreground">{p.name}</span></td>
                            <td className={`p-4 font-semibold ${over ? 'text-destructive' : ''}`}>{format(value, p.unit)} <span className="text-xs font-normal text-muted-foreground">{p.unit}</span>{over && <span className="block text-xs">Above India limit</span>}</td>
                            <td className="p-4">{p.naaqs} <span className="text-xs text-muted-foreground">({p.naaqsPeriod})</span></td>
                            <td className="p-4">{p.who} <span className="text-xs text-muted-foreground">({p.whoPeriod})</span></td>
                            <td className="p-4">{sub != null ? <AqiBadge aqi={sub} showValue /> : '–'}</td>
                            <td className="p-4 text-xs text-muted-foreground">{p.source}</td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </Card>

              <Card>
                <CardHeader className="p-5"><CardTitle className="text-base">Particulate trend and forecast</CardTitle><CardDescription>Hourly PM10 and PM2.5 in µg/m³</CardDescription></CardHeader>
                <CardContent className="p-4"><TrendChart data={chart} xKey="time" dataKeys={['PM10', 'PM2.5']} colors={['#8A6D3B', '#1565C0']} units={[' µg/m³', ' µg/m³']} type="line" height={320} /></CardContent>
              </Card>

              <Card>
                <CardHeader className="p-5"><CardTitle className="text-base">What each AQI level means</CardTitle></CardHeader>
                <ul className="divide-y divide-border">
                  {AQI_BANDS.map((b) => (
                    <li key={b.label} className={`grid sm:grid-cols-[150px_1fr_1fr] gap-2 p-4 text-sm ${b.label === band.label ? 'bg-accent' : ''}`}>
                      <span><span className="inline-block rounded-full px-2.5 py-0.5 text-xs font-semibold" style={{ backgroundColor: b.color, color: b.text }}>{b.label}</span><span className="block mt-1 text-xs text-muted-foreground">AQI {b.min}–{b.max}</span></span>
                      <span className="text-muted-foreground">{b.health}</span>
                      <span>{b.everyone}</span>
                    </li>
                  ))}
                </ul>
              </Card>
              <SourceNote>Modelled at about 40 km resolution, so street-level pollution can be higher. For official readings, check CPCB stations. Health guidance is general and is not medical advice.</SourceNote>
            </>
          );
        }}
      </CityDataGate>
    </div>
  );
};

export default AirQuality;
