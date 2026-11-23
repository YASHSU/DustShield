import React, { useEffect } from 'react';
import { MapContainer, TileLayer, Marker, Popup, Polyline, CircleMarker, useMap } from 'react-leaflet';
import L from 'leaflet';
import { CityAqi, IndustrialZone, RouteDetails } from '../../types';
import { AQI_BANDS, getAqiBand, getPollutant } from '../../constants/airQuality';
import { compassPoint } from '../../utils/alerts';

const aqiIcon = (aqi: number, size: number) => {
  const band = getAqiBand(aqi);
  return L.divIcon({
    html: `<div class="aqi-marker" style="width:${size}px;height:${size}px;background:${band.color};color:${band.text}">${aqi}</div>`,
    className: '',
    iconSize: [size, size],
    iconAnchor: [size / 2, size / 2],
  });
};

const pointIcon = (label: string, color: string) => L.divIcon({
  html: `<div class="aqi-marker" style="width:26px;height:26px;background:${color};color:#fff">${label}</div>`,
  className: '',
  iconSize: [26, 26],
  iconAnchor: [13, 13],
});

export interface MapNavRoute {
  id: string;
  coordinates: [number, number][];
  active: boolean;
}

const FitRoute: React.FC<{ route?: MapNavRoute }> = ({ route }) => {
  const map = useMap();
  useEffect(() => {
    if (route?.coordinates.length) map.fitBounds(L.latLngBounds(route.coordinates), { padding: [36, 36] });
  }, [map, route]);
  return null;
};

interface InteractiveMapProps {
  center: [number, number];
  zoom: number;
  cities?: CityAqi[];
  industrialZones?: IndustrialZone[];
  truckRoutes?: RouteDetails[];
  windDirection?: number;
  windSpeed?: number;
  onSelectCity?: (cityId: string) => void;
  navRoutes?: MapNavRoute[];
  navFrom?: [number, number];
  navTo?: [number, number];
  onSelectNavRoute?: (id: string) => void;
}

export const InteractiveMap: React.FC<InteractiveMapProps> = ({
  center, zoom, cities = [], industrialZones = [], truckRoutes = [], windDirection, windSpeed,
  onSelectCity, navRoutes = [], navFrom, navTo, onSelectNavRoute,
}) => {
  const ordered = [...navRoutes].sort((a, b) => Number(a.active) - Number(b.active));
  const activeRoute = navRoutes.find((r) => r.active);

  return (
    <div className="relative h-full w-full overflow-hidden rounded-xl z-10">
      <MapContainer key={`${center[0]}-${center[1]}-${zoom}`} center={center} zoom={zoom} style={{ height: '100%', width: '100%' }}>
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
          maxZoom={19}
        />
        <FitRoute route={activeRoute} />

        {truckRoutes.map((route) => (
          <Polyline key={route.id} positions={route.coordinates} pathOptions={{ color: '#8A6D3B', weight: 3, opacity: 0.75, dashArray: '7 7' }}>
            <Popup><strong>{route.name}</strong><br />Typical cargo: {route.cargo}</Popup>
          </Polyline>
        ))}

        {industrialZones.map((zone) => (
          <CircleMarker key={zone.id} center={zone.coordinates} radius={8} pathOptions={{ color: '#26251F', fillColor: '#8A6D3B', fillOpacity: 0.85, weight: 2 }}>
            <Popup><strong>{zone.name}</strong><br />{zone.type}<br />{zone.description}</Popup>
          </CircleMarker>
        ))}

        {cities.map(({ city, aqi, dominant }) => (
          <Marker key={city.id} position={[city.latitude, city.longitude]} icon={aqiIcon(aqi, 34)}>
            <Popup>
              <strong>{city.name}, {city.state}</strong><br />
              AQI {aqi} · {getAqiBand(aqi).label}<br />
              Main pollutant: {getPollutant(dominant).label}
              {onSelectCity && (
                <>
                  <br />
                  <button type="button" className="mt-1 font-semibold underline cursor-pointer" onClick={() => onSelectCity(city.id)}>View city details</button>
                </>
              )}
            </Popup>
          </Marker>
        ))}

        {ordered.map((route) => (
          <Polyline
            key={route.id}
            positions={route.coordinates}
            pathOptions={{ color: route.active ? '#1565C0' : '#6B7280', weight: route.active ? 6 : 4, opacity: route.active ? 0.95 : 0.6 }}
            eventHandlers={{ click: () => onSelectNavRoute?.(route.id) }}
          />
        ))}
        {navFrom && <Marker position={navFrom} icon={pointIcon('A', '#1565C0')} />}
        {navTo && <Marker position={navTo} icon={pointIcon('B', '#C62828')} />}
      </MapContainer>

      <div className="absolute bottom-6 left-3 z-[400] glass-panel rounded-lg p-2.5 text-[11px] space-y-1">
        <p className="font-semibold text-foreground">AQI</p>
        {AQI_BANDS.map((b) => (
          <div key={b.label} className="flex items-center gap-1.5 text-muted-foreground">
            <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: b.color }} />
            {b.label} <span className="opacity-75">{b.min}–{b.max}</span>
          </div>
        ))}
      </div>

      {windSpeed != null && windDirection != null && (
        <div className="absolute top-3 right-3 z-[400] glass-panel rounded-lg px-3 py-2 flex items-center gap-2 text-xs">
          {/* Meteorological direction is where wind comes FROM; the arrow shows where dust travels. */}
          <span className="inline-block text-base leading-none" style={{ transform: `rotate(${(windDirection + 180) % 360}deg)` }} aria-hidden="true">↑</span>
          <span className="text-foreground font-semibold">{Math.round(windSpeed)} km/h from {compassPoint(windDirection)}</span>
        </div>
      )}
    </div>
  );
};

export default InteractiveMap;
