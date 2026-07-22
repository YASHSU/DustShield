import React, { useState } from 'react';
import { Card, CardHeader, CardTitle, CardContent, CardDescription } from '../components/ui/Card';
import { InteractiveMap } from '../components/map/InteractiveMap';
import { Layers, MapPin } from 'lucide-react';
import { Badge } from '../components/ui/Badge';
import { FetchingIndicator } from '../components/ui/FetchingIndicator';
import { useLocationContext } from '../context/LocationContext';
import { useEnvironmentalData, useIndiaOverviewAQI } from '../hooks/useEnvironmentalData';

export const MapPage: React.FC = () => {
  const { selectedCity, isIndiaOverview, stations, industrialZones, truckRoutes } = useLocationContext();
  const { weather, aqiList, isInitialLoading, isFetching } = useEnvironmentalData();
  const { data: indiaCityAQI = [] } = useIndiaOverviewAQI();
  const [selectedStationIndex, setSelectedStationIndex] = useState<number | null>(0);

  const lat = isIndiaOverview ? 22.5937 : selectedCity.latitude;
  const lng = isIndiaOverview ? 78.9629 : selectedCity.longitude;
  const mapCenter: [number, number] = [lat, lng];
  const mapZoom = isIndiaOverview ? 5 : selectedCity.zoom;
  const regionLabel = isIndiaOverview ? 'All India' : `${selectedCity.name}, ${selectedCity.state}`;

  const handleSelectStation = (stationId: string) => {
    const idx = aqiList.findIndex((st) => st.stationId === stationId || st.stationName.includes(stationId));
    if (idx !== -1) setSelectedStationIndex(idx);
  };

  if (isInitialLoading || aqiList.length === 0 || !weather) {
    return (
      <div className="shimmer h-[600px] border border-border bg-muted/80 rounded-xl" />
    );
  }

  const selectedStation = selectedStationIndex !== null ? aqiList[selectedStationIndex] : null;

  return (
    <div className="space-y-6">
      <FetchingIndicator show={isFetching} />
      <Card className="glass-panel">
        <CardContent className="p-4 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div className="space-y-1">
            <h2 className="text-lg font-bold text-foreground leading-none m-0">
              {isIndiaOverview ? 'India Pollution GIS Map' : `${selectedCity.name} Pollution Map`}
            </h2>
            <p className="text-xs text-muted-foreground">
              {isIndiaOverview
                ? 'National spatial layer showing air quality across Indian cities with monitoring data.'
                : `Interactive map for ${regionLabel} — factories, stations, and transport routes where data is available.`}
            </p>
          </div>
          <div className="flex flex-wrap gap-2 text-xs font-semibold text-muted-foreground">
            <span className="flex items-center gap-1.5 bg-muted/60 border border-border px-2.5 py-1 rounded-md">
              <span className="h-2 w-2 rounded-full bg-cyan-400"></span> Stations Active
            </span>
            <span className="flex items-center gap-1.5 bg-muted/60 border border-border px-2.5 py-1 rounded-md">
              <span className="h-2 w-2 rounded-full bg-yellow-500 animate-pulse"></span> Live Data
            </span>
            <span className="flex items-center gap-1.5 bg-muted/60 border border-border px-2.5 py-1 rounded-md">
              <span className="h-2 w-2 rounded-full bg-red-600"></span> Pollution Hotspots
            </span>
          </div>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        <div className="lg:col-span-3 h-[520px] rounded-xl overflow-hidden shadow-2xl relative border border-border">
          <InteractiveMap
            center={mapCenter}
            zoom={mapZoom}
            stations={stations}
            industrialZones={isIndiaOverview ? [] : industrialZones}
            truckRoutes={isIndiaOverview ? [] : truckRoutes}
            aqiReadings={aqiList}
            windDirection={weather.windDirection}
            windSpeed={weather.windSpeed}
            selectedStation={selectedStation?.stationName}
            onSelectStation={handleSelectStation}
            isIndiaOverview={isIndiaOverview}
            indiaCityAQI={indiaCityAQI}
          />
        </div>

        <div className="space-y-6">
          <Card className="glass-panel h-[520px] flex flex-col justify-between">
            <CardHeader className="pb-3">
              <CardTitle className="flex items-center gap-1.5 text-sm">
                <MapPin className="h-4.5 w-4.5 text-primary" /> Station Inspector
              </CardTitle>
              <CardDescription>
                {isIndiaOverview
                  ? 'Select a city from the header to inspect regional stations.'
                  : 'Click any station marker on the map to review real-time parameters.'}
              </CardDescription>
            </CardHeader>

            <CardContent className="flex-1 overflow-y-auto space-y-4 pr-1">
              {selectedStation && !isIndiaOverview ? (
                <div className="space-y-4 animate-fade-in">
                  <div>
                    <h3 className="text-sm font-bold text-foreground leading-snug">{selectedStation.stationName}</h3>
                    <span className="text-[10px] text-muted-foreground font-mono">Sync: {selectedStation.timestamp}</span>
                  </div>
                  <div className="p-4 rounded-xl border border-border bg-muted/40 flex items-center justify-between">
                    <div>
                      <span className="text-[9px] font-bold text-muted-foreground uppercase tracking-widest leading-none">Regional AQI</span>
                      <h4 className="text-3xl font-extrabold font-mono text-foreground mt-1 leading-none">{selectedStation.aqi}</h4>
                    </div>
                    <Badge variant={selectedStation.aqi > 200 ? 'destructive' : selectedStation.aqi > 100 ? 'warning' : 'success'}>
                      {selectedStation.status}
                    </Badge>
                  </div>
                  <div className="space-y-2.5 pt-2 border-t border-border">
                    <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">Pollutants Breakdown</span>
                    <div className="flex justify-between items-center text-xs">
                      <span className="text-muted-foreground">PM10 (Dust):</span>
                      <span className="font-mono text-foreground font-bold">{Math.round(selectedStation.pollutants.pm10)} µg/m³</span>
                    </div>
                    <div className="flex justify-between items-center text-xs">
                      <span className="text-muted-foreground">PM2.5 (Fine):</span>
                      <span className="font-mono text-foreground font-bold">{Math.round(selectedStation.pollutants.pm25)} µg/m³</span>
                    </div>
                    <div className="flex justify-between items-center text-xs">
                      <span className="text-muted-foreground">NO2:</span>
                      <span className="font-mono text-foreground font-bold">{Math.round(selectedStation.pollutants.no2)} µg/m³</span>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="h-full flex items-center justify-center text-xs text-muted-foreground text-center py-20">
                  {isIndiaOverview
                    ? 'India overview mode — pick a city from the 🇮🇳 selector to view station-level data.'
                    : 'Select a monitoring node from the map to load telemetry details.'}
                </div>
              )}
            </CardContent>

            <CardContent className="pt-4 border-t border-border pb-6">
              <div className="p-3 rounded-lg border border-border bg-muted text-[9px] text-muted-foreground space-y-1.5">
                <p className="font-bold text-foreground uppercase tracking-wider flex items-center gap-1">
                  <Layers className="h-3.5 w-3.5 text-primary" /> Active Layers
                </p>
                <div className="flex justify-between"><span>OpenAQ Ambient:</span><span className="text-emerald-400 font-bold">Enabled</span></div>
                <div className="flex justify-between"><span>Open-Meteo Weather:</span><span className="text-emerald-400 font-bold">Enabled</span></div>
                <div className="flex justify-between"><span>OSM Base Layer:</span><span className="text-emerald-400 font-bold">Enabled</span></div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default MapPage;
