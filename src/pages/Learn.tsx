import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, ExternalLink, HeartPulse, Landmark, ShieldCheck, TrafficCone } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/Card';
import { AqiBadge, PageHeader, SourceNote } from '../components/common';
import { CountUp, Reveal, Stagger, StaggerItem } from '../components/motion';
import { SPRING } from '../components/motionPresets';
import { DUST_METHODS, Fact, GRAP_NOTES, GRAP_STAGES, HEALTH_FACTS, LEARN_SOURCES, Method, NCAP_FACTS } from '../constants/insights';
import { useLocationContext } from '../context/locationStore';
import { useEnvironmentalData } from '../hooks/useEnvironmentalData';
import { grapStage } from '../utils/atmosphere';

const TABS = [
  { id: 'health', label: 'Health', icon: HeartPulse },
  { id: 'ncap', label: 'Clean Air Programme', icon: Landmark },
  { id: 'grap', label: 'GRAP stages', icon: TrafficCone },
  { id: 'methods', label: 'Dust controls', icon: ShieldCheck },
] as const;
type TabId = typeof TABS[number]['id'];

const FactGrid: React.FC<{ facts: Fact[] }> = ({ facts }) => (
  <Stagger className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
    {facts.map((f) => (
      <StaggerItem key={f.label}>
        <Card className="glass-panel-hover h-full">
          <CardContent className="p-5 sm:p-6">
            <p className="text-4xl sm:text-5xl font-extrabold tracking-tight">{f.prefix}<CountUp value={f.value} decimals={f.decimals} />{f.suffix && <span className="text-xl sm:text-2xl">{f.suffix}</span>}</p>
            <p className="mt-2 text-sm text-foreground leading-relaxed">{f.label}</p>
            <a href={f.url} target="_blank" rel="noopener noreferrer" className="mt-3 inline-flex items-center gap-1 text-xs font-bold text-muted-foreground hover:text-foreground">{f.source} <ExternalLink className="h-3 w-3" /></a>
          </CardContent>
        </Card>
      </StaggerItem>
    ))}
  </Stagger>
);

const TAG_STYLE: Record<Method['tag'], string> = {
  Mandatory: 'bg-primary text-primary-foreground',
  Proven: 'bg-secondary/15 text-secondary',
  Emerging: 'bg-highlight/20 text-foreground',
};

const GrapLadder: React.FC = () => {
  const { isIndiaOverview, selectedCity } = useLocationContext();
  const { air } = useEnvironmentalData();
  const current = !isIndiaOverview && air ? grapStage(air.aqi) : null;
  return (
    <div className="space-y-4">
      {!isIndiaOverview && air && (
        <Reveal>
          <div className="flex flex-wrap items-center gap-2 rounded-2xl bg-muted p-4 text-sm">
            <span className="font-bold">{selectedCity.name} now:</span> <AqiBadge aqi={air.aqi} showValue />
            <span className="text-muted-foreground">{current ? `would be GRAP Stage ${current.stage} in Delhi-NCR` : 'below the GRAP trigger (AQI 201)'}</span>
          </div>
        </Reveal>
      )}
      <Stagger className="space-y-3">
        {GRAP_STAGES.map((s, i) => {
          const active = current && s.stage === `Stage ${current.stage}`;
          return (
            <StaggerItem key={s.stage}>
              <div className={`relative overflow-hidden rounded-3xl border ${active ? 'border-foreground ring-2 ring-foreground/20' : 'border-border'} bg-card`}>
                <motion.div className="absolute inset-y-0 left-0" style={{ backgroundColor: s.color }} initial={{ width: 8 }} whileInView={{ width: `${18 + i * 8}%` }} viewport={{ once: true }} transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1], delay: 0.1 * i }} />
                <div className="relative grid gap-3 p-4 sm:p-5 sm:grid-cols-[220px_1fr] sm:items-center">
                  <div className="flex items-center gap-3">
                    <span className="rounded-xl px-3 py-2 text-sm font-extrabold" style={{ backgroundColor: s.color, color: s.text }}>{s.stage}</span>
                    <span>
                      <span className="block font-extrabold">{s.band}</span>
                      <span className="block text-xs text-muted-foreground">AQI {s.aqi}</span>
                    </span>
                  </div>
                  <p className="text-sm text-muted-foreground leading-relaxed sm:pl-4">{s.examples}</p>
                </div>
                {active && <span className="absolute right-3 top-3 rounded-full bg-foreground px-2.5 py-0.5 text-[10px] font-bold text-background">Now</span>}
              </div>
            </StaggerItem>
          );
        })}
      </Stagger>
      <ul className="space-y-1.5 text-sm text-muted-foreground list-disc pl-5">
        {GRAP_NOTES.map((n) => <li key={n}>{n}</li>)}
      </ul>
    </div>
  );
};

export const Learn: React.FC = () => {
  const [tab, setTab] = useState<TabId>('health');

  return (
    <div className="space-y-8">
      <PageHeader eyebrow="Learn" title="Air pollution in India, in numbers" description="The health cost, what the National Clean Air Programme achieved, how Delhi’s GRAP stages work and the dust controls sites are now expected to use." />

      <div className="snap-row gap-2 -mx-3.5 px-3.5 sm:mx-0 sm:px-0" role="tablist" aria-label="Topics">
        {TABS.map((t) => (
          <button key={t.id} role="tab" aria-selected={tab === t.id} onClick={() => setTab(t.id)} className="press relative flex items-center gap-2 rounded-full border border-border px-4 py-2.5 text-sm font-bold whitespace-nowrap cursor-pointer">
            {tab === t.id && <motion.span layoutId="learn-tab" className="absolute inset-0 rounded-full bg-primary" transition={SPRING} />}
            <t.icon className={`relative h-4 w-4 ${tab === t.id ? 'text-primary-foreground' : ''}`} aria-hidden="true" />
            <span className={`relative ${tab === t.id ? 'text-primary-foreground' : ''}`}>{t.label}</span>
          </button>
        ))}
      </div>

      <AnimatePresence mode="wait">
        <motion.div key={tab} role="tabpanel" initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8, transition: { duration: 0.12 } }} transition={SPRING} className="space-y-5">
          {tab === 'health' && (
            <>
              <p className="max-w-3xl text-sm sm:text-base text-muted-foreground">Fine particles (PM2.5) reach deep into the lungs and bloodstream. The 2025 State of Global Air report finds deaths from outdoor PM2.5 and ozone in India are rising, even as deaths from household smoke fall.</p>
              <FactGrid facts={HEALTH_FACTS} />
            </>
          )}
          {tab === 'ncap' && (
            <>
              <p className="max-w-3xl text-sm sm:text-base text-muted-foreground">Launched in 2019, NCAP funds 130 cities to cut particulate pollution. Its 2025–26 deadline has now passed: progress is real in some cities, but most still breathe air above the national PM10 standard. Government and independent counts differ, so both are shown.</p>
              <FactGrid facts={NCAP_FACTS} />
            </>
          )}
          {tab === 'grap' && (
            <>
              <p className="max-w-3xl text-sm sm:text-base text-muted-foreground">The Graded Response Action Plan is Delhi-NCR’s emergency playbook, run by the Commission for Air Quality Management (CAQM). As the AQI climbs, stricter curbs switch on. Orders change often, so check CAQM for what is in force today.</p>
              <GrapLadder />
            </>
          )}
          {tab === 'methods' && (
            <>
              <p className="max-w-3xl text-sm sm:text-base text-muted-foreground">Road and construction dust is a major share of PM10 in Indian cities. These are the controls regulators now require or that have evidence behind them.</p>
              <Stagger className="grid gap-3 sm:gap-4 md:grid-cols-2">
                {DUST_METHODS.map((m) => (
                  <StaggerItem key={m.name}>
                    <Card className="glass-panel-hover h-full">
                      <CardContent className="p-5 space-y-2">
                        <div className="flex items-start justify-between gap-3">
                          <h3 className="font-extrabold leading-snug">{m.name}</h3>
                          <span className={`shrink-0 rounded-full px-2.5 py-0.5 text-[11px] font-bold ${TAG_STYLE[m.tag]}`}>{m.tag}</span>
                        </div>
                        <p className="text-sm text-muted-foreground">{m.what}</p>
                        {m.rule && <p className="rounded-xl bg-muted p-3 text-xs leading-relaxed">{m.rule}</p>}
                      </CardContent>
                    </Card>
                  </StaggerItem>
                ))}
              </Stagger>
              <div className="flex flex-wrap gap-2">
                <Link to="/solutions" className="press inline-flex items-center gap-1.5 rounded-full bg-primary px-5 h-11 text-sm font-bold text-primary-foreground">Compare controls <ArrowRight className="h-4 w-4" /></Link>
                <Link to="/simulator" className="press inline-flex items-center gap-1.5 rounded-full border border-border px-5 h-11 text-sm font-bold">Try the simulator</Link>
              </div>
            </>
          )}
        </motion.div>
      </AnimatePresence>

      <Reveal>
        <Card>
          <CardHeader className="p-5"><CardTitle className="text-base">Sources</CardTitle></CardHeader>
          <ul className="divide-y divide-border">
            {LEARN_SOURCES.map((s) => (
              <li key={s.url}>
                <a href={s.url} target="_blank" rel="noopener noreferrer" className="flex items-center justify-between gap-4 p-4 hover:bg-accent">
                  <span><span className="block text-sm font-bold">{s.name}</span><span className="block text-xs text-muted-foreground">{s.use}</span></span>
                  <ExternalLink className="h-4 w-4 text-muted-foreground shrink-0" aria-hidden="true" />
                </a>
              </li>
            ))}
          </ul>
        </Card>
      </Reveal>
      <SourceNote>Figures were checked against the linked sources in December 2026. GRAP example actions summarise typical measures; the live CAQM order is the authority.</SourceNote>
    </div>
  );
};

export default Learn;
