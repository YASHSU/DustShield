import React, { useMemo, useState } from 'react';
import { Navigation } from 'lucide-react';
import { Card, CardContent } from '../components/ui/Card';
import { InteractiveMap } from '../components/map/InteractiveMap';
import { RatedRoute, RoutePlanner } from '../components/map/RoutePlanner';
import { PageHeader, SourceNote } from '../components/common';
import { Place } from '../api/navigationService';
import { useLocationContext } from '../context/LocationContext';
import { useEnvironmentalData, useIndiaOverviewAQI } from '../hooks/useEnvironmentalData';

export const MapPage: React.FC = () => {
  const { selectedCity, isIndiaOverview, industrialZones, truckRoutes, selectCity } = useLocationContext();
  const { air, weather } = useEnvironmentalData();
  const { data: indiaCities = [] } = useIndiaOverviewAQI();
  const [routes, setRoutes] = useState<RatedRoute[]>([]);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [points, setPoints] = useState<{ from: Place | null; to: Place | null }>({ from: null, to: null });

  const center: [number, number] = [selectedCity.latitude, selectedCity.longitude];
  const zoom = isIndiaOverview ? 5 : selectedCity.zoom;
  const cities = isIndiaOverview
    ? indiaCities
    : indiaCities.filter((c) => c.city.id !== selectedCity.id).concat(air ? [{ city: selectedCity, aqi: air.aqi, dominant: air.dominant }] : []);

  const navRoutes = useMemo(
    () => routes.map((r) => ({ id: r.id, coordinates: r.coordinates, active: r.id === activeId })),
    [routes, activeId],
  );

  return (
    <div className="space-y-6">
      <PageHeader eyebrow="Map & Directions" title={isIndiaOverview ? 'India air quality map' : `${selectedCity.name} map and directions`} description="Explore city AQI, then find a driving route and compare the air quality along each option." />
      <div className="grid grid-cols-1 lg:grid-cols-[360px_1fr] gap-6">
        <Card className="lg:max-h-[640px] lg:overflow-y-auto">
          <CardContent className="p-5 space-y-4">
            <h2 className="flex items-center gap-2 text-base font-semibold"><Navigation className="h-4 w-4" aria-hidden="true" /> Get directions</h2>
            <RoutePlanner
              routes={routes}
              activeId={activeId}
              onSelect={setActiveId}
              onRoutes={(next, from, to) => {
                setRoutes(next);
                setActiveId(next[0]?.id ?? null);
                setPoints({ from, to });
              }}
            />
          </CardContent>
        </Card>
        <Card className="h-[520px] lg:h-[640px] overflow-hidden p-1">
          <InteractiveMap
            center={center}
            zoom={zoom}
            cities={cities}
            industrialZones={industrialZones}
            truckRoutes={truckRoutes}
            windDirection={weather?.windDirection}
            windSpeed={weather?.windSpeed}
            onSelectCity={selectCity}
            navRoutes={navRoutes}
            navFrom={points.from ? [points.from.lat, points.from.lng] : undefined}
            navTo={points.to ? [points.to.lat, points.to.lng] : undefined}
            onSelectNavRoute={setActiveId}
          />
        </Card>
      </div>
      <SourceNote>
        Maps © OpenStreetMap contributors. Place search by Photon, routing by OSRM. Times are for cars and ignore live traffic and truck restrictions, so check local rules before dispatching heavy vehicles. Route AQI is sampled at five points.
      </SourceNote>
    </div>
  );
};

export default MapPage;
