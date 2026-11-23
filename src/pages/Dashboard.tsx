import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Droplets, Truck, Users, Wind } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/Card';
import { InteractiveMap } from '../components/map/InteractiveMap';
import { TrendChart } from '../components/charts/DashboardCharts';
import { AqiBadge, AqiScale, CityData, CityDataGate, ErrorBlock, formatUpdated, LoadingBlock, PageHeader, RefreshButton, SourceNote, StatCard } from '../components/common';
import { AQI_BANDS, getAqiBand, getPollutant } from '../constants/airQuality';
import { useLocationContext } from '../context/LocationContext';
import { useIndiaOverviewAQI } from '../hooks/useEnvironmentalData';
import { bestHaulWindow, compassPoint, dustRisk } from '../utils/alerts';
import { NAV_ITEMS } from '../layout/navigation';

const QUICK_LINKS = ['/aqi', '/map', '/traffic', '/recommendations'];

const QuickLinks: React.FC = () => (
  <section aria-label="Quick links" className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
    {NAV_ITEMS.filter((i) => QUICK_LINKS.includes(i.path)).map((item) => (
      <Link key={item.path} to={item.path} className="glass-panel glass-panel-hover rounded-2xl p-4 flex items-center gap-3">
        <item.icon className="h-5 w-5 text-muted-foreground shrink-0" aria-hidden="true" />
        <span className="min-w-0">
          <span className="block text-sm font-semibold text-foreground">{item.name}</span>
          <span className="block text-xs text-muted-foreground">{item.description}</span>
        </span>
        <ArrowRight className="ml-auto h-4 w-4 text-muted-foreground shrink-0" aria-hidden="true" />
      </Link>
    ))}
  </section>
);

const IndiaOverview: React.FC = () => {
  const { selectCity } = useLocationContext();
  const { data = [], isLoading, refetch, isFetching } = useIndiaOverviewAQI();
  if (isLoading) return <LoadingBlock />;
  if (!data.length) return <ErrorBlock onRetry={() => void refetch()} />;

  const average = Math.round(data.reduce((s, c) => s + c.aqi, 0) / data.length);
  const above = data.filter((c) => c.aqi > 100).length;
  const counts = AQI_BANDS.map((b) => ({ band: b, count: data.filter((c) => getAqiBand(c.aqi).label === b.label).length }));
  const Row = ({ item, rank }: { item: typeof data[number]; rank: number }) => (
    <li>
      <button onClick={() => selectCity(item.city.id)} className="w-full flex items-center gap-3 px-2 py-2 rounded-lg hover:bg-accent text-left cursor-pointer">
        <span className="w-5 text-xs text-muted-foreground">{rank}</span>
        <span className="text-sm font-medium text-foreground">{item.city.name}</span>
        <span className="ml-auto"><AqiBadge aqi={item.aqi} showValue /></span>
      </button>
    </li>
  );

  return (
    <div className="space-y-6">
      <PageHeader eyebrow="All India" title="Air quality across India" description={`Live modelled AQI for ${data.length} cities. Select any city for health advice, forecasts and dust planning.`} actions={<RefreshButton onClick={() => void refetch()} busy={isFetching} />} />
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <StatCard label="Average city AQI" value={average} hint={<AqiBadge aqi={average} />} />
        <StatCard label="Most polluted now" value={data[0].city.name} hint={`AQI ${data[0].aqi}`} />
        <StatCard label="Above Satisfactory" value={above} unit={`of ${data.length} cities`} hint="AQI higher than 100" />
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="lg:col-span-2 h-[520px] overflow-hidden p-1">
          <InteractiveMap center={[22.5937, 78.9629]} zoom={5} cities={data} onSelectCity={selectCity} />
        </Card>
        <Card className="lg:h-[520px] flex flex-col">
          <CardHeader className="p-4"><CardTitle className="text-base">City ranking</CardTitle><CardDescription>Highest AQI first</CardDescription></CardHeader>
          <ol className="flex-1 overflow-y-auto p-2 max-h-96 lg:max-h-none">{data.map((item, i) => <Row key={item.city.id} item={item} rank={i + 1} />)}</ol>
        </Card>
      </div>
      <Card>
        <CardContent className="p-5">
          <h2 className="text-base font-semibold mb-3">Cities by AQI category</h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
            {counts.map(({ band, count }) => (
              <div key={band.label} className="rounded-lg border border-border p-3">
                <span className="inline-block h-2.5 w-2.5 rounded-full mr-1.5" style={{ backgroundColor: band.color }} />
                <span className="text-xs text-muted-foreground">{band.label}</span>
                <p className="text-xl font-bold mt-1">{count}</p>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
      <QuickLinks />
      <SourceNote>Modelled from CAMS through Open-Meteo using the CPCB AQI method. City values can differ from nearby CPCB station readings.</SourceNote>
    </div>
  );
};

const CityOverview: React.FC<{ data: CityData }> = ({ data: { air, weather, hourly, refetchAll, isFetching } }) => {
  const { selectedCity, industrialZones, truckRoutes } = useLocationContext();
  const band = getAqiBand(air.aqi);
  const main = getPollutant(air.dominant);
  const risk = dustRisk(weather.windSpeed, weather.humidity, weather.precipitation);
  const window = bestHaulWindow(hourly);
  const trend = air.series.filter((_, i) => i % 2 === 0).map((p) => ({ time: p.label, AQI: p.aqi }));

  return (
    <div className="space-y-6">
      <PageHeader eyebrow={selectedCity.state} title={`${selectedCity.name} air quality today`} description={`Updated ${formatUpdated(air.updatedAt)} IST. Modelled estimate using the CPCB AQI method.`} actions={<RefreshButton onClick={refetchAll} busy={isFetching} />} />

      <Card className="overflow-hidden">
        <div className="grid lg:grid-cols-[minmax(280px,1fr)_2fr]">
          <div className="p-6 lg:p-8" style={{ backgroundColor: band.color, color: band.text }}>
            <p className="text-sm font-semibold">Air Quality Index</p>
            <p className="text-7xl font-extrabold tracking-tight mt-1 leading-none">{air.aqi}</p>
            <p className="text-2xl font-bold mt-2">{band.label}</p>
            <p className="text-sm mt-2">Main pollutant: {main.label} ({main.name})</p>
          </div>
          <div className="p-6 lg:p-8 space-y-5">
            <div>
              <h2 className="text-lg font-semibold">{band.health}</h2>
              <div className="mt-4"><AqiScale value={air.aqi} /></div>
            </div>
            <div className="grid sm:grid-cols-2 gap-3">
              <div className="rounded-xl bg-muted p-4">
                <p className="flex items-center gap-1.5 text-sm font-semibold"><Users className="h-4 w-4" aria-hidden="true" /> Everyone</p>
                <p className="mt-1 text-sm text-muted-foreground">{band.everyone}</p>
              </div>
              <div className="rounded-xl bg-muted p-4">
                <p className="flex items-center gap-1.5 text-sm font-semibold"><Users className="h-4 w-4" aria-hidden="true" /> Children, older adults, asthma or heart disease</p>
                <p className="mt-1 text-sm text-muted-foreground">{band.sensitive}</p>
              </div>
            </div>
          </div>
        </div>
      </Card>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard label="PM2.5 (24 h)" value={Math.round(air.averages.pm25 ?? 0)} unit="µg/m³" hint="India limit: 60" />
        <StatCard label="PM10 (24 h)" value={Math.round(air.averages.pm10 ?? 0)} unit="µg/m³" hint="India limit: 100" />
        <StatCard label="Wind" icon={Wind} value={Math.round(weather.windSpeed)} unit="km/h" hint={`From ${compassPoint(weather.windDirection)}, gusts ${Math.round(weather.windGust)}`} />
        <StatCard label="Dust risk" icon={Truck} value={risk.level} hint={<span className="inline-flex items-center gap-1"><Droplets className="h-3 w-3" aria-hidden="true" /> Humidity {weather.humidity}%{window ? ` · best window ${window.hours} h` : ''}</span>} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="lg:col-span-2">
          <CardHeader className="p-5"><CardTitle className="text-base">AQI trend and forecast</CardTitle><CardDescription>Past 24 hours and the days ahead</CardDescription></CardHeader>
          <CardContent className="p-4"><TrendChart data={trend} xKey="time" dataKeys={['AQI']} colors={['#8A6D3B']} type="area" references={[{ value: 100, label: 'Satisfactory limit', color: '#92D050' }, { value: 200, label: 'Poor starts', color: '#FF7A00' }]} /></CardContent>
        </Card>
        <Card>
          <CardHeader className="p-5"><CardTitle className="text-base">Daily outlook</CardTitle><CardDescription>Highest expected AQI</CardDescription></CardHeader>
          <ul className="p-3">
            {air.daily.map((day, i) => (
              <li key={day.date} className="flex items-center justify-between px-2 py-2.5 border-b border-border last:border-0">
                <span className="text-sm font-medium">{i === 0 ? 'Today' : day.label}</span>
                <AqiBadge aqi={day.aqi} showValue />
              </li>
            ))}
          </ul>
        </Card>
      </div>

      <Card className="h-[420px] overflow-hidden p-1">
        <InteractiveMap center={[selectedCity.latitude, selectedCity.longitude]} zoom={selectedCity.zoom} cities={[{ city: selectedCity, aqi: air.aqi, dominant: air.dominant }]} industrialZones={industrialZones} truckRoutes={truckRoutes} windDirection={weather.windDirection} windSpeed={weather.windSpeed} />
      </Card>
      <QuickLinks />
    </div>
  );
};

export const Dashboard: React.FC = () => {
  const { isIndiaOverview } = useLocationContext();
  if (isIndiaOverview) return <IndiaOverview />;
  return <CityDataGate>{(data) => <CityOverview data={data} />}</CityDataGate>;
};

export default Dashboard;
