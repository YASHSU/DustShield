import React from 'react';
import { CloudFog, Layers, Mountain, Sprout } from 'lucide-react';
import { Card, CardContent } from './ui/Card';
import { Stagger, StaggerItem } from './motion';
import { AirQualityReading, WeatherData } from '../types';
import { desertDust, hazeLevel, Indicator, topsoilDryness, TONE_STYLE, ventilationIndex } from '../utils/atmosphere';

interface Tile {
  title: string;
  icon: React.ElementType;
  indicator: Indicator | null;
  value: (i: Indicator) => string;
  unit: string;
}

/** Four screening indicators that explain why air is clearing or getting worse. */
export const AtmospherePanel: React.FC<{ air: AirQualityReading; weather: WeatherData }> = ({ air, weather }) => {
  const tiles: Tile[] = [
    { title: 'Dispersion', icon: Layers, indicator: ventilationIndex(weather.mixingHeight, weather.windSpeed), value: (i) => i.value.toLocaleString('en-IN'), unit: 'm²/s' },
    { title: 'Haze overhead', icon: CloudFog, indicator: hazeLevel(air.atmosphere.aod), value: (i) => i.value.toFixed(2), unit: 'AOD' },
    { title: 'Desert dust', icon: Mountain, indicator: desertDust(air.atmosphere.dust), value: (i) => Math.round(i.value).toString(), unit: 'µg/m³' },
    { title: 'Topsoil', icon: Sprout, indicator: topsoilDryness(weather.soilMoisture), value: (i) => i.value.toFixed(2), unit: 'm³/m³' },
  ];
  const shown = tiles.filter((t) => t.indicator);
  if (!shown.length) return null;

  return (
    <section aria-label="Atmosphere today" className="space-y-3">
      <div className="flex items-end justify-between gap-2">
        <div>
          <h2 className="text-lg sm:text-xl font-extrabold">Atmosphere today</h2>
          <p className="text-xs sm:text-sm text-muted-foreground">Why pollution is building up or clearing right now</p>
        </div>
        <span className="rounded-full bg-highlight/20 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider">New</span>
      </div>
      <Stagger className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        {shown.map(({ title, icon: Icon, indicator, value, unit }) => {
          const i = indicator as Indicator;
          return (
            <StaggerItem key={title} className="h-full">
              <Card className="glass-panel-hover h-full">
                <CardContent className="p-4 sm:p-5 flex h-full flex-col">
                  <div className="flex items-center justify-between gap-2">
                    <span className="grid h-9 w-9 place-items-center rounded-xl bg-muted"><Icon className="h-4.5 w-4.5" aria-hidden="true" /></span>
                    <span className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${TONE_STYLE[i.tone]}`}>{i.label}</span>
                  </div>
                  <p className="mt-3 text-xs font-semibold text-muted-foreground">{title}</p>
                  <p className="text-xl sm:text-2xl font-extrabold">{value(i)} <span className="text-xs font-semibold text-muted-foreground">{unit}</span></p>
                  <p className="mt-1 text-xs text-muted-foreground leading-relaxed">{i.note}</p>
                </CardContent>
              </Card>
            </StaggerItem>
          );
        })}
      </Stagger>
    </section>
  );
};

export default AtmospherePanel;
