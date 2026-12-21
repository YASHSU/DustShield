import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight, ChevronRight, Droplets, GraduationCap, HeartPulse, Truck, Users, Wind } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/Card';
import { InteractiveMap } from '../components/map/InteractiveMap';
import { TrendChart } from '../components/charts/DashboardCharts';
import { AqiBadge, AqiScale, CityData, CityDataGate, ErrorBlock, LoadingBlock, PageHeader, RefreshButton, SourceNote, StatCard } from '../components/common';
import { formatUpdated } from '../utils/format';
import { CountUp, DustParticles, Gauge, Reveal, Stagger, StaggerItem } from '../components/motion';
import { SPRING } from '../components/motionPresets';
import { AtmospherePanel } from '../components/AtmospherePanel';
import { AQI_BANDS, getAqiBand, getPollutant } from '../constants/airQuality';
import { HEALTH_FACTS } from '../constants/insights';
import { useLocationContext } from '../context/locationStore';
import { useIndiaOverviewAQI } from '../hooks/useEnvironmentalData';
import { bestHaulWindow, compassPoint, dustRisk } from '../utils/alerts';
import { grapStage } from '../utils/atmosphere';
import { NAV_ITEMS } from '../layout/navigation';
import { CityAqi } from '../types';

const QUICK_LINKS = ['/aqi', '/weather', '/map', '/traffic', '/recommendations', '/simulator', '/solutions', '/learn'];

/** Icon tiles for jumping to tools, like a category grid. */
const CategoryTiles: React.FC = () => (
  <section aria-label="Explore" className="space-y-3">
    <h2 className="text-lg sm:text-xl font-extrabold">Explore tools</h2>
    <Stagger className="grid grid-cols-4 lg:grid-cols-8 gap-2 sm:gap-3" stagger={0.04}>
      {NAV_ITEMS.filter((i) => QUICK_LINKS.includes(i.path)).map((item) => (
        <StaggerItem key={item.path}>
          <Link to={item.path} className="press group flex flex-col items-center gap-2 rounded-2xl p-2 text-center">
            <motion.span whileHover={{ y: -4, rotate: -4 }} transition={SPRING} className="grid h-14 w-14 sm:h-16 sm:w-16 place-items-center rounded-[1.25rem] bg-card border border-border shadow-sm group-hover:bg-highlight/20">
              <item.icon className="h-6 w-6" aria-hidden="true" />
            </motion.span>
            <span className="text-[11px] sm:text-xs font-bold leading-tight">{item.name}</span>
          </Link>
        </StaggerItem>
      ))}
    </Stagger>
  </section>
);

/** Endless strip of city readings. */
const CityTicker: React.FC<{ data: CityAqi[]; onSelect: (id: string) => void }> = ({ data, onSelect }) => {
  const items = data.map((c) => (
    <button key={c.city.id} onClick={() => onSelect(c.city.id)} className="press flex shrink-0 items-center gap-2 rounded-full bg-white/10 px-3 py-1.5 text-sm font-semibold backdrop-blur-sm hover:bg-white/20 cursor-pointer">
      <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: getAqiBand(c.aqi).color }} aria-hidden="true" />
      {c.city.name} <span className="font-extrabold">{c.aqi}</span>
    </button>
  ));
  return (
    <div className="marquee" style={{ ['--marquee-duration' as string]: `${data.length * 2.2}s` }}>
      <div className="marquee-track">{items}</div>
      <div className="marquee-track" aria-hidden="true">{items}</div>
    </div>
  );
};

/** Swipeable row of city cards. */
const CityCarousel: React.FC<{ title: string; subtitle: string; data: CityAqi[]; onSelect: (id: string) => void }> = ({ title, subtitle, data, onSelect }) => (
  <section aria-label={title} className="space-y-3">
    <div className="flex items-end justify-between">
      <div>
        <h2 className="text-lg sm:text-xl font-extrabold">{title}</h2>
        <p className="text-xs sm:text-sm text-muted-foreground">{subtitle}</p>
      </div>
    </div>
    <Stagger className="snap-row -mx-3.5 px-3.5 sm:mx-0 sm:px-0 pb-2" stagger={0.04}>
      {data.map((c, i) => {
        const band = getAqiBand(c.aqi);
        return (
          <StaggerItem key={c.city.id} className="w-37.5 sm:w-45">
            <button onClick={() => onSelect(c.city.id)} className="press glass-panel glass-panel-hover w-full overflow-hidden rounded-3xl text-left cursor-pointer">
              <div className="relative h-20 p-3" style={{ backgroundColor: band.color, color: band.text }}>
                <span className="text-[11px] font-bold opacity-80">#{i + 1}</span>
                <p className="absolute bottom-2 right-3 text-3xl font-extrabold">{c.aqi}</p>
              </div>
              <div className="p-3">
                <p className="truncate text-sm font-extrabold">{c.city.name}</p>
                <p className="truncate text-xs text-muted-foreground">{c.city.state}</p>
                <p className="mt-1.5 text-[11px] font-bold">{band.label} · {getPollutant(c.dominant).label}</p>
              </div>
            </button>
          </StaggerItem>
        );
      })}
    </Stagger>
  </section>
);

const LearnPromo: React.FC = () => (
  <Reveal>
    <Link to="/learn" className="press group relative block overflow-hidden rounded-[1.75rem] bg-primary p-6 sm:p-8 text-primary-foreground">
      <DustParticles count={10} className="text-primary-foreground" />
      <div className="relative grid gap-6 lg:grid-cols-[1.2fr_2fr] lg:items-center">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-highlight px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-highlight-foreground"><GraduationCap className="h-3.5 w-3.5" /> Learn</span>
          <h2 className="mt-3 text-2xl sm:text-3xl font-extrabold leading-tight">Why India’s air matters</h2>
          <p className="mt-2 text-sm opacity-80">Health impact, the National Clean Air Programme, GRAP stages and the dust rules sites must follow.</p>
          <span className="mt-4 inline-flex items-center gap-1 text-sm font-bold">Read the facts <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" /></span>
        </div>
        <div className="grid grid-cols-2 gap-3">
          {HEALTH_FACTS.slice(0, 4).map((f) => (
            <div key={f.label} className="rounded-2xl bg-white/10 p-4">
              <p className="text-2xl sm:text-3xl font-extrabold">{f.prefix}<CountUp value={f.value} decimals={f.decimals} />{f.suffix}</p>
              <p className="mt-1 text-xs opacity-80 leading-snug">{f.label}</p>
            </div>
          ))}
        </div>
      </div>
    </Link>
  </Reveal>
);

const IndiaOverview: React.FC = () => {
  const { selectCity } = useLocationContext();
  const { data = [], isLoading, refetch, isFetching } = useIndiaOverviewAQI();
  if (isLoading) return <LoadingBlock />;
  if (!data.length) return <ErrorBlock onRetry={() => void refetch()} />;

  const average = Math.round(data.reduce((s, c) => s + c.aqi, 0) / data.length);
  const above = data.filter((c) => c.aqi > 100).length;
  const counts = AQI_BANDS.map((b) => ({ band: b, count: data.filter((c) => getAqiBand(c.aqi).label === b.label).length }));
  const avgBand = getAqiBand(average);
  const cleanest = [...data].reverse().slice(0, 10);

  return (
    <div className="space-y-8 sm:space-y-10">
      <motion.section
        aria-label="India now"
        className="relative overflow-hidden rounded-4xl bg-[#1b1a16] text-white"
        initial={{ opacity: 0, y: 20, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={SPRING}
      >
        <DustParticles count={18} className="text-[#e4dac3]" />
        <div className="absolute -right-24 -top-24 h-72 w-72 rounded-full blur-3xl opacity-40" style={{ backgroundColor: avgBand.color }} aria-hidden="true" />
        <div className="relative grid gap-6 p-6 sm:p-10 lg:grid-cols-[1.4fr_1fr] lg:items-end">
          <div>
            <p className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-[11px] font-bold uppercase tracking-wider">
              <span className="relative flex h-2 w-2"><span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-green-400 opacity-75" /><span className="relative inline-flex h-2 w-2 rounded-full bg-green-400" /></span>
              Live · {data.length} cities
            </p>
            <h1 className="mt-4 text-[2rem] sm:text-5xl lg:text-6xl font-extrabold leading-[1.05]">India’s air,<br />right now.</h1>
            <p className="mt-3 max-w-lg text-sm sm:text-base text-white/70">Modelled AQI using the CPCB method. Tap any city for health advice, forecasts and dust planning.</p>
          </div>
          <div className="flex items-end gap-4 lg:justify-end">
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-white/60">Average city AQI</p>
              <p className="text-6xl sm:text-7xl font-extrabold leading-none"><CountUp value={average} /></p>
            </div>
            <span className="mb-2 rounded-full px-3 py-1 text-sm font-extrabold" style={{ backgroundColor: avgBand.color, color: avgBand.text }}>{avgBand.label}</span>
          </div>
        </div>
        <div className="relative border-t border-white/10 py-3">
          <CityTicker data={data} onSelect={selectCity} />
        </div>
      </motion.section>

      <div className="flex items-center justify-between gap-3">
        <SourceNote>Tap a city in the ticker or the cards below to switch.</SourceNote>
        <RefreshButton onClick={() => void refetch()} busy={isFetching} />
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 sm:gap-4">
        <StatCard label="Most polluted now" value={data[0].city.name} hint={`AQI ${data[0].aqi}`} icon={HeartPulse} />
        <StatCard label="Cleanest now" value={data[data.length - 1].city.name} hint={`AQI ${data[data.length - 1].aqi}`} icon={Wind} />
        <StatCard label="Above Satisfactory" value={above} unit={`of ${data.length}`} hint="Cities with AQI over 100" icon={Users} />
      </div>

      <CityCarousel title="Most polluted" subtitle="Highest AQI right now" data={data.slice(0, 10)} onSelect={selectCity} />
      <CityCarousel title="Breathing easiest" subtitle="Lowest AQI right now" data={cleanest} onSelect={selectCity} />

      <CategoryTiles />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Reveal className="lg:col-span-2">
          <Card className="h-105 sm:h-130 overflow-hidden p-1">
            <InteractiveMap center={[22.5937, 78.9629]} zoom={5} cities={data} onSelectCity={selectCity} />
          </Card>
        </Reveal>
        <Reveal delay={0.05}>
          <Card className="lg:h-130 flex flex-col">
            <CardHeader className="p-4"><CardTitle className="text-base">City ranking</CardTitle><CardDescription>Highest AQI first</CardDescription></CardHeader>
            <ol className="flex-1 overflow-y-auto p-2 max-h-96 lg:max-h-none">
              {data.map((item, i) => (
                <li key={item.city.id}>
                  <button onClick={() => selectCity(item.city.id)} className="press w-full flex items-center gap-3 px-2 py-2 rounded-xl hover:bg-accent text-left cursor-pointer">
                    <span className="w-5 text-xs font-bold text-muted-foreground">{i + 1}</span>
                    <span className="text-sm font-semibold text-foreground">{item.city.name}</span>
                    <span className="ml-auto"><AqiBadge aqi={item.aqi} showValue /></span>
                  </button>
                </li>
              ))}
            </ol>
          </Card>
        </Reveal>
      </div>

      <Reveal>
        <Card>
          <CardContent className="p-5">
            <h2 className="text-base font-extrabold mb-3">Cities by AQI category</h2>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
              {counts.map(({ band, count }) => (
                <div key={band.label} className="rounded-2xl border border-border p-3">
                  <span className="inline-block h-2.5 w-2.5 rounded-full mr-1.5" style={{ backgroundColor: band.color }} />
                  <span className="text-xs font-semibold text-muted-foreground">{band.label}</span>
                  <p className="text-2xl font-extrabold mt-1"><CountUp value={count} /></p>
                  <div className="mt-2 h-1.5 rounded-full bg-muted overflow-hidden">
                    <motion.div className="h-full rounded-full" style={{ backgroundColor: band.color }} initial={{ width: 0 }} whileInView={{ width: `${(count / data.length) * 100}%` }} viewport={{ once: true }} transition={{ duration: 1, ease: [0.16, 1, 0.3, 1] }} />
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </Reveal>

      <LearnPromo />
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
  const grap = grapStage(air.aqi);
  const trend = air.series.filter((_, i) => i % 2 === 0).map((p) => ({ time: p.label, AQI: p.aqi }));

  return (
    <div className="space-y-8 sm:space-y-10">
      <PageHeader eyebrow={selectedCity.state} title={`${selectedCity.name} air quality today`} description={`Updated ${formatUpdated(air.updatedAt)} IST. Modelled estimate using the CPCB AQI method.`} actions={<RefreshButton onClick={refetchAll} busy={isFetching} />} />

      <motion.div initial={{ opacity: 0, y: 24, scale: 0.98 }} animate={{ opacity: 1, y: 0, scale: 1 }} transition={{ ...SPRING, delay: 0.1 }}>
        <Card className="overflow-hidden">
          <div className="grid lg:grid-cols-[minmax(300px,1fr)_2fr]">
            <div className="relative overflow-hidden p-6 lg:p-8 flex flex-col items-center text-center" style={{ backgroundColor: band.color, color: band.text }}>
              <DustParticles count={12} />
              <p className="relative text-xs font-bold uppercase tracking-wider opacity-80">Air Quality Index</p>
              <div className="relative mt-3">
                <Gauge value={air.aqi} max={500} color="currentColor" size={220}>
                  <p className="text-6xl font-extrabold leading-none"><CountUp value={air.aqi} /></p>
                  <p className="mt-1 text-lg font-extrabold">{band.label}</p>
                </Gauge>
              </div>
              <p className="relative mt-3 text-sm font-semibold">Main pollutant: {main.label} ({main.name})</p>
              <div className="relative mt-3 flex flex-wrap justify-center gap-2">
                {grap && <span className="rounded-full bg-black/15 px-3 py-1 text-xs font-bold">GRAP Stage {grap.stage} level</span>}
                {air.atmosphere.usAqi != null && <span className="rounded-full bg-black/15 px-3 py-1 text-xs font-bold">US AQI {Math.round(air.atmosphere.usAqi)}</span>}
              </div>
            </div>
            <div className="p-6 lg:p-8 space-y-5">
              <div>
                <h2 className="text-xl font-extrabold">{band.health}</h2>
                <div className="mt-4"><AqiScale value={air.aqi} /></div>
              </div>
              <Stagger className="grid sm:grid-cols-2 gap-3">
                <StaggerItem className="rounded-2xl bg-muted p-4">
                  <p className="flex items-center gap-1.5 text-sm font-bold"><Users className="h-4 w-4" aria-hidden="true" /> Everyone</p>
                  <p className="mt-1 text-sm text-muted-foreground">{band.everyone}</p>
                </StaggerItem>
                <StaggerItem className="rounded-2xl bg-muted p-4">
                  <p className="flex items-center gap-1.5 text-sm font-bold"><HeartPulse className="h-4 w-4" aria-hidden="true" /> Children, older adults, asthma or heart disease</p>
                  <p className="mt-1 text-sm text-muted-foreground">{band.sensitive}</p>
                </StaggerItem>
              </Stagger>
              {grap && (
                <p className="text-xs text-muted-foreground">
                  In Delhi-NCR this AQI ({grap.range}) triggers GRAP Stage {grap.stage}. <Link to="/learn" className="font-bold text-foreground underline underline-offset-2">What that means</Link>
                </p>
              )}
            </div>
          </div>
        </Card>
      </motion.div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <StatCard label="PM2.5 (24 h)" value={Math.round(air.averages.pm25 ?? 0)} unit="µg/m³" hint="India limit: 60" />
        <StatCard label="PM10 (24 h)" value={Math.round(air.averages.pm10 ?? 0)} unit="µg/m³" hint="India limit: 100" />
        <StatCard label="Wind" icon={Wind} value={Math.round(weather.windSpeed)} unit="km/h" hint={`From ${compassPoint(weather.windDirection)}, gusts ${Math.round(weather.windGust)}`} />
        <StatCard label="Dust risk" icon={Truck} value={risk.level} hint={<span className="inline-flex items-center gap-1"><Droplets className="h-3 w-3" aria-hidden="true" /> Humidity {weather.humidity}%{window ? ` · best window ${window.hours} h` : ''}</span>} />
      </div>

      <AtmospherePanel air={air} weather={weather} />

      <section aria-label="Daily outlook" className="space-y-3">
        <h2 className="text-lg sm:text-xl font-extrabold">Daily outlook</h2>
        <Stagger className="snap-row -mx-3.5 px-3.5 sm:mx-0 sm:px-0 pb-1" stagger={0.05}>
          {air.daily.map((day, i) => {
            const b = getAqiBand(day.aqi);
            return (
              <StaggerItem key={day.date} className="w-32 sm:w-37.5">
                <div className="glass-panel rounded-[1.25rem] p-4">
                  <p className="text-xs font-bold text-muted-foreground">{i === 0 ? 'Today' : day.label}</p>
                  <p className="mt-2 text-3xl font-extrabold">{day.aqi}</p>
                  <span className="mt-2 inline-block rounded-full px-2 py-0.5 text-[11px] font-bold" style={{ backgroundColor: b.color, color: b.text }}>{b.label}</span>
                </div>
              </StaggerItem>
            );
          })}
        </Stagger>
      </section>

      <Reveal>
        <Card>
          <CardHeader className="p-5"><CardTitle className="text-base">AQI trend and forecast</CardTitle><CardDescription>Past 24 hours and the days ahead</CardDescription></CardHeader>
          <CardContent className="p-4"><TrendChart data={trend} xKey="time" dataKeys={['AQI']} colors={['#C98A1B']} type="area" references={[{ value: 100, label: 'Satisfactory limit', color: '#92D050' }, { value: 200, label: 'Poor starts', color: '#FF7A00' }]} /></CardContent>
        </Card>
      </Reveal>

      <Reveal>
        <Card className="h-95 sm:h-105 overflow-hidden p-1">
          <InteractiveMap center={[selectedCity.latitude, selectedCity.longitude]} zoom={selectedCity.zoom} cities={[{ city: selectedCity, aqi: air.aqi, dominant: air.dominant }]} industrialZones={industrialZones} truckRoutes={truckRoutes} windDirection={weather.windDirection} windSpeed={weather.windSpeed} />
        </Card>
      </Reveal>

      <CategoryTiles />

      <Reveal>
        <Link to="/recommendations" className="press glass-panel glass-panel-hover flex items-center gap-4 rounded-3xl p-5">
          <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-highlight text-highlight-foreground"><Truck className="h-6 w-6" /></span>
          <span className="min-w-0">
            <span className="block font-extrabold">Today’s action plan for {selectedCity.name}</span>
            <span className="block text-sm text-muted-foreground">Steps for the public, haulage teams and site managers</span>
          </span>
          <ChevronRight className="ml-auto h-5 w-5 shrink-0" />
        </Link>
      </Reveal>
      <SourceNote>AQI uses the CPCB method on CAMS model data via Open-Meteo. US AQI, dust, haze, mixing height and soil moisture come from the same services and are shown for context only.</SourceNote>
    </div>
  );
};

export const Dashboard: React.FC = () => {
  const { isIndiaOverview } = useLocationContext();
  if (isIndiaOverview) return <IndiaOverview />;
  return <CityDataGate>{(data) => <CityOverview data={data} />}</CityDataGate>;
};

export default Dashboard;
