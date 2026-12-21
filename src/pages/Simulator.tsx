import React, { useMemo, useState } from 'react';
import { RotateCcw } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/Card';
import { Select } from '../components/ui/Select';
import { Slider } from '../components/ui/Slider';
import { Button } from '../components/ui/Button';
import { PageHeader, SourceNote, StatCard } from '../components/common';
import { formatINR } from '../utils/format';
import { calculateDustLeakage } from '../utils/calculations';
import { SimulatorInputs } from '../types';
import { CONTROL_FACTORS, DEFAULT_SIMULATOR_INPUTS, TRIP_DISTANCE_KM } from '../constants';
import { useEnvironmentalData } from '../hooks/useEnvironmentalData';

const CARGO = ['Coal', 'Fly Ash', 'Iron Ore', 'Cement', 'Sand', 'Aggregates'].map((c) => ({ value: c, label: c }));

type ToggleKey = 'hasCover' | 'tailgateSeal' | 'aerodynamicDiffuser' | 'rearDustCurtain' | 'filterInstalled';
const pct = (remaining: number) => `${Math.round((1 - remaining) * 100)}%`;
const CONTROLS: { key: ToggleKey; name: string; effect: string }[] = [
  { key: 'hasCover', name: 'Load cover', effect: `Assumed ${pct(CONTROL_FACTORS.cover)} less dust` },
  { key: 'tailgateSeal', name: 'Tailgate seal', effect: `Assumed ${pct(CONTROL_FACTORS.seal)} less dust` },
  { key: 'aerodynamicDiffuser', name: 'Air deflector', effect: `Assumed ${pct(CONTROL_FACTORS.diffuser)} less dust` },
  { key: 'rearDustCurtain', name: 'Rear curtain', effect: `Assumed ${pct(CONTROL_FACTORS.curtain)} less dust` },
  { key: 'filterInstalled', name: 'Active filter', effect: 'Uses the efficiency you set' },
];

export const Simulator: React.FC = () => {
  const [inputs, setInputs] = useState<SimulatorInputs>(DEFAULT_SIMULATOR_INPUTS);
  const { weather } = useEnvironmentalData();
  const outputs = useMemo(() => calculateDustLeakage(inputs), [inputs]);
  const set = <K extends keyof SimulatorInputs>(key: K, value: SimulatorInputs[K]) => setInputs((prev) => ({ ...prev, [key]: value }));

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Dust Simulator"
        title="Test how controls change cargo dust loss"
        description="Set your load and conditions, switch controls on, and compare the estimated result."
        actions={
          <>
            {weather && (
              <Button variant="outline" size="sm" onClick={() => setInputs((p) => ({ ...p, windSpeed: Math.min(40, Math.round(weather.windSpeed)), humidity: Math.max(10, Math.min(90, Math.round(weather.humidity / 5) * 5)) }))}>
                Use current weather
              </Button>
            )}
            <Button variant="outline" size="sm" onClick={() => setInputs(DEFAULT_SIMULATOR_INPUTS)} className="gap-1.5"><RotateCcw className="h-3.5 w-3.5" /> Reset</Button>
          </>
        }
      />
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard label="Without controls" value={outputs.beforeLeakage} unit="kg/trip" />
        <StatCard label="With controls" value={outputs.afterLeakage} unit="kg/trip" />
        <StatCard label="Dust reduced" value={`${outputs.dustReductionPercent}%`} hint={`${Math.round(outputs.beforeDailyLeakage - outputs.totalDailyDustLeakage).toLocaleString('en-IN')} kg/day`} />
        <StatCard label="Material saved" value={formatINR(outputs.annualSavingsINR)} unit="/yr" hint={`${formatINR(outputs.dailySavingsINR)} per day`} />
      </div>
      <div className="grid lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader className="p-5"><CardTitle className="text-base">1. Load and conditions</CardTitle></CardHeader>
          <CardContent className="p-5 space-y-5">
            <Select label="Cargo" options={CARGO} value={inputs.cargoType} onChange={(e) => set('cargoType', e.target.value as SimulatorInputs['cargoType'])} />
            <div className="grid sm:grid-cols-2 gap-5">
              <Slider label="Payload" min={10} max={45} value={inputs.payload} suffix=" t" onChange={(v) => set('payload', v)} />
              <Slider label="Trips per day" min={10} max={500} step={5} value={inputs.truckCount} onChange={(v) => set('truckCount', v)} />
              <Slider label="Speed" min={20} max={80} step={5} value={inputs.avgSpeed} suffix=" km/h" onChange={(v) => set('avgSpeed', v)} />
              <Slider label="Wind" min={0} max={40} value={inputs.windSpeed} suffix=" km/h" onChange={(v) => set('windSpeed', v)} />
              <Slider label="Humidity" min={10} max={90} step={5} value={inputs.humidity} suffix="%" onChange={(v) => set('humidity', v)} />
              <Slider label="Road dryness" min={10} max={100} step={5} value={inputs.roadDryness} suffix="%" onChange={(v) => set('roadDryness', v)} />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="p-5"><CardTitle className="text-base">2. Dust controls</CardTitle><CardDescription>Select all that apply</CardDescription></CardHeader>
          <CardContent className="p-5 space-y-3">
            {CONTROLS.map((c) => (
              <label key={c.key} className={`flex items-center gap-3 rounded-lg border p-3 cursor-pointer transition-colors ${inputs[c.key] ? 'border-primary bg-accent' : 'border-border hover:bg-accent'}`}>
                <input type="checkbox" checked={inputs[c.key]} onChange={() => set(c.key, !inputs[c.key])} className="h-4 w-4 accent-primary" />
                <span className="text-sm font-semibold">{c.name}</span>
                <span className="ml-auto text-xs text-muted-foreground">{c.effect}</span>
              </label>
            ))}
            {inputs.filterInstalled && <Slider label="Filter efficiency" min={50} max={98} value={inputs.filterEfficiency} suffix="%" onChange={(v) => set('filterEfficiency', v)} />}
          </CardContent>
        </Card>
      </div>
      <SourceNote>Planning estimate for a {TRIP_DISTANCE_KM} km trip. Loss rates, control effects and cargo prices are DustShield assumptions, not measured values, so validate them with site data before making decisions.</SourceNote>
    </div>
  );
};

export default Simulator;
