import React from 'react';
import { Card, CardHeader, CardTitle, CardContent, CardDescription } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';
import { FetchingIndicator } from '../components/ui/FetchingIndicator';
import { TrendChart } from '../components/charts/DashboardCharts';
import { Car, Clock, Navigation, RefreshCw, Layers, AlertTriangle } from 'lucide-react';
import { useLocationContext } from '../context/LocationContext';
import { useEnvironmentalData } from '../hooks/useEnvironmentalData';

export const Traffic: React.FC = () => {
  const { selectedCity, isIndiaOverview, truckRoutes } = useLocationContext();
  const regionLabel = isIndiaOverview ? 'India (Metro Average)' : `${selectedCity.name}, ${selectedCity.state}`;
  const { traffic, isInitialLoading, isFetching, refetchTraffic } = useEnvironmentalData();

  if (isInitialLoading || !traffic) {
    return (
      <div className="shimmer h-[600px] border border-border bg-muted/80 rounded-xl" />
    );
  }

  // Mock hourly congestion predictions for Recharts (coal vs aggregate transport loads)
  const peakPredictions = [
    { hour: '06:00', Congestion: 25, 'Heavy Vehicles': 110 },
    { hour: '08:00', Congestion: 65, 'Heavy Vehicles': 340 }, // Peak
    { hour: '10:00', Congestion: 78, 'Heavy Vehicles': 450 }, // Peak
    { hour: '12:00', Congestion: 45, 'Heavy Vehicles': 220 },
    { hour: '14:00', Congestion: 52, 'Heavy Vehicles': 280 },
    { hour: '16:00', Congestion: 60, 'Heavy Vehicles': 310 },
    { hour: '18:00', Congestion: 85, 'Heavy Vehicles': 480 }, // Evening Peak
    { hour: '20:00', Congestion: 72, 'Heavy Vehicles': 410 },
    { hour: '22:00', Congestion: 38, 'Heavy Vehicles': 290 },
    { hour: '02:00', Congestion: 20, 'Heavy Vehicles': 320 }  // Night hauling bypass peaks
  ];

  return (
    <div className="space-y-6">
      <FetchingIndicator show={isFetching} />
      {/* Synchronization Header */}
      <Card className="glass-panel">
        <CardContent className="p-4 flex justify-between items-center">
          <div className="space-y-1">
            <h2 className="text-lg font-bold text-foreground leading-none m-0">Traffic Telemetry — {regionLabel}</h2>
            <p className="text-xs text-muted-foreground">Monitoring vehicle density and congestion across {isIndiaOverview ? 'major Indian metros' : `${selectedCity.name} transit corridors`}.</p>
          </div>
          <button
            onClick={() => refetchTraffic()}
            className="p-2.5 rounded-lg bg-card border border-border hover:bg-accent text-muted-foreground hover:text-foreground cursor-pointer transition-all"
          >
            <RefreshCw className="h-4 w-4" />
          </button>
        </CardContent>
      </Card>

      {/* Main KPI Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Congestion Meter */}
        <Card className="glass-panel">
          <CardContent className="p-6 flex items-center justify-between">
            <div className="space-y-2">
              <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">Congestion Index</span>
              <h3 className="text-3xl font-extrabold font-mono text-foreground leading-none m-0">
                {traffic.congestionLevel}%
              </h3>
              <Badge variant={traffic.congestionLevel > 65 ? 'destructive' : 'success'}>
                {traffic.status} Flow
              </Badge>
            </div>
            <div className="h-12 w-12 rounded-xl bg-primary/10 border border-primary/20 flex items-center justify-center text-primary">
              <Layers className="h-6 w-6" />
            </div>
          </CardContent>
        </Card>

        {/* Speed Card */}
        <Card className="glass-panel">
          <CardContent className="p-6 flex items-center justify-between">
            <div className="space-y-2">
              <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">Avg Vehicle Speed</span>
              <h3 className="text-3xl font-extrabold font-mono text-foreground leading-none m-0">
                {traffic.averageSpeed} <span className="text-xs font-semibold text-muted-foreground">km/h</span>
              </h3>
              <span className="text-[10px] text-muted-foreground">Slowing down increases local emissions</span>
            </div>
            <div className="h-12 w-12 rounded-xl bg-primary/10 border border-primary/20 flex items-center justify-center text-primary">
              <Clock className="h-6 w-6" />
            </div>
          </CardContent>
        </Card>

        {/* Heavy Vehicle Density */}
        <Card className="glass-panel">
          <CardContent className="p-6 flex items-center justify-between">
            <div className="space-y-2">
              <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">Heavy Hauler Density</span>
              <h3 className="text-3xl font-extrabold font-mono text-foreground leading-none m-0">
                {traffic.heavyVehicleDensity} <span className="text-xs font-semibold text-muted-foreground">units/km</span>
              </h3>
              <span className="text-[10px] text-red-600 dark:text-red-400 font-bold uppercase">Estimated heavy vehicle haulers</span>
            </div>
            <div className="h-12 w-12 rounded-xl bg-red-500/10 border border-red-500/20 flex items-center justify-center text-red-500">
              <Car className="h-6 w-6" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Corridor Segment Breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Route Details Panel */}
        <Card className="lg:col-span-2 glass-panel">
          <CardHeader>
            <CardTitle>{truckRoutes.length > 0 ? 'Corridor Segments Breakdown' : 'Regional Route Overview'}</CardTitle>
            <CardDescription>
              {truckRoutes.length > 0
                ? 'Sensor tracking across critical transport corridors and junctions.'
                : `Traffic density estimates for ${selectedCity.name}. Detailed route data available for industrial corridors.`}
            </CardDescription>
          </CardHeader>
          <CardContent className="p-0">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="border-b border-border text-muted-foreground font-bold">
                    <th className="p-4 uppercase tracking-wider">Corridor Path</th>
                    <th className="p-4 uppercase tracking-wider text-center">Daily Trucks</th>
                    <th className="p-4 uppercase tracking-wider text-center">Avg Speed</th>
                    <th className="p-4 uppercase tracking-wider text-center">Congestion</th>
                    <th className="p-4 uppercase tracking-wider text-right">Risk Score</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5 font-medium">
                  {truckRoutes.length > 0 ? truckRoutes.map((route) => (
                    <tr key={route.id} className="hover:bg-accent transition-colors">
                      <td className="p-4 flex items-center gap-2.5">
                        <Navigation className="h-4 w-4 text-primary" />
                        <span>{route.name}</span>
                      </td>
                      <td className="p-4 text-center font-mono font-bold text-foreground">{route.heavyTruckCount}</td>
                      <td className="p-4 text-center font-mono font-semibold">{route.averageSpeed} km/h</td>
                      <td className="p-4 text-center font-mono">
                        <span className={`px-2 py-0.5 rounded ${
                          route.congestion > 60 ? 'bg-red-500/10 text-red-500' : 'bg-secondary/10 text-secondary'
                        }`}>{route.congestion}%</span>
                      </td>
                      <td className="p-4 text-right font-mono font-extrabold">
                        <span style={{ color: route.dustRiskScore > 75 ? '#EF4444' : '#00E5FF' }}>
                          {route.dustRiskScore}/100
                        </span>
                      </td>
                    </tr>
                  )) : (
                    <tr>
                      <td colSpan={5} className="p-8 text-center text-muted-foreground">
                        Select a city with detailed corridor data (e.g. Raipur–Bhilai) for route-level breakdown, or view aggregate traffic metrics above for {selectedCity.name}.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>

        {/* Warning Indicator */}
        <Card className="glass-panel flex flex-col justify-between">
          <CardHeader>
            <CardTitle>Bypass Advisories</CardTitle>
            <CardDescription>Live traffic directives for heavy transportation units.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="p-4 rounded-xl border border-red-500/20 bg-red-500/5 text-xs text-red-500 flex items-start gap-3">
              <AlertTriangle className="h-5 w-5 shrink-0" />
              <div>
                <p className="font-bold m-0 leading-none">{selectedCity.name} Congestion Alert</p>
                <p className="m-0 mt-1.5 leading-relaxed text-muted-foreground">
                  {traffic.congestionLevel > 65
                    ? `Severe congestion detected in ${selectedCity.name}. Average speeds at ${traffic.averageSpeed} km/h increase idle emissions and PM10 resuspension.`
                    : `Traffic flow in ${selectedCity.name} is ${traffic.status.toLowerCase()}. Monitor peak hours between 08:00–11:00 and 17:00–21:00.`}
                </p>
              </div>
            </div>

            <div className="p-4 rounded-xl border border-yellow-500/20 bg-yellow-500/5 text-xs text-yellow-800 dark:text-yellow-400 flex items-start gap-3">
              <Clock className="h-5 w-5 shrink-0" />
              <div>
                <p className="font-bold m-0 leading-none">{selectedCity.name} Transit Advisory</p>
                <p className="m-0 mt-1.5 leading-relaxed text-muted-foreground">
                  Heavy vehicle density at {traffic.heavyVehicleDensity} units/km. Consider alternate routes during peak congestion windows to reduce dust exposure in residential areas.
                </p>
              </div>
            </div>
          </CardContent>
          <CardContent className="pt-0 pb-6">
            <div className="p-3 rounded-lg bg-muted border border-border text-[10px] text-muted-foreground flex justify-between items-center font-bold">
              <span>Next Peak Hour Cycle:</span>
              <span className="text-yellow-700 dark:text-yellow-400 font-mono">17:00 - 20:30 (High Density)</span>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Predictor Chart */}
      <Card className="glass-panel">
        <CardHeader>
          <CardTitle>Temporal Peak Predictor</CardTitle>
          <CardDescription>Expected congestion indexes and heavy vehicle load distributions over a 24-hour cycle.</CardDescription>
        </CardHeader>
        <CardContent className="pt-0">
          <TrendChart
            data={peakPredictions}
            xKey="hour"
            dataKeys={['Congestion', 'Heavy Vehicles']}
            colors={['#EF4444', '#00E5FF']}
            units={['%', ' units']}
            type="area"
          />
        </CardContent>
      </Card>
    </div>
  );
};
export default Traffic;
