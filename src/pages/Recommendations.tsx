import React, { useState, useEffect } from 'react';
import { Card, CardContent } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { FetchingIndicator } from '../components/ui/FetchingIndicator';
import { Recommendation } from '../types';
import { RefreshCw, Play, AlertCircle } from 'lucide-react';
import { useToast } from '../components/ui/Toast';
import { useLocationContext } from '../context/LocationContext';
import { useEnvironmentalData } from '../hooks/useEnvironmentalData';

export const Recommendations: React.FC = () => {
  const { toast } = useToast();
  const { selectedCity, isIndiaOverview } = useLocationContext();
  const regionLabel = isIndiaOverview ? 'India' : selectedCity.name;
  const { weather, aqiList, isInitialLoading, isFetching, refetchAll } = useEnvironmentalData();
  const [recommendations, setRecommendations] = useState<Recommendation[]>([]);

  useEffect(() => {
    if (!weather || aqiList.length === 0) return;

    const avgAQI = Math.round(aqiList.reduce((acc, curr) => acc + curr.aqi, 0) / aqiList.length);
    const windSpeed = Math.round(weather.windSpeed);
    const humidity = weather.humidity;
    const windDirection = weather.windDirection;

    const list: Recommendation[] = [];

    // Rule 1: High Wind Speed + Low Humidity (Critical Dust Risk)
    if (windSpeed > 18 || humidity < 45) {
      list.push({
        id: 'rec_sprinkle',
        title: 'Active Water Sprinkling Directive',
        description: `Dry winds peaking at ${windSpeed} km/h with low humidity (${humidity}%) in ${regionLabel}. Fine particulates are subject to extreme dispersion.`,
        severity: 'critical',
        estimatedReduction: 22,
        actionableStep: `Initiate water misting and dust suppression along major roadways in ${regionLabel} immediately.`,
        category: 'Road'
      });
    } else {
      list.push({
        id: 'rec_sprinkle_routine',
        title: 'Sprinkling Adjustments',
        description: 'Atmospheric moisture levels are stable. Maintain standard sprinkling rosters.',
        severity: 'info',
        estimatedReduction: 8,
        actionableStep: `Schedule routine water spraying at high-traffic junctions in ${regionLabel}.`,
        category: 'Road'
      });
    }

    // Rule 2: Strong winds — dust dispersion risk
    if (windSpeed > 20) {
      list.push({
        id: 'rec_ash_delay',
        title: 'Reduce Open-Air Industrial Activity',
        description: `Strong wind vector (${windDirection}°) at ${windSpeed} km/h detected in ${regionLabel}. Particulate matter may carry downwind into residential areas.`,
        severity: 'critical',
        estimatedReduction: 14,
        actionableStep: `Delay open cargo transport and construction dust-generating activities in ${regionLabel} until wind speeds subside.`,
        category: 'Wind'
      });
    } else {
      list.push({
        id: 'rec_ash_divert',
        title: 'Enforce Vehicle Emission Controls',
        description: `Winds are moderate (${windDirection}°). Ensure compliance on industrial and heavy vehicle emissions in ${regionLabel}.`,
        severity: 'warning',
        estimatedReduction: 10,
        actionableStep: `Conduct emission compliance checks at major transit points in ${regionLabel}.`,
        category: 'Wind'
      });
    }

    // Rule 3: High Average AQI
    if (avgAQI > 160) {
      list.push({
        id: 'rec_speed_cap',
        title: 'Speed Restrictions Enforced',
        description: `${regionLabel} average AQI has crossed safe limits at ${avgAQI}. Vehicle emissions correlate with elevated particulate levels.`,
        severity: 'warning',
        estimatedReduction: 12,
        actionableStep: `Implement speed restrictions and idle-reduction policies for heavy vehicles in ${regionLabel}.`,
        category: 'Traffic'
      });
    } else {
      list.push({
        id: 'rec_speed_std',
        title: 'Standard Speed Limits',
        description: `${regionLabel} ambient air is within moderate range. Maintain standard transit and industrial protocols.`,
        severity: 'info',
        estimatedReduction: 5,
        actionableStep: `Continue standard emission monitoring across ${regionLabel}.`,
        category: 'Traffic'
      });
    }

    // Rule 4: Audit checks on tarpaulin covers
    list.push({
      id: 'rec_cover_audit',
      title: 'Enforce Industrial Emission Standards',
      description: `Monitoring sensors in ${regionLabel} report elevated particulate levels near industrial zones.`,
      severity: 'warning',
      estimatedReduction: 18,
      actionableStep: `Activate inspection checkpoints for industrial units operating above emission thresholds in ${regionLabel}.`,
      category: 'Operation'
    });

    // Rule 5: Mechanical checkups
    list.push({
      id: 'rec_gasket_check',
      title: 'Stack Emission & Fugitive Dust Audits',
      description: 'Fugitive dust from construction and unpaved surfaces contributes to regional PM10 levels.',
      severity: 'info',
      estimatedReduction: 10,
      actionableStep: `Deploy mobile inspectors for dust control compliance at construction sites in ${regionLabel}.`,
      category: 'Operation'
    });

    setRecommendations(list);
  }, [weather, aqiList]);

  const executeDirective = (id: string, title: string) => {
    toast({
      title: "Directive Broadcasted",
      description: `Dispatched "${title}" instruction to ${regionLabel} monitoring network.`,
      type: "success"
    });
  };

  if (isInitialLoading || !weather || aqiList.length === 0) {
    return (
      <div className="shimmer h-[600px] border border-border bg-muted/80 rounded-xl" />
    );
  }

  return (
    <div className="space-y-6">
      <FetchingIndicator show={isFetching} />
      {/* Header */}
      <Card className="glass-panel">
        <CardContent className="p-4 flex justify-between items-center">
          <div className="space-y-1">
            <h2 className="text-lg font-bold text-foreground leading-none m-0">AI Recommendations — {regionLabel}</h2>
            <p className="text-xs text-muted-foreground">Dynamic compliance directives generated from real-time environmental thresholds for the selected region.</p>
          </div>
          <button
            onClick={() => refetchAll()}
            className="p-2.5 rounded-lg bg-card border border-border hover:bg-accent text-muted-foreground hover:text-foreground cursor-pointer transition-all"
          >
            <RefreshCw className="h-4 w-4" />
          </button>
        </CardContent>
      </Card>

      {/* Main recommendation list */}
      <div className="grid grid-cols-1 gap-6">
        {recommendations.map((rec) => (
          <Card
            key={rec.id}
            className={`glass-panel overflow-hidden transition-all duration-300 hover:-translate-y-1 ${
              rec.severity === 'critical'
                ? 'border-l-4 border-l-red-500'
                : rec.severity === 'warning'
                ? 'border-l-4 border-l-yellow-500'
                : 'border-l-4 border-l-cyan-400'
            }`}
          >
            <CardContent className="p-6 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
              <div className="flex-1 space-y-3">
                {/* Badge tags */}
                <div className="flex flex-wrap items-center gap-2">
                  <Badge variant={rec.severity === 'critical' ? 'destructive' : rec.severity === 'warning' ? 'warning' : 'primary'}>
                    {rec.severity.toUpperCase()}
                  </Badge>
                  <Badge variant="secondary">{rec.category}</Badge>
                </div>

                <h3 className="text-lg font-extrabold text-foreground leading-snug">{rec.title}</h3>
                <p className="text-xs text-muted-foreground leading-relaxed max-w-3xl">{rec.description}</p>

                {/* Direct Action */}
                <div className="p-3 bg-muted/80 dark:bg-black/20 rounded-lg border border-border flex items-start gap-2.5 text-xs text-foreground font-semibold">
                  <AlertCircle className={`h-4.5 w-4.5 shrink-0 mt-0.5 ${
                    rec.severity === 'critical' ? 'text-red-500' : 'text-primary'
                  }`} />
                  <div>
                    <span className="text-[10px] text-muted-foreground font-bold uppercase tracking-wider block">Mandatory Action</span>
                    {rec.actionableStep}
                  </div>
                </div>
              </div>

              {/* Right Impact Circle & Broadcast button */}
              <div className="flex flex-row md:flex-col items-center justify-between md:justify-center w-full md:w-40 border-t md:border-t-0 md:border-l border-border pt-4 md:pt-0 md:pl-6 shrink-0 gap-4">
                <div className="text-center">
                  <span className="text-2xl font-extrabold text-secondary font-mono flex items-center justify-center">
                    -{rec.estimatedReduction}%
                  </span>
                  <span className="text-[9px] text-muted-foreground font-bold uppercase tracking-wider">Est PM10 Impact</span>
                </div>

                <Button
                  variant={rec.severity === 'critical' ? 'primary' : 'outline'}
                  size="sm"
                  onClick={() => executeDirective(rec.id, rec.title)}
                  className="w-full text-xs font-bold gap-1.5 cursor-pointer"
                >
                  <Play className="h-3.5 w-3.5 fill-current" /> Dispatch
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
};
export default Recommendations;
