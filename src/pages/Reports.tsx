import React from 'react';
import { Download, Printer } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { useToast } from '../components/ui/toastContext';
import { AqiBadge, BrandLogo, CityData, CityDataGate, PageHeader, SourceNote } from '../components/common';
import { formatUpdated } from '../utils/format';
import { getAqiBand, getPollutant, POLLUTANTS } from '../constants/airQuality';
import { useLocationContext } from '../context/locationStore';
import { compassPoint } from '../utils/alerts';

const csvCell = (value: string | number | null) => {
  const text = value == null ? '' : String(value);
  // Neutralise spreadsheet formula injection and quote every cell.
  const safe = /^[=+\-@]/.test(text) ? `'${text}` : text;
  return `"${safe.replace(/"/g, '""')}"`;
};

const fixed = (value: number | null, digits: number) => (value == null ? null : Number(value.toFixed(digits)));

export const Reports: React.FC = () => {
  const { selectedCity } = useLocationContext();
  const { toast } = useToast();

  const exportCsv = ({ air, weather }: CityData) => {
    const rows: (string | number | null)[][] = [
      ['DustShield air quality summary (modelled, not an official CPCB record)'],
      ['City', selectedCity.name], ['State', selectedCity.state], ['Data time (IST)', air.updatedAt],
      ['AQI', air.aqi], ['Category', getAqiBand(air.aqi).label], ['Main pollutant', getPollutant(air.dominant).label],
      ['Wind (km/h)', weather.windSpeed], ['Wind from', compassPoint(weather.windDirection)], ['Humidity (%)', weather.humidity],
      [],
      ['Pollutant', 'Average', 'Unit', 'India limit', 'Limit period', 'WHO guideline', 'WHO period', 'Above India limit'],
      ...POLLUTANTS.map((p) => {
        const v = air.averages[p.key];
        return [p.label, fixed(v, 2), p.unit, p.naaqs, p.naaqsPeriod, p.who, p.whoPeriod, v == null ? 'No data' : v > p.naaqs ? 'Yes' : 'No'];
      }),
      [],
      ['Date', 'Forecast peak AQI', 'Category'],
      ...air.daily.map((d) => [d.date, d.aqi, getAqiBand(d.aqi).label]),
    ];
    const csv = rows.map((r) => r.map(csvCell).join(',')).join('\r\n');
    const url = URL.createObjectURL(new Blob([`﻿${csv}`], { type: 'text/csv;charset=utf-8' }));
    const link = document.createElement('a');
    link.href = url;
    link.download = `dustshield_${selectedCity.id}_${air.updatedAt.slice(0, 10)}.csv`;
    link.click();
    URL.revokeObjectURL(url);
    toast({ title: 'Report downloaded', description: 'The CSV opens in Excel or Google Sheets.', type: 'success' });
  };

  return (
    <div className="space-y-6">
      <CityDataGate>
        {(data) => {
          const { air, weather } = data;
          const exceeded = POLLUTANTS.filter((p) => (air.averages[p.key] ?? 0) > p.naaqs);
          return (
            <>
              <div className="print:hidden">
                <PageHeader
                  eyebrow="Reports"
                  title={`${selectedCity.name} air quality summary`}
                  description="Download the data or print a one-page summary for your records."
                  actions={
                    <>
                      <Button variant="outline" onClick={() => exportCsv(data)} className="gap-2"><Download className="h-4 w-4" /> Download CSV</Button>
                      <Button onClick={() => window.print()} className="gap-2"><Printer className="h-4 w-4" /> Print or save PDF</Button>
                    </>
                  }
                />
              </div>
              <Card>
                <CardHeader className="p-6 flex-row! items-center gap-4 space-y-0!">
                  <BrandLogo size={56} />
                  <div>
                    <CardTitle>Air Quality Summary: {selectedCity.name}, {selectedCity.state}</CardTitle>
                    <p className="mt-1 text-sm text-muted-foreground">Data time {formatUpdated(air.updatedAt)} IST · Regulator: {selectedCity.pollutionBoard ?? 'CPCB'}</p>
                  </div>
                </CardHeader>
                <CardContent className="p-6 space-y-6">
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                    <div><p className="text-xs text-muted-foreground">AQI</p><p className="mt-1"><AqiBadge aqi={air.aqi} showValue /></p></div>
                    <div><p className="text-xs text-muted-foreground">Main pollutant</p><p className="mt-1 font-semibold">{getPollutant(air.dominant).label}</p></div>
                    <div><p className="text-xs text-muted-foreground">Wind</p><p className="mt-1 font-semibold">{Math.round(weather.windSpeed)} km/h from {compassPoint(weather.windDirection)}</p></div>
                    <div><p className="text-xs text-muted-foreground">Above India limit</p><p className="mt-1 font-semibold">{exceeded.length ? exceeded.map((p) => p.label).join(', ') : 'None'}</p></div>
                  </div>
                  <div className="overflow-x-auto">
                    <table className="w-full min-w-140 text-sm">
                      <thead><tr className="border-b border-border text-left text-xs text-muted-foreground">
                        {['Pollutant', 'Average', 'India limit', 'WHO guideline', 'Status'].map((h) => <th key={h} className="py-2 pr-4 font-semibold">{h}</th>)}
                      </tr></thead>
                      <tbody className="divide-y divide-border">
                        {POLLUTANTS.map((p) => {
                          const v = air.averages[p.key];
                          return (
                            <tr key={p.key}>
                              <td className="py-2.5 pr-4 font-semibold">{p.label}</td>
                              <td className="py-2.5 pr-4">{v == null ? '–' : `${p.unit === 'mg/m³' ? v.toFixed(2) : Math.round(v)} ${p.unit}`}</td>
                              <td className="py-2.5 pr-4">{p.naaqs} ({p.naaqsPeriod})</td>
                              <td className="py-2.5 pr-4">{p.who} ({p.whoPeriod})</td>
                              <td className="py-2.5 pr-4">{v == null ? 'No data' : v > p.naaqs ? 'Above limit' : 'Within limit'}</td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                  <SourceNote>Screening summary from modelled data. It is not an official CPCB record, compliance certificate or legal monitoring report.</SourceNote>
                </CardContent>
              </Card>
            </>
          );
        }}
      </CityDataGate>
    </div>
  );
};

export default Reports;
