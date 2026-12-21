import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { PageHeader, SourceNote } from '../components/common';

const CONTROLS = [
  { name: 'Load covers', where: 'Every truck carrying fine or dry material', cost: 'Low', effort: 'Easy', note: 'The first control to adopt. It only works when fully secured on every trip.' },
  { name: 'Tailgate seals', where: 'Dumpers carrying fly ash, cement or sand', cost: 'Low', effort: 'Easy', note: 'Stops fine material escaping through gaps. Inspect for wear regularly.' },
  { name: 'Wheel washing', where: 'Site exits onto public roads', cost: 'Medium', effort: 'Moderate', note: 'Prevents mud and dust being tracked out and resuspended by traffic.' },
  { name: 'Road watering', where: 'Unpaved haul roads', cost: 'Low to medium', effort: 'Ongoing', note: 'Common and inexpensive, but control is temporary and needs repeat rounds in dry weather.' },
  { name: 'Speed limits', where: 'Unpaved sections and near homes', cost: 'Low', effort: 'Easy', note: 'Lower speed reduces the dust that vehicles lift from the road.' },
  { name: 'Road paving or stabilising', where: 'High-traffic permanent routes', cost: 'High', effort: 'Major', note: 'A long-term fix for routes where watering is constantly needed.' },
  { name: 'Stockpile covers and wind fences', where: 'Storage yards and loading areas', cost: 'Medium', effort: 'Moderate', note: 'Reduces wind pickup, especially during dry and windy periods.' },
  { name: 'Enclosed bulk carriers', where: 'Regular cement and fly ash movement', cost: 'High', effort: 'Major', note: 'The strongest option for very fine powders on fixed routes.' },
  { name: 'Anti-smog guns (mist cannons)', where: 'Large construction sites, loading bays, crushers', cost: 'Medium', effort: 'Moderate', note: 'Required by CPCB at sites above 20,000 m² built-up; CAQM sets a minimum count by site area in NCR.' },
  { name: 'Wind-breaking screens and 100 GSM nets', where: 'Site boundaries and stockpiles', cost: 'Low to medium', effort: 'Easy', note: 'Mandatory around construction sites in Delhi. Cuts wind speed at the source.' },
  { name: 'Mechanised road sweeping', where: 'Paved city and industrial roads', cost: 'Medium', effort: 'Ongoing', note: 'Removes deposited dust before traffic resuspends it. A standing GRAP Stage I measure.' },
  { name: 'Chemical dust suppressants', where: 'Long-term unpaved haul roads', cost: 'Medium', effort: 'Moderate', note: 'Salts or binders hold the surface longer than water. Check SPCB approval and run-off effects first.' },
];

const STEPS = [
  { title: 'Start with the basics', text: 'Cover loads, seal tailgates, set speed limits and keep spills cleaned up.' },
  { title: 'Control site exits and roads', text: 'Add wheel washing and a watering schedule based on the weather forecast.' },
  { title: 'Invest where dust persists', text: 'Pave busy routes, enclose storage and move fine powders in closed carriers.' },
];

export const Solutions: React.FC = () => (
  <div className="space-y-6">
    <PageHeader eyebrow="Dust Controls" title="Choose the right dust control" description="Compare practical options by where they fit, relative cost and effort, then test them in the simulator." />
    <section aria-label="Recommended order" className="grid md:grid-cols-3 gap-4">
      {STEPS.map((step, i) => (
        <Card key={step.title}>
          <CardContent className="p-5">
            <span className="flex h-8 w-8 items-center justify-center rounded-full bg-primary text-primary-foreground text-sm font-bold">{i + 1}</span>
            <h2 className="mt-3 font-semibold">{step.title}</h2>
            <p className="mt-1 text-sm text-muted-foreground">{step.text}</p>
          </CardContent>
        </Card>
      ))}
    </section>
    <Card>
      <CardHeader className="p-5"><CardTitle className="text-base">Control options</CardTitle></CardHeader>
      <div className="overflow-x-auto">
        <table className="w-full min-w-205 text-sm">
          <thead><tr className="border-b border-border text-left text-xs text-muted-foreground">
            {['Control', 'Best for', 'Relative cost', 'Effort', 'What to know'].map((h) => <th key={h} className="p-4 font-semibold">{h}</th>)}
          </tr></thead>
          <tbody className="divide-y divide-border">
            {CONTROLS.map((c) => (
              <tr key={c.name}>
                <td className="p-4 font-semibold">{c.name}</td>
                <td className="p-4 text-muted-foreground">{c.where}</td>
                <td className="p-4 whitespace-nowrap">{c.cost}</td>
                <td className="p-4">{c.effort}</td>
                <td className="p-4 text-muted-foreground">{c.note}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Card>
    <div className="flex flex-wrap gap-3">
      <Link to="/simulator"><Button className="gap-1.5">Test controls <ArrowRight className="h-4 w-4" /></Button></Link>
      <Link to="/cost"><Button variant="outline" className="gap-1.5">Estimate savings <ArrowRight className="h-4 w-4" /></Button></Link>
      <Link to="/learn"><Button variant="ghost" className="gap-1.5">Rules and evidence <ArrowRight className="h-4 w-4" /></Button></Link>
    </div>
    <SourceNote>Cost and effort are relative guides. Get vendor quotes and confirm requirements with your State Pollution Control Board.</SourceNote>
  </div>
);

export default Solutions;
