import React, { useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { Check, ChevronDown, Globe, MapPin, Search } from 'lucide-react';
import { useLocationContext } from '../../context/locationStore';
import { getCitiesByState, INDIA_OVERVIEW, INDIAN_CITIES } from '../../constants/indiaLocations';
import { prefetchCityEnvironmentalData } from '../../hooks/useEnvironmentalData';
import { CityLocation } from '../../types';
import { SPRING } from '../motionPresets';

const useIsMobile = () => {
  const [mobile, setMobile] = useState(() => window.matchMedia('(max-width: 639px)').matches);
  useEffect(() => {
    const mq = window.matchMedia('(max-width: 639px)');
    const on = () => setMobile(mq.matches);
    mq.addEventListener('change', on);
    return () => mq.removeEventListener('change', on);
  }, []);
  return mobile;
};

export const CityPicker: React.FC = () => {
  const { selectedCity, selectCity, isIndiaOverview } = useLocationContext();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const containerRef = useRef<HTMLDivElement>(null);
  const mobile = useIsMobile();

  useEffect(() => {
    const onDown = (e: MouseEvent) => {
      if (!mobile && containerRef.current && !containerRef.current.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    document.addEventListener('mousedown', onDown);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onDown);
      document.removeEventListener('keydown', onKey);
    };
  }, [mobile]);

  const filtered = useMemo(() => {
    const q = query.toLowerCase().trim();
    if (!q) return null;
    return INDIAN_CITIES.filter((c) => c.name.toLowerCase().includes(q) || c.state.toLowerCase().includes(q));
  }, [query]);

  const grouped = useMemo(() => Object.entries(getCitiesByState()).sort(([a], [b]) => a.localeCompare(b)), []);

  const handleSelect = (cityId: string) => {
    selectCity(cityId);
    setOpen(false);
    setQuery('');
  };

  const label = isIndiaOverview ? 'All India' : selectedCity.name;

  const CityRow = ({ city }: { city: CityLocation }) => {
    const active = selectedCity.id === city.id;
    return (
      <button
        onClick={() => handleSelect(city.id)}
        onMouseEnter={() => prefetchCityEnvironmentalData(city)}
        onTouchStart={() => prefetchCityEnvironmentalData(city)}
        className={`w-full px-3 py-2.5 rounded-xl text-left text-sm flex items-center gap-2.5 transition-colors cursor-pointer ${active ? 'bg-accent font-bold text-foreground' : 'text-foreground hover:bg-accent'}`}
      >
        <MapPin className="h-4 w-4 shrink-0 text-muted-foreground" aria-hidden="true" />
        <span>{city.name}</span>
        {filtered && <span className="ml-auto text-xs text-muted-foreground">{city.state}</span>}
        {active && !filtered && <Check className="ml-auto h-4 w-4" aria-hidden="true" />}
      </button>
    );
  };

  const panel = (
    <>
      <div className="p-3 border-b border-border">
        {mobile && <div className="mx-auto mb-3 h-1.5 w-10 rounded-full bg-border" aria-hidden="true" />}
        {mobile && <p className="mb-2 text-lg font-extrabold">Choose a location</p>}
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" aria-hidden="true" />
          <input
            type="text"
            placeholder="Search city or state…"
            aria-label="Search city or state"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="w-full h-11 pl-9 pr-3 text-sm rounded-xl bg-muted border border-border text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring"
            autoFocus={!mobile}
          />
        </div>
      </div>
      <div className="overflow-y-auto flex-1 p-2 overscroll-contain">
        {!query && (
          <button onClick={() => handleSelect(INDIA_OVERVIEW.id)} className={`w-full px-3 py-2.5 rounded-xl text-left text-sm flex items-center gap-2.5 cursor-pointer ${isIndiaOverview ? 'bg-accent font-bold' : 'hover:bg-accent'}`}>
            <Globe className="h-4 w-4 text-highlight" aria-hidden="true" />
            <span>All India overview</span>
          </button>
        )}
        {filtered ? (
          filtered.length === 0 ? <p className="px-4 py-6 text-sm text-muted-foreground text-center">No cities found</p> : filtered.map((c) => <CityRow key={c.id} city={c} />)
        ) : (
          grouped.map(([state, cities]) => (
            <div key={state}>
              <p className="px-3 pt-3 pb-1 text-[10px] font-bold text-muted-foreground uppercase tracking-wider">{state}</p>
              {cities.map((c) => <CityRow key={c.id} city={c} />)}
            </div>
          ))
        )}
      </div>
      <div className="px-4 py-2 border-t border-border text-[11px] text-muted-foreground">{INDIAN_CITIES.length} cities across India</div>
    </>
  );

  return (
    <div ref={containerRef} className="relative min-w-0">
      <button onClick={() => setOpen(!open)} className="press flex items-center gap-2 rounded-2xl px-2 py-1 text-left hover:bg-accent cursor-pointer min-w-0" aria-label={`Change location, currently ${label}`} aria-expanded={open}>
        <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-highlight text-highlight-foreground"><MapPin className="h-4.5 w-4.5" aria-hidden="true" /></span>
        <span className="min-w-0 leading-tight">
          <span className="block text-[10px] font-bold uppercase tracking-wider text-muted-foreground">Air quality in</span>
          <span className="flex items-center gap-1 text-[15px] font-extrabold text-foreground">
            <span className="truncate max-w-27.5 sm:max-w-40">{label}</span>
            <motion.span animate={{ rotate: open ? 180 : 0 }} transition={SPRING}><ChevronDown className="h-4 w-4" aria-hidden="true" /></motion.span>
          </span>
        </span>
      </button>

      <AnimatePresence>
        {open && (mobile ? createPortal(
          <>
            <motion.div className="fixed inset-0 z-1500 bg-black/50" onClick={() => setOpen(false)} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} />
            <motion.div
              role="dialog"
              aria-label="Choose a location"
              className="fixed inset-x-0 bottom-0 z-1600 flex max-h-[82vh] flex-col rounded-t-[1.75rem] bg-popover pb-(--safe-bottom) shadow-2xl"
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              transition={{ type: 'spring', stiffness: 380, damping: 36 }}
              drag="y"
              dragConstraints={{ top: 0, bottom: 0 }}
              dragElastic={{ top: 0, bottom: 0.6 }}
              onDragEnd={(_, info) => { if (info.offset.y > 120 || info.velocity.y > 600) setOpen(false); }}
            >
              {panel}
            </motion.div>
          </>, document.body,
        ) : (
          <motion.div
            className="absolute left-0 mt-2 w-80 max-h-115 bg-popover rounded-3xl shadow-2xl border border-border z-50 flex flex-col overflow-hidden origin-top-left"
            initial={{ opacity: 0, y: -8, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -6, scale: 0.97 }}
            transition={SPRING}
          >
            {panel}
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
};

export default CityPicker;
