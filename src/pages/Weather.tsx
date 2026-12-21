import React from 'react';
import { CloudRain, Droplets, Eye, Gauge, Layers, Sun, Sunrise, Thermometer, Wind } from 'lucide-react';
import { AtmospherePanel } from '../components/AtmospherePanel';
import { formatClock } from '../utils/atmosphere';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/Card';
import { TrendChart } from '../components/charts/DashboardCharts';
import { CityDataGate, PageHeader, RefreshButton, SourceNote, StatCard } from '../components/common';
import { formatUpdated } from '../utils/format';
import { useLocationContext } from '../context/locationStore';
import { compassPoint, dustRisk } from '../utils/alerts';

const uvLabel = (uv: number) => (uv < 3 ? 'Low' : uv < 6 ? 'Moderate' : uv < 8 ? 'High' : uv < 11 ? 'Very high' : 'Extreme');

export const Weather: React.FC = () => {
  const { selectedCity } = useLocationContext();
  return (
    <div className="space-y-6">
      <CityDataGate>
        {({ air, weather, forecast, hourly, refetchAll, isFetching }) => {
          const chart = hourly.slice(0, 48).filter((_, i) => i % 2 === 0).map((h) => ({ time: h.label, 'Wind (km/h)': Math.round(h.windSpeed), 'Humidity (%)': h.humidity }));
          const mixing = hourly.slice(0, 48).filter((h) => h.mixingHeight != null).map((h) => ({ time: h.label, 'Mixing height (m)': Math.round(h.mixingHeight as number) }));
          const downwind = compassPoint((weather.windDirection + 180) % 360);
          return (
            <>
              <PageHeader eyebrow="Weather" title={`${selectedCity.name} weather and dust conditions`} description={`${weather.condition}, updated ${formatUpdated(weather.timestamp)} IST. Wind and moisture decide how far dust travels.`} actions={<RefreshButton onClick={refetchAll} busy={isFetching} />} />
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                <StatCard label="Temperature" icon={Thermometer} value={`${Math.round(weather.temperature)}°C`} hint={`Feels like ${Math.round(weather.feelsLike)}°C`} />
                <StatCard label="Humidity" icon={Droplets} value={`${weather.humidity}%`} hint={weather.humidity < 45 ? 'Dry: dust lifts easily' : 'Moist air helps settle dust'} />
                <StatCard label="Wind" icon={Wind} value={Math.round(weather.windSpeed)} unit="km/h" hint={`Gusts to ${Math.round(weather.windGust)} km/h`} />
                <StatCard label="Dust travels toward" icon={Wind} value={downwind} hint={`Wind from ${compassPoint(weather.windDirection)} (${weather.windDirection}°)`} />
                <StatCard label="Visibility" icon={Eye} value={weather.visibility.toFixed(1)} unit="km" />
                <StatCard label="Rain chance today" icon={CloudRain} value={`${weather.rainProbability}%`} hint={`${weather.precipitation} mm now`} />
                <StatCard label="UV index" icon={Sun} value={weather.uvIndex.toFixed(1)} hint={uvLabel(weather.uvIndex)} />
                <StatCard label="Pressure" icon={Gauge} value={Math.round(weather.pressure)} unit="hPa" />
                {forecast[0] && <StatCard label="Sunrise / sunset" icon={Sunrise} value={`${formatClock(forecast[0].sunrise)} · ${formatClock(forecast[0].sunset)}`} hint="Pollution often peaks after sunset as the air settles" />}
                {weather.mixingHeight != null && <StatCard label="Mixing height" icon={Layers} value={Math.round(weather.mixingHeight)} unit="m" hint="Height through which pollution can spread" />}
              </div>
              <AtmospherePanel air={air} weather={weather} />
              {mixing.length > 0 && (
                <Card>
                  <CardHeader className="p-5"><CardTitle className="text-base">How high pollution can mix, next 48 hours</CardTitle><CardDescription>A low ceiling at night and in winter traps smoke and dust near the ground</CardDescription></CardHeader>
                  <CardContent className="p-4"><TrendChart data={mixing} xKey="time" dataKeys={['Mixing height (m)']} colors={['#C98A1B']} units={[' m']} type="area" /></CardContent>
                </Card>
              )}
              <Card>
                <CardHeader className="p-5"><CardTitle className="text-base">7-day outlook</CardTitle><CardDescription>Dust risk combines each day’s peak wind, humidity and rain</CardDescription></CardHeader>
                <div className="overflow-x-auto">
                  <table className="w-full min-w-180 text-sm">
                    <thead><tr className="border-b border-border text-left text-xs text-muted-foreground">
                      {['Day', 'Conditions', 'High / Low', 'Peak wind', 'Humidity', 'Rain', 'Dust risk'].map((h) => <th key={h} className="p-4 font-semibold">{h}</th>)}
                    </tr></thead>
                    <tbody className="divide-y divide-border">
                      {forecast.map((d) => {
                        const risk = dustRisk(d.windSpeedMax, d.humidityAvg, d.rainTotal);
                        return (
                          <tr key={d.date}>
                            <td className="p-4 font-semibold whitespace-nowrap">{d.label}</td>
                            <td className="p-4">{d.condition}</td>
                            <td className="p-4">{Math.round(d.tempMax)}° / {Math.round(d.tempMin)}°</td>
                            <td className="p-4 whitespace-nowrap">{Math.round(d.windSpeedMax)} km/h {compassPoint(d.windDirection)}</td>
                            <td className="p-4">{d.humidityAvg}%</td>
                            <td className="p-4 whitespace-nowrap">{d.rainProbability}% · {d.rainTotal.toFixed(1)} mm</td>
                            <td className="p-4 font-semibold">{risk.level}</td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </Card>
              <Card>
                <CardHeader className="p-5"><CardTitle className="text-base">Next 48 hours</CardTitle><CardDescription>High wind with low humidity is the worst combination for dust</CardDescription></CardHeader>
                <CardContent className="p-4"><TrendChart data={chart} xKey="time" dataKeys={['Wind (km/h)', 'Humidity (%)']} colors={['#8A6D3B', '#1565C0']} type="line" /></CardContent>
              </Card>
              <SourceNote>Weather forecast from Open-Meteo. Dust risk is a DustShield screening score, explained on the Data &amp; Methods page.</SourceNote>
            </>
          );
        }}
      </CityDataGate>
    </div>
  );
};

export default Weather;
