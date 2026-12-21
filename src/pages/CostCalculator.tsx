import React, { useMemo, useState } from 'react';
import { RotateCcw } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/Card';
import { Select } from '../components/ui/Select';
import { Slider } from '../components/ui/Slider';
import { Button } from '../components/ui/Button';
import { TrendChart } from '../components/charts/DashboardCharts';
import { PageHeader, SourceNote, StatCard } from '../components/common';
import { formatINR } from '../utils/format';
import { calculateRetrofitROI } from '../utils/calculations';
import { RetrofitInputs, SimulatorInputs } from '../types';
import { DEFAULT_SIMULATOR_INPUTS } from '../constants';

const DEFAULTS: RetrofitInputs = {
  fleetSize: 30,
  retrofitCostPerTruck: 35000,
  annualMaintenancePerTruck: 6000,
  tripsPerDayPerTruck: 3,
  otherBenefitPerTruck: 0,
};

const CARGO = ['Coal', 'Fly Ash', 'Iron Ore', 'Cement', 'Sand', 'Aggregates'].map((c) => ({ value: c, label: c }));

export const CostCalculator: React.FC = () => {
  const [inputs, setInputs] = useState(DEFAULTS);
  const [cargo, setCargo] = useState<SimulatorInputs['cargoType']>('Coal');
  const set = (key: keyof RetrofitInputs, value: number) => setInputs((p) => ({ ...p, [key]: value }));

  // The retrofit package is a load cover plus tailgate seal.
  const outputs = useMemo(
    () => calculateRetrofitROI(inputs, { ...DEFAULT_SIMULATOR_INPUTS, cargoType: cargo, hasCover: true, tailgateSeal: true }),
    [inputs, cargo],
  );

  const cashFlow = Array.from({ length: 11 }, (_, i) => {
    const month = i * 6;
    return { month: `M${month}`, 'Cumulative cash flow': Math.round(-outputs.totalInvestment + (outputs.netAnnualSavingsINR / 12) * month) };
  });

  return (
    <div className="space-y-6">
      <PageHeader eyebrow="Savings Calculator" title="Estimate payback for a fleet retrofit" description="See what a load cover and tailgate seal could return through reduced material loss." actions={<Button variant="outline" size="sm" className="gap-1.5" onClick={() => { setInputs(DEFAULTS); setCargo('Coal'); }}><RotateCcw className="h-3.5 w-3.5" /> Reset</Button>} />
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard label="Upfront cost" value={formatINR(outputs.totalInvestment)} />
        <StatCard label="Net savings" value={formatINR(outputs.netAnnualSavingsINR)} unit="/yr" hint={`After ${formatINR(outputs.annualMaintenanceTotal)} maintenance`} />
        <StatCard label="Payback" value={outputs.paybackPeriodMonths == null ? 'No payback' : `${outputs.paybackPeriodMonths} mo`} />
        <StatCard label="5-year return" value={`${outputs.roiPercent}%`} hint={`${(outputs.annualDustSavedKg / 1000).toFixed(1)} t material kept per year`} />
      </div>
      <div className="grid lg:grid-cols-[2fr_3fr] gap-6">
        <Card>
          <CardHeader className="p-5"><CardTitle className="text-base">Your fleet</CardTitle></CardHeader>
          <CardContent className="p-5 space-y-5">
            <Select label="Cargo" options={CARGO} value={cargo} onChange={(e) => setCargo(e.target.value as SimulatorInputs['cargoType'])} />
            <Slider label="Fleet size" min={5} max={200} step={5} value={inputs.fleetSize} suffix=" trucks" onChange={(v) => set('fleetSize', v)} />
            <Slider label="Trips per truck per day" min={1} max={8} value={inputs.tripsPerDayPerTruck} onChange={(v) => set('tripsPerDayPerTruck', v)} />
            <Slider label="Retrofit cost per truck (₹)" min={10000} max={100000} step={5000} value={inputs.retrofitCostPerTruck} onChange={(v) => set('retrofitCostPerTruck', v)} />
            <Slider label="Maintenance per truck per year (₹)" min={2000} max={20000} step={1000} value={inputs.annualMaintenancePerTruck} onChange={(v) => set('annualMaintenancePerTruck', v)} />
            <Slider label="Other benefit per truck per year (₹)" min={0} max={50000} step={1000} value={inputs.otherBenefitPerTruck} onChange={(v) => set('otherBenefitPerTruck', v)} />
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="p-5"><CardTitle className="text-base">Cumulative cash flow</CardTitle><CardDescription>Payback happens where the line crosses zero</CardDescription></CardHeader>
          <CardContent className="p-4"><TrendChart data={cashFlow} xKey="month" dataKeys={['Cumulative cash flow']} colors={['#8A6D3B']} units={[' INR']} type="line" height={360} references={[{ value: 0, label: 'Break-even', color: '#E5262B' }]} /></CardContent>
        </Card>
      </div>
      <SourceNote>Estimate only, using default simulator conditions and 300 haul days a year. Costs and savings are assumptions. Use “Other benefit” for verified savings such as lower cleanup costs.</SourceNote>
    </div>
  );
};

export default CostCalculator;
